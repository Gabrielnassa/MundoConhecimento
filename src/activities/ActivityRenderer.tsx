import type { ComponentType } from 'react';
import type { ActivityType } from '@/content/schema';
import { ChooseActivity } from './ChooseActivity';
import { CountTapActivity } from './CountTapActivity';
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
};

export function ActivityRenderer(props: ActivityProps) {
  const Comp = REGISTRY[props.activity.type];
  if (!Comp) {
    return <p className="p-8 text-center">Esta brincadeira chega em breve!</p>;
  }
  return <Comp {...props} />;
}
