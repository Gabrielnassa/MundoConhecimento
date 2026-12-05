import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Activity } from '@/content/schema';
import type { Outcome, PlannedActivity } from '@/engine/types';
import { DragDropActivity } from './DragDropActivity';
import { FreeTapActivity } from './FreeTapActivity';
import { SequenceActivity } from './SequenceActivity';
import { TraceActivity } from './trace/TraceActivity';

function plan(
  activity: Activity,
  options = 'options' in activity ? (activity.options ?? []) : [],
): PlannedActivity {
  return { key: 'k', activity, supportLevel: 3, options, delayedHint: false, review: false };
}

const opt = (id: string) => document.querySelector(`[data-option="${id}"]`) as HTMLButtonElement;

describe('sequência (só toques)', () => {
  const seq = {
    id: 'dd-rotina-001',
    trail: 'dia-a-dia',
    skill: 'rotina',
    type: 'sequence',
    prompt: { text: 'O que vem primeiro?' },
    options: [
      { id: 'acordar', image: 'emoji:🛏️', text: 'acordar' },
      { id: 'escovar', image: 'emoji:🪥', text: 'escovar' },
      { id: 'cafe', image: 'emoji:☕', text: 'café' },
    ],
    answer: ['acordar', 'escovar', 'cafe'],
  } as Extract<Activity, { type: 'sequence' }>;

  it('na ordem certa = correct', async () => {
    const onSolved = vi.fn<(o: Outcome) => void>();
    render(
      <SequenceActivity
        activity={seq}
        planned={plan(seq)}
        onSolved={onSolved}
        onMiss={vi.fn()}
        setReplay={() => {}}
      />,
    );
    await userEvent.click(opt('acordar'));
    expect(onSolved).not.toHaveBeenCalled();
    await userEvent.click(opt('escovar'));
    await userEvent.click(opt('cafe'));
    expect(onSolved).toHaveBeenCalledWith(expect.objectContaining({ result: 'correct', errors: 0 }));
  });

  it('erro acolhe e a cena colocada some da lista', async () => {
    const onSolved = vi.fn<(o: Outcome) => void>();
    const onMiss = vi.fn();
    render(
      <SequenceActivity
        activity={seq}
        planned={plan(seq)}
        onSolved={onSolved}
        onMiss={onMiss}
        setReplay={() => {}}
      />,
    );
    await userEvent.click(opt('cafe'));
    expect(onMiss).toHaveBeenLastCalledWith('retry');
    await userEvent.click(opt('acordar'));
    expect(opt('acordar')).toBeNull();
    await userEvent.click(opt('escovar'));
    await userEvent.click(opt('cafe'));
    expect(onSolved).toHaveBeenCalledWith(
      expect.objectContaining({ result: 'correct_with_hint', errors: 1 }),
    );
  });

  it('nível baixo usa só as 2 primeiras cenas', async () => {
    const onSolved = vi.fn<(o: Outcome) => void>();
    const two = seq.options.slice(0, 2);
    render(
      <SequenceActivity
        activity={seq}
        planned={{ ...plan(seq, two), supportLevel: 2 }}
        onSolved={onSolved}
        onMiss={vi.fn()}
        setReplay={() => {}}
      />,
    );
    expect(document.querySelectorAll('[data-slot]')).toHaveLength(2);
    await userEvent.click(opt('acordar'));
    await userEvent.click(opt('escovar'));
    expect(onSolved).toHaveBeenCalledWith(expect.objectContaining({ result: 'correct' }));
  });
});

describe('arrastar e encaixar (tocar também vale)', () => {
  const dd = {
    id: 'dd-higiene-005',
    trail: 'dia-a-dia',
    skill: 'higiene',
    type: 'drag-drop',
    prompt: { text: 'Jogue o papel no lixo.' },
    options: [
      { id: 'papel', image: 'emoji:🧻' },
      { id: 'urso', image: 'emoji:🧸' },
    ],
    answer: 'papel',
    target: { image: 'emoji:🗑️', text: 'lixo' },
  } as Extract<Activity, { type: 'drag-drop' }>;

  it('tocar no objeto certo encaixa', async () => {
    const onSolved = vi.fn<(o: Outcome) => void>();
    render(
      <DragDropActivity
        activity={dd}
        planned={plan(dd)}
        onSolved={onSolved}
        onMiss={vi.fn()}
        setReplay={() => {}}
      />,
    );
    await userEvent.click(opt('papel'));
    expect(onSolved).toHaveBeenCalledWith(expect.objectContaining({ result: 'correct', errors: 0 }));
  });

  it('tocar no errado acolhe (1º erro)', async () => {
    const onMiss = vi.fn();
    render(
      <DragDropActivity
        activity={dd}
        planned={plan(dd)}
        onSolved={vi.fn()}
        onMiss={onMiss}
        setReplay={() => {}}
      />,
    );
    await userEvent.click(opt('urso'));
    expect(onMiss).toHaveBeenLastCalledWith('retry');
    expect(screen.queryByText(/errado/i)).toBeNull();
  });
});

describe('toque livre', () => {
  const ft = {
    id: 'pp-toque-001',
    trail: 'primeiros-passos',
    skill: 'toque-livre',
    type: 'free-tap',
    prompt: { text: 'Toque na tela!' },
    freeTap: { images: ['emoji:⭐'], taps: 3 },
  } as Extract<Activity, { type: 'free-tap' }>;

  it('depois dos toques pedidos, sempre termina com acerto', async () => {
    const onSolved = vi.fn<(o: Outcome) => void>();
    render(
      <FreeTapActivity
        activity={ft}
        planned={plan(ft)}
        onSolved={onSolved}
        onMiss={vi.fn()}
        setReplay={() => {}}
      />,
    );
    const area = screen.getByTestId('area-toque');
    for (let i = 0; i < 3; i++) fireEvent.pointerDown(area, { clientX: 10 * i, clientY: 10 });
    await waitFor(() =>
      expect(onSolved).toHaveBeenCalledWith(expect.objectContaining({ result: 'correct' })),
    );
  });
});

describe('traçar', () => {
  const tr = {
    id: 'le-tracar-001',
    trail: 'letras',
    skill: 'tracar-vogais',
    type: 'trace',
    prompt: { text: 'Vamos traçar o A!' },
    trace: { glyph: 'A' },
  } as Extract<Activity, { type: 'trace' }>;

  it('mostra o trilho, o enunciado e a escolha de cor', async () => {
    render(
      <TraceActivity
        activity={tr}
        planned={plan(tr)}
        onSolved={vi.fn()}
        onMiss={vi.fn()}
        setReplay={() => {}}
      />,
    );
    expect(screen.getByTestId('tracado')).toHaveAttribute('data-traco', '0');
    expect(screen.getByTestId('enunciado')).toHaveTextContent('traçar o A');
    const cores = screen.getAllByRole('radio');
    expect(cores.length).toBeGreaterThanOrEqual(6);
    await userEvent.click(cores[2]!);
    expect(cores[2]).toHaveAttribute('aria-checked', 'true');
  });
});
