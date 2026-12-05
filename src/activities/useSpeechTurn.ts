import { useCallback, useEffect, useRef, useState } from 'react';
import { FALA } from '@/audio/phrases';
import { voice, type SpeakInput } from '@/audio/voice';
import type { Activity } from '@/content/schema';
import type { Outcome, SpeechOutcome, SpeechRating } from '@/engine/types';
import { useApp } from '@/store/appStore';

export type SpeechMetrics = Pick<SpeechOutcome, 'soundMs' | 'longestMs' | 'voicedMs' | 'bursts'>;
export type TurnPhase = 'modelo' | 'vez' | 'feito';

const SEM_MEDIDA: SpeechMetrics = { soundMs: null, longestMs: null, voicedMs: null, bursts: null };
/** O modelo nunca segura a vez da criança mais que isto (sem áudio no aparelho). */
const MODELO_MAX_MS = 6000;
/** Sem som percebido, o "Eu fiz!" começa a brilhar (convite, não cobrança). */
export const FIZ_BRILHA_MS = 8000;

type Params = {
  activity: Activity;
  onSolved: (o: Outcome) => void;
  setReplay: (fn: () => void) => void;
  /** O que o app fala antes da vez da criança (enunciado e modelo). */
  intro: SpeakInput[];
  /** O que está sendo treinado (vai para o relatório da fono). */
  target: string;
  /** Tempo para o brinquedo comemorar antes de seguir. */
  doneDelayMs?: number;
  /** O que o app diz ao passar a vez (padrão: "Sua vez!"). */
  vez?: SpeakInput;
};

/**
 * Turno de fala (igual em todos os exercícios de fala, rotina previsível):
 *  1. modelo: o app mostra e fala como faz;
 *  2. vez: a criança tenta. O microfone (se ligado) percebe o som no aparelho,
 *     ou a criança/adulto toca em "Eu fiz!";
 *  3. feito: o brinquedo comemora e a sessão segue. No modo fono, o adulto
 *     marca como foi (Conseguiu / Com ajuda / Ainda não) antes de seguir.
 * Toda tentativa termina em festa: não há erro nos exercícios de fala.
 */
export function useSpeechTurn({
  activity,
  onSolved,
  setReplay,
  intro,
  target,
  doneDelayMs = 900,
  vez = FALA.suaVez,
}: Params) {
  const fonoMode = useApp((s) => s.settings?.fonoMode ?? false);
  const [fase, setFase] = useState<TurnPhase>('modelo');
  const [brilhaFiz, setBrilhaFiz] = useState(false);
  const inicio = useRef(0);
  const resultado = useRef<{ source: SpeechOutcome['source']; metrics: SpeechMetrics } | null>(null);
  const enviado = useRef(false);
  const introRef = useRef(intro);
  const vezRef = useRef(vez);
  useEffect(() => {
    introRef.current = intro;
    vezRef.current = vez;
  });

  const falarModelo = useCallback(() => {
    let vivo = true;
    const limite = new Promise<void>((r) => setTimeout(r, MODELO_MAX_MS + introRef.current.length * 1500));
    void Promise.race([voice.sequence([...introRef.current, vezRef.current]), limite]).then(() => {
      if (vivo) setFase((f) => (f === 'modelo' ? 'vez' : f));
    });
    return () => {
      vivo = false;
    };
  }, []);

  useEffect(() => {
    inicio.current = performance.now();
    const cancelar = falarModelo();
    setReplay(() => void voice.sequence(introRef.current));
    return cancelar;
  }, [activity, falarModelo, setReplay]);

  useEffect(() => {
    if (fase !== 'vez') return;
    const t = setTimeout(() => setBrilhaFiz(true), FIZ_BRILHA_MS);
    return () => clearTimeout(t);
  }, [fase]);

  const enviar = useCallback(
    (rating: SpeechRating | null) => {
      if (enviado.current || !resultado.current) return;
      enviado.current = true;
      const { source, metrics } = resultado.current;
      onSolved({
        result: 'correct',
        errors: 0,
        responseTimeMs: performance.now() - inicio.current,
        speech: { target, phonemes: activity.phonemes ?? [], source, ...metrics, rating },
      });
    },
    [activity.phonemes, onSolved, target],
  );

  /** O microfone percebeu o som, ou alguém tocou em "Eu fiz!". */
  const complete = useCallback(
    (source: SpeechOutcome['source'], metrics: Partial<SpeechMetrics> = {}) => {
      if (resultado.current) return;
      resultado.current = { source, metrics: { ...SEM_MEDIDA, ...metrics } };
      setFase('feito');
      if (!fonoMode) setTimeout(() => enviar(null), doneDelayMs);
    },
    [doneDelayMs, enviar, fonoMode],
  );

  /** Modo fono: o adulto marca como foi (também conclui, se ainda não concluiu). */
  const rate = useCallback(
    (rating: SpeechRating, metrics: Partial<SpeechMetrics> = {}) => {
      if (!resultado.current) resultado.current = { source: 'toque', metrics: { ...SEM_MEDIDA, ...metrics } };
      setFase('feito');
      enviar(rating);
    },
    [enviar],
  );

  return { fase, complete, rate, fonoMode, brilhaFiz };
}
