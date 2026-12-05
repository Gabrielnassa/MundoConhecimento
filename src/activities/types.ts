import type { Activity, ActivityType } from '@/content/schema';
import type { ErrorStage, Outcome, PlannedActivity } from '@/engine/types';

export type ActivityProps<T extends ActivityType = ActivityType> = {
  activity: Extract<Activity, { type: T }>;
  planned: PlannedActivity;
  /** A criança acertou: a sessão comemora e avança. */
  onSolved: (outcome: Outcome) => void;
  /** A criança errou: a sessão mostra o mascote "hmm". */
  onMiss: (stage: ErrorStage) => void;
  /** Registra o que o botão "Ouvir de novo" faz nesta atividade. */
  setReplay: (fn: () => void) => void;
};
