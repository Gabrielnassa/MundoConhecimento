import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { EXTRAS } from '@/audio/phrases';
import { nameSpeech } from '@/audio/recordings';
import { sfx } from '@/audio/sfx';
import { voice, type SpeakInput } from '@/audio/voice';
import { TopBar } from '@/components/child/TopBar';
import { CARIMBOS, CONTORNOS, CORES_DESENHO, type Contorno } from '@/content/desenhos';
import { repo } from '@/data/repo';
import { soltarConfete } from '@/lib/confetti';
import { cn } from '@/lib/cn';
import { useApp } from '@/store/appStore';
import { floodFill, hexParaRGBA } from './desenho/floodFill';

type Ferramenta = 'pincel' | 'balde' | 'borracha' | 'carimbo';
const MAX_DESFAZER = 10;
const BRANCO = '#FFFFFF';

/**
 * Desenhar: desenho livre (pincel fino ou grosso), balde de tinta para
 * pintar desenhos prontos, borracha, carimbos e "desfazer". Os desenhos
 * guardados ficam só no aparelho (não vão para a nuvem).
 */
export function DesenharPage() {
  const navigate = useNavigate();
  const child = useApp((s) => s.child);
  const reduced = !!useApp((s) => s.settings?.reducedMotion);
  const qc = useQueryClient();
  const tela = useRef<HTMLCanvasElement>(null);
  const caixa = useRef<HTMLDivElement>(null);
  const historico = useRef<ImageData[]>([]);
  const ultimo = useRef<{ x: number; y: number } | null>(null);
  const [ferramenta, setFerramenta] = useState<Ferramenta>('balde');
  const [cor, setCor] = useState(CORES_DESENHO[0]!.hex);
  const [grosso, setGrosso] = useState(true);
  const [carimbo, setCarimbo] = useState(0);
  const [escolhendo, setEscolhendo] = useState(true);
  const [podeDesfazer, setPodeDesfazer] = useState(false);
  const { data: guardados = [] } = useQuery({
    queryKey: ['desenhos', child?.id],
    queryFn: () => repo.listDrawings(child!.id),
    enabled: !!child,
  });

  const ctx = () => tela.current?.getContext('2d', { willReadFrequently: true }) ?? null;
  const dpr = () => (tela.current ? tela.current.width / tela.current.clientWidth : 1);

  // Tela no tamanho da caixa (nitidez pela densidade de pixels), começa branca.
  useEffect(() => {
    const c = tela.current;
    const box = caixa.current;
    if (!c || !box) return;
    const escala = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.max(1, Math.round(box.clientWidth * escala));
    c.height = Math.max(1, Math.round(box.clientHeight * escala));
    const g = c.getContext('2d', { willReadFrequently: true });
    if (g) {
      g.fillStyle = BRANCO;
      g.fillRect(0, 0, c.width, c.height);
    }
  }, []);

  const guardarPasso = () => {
    const g = ctx();
    const c = tela.current;
    if (!g || !c) return;
    historico.current.push(g.getImageData(0, 0, c.width, c.height));
    if (historico.current.length > MAX_DESFAZER) historico.current.shift();
    setPodeDesfazer(true);
  };

  const limpar = () => {
    const g = ctx();
    const c = tela.current;
    if (!g || !c) return;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = BRANCO;
    g.fillRect(0, 0, c.width, c.height);
  };

  const comecar = (contorno: Contorno | null) => {
    guardarPasso();
    limpar();
    const g = ctx();
    const c = tela.current;
    if (contorno && g && c) {
      const lado = Math.min(c.width, c.height) * 0.92;
      const k = lado / 100;
      g.setTransform(k, 0, 0, k, (c.width - lado) / 2, (c.height - lado) / 2);
      g.strokeStyle = '#1f2937';
      g.lineWidth = 2.6;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      for (const d of contorno.caminhos) g.stroke(new Path2D(d));
      g.setTransform(1, 0, 0, 1, 0, 0);
      setFerramenta('balde');
      void voice.sequence([nameSpeech(contorno.nome), EXTRAS.pintar]);
    } else {
      setFerramenta('pincel');
      void voice.speak(EXTRAS.folhaBranca);
    }
    setEscolhendo(false);
  };

  const abrirGuardado = (imagem: string) => {
    const img = new Image();
    img.onload = () => {
      guardarPasso();
      limpar();
      const g = ctx();
      const c = tela.current;
      if (!g || !c) return;
      const k = Math.min(c.width / img.width, c.height / img.height);
      g.drawImage(
        img,
        (c.width - img.width * k) / 2,
        (c.height - img.height * k) / 2,
        img.width * k,
        img.height * k,
      );
      setEscolhendo(false);
    };
    img.src = imagem;
  };

  const ponto = (e: React.PointerEvent) => {
    const r = tela.current!.getBoundingClientRect();
    const k = dpr();
    return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k };
  };

  const tracar = useCallback(
    (de: { x: number; y: number }, ate: { x: number; y: number }) => {
      const g = ctx();
      if (!g) return;
      g.strokeStyle = ferramenta === 'borracha' ? BRANCO : cor;
      g.lineWidth = (ferramenta === 'borracha' ? 36 : grosso ? 22 : 9) * dpr();
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.beginPath();
      g.moveTo(de.x, de.y);
      g.lineTo(ate.x, ate.y);
      g.stroke();
    },
    [ferramenta, cor, grosso],
  );

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const p = ponto(e);
    const g = ctx();
    const c = tela.current;
    if (!g || !c) return;
    guardarPasso();
    if (ferramenta === 'balde') {
      const img = g.getImageData(0, 0, c.width, c.height);
      if (floodFill(img.data, c.width, c.height, p.x, p.y, hexParaRGBA(cor))) {
        g.putImageData(img, 0, 0);
        sfx.play('tac');
      }
      return;
    }
    if (ferramenta === 'carimbo') {
      g.font = `${70 * dpr()}px sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(CARIMBOS[carimbo]!, p.x, p.y);
      sfx.play('pop');
      return;
    }
    c.setPointerCapture(e.pointerId);
    ultimo.current = p;
    tracar(p, { x: p.x + 0.1, y: p.y + 0.1 });
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!ultimo.current) return;
    const p = ponto(e);
    tracar(ultimo.current, p);
    ultimo.current = p;
  };

  const onUp = () => {
    ultimo.current = null;
  };

  const desfazer = () => {
    const g = ctx();
    const anterior = historico.current.pop();
    if (g && anterior) g.putImageData(anterior, 0, 0);
    setPodeDesfazer(historico.current.length > 0);
  };

  const guardar = async () => {
    const c = tela.current;
    if (!c || !child) return;
    const k = Math.min(1, 800 / c.width);
    const menor = document.createElement('canvas');
    menor.width = Math.round(c.width * k);
    menor.height = Math.round(c.height * k);
    menor.getContext('2d')?.drawImage(c, 0, 0, menor.width, menor.height);
    await repo.saveDrawing(child.id, menor.toDataURL('image/jpeg', 0.85));
    await qc.invalidateQueries({ queryKey: ['desenhos', child.id] });
    sfx.play('estrela');
    soltarConfete('pequeno', reduced);
    void voice.speak(EXTRAS.guardei);
  };

  const escolherFerramenta = (f: Ferramenta, falar: SpeakInput) => {
    if (f === 'pincel' && ferramenta === 'pincel') setGrosso((v) => !v);
    if (f === 'carimbo' && ferramenta === 'carimbo') setCarimbo((i) => (i + 1) % CARIMBOS.length);
    setFerramenta(f);
    void voice.speak(falar);
  };

  if (!child) return null;

  const ferramentas: { id: Ferramenta; icone: string; rotulo: string; falar: SpeakInput }[] = [
    {
      id: 'pincel',
      icone: grosso ? '🖌️' : '✏️',
      rotulo: grosso ? 'Pincel grosso' : 'Pincel fino',
      falar: EXTRAS.pincel,
    },
    { id: 'balde', icone: '🪣', rotulo: 'Balde de tinta', falar: EXTRAS.balde },
    { id: 'borracha', icone: '🧽', rotulo: 'Borracha', falar: EXTRAS.borracha },
    { id: 'carimbo', icone: CARIMBOS[carimbo]!, rotulo: 'Carimbo', falar: EXTRAS.carimbo },
  ];
  const botao =
    'borda-crianca flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-cartao text-[2rem] leading-none shadow-[0_4px_0_0_var(--color-borda)] active:translate-y-1 active:shadow-none disabled:opacity-40';

  return (
    <div className="flex h-full flex-col" data-testid="desenhar">
      <TopBar
        onListen={() => void voice.speak(escolhendo ? EXTRAS.desenhar : EXTRAS.escolhaCor)}
        onHome={() => navigate('/mundo')}
        homeLabel="Voltar ao mundo"
      >
        <h1 className="text-center text-[1.4em] font-semibold">🎨 Desenhar</h1>
      </TopBar>
      <main className="relative flex min-h-0 flex-1 flex-col gap-3 p-3 sm:p-4 landscape:flex-row">
        <div
          ref={caixa}
          className="borda-crianca relative min-h-0 flex-1 overflow-hidden rounded-[1.5rem] bg-white"
        >
          <canvas
            ref={tela}
            data-testid="tela-desenho"
            aria-label="Folha de desenho"
            className="absolute inset-0 h-full w-full touch-none"
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            onPointerLeave={onUp}
          />
        </div>
        <div className="flex shrink-0 flex-col gap-2 landscape:w-[min(22rem,40vw)] landscape:justify-center">
          <ul className="flex flex-wrap justify-center gap-2" aria-label="Cores">
            {CORES_DESENHO.map((c) => (
              <li key={c.hex}>
                <button
                  type="button"
                  data-cor={c.nome}
                  aria-label={c.nome}
                  aria-pressed={cor === c.hex}
                  onClick={() => {
                    setCor(c.hex);
                    if (ferramenta === 'borracha' || ferramenta === 'carimbo') setFerramenta('pincel');
                    void voice.speak(nameSpeech(c.nome));
                  }}
                  className={cn(
                    'h-16 w-16 rounded-full border-4 border-borda transition-transform',
                    cor === c.hex && 'scale-110 ring-4 ring-estrela ring-offset-2',
                  )}
                  style={{ backgroundColor: c.hex }}
                />
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap justify-center gap-2" role="toolbar" aria-label="Ferramentas">
            {ferramentas.map((f) => (
              <button
                key={f.id}
                type="button"
                data-ferramenta={f.id}
                aria-label={f.rotulo}
                aria-pressed={ferramenta === f.id}
                onClick={() => escolherFerramenta(f.id, f.falar)}
                className={cn(botao, ferramenta === f.id && 'bg-estrela-claro ring-4 ring-estrela')}
              >
                <span aria-hidden="true">{f.icone}</span>
              </button>
            ))}
            <button
              type="button"
              aria-label="Desfazer"
              data-ferramenta="desfazer"
              disabled={!podeDesfazer}
              onClick={() => {
                desfazer();
                void voice.speak(EXTRAS.desfazer);
              }}
              className={botao}
            >
              <span aria-hidden="true">↩️</span>
            </button>
            <button
              type="button"
              aria-label="Outro desenho"
              data-ferramenta="outro"
              onClick={() => {
                setEscolhendo(true);
                void voice.speak(EXTRAS.outroDesenho);
              }}
              className={botao}
            >
              <span aria-hidden="true">🖼️</span>
            </button>
            <button
              type="button"
              aria-label="Guardar desenho"
              data-testid="guardar-desenho"
              onClick={() => void guardar()}
              className={cn(botao, 'bg-verde-claro')}
            >
              <span aria-hidden="true">💾</span>
            </button>
          </div>
        </div>

        <AnimatePresence>
          {escolhendo && (
            <motion.div
              className="absolute inset-0 z-10 flex flex-col items-center gap-4 overflow-y-auto bg-fundo/95 p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              data-testid="escolher-desenho"
            >
              <h2 className="text-[1.3em] font-semibold">O que vamos desenhar?</h2>
              <ul className="flex max-w-4xl flex-wrap justify-center gap-3">
                <li>
                  <button
                    type="button"
                    data-contorno="branco"
                    onClick={() => comecar(null)}
                    className="borda-crianca flex h-28 w-28 flex-col items-center justify-center gap-1 rounded-[1.5rem] bg-white"
                  >
                    <span className="text-[2.6rem] leading-none" aria-hidden="true">
                      📄
                    </span>
                    <span className="text-[0.75em] font-semibold">Branca</span>
                  </button>
                </li>
                {CONTORNOS.map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      data-contorno={c.id}
                      onClick={() => comecar(c)}
                      className="borda-crianca flex h-28 w-28 flex-col items-center justify-center gap-1 rounded-[1.5rem] bg-cartao"
                    >
                      <svg viewBox="0 0 100 100" className="h-16 w-16" aria-hidden="true">
                        {c.caminhos.map((d, i) => (
                          <path
                            key={i}
                            d={d}
                            fill="none"
                            stroke="#1f2937"
                            strokeWidth="4"
                            strokeLinecap="round"
                          />
                        ))}
                      </svg>
                      <span className="text-[0.75em] font-semibold">{c.nome}</span>
                    </button>
                  </li>
                ))}
              </ul>
              {guardados.length > 0 && (
                <>
                  <h2 className="text-[1.2em] font-semibold">🖼️ Meus desenhos</h2>
                  <ul className="flex max-w-4xl flex-wrap justify-center gap-3" data-testid="meus-desenhos">
                    {guardados.map((d) => (
                      <li key={d.id}>
                        <button
                          type="button"
                          data-desenho={d.id}
                          aria-label="Abrir meu desenho"
                          onClick={() => abrirGuardado(d.image)}
                          className="borda-crianca h-28 w-28 overflow-hidden rounded-[1.5rem] bg-white"
                        >
                          <img src={d.image} alt="" className="h-full w-full object-cover" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
