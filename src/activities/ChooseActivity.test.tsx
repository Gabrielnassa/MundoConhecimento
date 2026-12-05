import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Activity } from '@/content/schema';
import type { Outcome, PlannedActivity } from '@/engine/types';
import { ChooseActivity } from './ChooseActivity';
import { CountTapActivity } from './CountTapActivity';

const activity = {
  id: 'pp-cores-001',
  trail: 'primeiros-passos',
  skill: 'cores',
  type: 'choose-image',
  prompt: { text: 'Toque no vermelho.' },
  options: [
    { id: 'vermelho', image: 'color:vermelho' },
    { id: 'azul', image: 'color:azul' },
    { id: 'verde', image: 'color:verde' },
  ],
  answer: 'vermelho',
} as Extract<Activity, { type: 'choose-image' }>;

function planned(level: 1 | 2 | 3 | 4, delayedHint = false): PlannedActivity {
  return { key: 'k', activity, supportLevel: level, options: activity.options, delayedHint, review: false };
}

function setup(p = planned(3)) {
  const onSolved = vi.fn<(o: Outcome) => void>();
  const onMiss = vi.fn();
  render(
    <ChooseActivity
      activity={activity}
      planned={p}
      onSolved={onSolved}
      onMiss={onMiss}
      setReplay={() => {}}
    />,
  );
  const opt = (id: string) => document.querySelector(`[data-option="${id}"]`) as HTMLButtonElement;
  return { onSolved, onMiss, opt };
}

describe('atividade de escolha', () => {
  it('mostra o enunciado em texto (para quem tem perda auditiva)', () => {
    setup();
    expect(screen.getByTestId('enunciado')).toHaveTextContent('Toque no vermelho.');
  });

  it('acerto de primeira = correct, 0 erros', async () => {
    const { onSolved, opt } = setup();
    await userEvent.click(opt('vermelho'));
    expect(onSolved).toHaveBeenCalledWith(expect.objectContaining({ result: 'correct', errors: 0 }));
  });

  it('1º erro: acolhe (sem apagar opção); 2º: apaga a tocada e a certa brilha; 3º: mãozinha', async () => {
    const { onSolved, onMiss, opt } = setup();
    await userEvent.click(opt('azul'));
    expect(onMiss).toHaveBeenLastCalledWith('retry');
    expect(opt('azul')).not.toBeDisabled();

    await userEvent.click(opt('azul'));
    expect(onMiss).toHaveBeenLastCalledWith('narrow');
    expect(opt('azul')).toBeDisabled();
    expect(opt('vermelho')).toHaveAttribute('data-glow', 'true');

    await userEvent.click(opt('verde'));
    expect(onMiss).toHaveBeenLastCalledWith('demonstrate');
    expect(opt('verde')).toBeDisabled();
    expect(await screen.findByTestId('maozinha')).toBeInTheDocument();

    await userEvent.click(opt('vermelho'));
    expect(onSolved).toHaveBeenCalledWith(expect.objectContaining({ result: 'demonstrated', errors: 3 }));
  });

  it('acerto após 1 erro = correct_with_hint', async () => {
    const { onSolved, opt } = setup();
    await userEvent.click(opt('azul'));
    await userEvent.click(opt('vermelho'));
    expect(onSolved).toHaveBeenCalledWith(
      expect.objectContaining({ result: 'correct_with_hint', errors: 1 }),
    );
  });

  it('nível 1: a certa brilha se a criança esperar, e conta como ajuda', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { onSolved, opt } = setup(planned(1, true));
    expect(opt('vermelho')).not.toHaveAttribute('data-glow');
    await act(async () => {
      vi.advanceTimersByTime(6500);
    });
    expect(opt('vermelho')).toHaveAttribute('data-glow', 'true');
    await act(async () => {
      opt('vermelho').click();
    });
    expect(onSolved).toHaveBeenCalledWith(
      expect.objectContaining({ result: 'correct_with_hint', errors: 0 }),
    );
    vi.useRealTimers();
  });

  it('nunca mostra "errado" nem X', async () => {
    const { opt } = setup();
    await userEvent.click(opt('azul'));
    await userEvent.click(opt('azul'));
    expect(document.body.textContent?.toLowerCase()).not.toMatch(/errad|❌|✖/);
  });
});

describe('contar e tocar', () => {
  const count = {
    id: 'nu-contar-001',
    trail: 'numeros',
    skill: 'contar-ate-5',
    type: 'count-tap',
    prompt: { text: 'Quantas maçãs?' },
    count: { image: 'emoji:🍎', quantity: 3 },
    options: [
      { id: 'n3', text: '3' },
      { id: 'n1', text: '1' },
    ],
    answer: 'n3',
  } as Extract<Activity, { type: 'count-tap' }>;

  it('cada toque conta um objeto, em ordem', async () => {
    const onSolved = vi.fn();
    render(
      <CountTapActivity
        activity={count}
        planned={{
          key: 'k',
          activity: count,
          supportLevel: 2,
          options: count.options,
          delayedHint: false,
          review: false,
        }}
        onSolved={onSolved}
        onMiss={() => {}}
        setReplay={() => {}}
      />,
    );
    const objs = document.querySelectorAll<HTMLButtonElement>('[data-objeto]');
    expect(objs).toHaveLength(3);
    await userEvent.click(objs[2]!);
    await userEvent.click(objs[0]!);
    expect(objs[2]).toHaveAttribute('aria-label', 'contado 1');
    expect(objs[0]).toHaveAttribute('aria-label', 'contado 2');
    await userEvent.click(document.querySelector('[data-option="n3"]')!);
    expect(onSolved).toHaveBeenCalledWith(expect.objectContaining({ result: 'correct' }));
  });
});
