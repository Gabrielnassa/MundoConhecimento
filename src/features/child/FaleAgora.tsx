import { motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { SpeakControls } from '@/activities/SpeakControls';
import { SyllableBubbles } from '@/activities/SyllableBubbles';
import type { SpeechMetrics, TurnPhase } from '@/activities/useSpeechTurn';
import { useUtteranceListen } from '@/activities/useUtteranceListen';
import { FALA } from '@/audio/phrases';
import { nameSpeech } from '@/audio/recordings';
import { sfx } from '@/audio/sfx';
import { voice } from '@/audio/voice';
import { BigButton } from '@/components/child/BigButton';
import { Picture } from '@/components/pictures/Picture';
import { fonemaInicial, type AlvoFala } from '@/content/falaAlvo';
import type { SpeechOutcome, SpeechRating } from '@/engine/types';

/** Sem microfone: segue sozinho depois disto, se ninguém tocar (sem contagem na tela). */
export const ESPERA_TOQUE_MS = 9000;
/** Com microfone: espera a fala até isto; sem som, segue sem registrar nada. */
export const ESPERA_MIC_MS = 7000;
/** A criança começou a falar (ou a tocar as bolinhas) quando o tempo acabou: espera ela terminar. */
const ESPERA_FIM_FALA_MS = 8000;
const MODELO_MAX_MS = 5000;
const SEM_MEDIDA: SpeechMetrics = { soundMs: null, longestMs: null, voicedMs: null, bursts: null };

type Props = {
  alvo: AlvoFala;
  fonoMode: boolean;
  /** Devolve a tentativa (ou null: ninguém falou nem tocou, nada é guardado). */
  onDone: (speech: SpeechOutcome | null) => void;
};

/**
 * "Agora fale!": depois do acerto nos outros lugares, a criança é convidada
 * a dizer a palavra ("Gato!"), em pedacinhos: cada sílaba é uma bolinha que
 * ela toca enquanto fala (ou que o microfone acende, no aparelho). Nunca
 * bloqueia: sem fala nem toque, segue sozinho.
 */
export function FaleAgora({ alvo, fonoMode, onDone }: Props) {
  const [fase, setFase] = useState<TurnPhase>('modelo');
  const [brilha, setBrilha] = useState(false);
  const resultado = useRef<{ source: SpeechOutcome['source']; metrics: SpeechMetrics } | null>(null);
  const fechado = useRef(false);
  const falando = useRef(false);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  });

  const fechar = useCallback(
    (rating: SpeechRating | null) => {
      if (fechado.current) return;
      fechado.current = true;
      const r = resultado.current;
      if (!r && !rating) return onDoneRef.current(null);
      const f = fonemaInicial(alvo.texto);
      onDoneRef.current({
        target: alvo.texto,
        phonemes: f ? [f] : [],
        source: r?.source ?? 'toque',
        ...(r?.metrics ?? SEM_MEDIDA),
        rating,
      });
    },
    [alvo.texto],
  );

  const complete = useCallback(
    (source: SpeechOutcome['source'], metrics: Partial<SpeechMetrics> = {}) => {
      if (resultado.current || fechado.current) return;
      resultado.current = { source, metrics: { ...SEM_MEDIDA, ...metrics } };
      setFase('feito');
      sfx.play('estrela');
      if (!fonoMode) setTimeout(() => fechar(null), 1100);
    },
    [fechar, fonoMode],
  );

  const ouvir = useUtteranceListen({
    active: fase === 'vez',
    onDone: useCallback((m: Partial<SpeechMetrics>) => complete('microfone', m), [complete]),
    maxMs: 4000,
  });
  useEffect(() => {
    if (ouvir.bursts > 0) falando.current = true;
  }, [ouvir.bursts]);

  // Modelo: "Agora fale comigo! Gato!" e então a vez da criança.
  useEffect(() => {
    let vivo = true;
    const limite = new Promise<void>((r) => setTimeout(r, MODELO_MAX_MS));
    void Promise.race([voice.sequence([FALA.agoraFale, nameSpeech(alvo.texto)]), limite]).then(() => {
      if (!vivo) return;
      setFase((f) => (f === 'modelo' ? 'vez' : f));
      void voice.speak(FALA.faleToque);
    });
    return () => {
      vivo = false;
    };
  }, [alvo.texto]);

  // Sem fala, segue sozinho (fora do modo fono, em que o adulto decide).
  useEffect(() => {
    if (fase !== 'vez') return;
    const brilho = setTimeout(() => setBrilha(true), 3000);
    if (fonoMode) return () => clearTimeout(brilho);
    let fim: ReturnType<typeof setTimeout> | undefined;
    const espera = setTimeout(
      () => {
        if (falando.current) fim = setTimeout(() => fechar(null), ESPERA_FIM_FALA_MS);
        else fechar(null);
      },
      ouvir.usable ? ESPERA_MIC_MS : ESPERA_TOQUE_MS,
    );
    return () => {
      clearTimeout(brilho);
      clearTimeout(espera);
      if (fim) clearTimeout(fim);
    };
  }, [fase, fonoMode, fechar, ouvir.usable]);

  return (
    <motion.div
      className="absolute inset-0 z-30 flex flex-col items-center justify-center-safe gap-4 overflow-y-auto bg-fundo p-4"
      data-testid="fale-agora"
      data-fase={fase}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <p className="font-titulo text-[1.1em] font-semibold">
        <span aria-hidden="true">🗣️</span> {FALA.agoraFale.text}
      </p>
      <motion.div
        className="flex flex-col items-center gap-2 rounded-bolha border-4 border-borda bg-cartao px-8 py-4"
        animate={fase === 'feito' ? { scale: [1, 1.12, 1] } : { scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        {alvo.imagem && <Picture src={alvo.imagem} className="h-36 w-36" />}
        <p className="font-titulo text-[1.6em] leading-tight font-bold" data-testid="fale-alvo">
          {alvo.texto.charAt(0).toUpperCase() + alvo.texto.slice(1)}
        </p>
      </motion.div>
      <SyllableBubbles
        texto={alvo.texto.charAt(0).toUpperCase() + alvo.texto.slice(1)}
        fase={fase}
        bursts={ouvir.bursts}
        onCompleta={() => complete('toque', { bursts: ouvir.bursts || null })}
        onToque={() => {
          falando.current = true;
        }}
      />
      {fase === 'vez' && (
        <p className="text-[0.9em] font-semibold text-tinta-suave">
          <span aria-hidden="true">👆</span> {FALA.faleToque.text}
        </p>
      )}
      <SpeakControls
        fase={fase}
        ouvindo={ouvir.ouvindo}
        nivel={ouvir.nivel}
        fonoMode={fonoMode}
        brilhaFiz={brilha}
        onFiz={() => complete('toque')}
        onRate={(r) => fechar(r)}
        semFiz
        notasJa
      />
      {fase !== 'feito' && (
        <BigButton tom="neutro" falar={FALA.pular} onClick={() => fechar(null)} data-testid="fale-depois">
          {FALA.pular.text} <span aria-hidden="true">▶</span>
        </BigButton>
      )}
    </motion.div>
  );
}
