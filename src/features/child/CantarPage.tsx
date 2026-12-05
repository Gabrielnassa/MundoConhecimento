import { motion } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { tocarCantiga, type Tocador } from '@/audio/cantiga';
import { music } from '@/audio/music';
import { EXTRAS } from '@/audio/phrases';
import { cantigaSpeech } from '@/audio/recordings';
import { sfx } from '@/audio/sfx';
import { voice } from '@/audio/voice';
import { BigButton } from '@/components/child/BigButton';
import { TopBar } from '@/components/child/TopBar';
import { CANTIGAS, duracao, eventoNoTempo, eventosDa, type Cantiga } from '@/content/cantigas';
import { soltarConfete } from '@/lib/confetti';
import { cn } from '@/lib/cn';
import { useApp } from '@/store/appStore';

/**
 * Cantar: cantigas de domínio público tocadas pelo app, com a letra
 * aparecendo sílaba por sílaba (karaokê) para a criança cantar junto.
 * Cantar ajuda o ritmo da fala, a memória e a atenção.
 */
export function CantarPage() {
  const navigate = useNavigate();
  const [cantiga, setCantiga] = useState<Cantiga | null>(null);

  return (
    <div
      className="flex h-full flex-col bg-[radial-gradient(circle_at_50%_110%,#fde7f1_0%,#fff8ec_65%)]"
      data-testid="cantar"
    >
      <TopBar
        onListen={() => void voice.speak(cantiga ? EXTRAS.canteJunto : EXTRAS.escolhaMusica)}
        onHome={() => (cantiga ? setCantiga(null) : navigate('/mundo'))}
        homeIcon={cantiga ? '🎵' : '🏠'}
        homeLabel={cantiga ? 'Outras músicas' : 'Voltar ao mundo'}
      >
        <h1 className="text-center text-[1.4em] font-semibold">🎵 Cantar</h1>
      </TopBar>
      {cantiga ? (
        <Palco key={cantiga.id} cantiga={cantiga} />
      ) : (
        <main className="flex min-h-0 flex-1 flex-col items-center justify-center-safe gap-5 overflow-y-auto p-4">
          <ul className="flex max-w-4xl flex-wrap justify-center gap-4" aria-label="Músicas">
            {CANTIGAS.map((c, i) => (
              <motion.li
                key={c.id}
                initial={{ y: 24, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.06 * i }}
              >
                <button
                  type="button"
                  data-cantiga={c.id}
                  onClick={() => {
                    sfx.play('pop');
                    void voice.speak(cantigaSpeech(c));
                    setCantiga(c);
                  }}
                  className="borda-crianca flex h-40 w-40 flex-col items-center justify-center gap-2 rounded-[2rem] bg-cartao p-2 shadow-[0_6px_0_0_var(--color-borda)] active:translate-y-1 active:shadow-[0_2px_0_0_var(--color-borda)]"
                >
                  <span className="text-[3.6rem] leading-none" aria-hidden="true">
                    {c.emoji}
                  </span>
                  <span className="text-center text-[0.9em] leading-tight font-semibold">{c.nome}</span>
                </button>
              </motion.li>
            ))}
          </ul>
        </main>
      )}
    </div>
  );
}

