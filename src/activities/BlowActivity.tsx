import { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { BlowToySvg } from '@/components/pictures/SpeechToys';
import { BLOW_MS_BY_LEVEL } from '@/engine/speech';
import { ActivityFrame } from './ActivityFrame';
import { promptPhrase } from './prompt';
import { SpeakControls } from './SpeakControls';
import type { ActivityProps } from './types';

/** Espera da vez da criança até o brinquedo andar sozinho, e quanto tempo leva para chegar. */
const ESPERA_SOZINHO_MS = 2000;
const ANDA_MS = 2500;
import { useSpeechTurn } from './useSpeechTurn';
import { useSustainListen } from './useSustainListen';

/**
 * Soprar (controle do ar, base da fala): o sopro apaga a vela, leva o barco,
 * faz bolhas, gira o catavento ou sobe a pena. O microfone percebe o sopro
 * no aparelho (nada é gravado); sem microfone, a criança sopra e toca em
 * "Eu fiz!". O progresso soma e nunca volta para trás.
 * Pedido do usuário: 2 s depois da vez da criança, o brinquedo anda sozinho
 * (o barquinho vai até a ilha) e a festa vem, com ou sem microfone.
 */
export function BlowActivity({ activity, planned, onSolved, setReplay }: ActivityProps<'blow'>) {
  const reduce = useReducedMotion() ?? false;
  const intro = useMemo(() => [promptPhrase(activity)], [activity]);
  const turn = useSpeechTurn({
    activity,
    onSolved,
    setReplay,
    intro,
    target: activity.blow.toy,
    doneDelayMs: 1300,
  });
  const feito = turn.fase === 'feito';
  const ouvir = useSustainListen({
    targetMs: BLOW_MS_BY_LEVEL[planned.supportLevel],
    accept: 'sopro',
    active: !feito,
    onDone: (m) => turn.complete('microfone', m),
  });
  const auto = useAndaSozinho(turn.fase === 'vez', () => turn.complete('toque', ouvir.medidas()));
  const progress = feito ? 1 : Math.max(ouvir.progress, auto);

  return (
    <ActivityFrame text={activity.prompt.text}>
      <div
        className="flex w-full flex-col items-center gap-4"
        data-testid="sopro"
        data-feito={feito || undefined}
      >
        <div className="h-[clamp(9rem,34dvh,17rem)] w-full max-w-xl">
          <BlowToySvg
            toy={activity.blow.toy}
            progress={progress}
            level={ouvir.level}
            done={feito}
            reduce={reduce}
          />
        </div>
        <SpeakControls
          fase={turn.fase}
          ouvindo={ouvir.ouvindo}
          nivel={ouvir.level}
          fonoMode={turn.fonoMode}
          brilhaFiz={turn.brilhaFiz}
          onFiz={() => turn.complete('toque', ouvir.medidas())}
          onRate={(r) => turn.rate(r, ouvir.medidas())}
        />
      </div>
    </ActivityFrame>
  );
}

/** Depois de esperar, sobe de 0 a 1 sozinho e então chama `onFim`. */
function useAndaSozinho(ativo: boolean, onFim: () => void) {
  const [valor, setValor] = useState(0);
  const fim = useRef(onFim);
  useEffect(() => {
    fim.current = onFim;
  });
  useEffect(() => {
    if (!ativo) return;
    let raf = 0;
    let comeco = 0;
    const passo = (t: number) => {
      if (!comeco) comeco = t;
      const v = Math.min(1, (t - comeco) / ANDA_MS);
      setValor(v);
      if (v < 1) raf = requestAnimationFrame(passo);
      else fim.current();
    };
    const espera = setTimeout(() => {
      raf = requestAnimationFrame(passo);
    }, ESPERA_SOZINHO_MS);
    return () => {
      clearTimeout(espera);
      cancelAnimationFrame(raf);
    };
  }, [ativo]);
  return valor;
}
