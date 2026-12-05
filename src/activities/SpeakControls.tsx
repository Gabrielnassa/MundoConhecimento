import type { ReactNode } from 'react';
import { FALA } from '@/audio/phrases';
import { BigButton } from '@/components/child/BigButton';
import type { SpeechRating } from '@/engine/types';
import { cn } from '@/lib/cn';
import type { TurnPhase } from './useSpeechTurn';

const NOTAS: {
  rating: SpeechRating;
  emoji: string;
  label: string;
  falar: (typeof FALA)[keyof typeof FALA];
}[] = [
  { rating: 'conseguiu', emoji: '😀', label: 'Conseguiu', falar: FALA.conseguiu },
  { rating: 'com_ajuda', emoji: '🙂', label: 'Com ajuda', falar: FALA.comAjuda },
  { rating: 'ainda_nao', emoji: '🌱', label: 'Ainda não', falar: FALA.aindaNao },
];

type Props = {
  fase: TurnPhase;
  /** Já chega som do microfone (orelhinha "Estou ouvindo"). */
  ouvindo: boolean;
  /** Força do som agora, de 0 a 1 (barrinhas da orelhinha). */
  nivel: number;
  fonoMode: boolean;
  brilhaFiz: boolean;
  onFiz: () => void;
  onRate: (r: SpeechRating) => void;
  /** "Eu fiz!" ou "Eu falei!". */
  fizLabel?: 'fiz' | 'falei';
  /** Conteúdo próprio do botão (ex.: "🐸 pa!" nas sílabas: um toque, um pulo). */
  fizConteudo?: ReactNode;
  /** Modo fono: o adulto já pode marcar antes da fala ser percebida ("Agora fale!"). */
  notasJa?: boolean;
  /** Sem o botão "Eu fiz!": a criança fala tocando as bolinhas (ou figuras). */
  semFiz?: boolean;
};

/**
 * Parte de baixo de todo exercício de fala: a orelhinha (quando o microfone
 * está ouvindo, no aparelho), o "Eu fiz!" (sempre disponível: o microfone
 * nunca trava a brincadeira) e, no modo fono, depois da festa do brinquedo,
 * os botões para o adulto marcar como foi.
 */
export function SpeakControls({
  fase,
  ouvindo,
  nivel,
  fonoMode,
  brilhaFiz,
  onFiz,
  onRate,
  fizLabel = 'fiz',
  fizConteudo,
  notasJa = false,
  semFiz = false,
}: Props) {
  const barras = Math.round(nivel * 5);
  const notas = fonoMode && (fase === 'feito' || notasJa);
  return (
    <div className="flex w-full flex-col items-center gap-3" data-testid="controles-fala" data-fase={fase}>
      {ouvindo && fase !== 'feito' && (
        <p
          role="status"
          data-testid="ouvindo"
          className="flex items-center gap-3 rounded-bolha border-4 border-borda bg-cartao px-5 py-2 text-[1em] font-semibold"
        >
          <span aria-hidden="true">👂</span> Estou ouvindo
          <span className="flex h-8 items-end gap-1" aria-hidden="true">
            {[1, 2, 3, 4, 5].map((k) => (
              <span
                key={k}
                className={cn(
                  'w-2 rounded-full transition-colors duration-100',
                  k <= barras ? 'bg-verde' : 'bg-tinta/15',
                )}
                style={{ height: `${k * 20}%` }}
              />
            ))}
          </span>
        </p>
      )}

      {notas ? (
        <div className="flex flex-col items-center gap-2" data-testid="notas-fono">
          <p className="text-[0.9em] font-semibold text-tinta-suave">Adulto: como foi?</p>
          <div className="flex flex-wrap justify-center gap-3">
            {NOTAS.map((n) => (
              <BigButton
                key={n.rating}
                tom={n.rating === 'conseguiu' ? 'verde' : n.rating === 'com_ajuda' ? 'azul' : 'neutro'}
                falar={n.falar}
                onClick={() => onRate(n.rating)}
                data-nota={n.rating}
                className="min-w-36"
              >
                <span aria-hidden="true">{n.emoji}</span> {n.label}
              </BigButton>
            ))}
          </div>
        </div>
      ) : (
        fase !== 'feito' &&
        !semFiz && (
          <BigButton
            tom={brilhaFiz || !ouvindo ? 'estrela' : 'neutro'}
            onClick={onFiz}
            className={cn('min-h-24 px-10 text-[1.2em]', brilhaFiz && 'dica-brilho')}
            data-testid={fizLabel === 'falei' ? 'eu-falei' : 'eu-fiz'}
          >
            {fizConteudo ?? (
              <>
                <span aria-hidden="true">{fizLabel === 'falei' ? '🗣️' : '⭐'}</span>{' '}
                {fizLabel === 'falei' ? FALA.euFalei.text : FALA.euFiz.text}
              </>
            )}
          </BigButton>
        )
      )}
    </div>
  );
}