function Palco({ cantiga }: { cantiga: Cantiga }) {
  const reduced = !!useApp((s) => s.settings?.reducedMotion);
  const [devagar, setDevagar] = useState(false);
  const eventos = useMemo(() => eventosDa(cantiga, devagar ? 0.75 : 1), [cantiga, devagar]);
  const fim = duracao(eventos);
  const tocador = useRef<Tocador | null>(null);
  const [tocando, setTocando] = useState(false);
  const [agora, setAgora] = useState(-1);
  const [terminou, setTerminou] = useState(false);
  const [pausa, setPausa] = useState(0);

  // Música de fundo para enquanto a cantiga toca.
  useEffect(() => {
    music.stop();
    return () => {
      tocador.current?.parar();
      music.sync();
    };
  }, []);

  // Relógio do karaokê.
  useEffect(() => {
    if (!tocando) return;
    let raf = 0;
    const passo = () => {
      const t = tocador.current?.tempo() ?? 0;
      if (t >= fim + 0.3) {
        tocador.current?.parar();
        tocador.current = null;
        setPausa(0);
        setTocando(false);
        setTerminou(true);
        setAgora(-1);
        sfx.play('fanfarra');
        soltarConfete('grande', reduced);
        return;
      }
      setAgora(eventoNoTempo(eventos, t));
      raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
  }, [tocando, eventos, fim, reduced]);

  const tocar = (desde: number) => {
    voice.stop();
    tocador.current?.parar();
    tocador.current = tocarCantiga(eventos, desde);
    setTerminou(false);
    setTocando(true);
  };
  const pausar = () => {
    setPausa(tocador.current?.tempo() ?? 0);
    tocador.current?.parar();
    tocador.current = null;
    setTocando(false);
  };

  const ev = agora >= 0 ? eventos[agora] : undefined;
  const linhaIdx = ev?.linha ?? 0;
  const linha = cantiga.linhas[linhaIdx]!;
  const proxima = cantiga.linhas[linhaIdx + 1];

  return (
    <main
      className="flex min-h-0 flex-1 flex-col items-center justify-center-safe gap-4 overflow-y-auto p-4"
      data-testid="palco"
    >
      <motion.span
        key={linhaIdx}
        className="text-[clamp(4rem,16vh,8rem)] leading-none"
        aria-hidden="true"
        animate={tocando && !reduced ? { y: [0, -18, 0], rotate: [0, -6, 6, 0] } : undefined}
        transition={{ repeat: Infinity, duration: (60 / cantiga.bpm) * (devagar ? 1.33 : 1) * 2 }}
      >
        {terminou ? '🎉' : linha.emoji}
      </motion.span>
      <p
        className="flex max-w-4xl flex-wrap justify-center gap-x-1 gap-y-2 text-[clamp(1.6rem,5vh,2.6rem)] font-semibold"
        data-testid="letra"
        data-linha={linhaIdx}
        aria-live="off"
      >
        {linha.silabas.map((s, i) => {
          const ativa = tocando && ev?.linha === linhaIdx && ev.silaba === i;
          const cantada = tocando && ev?.linha === linhaIdx && ev.silaba > i;
          return (
            <motion.span
              key={i}
              data-ativa={ativa || undefined}
              className={cn(
                'rounded-2xl px-1.5 transition-colors',
                ativa && 'bg-estrela-claro text-tinta',
                cantada ? 'text-azul' : !ativa && 'text-tinta/70',
              )}
              animate={ativa && !reduced ? { scale: 1.25, y: -6 } : { scale: 1, y: 0 }}
            >
              {s.texto}
            </motion.span>
          );
        })}
      </p>
      {proxima && tocando && (
        <p className="max-w-3xl text-center text-[1.1em] text-tinta/50" aria-hidden="true">
          {proxima.silabas
            .map((s) => s.texto)
            .join(' ')
            .replace(/- /g, '')}
        </p>
      )}
      <div className="flex flex-wrap justify-center gap-3">
        {tocando ? (
          <BigButton tom="azul" onClick={pausar} aria-label="Pausar" data-testid="pausar">
            ⏸️ Pausar
          </BigButton>
        ) : (
          <BigButton
            tom="verde"
            className="text-[1.2em]"
            data-testid="tocar"
            onClick={() => tocar(terminou ? 0 : pausa)}
          >
            {terminou ? '🔁 De novo' : pausa > 0 ? '▶️ Continuar' : '▶️ Cantar'}
          </BigButton>
        )}
        <BigButton
          tom={devagar ? 'estrela' : 'neutro'}
          aria-pressed={devagar}
          onClick={() => {
            if (tocador.current) pausar();
            setPausa(0);
            setDevagar((v) => !v);
          }}
        >
          🐢 Devagar
        </BigButton>
        <BigButton tom="pessego" aria-label="Tambor" onClick={() => sfx.play('tum')} semSom>
          🥁
        </BigButton>
      </div>
      <p className="max-w-xl text-center font-sans text-sm text-tinta-suave">{cantiga.origem}</p>
    </main>
  );
}
