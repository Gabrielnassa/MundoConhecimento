import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { FRASES } from '@/audio/phrases';
import { nameSpeech } from '@/audio/recordings';
import { sfx } from '@/audio/sfx';
import { voice } from '@/audio/voice';
import { DressFigure } from '@/components/pictures/DressFigure';
import { podeVestir, ROUPAS, type Roupa } from '@/content/roupas';
import { errorStage, resultFor } from '@/engine/feedback';
import { DRESS_CHOICES_BY_LEVEL } from '@/engine/support';
import { cn } from '@/lib/cn';
import { shuffle } from '@/lib/random';
import { ActivityFrame } from './ActivityFrame';
import { PointingHand } from './PointingHand';
import { HINT_DELAY_MS, promptPhrase } from './prompt';
import type { ActivityProps } from './types';
import { useDragPiece } from './useDragPiece';

/**
 * Peças que aparecem para escolher: a próxima que pode vestir e, se houver,
 * uma que ainda não pode (o sapato antes da meia) — assim a escolha ensina a
 * ordem. No nível 4 aparecem todas as que faltam.
 */
function escolhas(pecas: Roupa[], vestidas: Roupa[], limite: number): Roupa[] {
  const faltam = pecas.filter((p) => !vestidas.includes(p));
  if (!limite || faltam.length <= limite) return shuffle(faltam);
  const pode = faltam.filter((p) => podeVestir(p, vestidas, pecas));
  const naoPode = faltam.filter((p) => !podeVestir(p, vestidas, pecas));
  const resto = faltam.filter((p) => p !== pode[0] && !naoPode.slice(0, 1).includes(p));
  return shuffle([...pode.slice(0, 1), ...naoPode.slice(0, 1), ...resto].slice(0, limite));
}

function Peca({
  roupa,
  onChoose,
  faded,
  glow,
  pointing,
  wiggle,
}: {
  roupa: Roupa;
  onChoose: (r: Roupa) => void;
  faded: boolean;
  glow: boolean;
  pointing: boolean;
  wiggle: number;
}) {
  const reduce = useReducedMotion();
  const drag = useDragPiece(() => onChoose(roupa));
  return (
    <div
      className={cn('relative', drag.dragging && 'z-30')}
      style={drag.offset ? { transform: `translate(${drag.offset.dx}px, ${drag.offset.dy}px)` } : undefined}
    >
      <motion.button
        key={`${roupa}-${wiggle}`}
        type="button"
        data-roupa={roupa}
        data-glow={glow || undefined}
        aria-label={ROUPAS[roupa].nome}
        disabled={faded}
        onClick={() => onChoose(roupa)}
        animate={reduce ? undefined : wiggle ? { x: [0, -10, 10, -6, 6, 0] } : undefined}
        className={cn(
          'borda-crianca flex h-24 w-24 touch-none items-center justify-center rounded-[1.75rem] bg-cartao text-[3.2rem] leading-none shadow-[0_6px_0_0_var(--color-borda)] transition-opacity duration-300 sm:h-28 sm:w-28',
          faded && 'opacity-25 shadow-none',
          glow && 'dica-brilho',
        )}
        {...drag.handlers}
      >
        <span aria-hidden="true">{ROUPAS[roupa].emoji}</span>
        {pointing && <PointingHand />}
      </motion.button>
    </div>
  );
}

/**
 * Vista-se (atividade de vida diária: memória de procedimento, esquema
 * corporal e planejamento): a criança veste a figura, peça por peça. Pode
 * vestir em qualquer ordem que faça sentido; o sapato só depois da meia e da
 * calça (ou bermuda), o casaco só depois da camiseta.
 * Tocar na peça veste; arrastar até a criança também.
 */
