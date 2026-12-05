import type { ComponentType } from 'react';
import type { ActivityType } from '@/content/schema';
import { BlowActivity } from './BlowActivity';
import { BodyTapActivity } from './BodyTapActivity';
import { ChooseActivity } from './ChooseActivity';
import { ClipActivity } from './ClipActivity';
import { CountTapActivity } from './CountTapActivity';
import { DanceActivity } from './DanceActivity';
import { DragDropActivity } from './DragDropActivity';
import { DressActivity } from './DressActivity';
import { FreeTapActivity } from './FreeTapActivity';
import { HideActivity } from './HideActivity';
import { MemoryActivity } from './MemoryActivity';
import { MouthActivity } from './MouthActivity';
import { PhraseActivity } from './PhraseActivity';
import { PuzzleActivity } from './PuzzleActivity';
import { SayWordActivity } from './SayWordActivity';
import { SceneActivity } from './SceneActivity';
import { SequenceActivity } from './SequenceActivity';
import { SortActivity } from './SortActivity';
import { SoundActivity } from './SoundActivity';
import { SyllablesActivity } from './SyllablesActivity';
import { TraceActivity } from './trace/TraceActivity';
import type { ActivityProps } from './types';

/**
 * Renderizador genérico: escolhe o componente pelo `type` da atividade.
 * Novos tipos entram só neste registro (REGISTRY).
 */
const REGISTRY: Partial<Record<ActivityType, ComponentType<ActivityProps>>> = {
  'choose-image': ChooseActivity as ComponentType<ActivityProps>,
  match: ChooseActivity as ComponentType<ActivityProps>,
  emotion: ChooseActivity as ComponentType<ActivityProps>,
  'word-read': ChooseActivity as ComponentType<ActivityProps>,
  'count-tap': CountTapActivity as ComponentType<ActivityProps>,
  trace: TraceActivity as ComponentType<ActivityProps>,
  'drag-drop': DragDropActivity as ComponentType<ActivityProps>,
  sequence: SequenceActivity as ComponentType<ActivityProps>,
  'free-tap': FreeTapActivity as ComponentType<ActivityProps>,
  'say-word': SayWordActivity as ComponentType<ActivityProps>,
  sort: SortActivity as ComponentType<ActivityProps>,
  memory: MemoryActivity as ComponentType<ActivityProps>,
  'body-tap': BodyTapActivity as ComponentType<ActivityProps>,
  puzzle: PuzzleActivity as ComponentType<ActivityProps>,
  hide: HideActivity as ComponentType<ActivityProps>,
  clip: ClipActivity as ComponentType<ActivityProps>,
  scene: SceneActivity as ComponentType<ActivityProps>,
  dance: DanceActivity as ComponentType<ActivityProps>,
  dress: DressActivity as ComponentType<ActivityProps>,
  mouth: MouthActivity as ComponentType<ActivityProps>,
  blow: BlowActivity as ComponentType<ActivityProps>,
  sound: SoundActivity as ComponentType<ActivityProps>,
  syllables: SyllablesActivity as ComponentType<ActivityProps>,
  phrase: PhraseActivity as ComponentType<ActivityProps>,
};

export function ActivityRenderer(props: ActivityProps) {
  const Comp = REGISTRY[props.activity.type];
  if (!Comp) {
    return <p className="p-8 text-center">Esta brincadeira chega em breve!</p>;
  }
  return <Comp {...props} />;
}
