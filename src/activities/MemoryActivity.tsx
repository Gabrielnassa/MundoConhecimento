import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { FRASES } from '@/audio/phrases';
import { nameSpeech } from '@/audio/recordings';
import { sfx } from '@/audio/sfx';
import { voice } from '@/audio/voice';
import { Picture } from '@/components/pictures/Picture';
import { MEMORY_PAIRS_BY_LEVEL } from '@/engine/support';
import { cn } from '@/lib/cn';
import { shuffle } from '@/lib/random';
import { ActivityFrame } from './ActivityFrame';
import { speakPrompt } from './prompt';
import type { ActivityProps } from './types';

type Card = { key: string; id: string; image: string; text: string };

/** Tempo com as cartas abertas no começo (memória visual, ponto forte na SD). */
const PREVIEW_MS = 2500;
const VIRAR_DE_VOLTA_MS = 1400;

/**
 * Jogo da memória (comum nas salas de AEE): as cartas começam abertas para a
 * criança olhar; depois viram e ela acha os pares. Cada carta aberta fala o
 * nome (a carta só tem figura: o nome vem pela voz). Par diferente volta devagar, sem som de erro. Depois de 2 tentativas
 * sem par (ou sempre, no nível 1), a carta que forma o par brilha.
 * Não entra nos percentuais: é brincadeira de memória e de nomear.
 */
export function MemoryActivity({ activity, planned, onSolved, setReplay }: ActivityProps<'memory'>) {
  const reduce = useReducedMotion();
  const [deck] = useState<Card[]>(() => {
    const cards = activity.memory.cards.slice(0, MEMORY_PAIRS_BY_LEVEL[planned.supportLevel]);
    return shuffle(cards.flatMap((c) => [0, 1].map((k) => ({ ...c, key: `${c.id}-${k}` }))));
  });
  const [preview, setPreview] = useState(true);
  const [open, setOpen] = useState<string[]>([]);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [misses, setMisses] = useState(0);
  const lock = useRef(false);
  const start = useRef(0);
  const done = useRef(false);

  useEffect(() => {
    start.current = performance.now();
    let alive = true;
    const t0 = performance.now();
    void voice.speak(FRASES.memoriaOlhe).then(() => {
      const falta = Math.max(0, PREVIEW_MS - (performance.now() - t0));
      setTimeout(() => {
        if (!alive) return;
        setPreview(false);
        void speakPrompt(activity);
      }, falta);
    });
    setReplay(() => void speakPrompt(activity));
    return () => {
      alive = false;
    };
  }, [activity, setReplay]);

  const tocar = (card: Card) => {
    if (preview || lock.current || done.current) return;
    if (matched.has(card.id) || open.includes(card.key)) return;
    sfx.play('pop');
    const nowOpen = [...open, card.key];
    setOpen(nowOpen);
    if (nowOpen.length < 2) {
      void voice.speak(nameSpeech(card.text));
      return;
    }
    const first = deck.find((c) => c.key === nowOpen[0]);
    if (first && first.id === card.id) {
      const next = new Set(matched).add(card.id);
      setMatched(next);
      setOpen([]);
      sfx.play('estrela');
      if (next.size * 2 === deck.length) {
        done.current = true;
        void voice
          .speak(nameSpeech(card.text))
          .then(() =>
            onSolved({
              result: 'correct',
              errors: misses,
              responseTimeMs: performance.now() - start.current,
            }),
          );
      } else {
        void voice.sequence([nameSpeech(card.text), FRASES.memoriaPar]);
      }
      return;
    }
    lock.current = true;
    setMisses((m) => m + 1);
    void voice.sequence([nameSpeech(card.text), FRASES.memoriaDiferentes]);
    setTimeout(() => {
      setOpen([]);
      lock.current = false;
    }, VIRAR_DE_VOLTA_MS);
  };

  const aberta = open.length === 1 ? deck.find((c) => c.key === open[0]) : undefined;
  const ajudar = !!aberta && (planned.supportLevel === 1 || misses >= 2);
  const cols = deck.length <= 4 ? 'grid-cols-2' : deck.length <= 6 ? 'grid-cols-3' : 'grid-cols-4';

  return (
    <ActivityFrame text={activity.prompt.text}>
      <div className={cn('grid gap-3 sm:gap-5', cols)} role="group" aria-label="Cartas">
        {deck.map((c) => {
          const up = preview || matched.has(c.id) || open.includes(c.key);
          const glow = ajudar && aberta?.id === c.id && aberta.key !== c.key;
          return (
            <motion.button
              key={c.key}
              type="button"
              data-card={c.id}
              data-up={up || undefined}
              data-glow={glow || undefined}
              aria-label={up ? c.text : 'Carta virada'}
              onClick={() => tocar(c)}
              animate={reduce ? undefined : { rotateY: up ? 0 : 180 }}
              transition={{ duration: 0.35 }}
              className={cn(
                'borda-crianca relative flex h-28 w-24 items-center justify-center rounded-[1.5rem] p-2 shadow-[0_5px_0_0_var(--color-borda)] sm:h-40 sm:w-32',
                up ? 'bg-cartao' : 'bg-lilas-claro',
                matched.has(c.id) && 'bg-estrela-claro',
                glow && 'dica-brilho',
              )}
            >
              {up ? (
                <Picture src={c.image} className="h-full w-full" />
              ) : (
                <span className="text-[2rem]" aria-hidden="true">
                  ⭐
                </span>
              )}
            </motion.button>
          );
        })}
      </div>
    </ActivityFrame>
  );
}
