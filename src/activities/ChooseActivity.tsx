import { useEffect } from 'react';
import { ActivityFrame } from './ActivityFrame';
import { OptionCard } from './OptionCard';
import { optionGridClass } from './optionGrid';
import { speakPrompt } from './prompt';
import type { ActivityProps } from './types';
import { useChoiceFeedback } from './useChoiceFeedback';

/**
 * Atividades de escolha: `choose-image` (escolher a imagem certa), `match`
 * (associar igual com igual — a referência aparece grande no enunciado),
 * `emotion` (rostos) e `word-read` (leitura global: imagem → palavra).
 */
export function ChooseActivity({
  activity,
  planned,
  onSolved,
  onMiss,
  setReplay,
}: ActivityProps<'choose-image' | 'match' | 'emotion' | 'word-read'>) {
  const fb = useChoiceFeedback({ planned, onSolved, onMiss, answer: activity.answer });

  useEffect(() => {
    setReplay(() => void speakPrompt(activity));
    void speakPrompt(activity);
  }, [activity, setReplay]);

  return (
    <ActivityFrame text={activity.prompt.text} image={activity.prompt.image}>
      <div className={optionGridClass(planned.options.length)} role="group" aria-label="Respostas">
        {planned.options.map((o) => (
          <OptionCard
            key={o.id}
            option={o}
            state={fb.stateFor(o.id)}
            onChoose={fb.choose}
            wordOnly={activity.type === 'word-read'}
          />
        ))}
      </div>
    </ActivityFrame>
  );
}