export function DressActivity({ activity, planned, onSolved, onMiss, setReplay }: ActivityProps<'dress'>) {
  const pecas = activity.dress.pieces as Roupa[];
  const limite = DRESS_CHOICES_BY_LEVEL[planned.supportLevel];
  const [vestidas, setVestidas] = useState<Roupa[]>([]);
  const [opcoes, setOpcoes] = useState<Roupa[]>(() => escolhas(pecas, [], limite));
  const [miss, setMiss] = useState(0);
  const [faded, setFaded] = useState<Set<Roupa>>(new Set());
  const [wiggle, setWiggle] = useState<{ r: Roupa; n: number } | null>(null);
  const [hintAt, setHintAt] = useState(-1);
  const total = useRef(0);
  const demonstrated = useRef(false);
  const waited = useRef(false);
  const start = useRef(0);
  const passo = vestidas.length;
  const certa = opcoes.find((o) => !faded.has(o) && podeVestir(o, vestidas, pecas));

  useEffect(() => {
    start.current = performance.now();
    void voice.speak(promptPhrase(activity));
    setReplay(() => void voice.speak(promptPhrase(activity)));
  }, [activity, setReplay]);

  useEffect(() => {
    if (!planned.delayedHint) return;
    const t = setTimeout(() => {
      setHintAt(passo);
      waited.current = true;
    }, HINT_DELAY_MS);
    return () => clearTimeout(t);
  }, [planned.delayedHint, passo]);

  const vestir = (r: Roupa) => {
    if (vestidas.includes(r) || faded.has(r) || vestidas.length >= pecas.length) return;
    if (podeVestir(r, vestidas, pecas)) {
      sfx.play('pop');
      const agora = [...vestidas, r];
      setVestidas(agora);
      setMiss(0);
      setFaded(new Set());
      if (agora.length >= pecas.length) {
        setOpcoes([]);
        voice.stop();
        const errors = Math.min(2, total.current);
        onSolved({
          result: resultFor(errors, {
            demonstrated: demonstrated.current,
            waitedForHint: waited.current && total.current === 0,
          }),
          errors: total.current,
          responseTimeMs: performance.now() - start.current,
        });
        return;
      }
      setOpcoes(escolhas(pecas, agora, limite));
      void voice.speak(nameSpeech(ROUPAS[r].nome));
      return;
    }
    const e = miss + 1;
    total.current += 1;
    setMiss(e);
    sfx.play('bloop');
    const stage = errorStage(e);
    onMiss(stage);
    if (stage === 'retry') {
      setWiggle({ r, n: e });
      void voice.speak(FRASES.vestirAntes);
    } else if (stage === 'narrow') {
      setFaded((f) => new Set(f).add(r));
      void voice.speak(FRASES.dicaBrilho);
    } else {
      demonstrated.current = true;
      setFaded(new Set(opcoes.filter((o) => o !== certa)));
      void voice.speak(FRASES.demonstracao);
    }
  };

  const brilhar = miss >= 2 || hintAt === passo;

  return (
    <ActivityFrame text={activity.prompt.text}>
      <div className="flex w-full flex-col items-center justify-center gap-4 landscape:flex-row landscape:gap-10">
        <div
          data-drop="corpo"
          data-testid="figura-vestir"
          data-vestidas={vestidas.join(' ')}
          className="aspect-[300/440] h-[clamp(13rem,40dvh,24rem)] landscape:h-[clamp(13rem,calc(100dvh-14rem),26rem)]"
        >
          <DressFigure vestidas={vestidas} />
        </div>
        <div
          className="grid grid-cols-3 gap-3 landscape:grid-cols-2 sm:gap-4"
          role="group"
          aria-label="Roupas"
        >
          {opcoes.map((r) => (
            <Peca
              key={r}
              roupa={r}
              onChoose={vestir}
              faded={faded.has(r)}
              glow={brilhar && r === certa}
              pointing={miss >= 3 && r === certa}
              wiggle={wiggle?.r === r ? wiggle.n : 0}
            />
          ))}
        </div>
      </div>
    </ActivityFrame>
  );
}
