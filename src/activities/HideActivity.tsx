import { motion, useReducedMotion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FRASES } from '@/audio/phrases';
import { nameSpeech } from '@/audio/recordings';
import { sfx } from '@/audio/sfx';
import { voice } from '@/audio/voice';
import { CoverSvg } from '@/components/pictures/Covers';
import { Picture } from '@/components/pictures/Picture';
import { HIDE_COVERS_BY_LEVEL, HIDE_SWAP_BY_LEVEL } from '@/engine/support';
import { cn } from '@/lib/cn';
import { ActivityFrame } from './ActivityFrame';
import { PointingHand } from './PointingHand';
import { HINT_DELAY_MS, promptPhrase } from './prompt';
import type { ActivityProps } from './types';
import { usePlacement } from './usePlacement';

/** Cada copo de uma cor: ajuda a lembrar onde o objeto ficou. */
const CORES = ['#E0352B', '#1E6FD9', '#2E9D4A'];

type Fase = 'mostra' | 'esconde' | 'troca' | 'escolha';

/** A fala nunca segura a brincadeira mais que isto (sem som, o aparelho pode demorar a avisar o fim). */
const FALA_MAX_MS = 4000;

/** Troca o copo com o objeto de lugar com o vizinho (só no nível 4, devagar). */
function trocar(ordem: string[], alvo: string): string[] {
  const i = ordem.indexOf(alvo);
  const j = i + 1 < ordem.length ? i + 1 : i - 1;
  const nova = [...ordem];
  [nova[i], nova[j]] = [nova[j]!, nova[i]!];
  return nova;
}

/**
 * Esconde-esconde (permanência do objeto e memória de trabalho): a criança
 * vê o objeto, o copo desce sobre ele e ela mostra onde ele está.
 * Nível 1–2: 2 copos; 3: 3 copos; 4: 3 copos e dois trocam de lugar devagar.
 * Copo sem nada sobe, mostra que está vazio e desce de novo ("Aqui não está").
 */
export function HideActivity({ activity, planned, onSolved, onMiss, setReplay }: ActivityProps<'hide'>) {
  const reduce = useReducedMotion();
  const { image, name, cover } = activity.hide;
  const n = HIDE_COVERS_BY_LEVEL[planned.supportLevel];
  const swap = HIDE_SWAP_BY_LEVEL[planned.supportLevel];
  const covers = useMemo(() => Array.from({ length: n }, (_, i) => `c${i}`), [n]);
  const [alvo] = useState(() => `c${Math.floor(Math.random() * n)}`);
  const [ordem, setOrdem] = useState(covers);
  const [fase, setFase] = useState<Fase>('mostra');
  const [aberto, setAberto] = useState<string | null>(null);
  // A dica por atraso só conta depois da pergunta: a criança precisa lembrar sozinha primeiro.
  const [perguntou, setPerguntou] = useState(false);
  const fechar = useRef<ReturnType<typeof setTimeout> | null>(null);

  const items = useMemo(() => [{ id: 'objeto', target: alvo }], [alvo]);
  const pedir = useCallback(() => [promptPhrase(activity)], [activity]);
  const retry = useCallback(() => [FRASES.escondeAquiNao], []);
  const { choose, stateFor, done } = usePlacement({
    items,
    targets: covers,
    planned,
    onSolved,
    onMiss,
    ask: pedir,
    retry,
    active: fase === 'escolha',
    hintFrom: perguntou,
    hintDelayMs: HINT_DELAY_MS * 2,
  });

  useEffect(() => {
    let vivo = true;
    const espera = (ms: number) => new Promise((r) => setTimeout(r, reduce ? 150 : ms));
    const falar = (p: Promise<unknown>) => Promise.race([p, new Promise((r) => setTimeout(r, FALA_MAX_MS))]);
    void (async () => {
      // A criança vê o objeto pelo menos ~2 s, mesmo se a fala for curta.
      await Promise.all([falar(voice.sequence([FRASES.escondeOlha, nameSpeech(name)])), espera(2200)]);
      if (!vivo) return;
      setFase('esconde');
      sfx.play('woosh');
      void voice.speak(FRASES.escondeVai);
      await espera(1300);
      if (!vivo) return;
      if (swap) {
        setFase('troca');
        await falar(voice.speak(FRASES.escondeTrocou));
        if (!vivo) return;
        setOrdem((o) => trocar(o, alvo));
        await espera(1700);
        if (!vivo) return;
      }
      setFase('escolha');
      await falar(voice.speak(promptPhrase(activity)));
      if (vivo) setPerguntou(true);
    })();
    return () => {
      vivo = false;
      if (fechar.current) clearTimeout(fechar.current);
    };
  }, [activity, alvo, name, reduce, swap]);

  useEffect(() => {
    setReplay(() => void voice.speak(fase === 'escolha' ? promptPhrase(activity) : nameSpeech(name)));
  }, [activity, fase, name, setReplay]);

  const tocar = (c: string) => {
    if (fase !== 'escolha' || done || stateFor(c).faded) return;
    setAberto(c);
    if (c !== alvo) {
      if (fechar.current) clearTimeout(fechar.current);
      fechar.current = setTimeout(() => setAberto((a) => (a === c ? null : a)), 1500);
    }
    choose(c);
  };

  return (
    <ActivityFrame text={activity.prompt.text}>
      <div className="flex w-full max-w-3xl flex-col items-center" data-testid="esconde" data-fase={fase}>
        <div
          className="flex justify-center gap-5 pt-28 sm:gap-10 sm:pt-32"
          role="group"
          aria-label="Onde está?"
        >
          {ordem.map((c, i) => {
            const st = stateFor(c);
            const temObjeto = c === alvo;
            const levantado = fase === 'mostra' || aberto === c || (done && temObjeto);
            return (
              <motion.div
                layout
                transition={{ layout: { duration: reduce ? 0 : 1.5, ease: 'easeInOut' } }}
                key={c}
                className="relative h-36 w-28 sm:h-44 sm:w-36"
              >
                {temObjeto && (
                  <span
                    data-testid="objeto-escondido"
                    className="absolute inset-x-[22%] bottom-[10%] h-[44%]"
                    aria-hidden="true"
                  >
                    <Picture src={image} className="h-full w-full" />
                  </span>
                )}
                <motion.button
                  type="button"
                  data-cover={c}
                  data-glow={st.glow || undefined}
                  aria-label={`Lugar ${i + 1}`}
                  disabled={fase !== 'escolha' || st.faded || done}
                  onClick={() => tocar(c)}
                  initial={false}
                  animate={{ y: levantado ? '-78%' : '0%' }}
                  transition={{ duration: reduce ? 0 : 0.55, ease: 'easeOut' }}
                  className={cn(
                    'absolute inset-0 z-10 rounded-[1.5rem] transition-opacity duration-300 disabled:cursor-default',
                    st.faded && 'opacity-40',
                    st.glow && 'dica-brilho',
                  )}
                >
                  <CoverSvg kind={cover} cor={CORES[Number(c.slice(1))] ?? CORES[0]!} />
                  {st.pointing && <PointingHand />}
                </motion.button>
              </motion.div>
            );
          })}
        </div>
        {/* mesa */}
        <div
          className="borda-crianca -mt-1 h-5 w-full max-w-xl rounded-full bg-[#e3b98f]"
          aria-hidden="true"
        />
      </div>
    </ActivityFrame>
  );
}
