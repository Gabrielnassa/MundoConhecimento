import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import { sfx } from '@/audio/sfx';
import { silabasDoTexto } from '@/content/silabas';
import { cn } from '@/lib/cn';
import type { TurnPhase } from './useSpeechTurn';

/** Ritmo das bolinhas acendendo enquanto o app mostra como fala (modelo). */
const MODELO_PASSO_MS = 550;
/** Sem toque nem som, a próxima bolinha começa a brilhar (convite). */
export const BOLINHA_BRILHA_MS = 3000;

type Props = {
  /** O que a criança vai falar ("Dois peixes"). */
  texto: string;
  /** Sílabas vindas do conteúdo (uma palavra só); sem isso, o app separa. */
  silabas?: string[];
  fase: TurnPhase;
  /** Pedacinhos de som que o microfone percebeu (acendem as bolinhas). */
  bursts: number;
  /** Todas as bolinhas acesas pelo toque: a criança falou a palavra toda. */
  onCompleta: () => void;
  /** A criança tocou numa bolinha (o app não fecha sozinho enquanto ela tenta). */
  onToque?: () => void;
};

/**
 * Falar a palavra em pedacinhos: cada sílaba é uma bolinha ("pei · xe").
 * Base: separar em sílabas, imitar o modelo e ter apoio visual ajudam a fala
 * de crianças com síndrome de Down (docs/pesquisa-atividades.md).
 *  - modelo: as bolinhas acendem uma a uma, no ritmo da fala do app;
 *  - vez: a criança fala tocando uma bolinha por sílaba (como bater palminha);
 *    com o microfone ligado, os pedacinhos de som também acendem as bolinhas;
 *  - feito: todas acesas, com estrela.
 * Qualquer tentativa vale (aproximações como "pei" para "peixe" contam).
 */
export function SyllableBubbles({ texto, silabas, fase, bursts, onCompleta, onToque }: Props) {
  const reduce = useReducedMotion();
  const palavras = useMemo(
    () => (silabas?.length ? [{ palavra: texto, silabas }] : silabasDoTexto(texto)),
    [silabas, texto],
  );
  const total = palavras.reduce((n, p) => n + p.silabas.length, 0);
  const [toques, setToques] = useState(0);
  const [modelo, setModelo] = useState(0);
  // Brilha a bolinha seguinte quando a criança fica parada nela um tempo.
  const [brilhaEm, setBrilhaEm] = useState<number | null>(null);

  // Modelo: acende em sequência, de novo e de novo, enquanto o app fala.
  useEffect(() => {
    if (fase !== 'modelo') return;
    const t = setInterval(
      () => setModelo((m) => (m + 1) % (total + 1)),
      reduce ? MODELO_PASSO_MS * 2 : MODELO_PASSO_MS,
    );
    return () => clearInterval(t);
  }, [fase, reduce, total]);

  const acesas =
    fase === 'feito' ? total : fase === 'modelo' ? modelo : Math.min(total, Math.max(toques, bursts));

  useEffect(() => {
    if (fase !== 'vez') return;
    const t = setTimeout(() => setBrilhaEm(acesas), BOLINHA_BRILHA_MS);
    return () => clearTimeout(t);
  }, [fase, acesas]);
  const brilha = brilhaEm === acesas;

  const tocar = () => {
    if (fase !== 'vez') return;
    sfx.play('tac');
    onToque?.();
    const n = Math.min(total, Math.max(toques, bursts) + 1);
    setToques(n);
    if (n >= total) onCompleta();
  };

  let k = 0;
  return (
    <div
      className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3"
      data-testid="bolinhas"
      data-acesas={acesas}
      data-total={total}
      role="group"
      aria-label={`Fale: ${texto}`}
    >
      {palavras.map((p, w) => (
        <div key={w} className="flex items-center gap-2">
          {p.silabas.map((s) => {
            const i = k++;
            const acesa = i < acesas;
            const proxima = fase === 'vez' && i === acesas;
            return (
              <motion.button
                key={i}
                type="button"
                onClick={tocar}
                disabled={fase !== 'vez'}
                aria-label={`Sílaba ${s}`}
                data-bolinha={i}
                data-acesa={acesa || undefined}
                className={cn(
                  'borda-crianca flex min-h-20 min-w-20 items-center justify-center rounded-full px-4 font-titulo text-[1.9em] leading-none font-semibold transition-colors duration-150 disabled:cursor-default',
                  acesa ? 'bg-estrela-claro text-verde' : 'bg-cartao text-azul',
                  proxima && brilha && 'dica-brilho',
                )}
                animate={acesa && !reduce ? { scale: [1, 1.15, 1] } : { scale: 1 }}
                transition={{ duration: 0.3 }}
              >
                {s}
              </motion.button>
            );
          })}
        </div>
      ))}
      {fase === 'feito' && (
        <span className="text-[2em]" aria-hidden="true">
          ⭐
        </span>
      )}
    </div>
  );
}
