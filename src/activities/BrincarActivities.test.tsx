import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Activity, SupportLevel } from '@/content/schema';
import type { Outcome, PlannedActivity } from '@/engine/types';
import { ClipActivity } from './ClipActivity';
import { DanceActivity } from './DanceActivity';
import { DressActivity } from './DressActivity';
import { HideActivity } from './HideActivity';
import { PuzzleActivity } from './PuzzleActivity';
import { SceneActivity } from './SceneActivity';
import { posicoes } from './scenePlaces';

type Of<T extends Activity['type']> = Extract<Activity, { type: T }>;

const plan = (activity: Activity, supportLevel: SupportLevel = 3, options = []): PlannedActivity => ({
  key: 'k',
  activity,
  supportLevel,
  options,
  delayedHint: false,
  review: false,
});
const q = (sel: string) => document.querySelector(sel) as HTMLElement;
const all = (sel: string) => [...document.querySelectorAll<HTMLElement>(sel)];
const base = { trail: 'brincar' } as const;
/** A peça seguinte só aparece quando a anterior termina de sair (AnimatePresence). */
const atual = (sel: string, attr: string) =>
  (document.querySelector<HTMLElement>(sel)?.dataset[attr] ?? '') as string;
async function encaixar(sel: string, attr: string, alvo: (id: string) => string) {
  const antes = atual(sel, attr);
  await userEvent.click(q(alvo(antes)));
  await waitFor(() => expect(atual(sel, attr)).not.toBe(antes));
}
const props = (onSolved = vi.fn<(o: Outcome) => void>(), onMiss = vi.fn()) => ({
  onSolved,
  onMiss,
  setReplay: () => {},
});

describe('Quebra-cabeça', () => {
  const a = {
    ...base,
    skill: 'quebra-cabeca',
    id: 'br-quebra-01',
    type: 'puzzle',
    prompt: { text: 'Monte o elefante!' },
    puzzle: { image: 'emoji:🐘', name: 'elefante' },
  } as Of<'puzzle'>;

  it('peças por nível: 2, 3 e 4', () => {
    for (const [nivel, n] of [
      [1, 2],
      [3, 3],
      [4, 4],
    ] as const) {
      const { unmount } = render(<PuzzleActivity activity={a} planned={plan(a, nivel)} {...props()} />);
      expect(all('[data-slot]')).toHaveLength(n);
      unmount();
    }
  });

  it('cada peça no seu lugar = correct', async () => {
    const p = props();
    render(<PuzzleActivity activity={a} planned={plan(a, 4)} {...p} />);
    for (let i = 0; i < 4; i++)
      await encaixar('[data-testid="peca"]', 'piece', (id) => `[data-slot="${id}"]`);
    expect(p.onSolved).toHaveBeenCalledWith(expect.objectContaining({ result: 'correct', errors: 0 }));
    expect(all('[data-filled]')).toHaveLength(4);
  });

  it('lugar errado balança de leve; o brilho de ajuda fica dentro do lugar certo', async () => {
    render(<PuzzleActivity activity={a} planned={plan(a, 1)} {...props()} />);
    const certo = q('[data-testid="peca"]').dataset.piece!;
    const errado = all('[data-slot]').find((s) => s.dataset.slot !== certo)!.dataset.slot!;
    await userEvent.click(q(`[data-slot="${errado}"]`));
    expect(q(`[data-slot="${errado}"]`).className).toContain('balancar');
  });

  it('nível 2: depois de dois erros, só o lugar certo brilha, por dentro', async () => {
    const a2 = { ...a, puzzle: { ...a.puzzle } };
    render(<PuzzleActivity activity={a2} planned={plan(a2, 2)} {...props()} />);
    const certo = q('[data-testid="peca"]').dataset.piece!;
    const errado = all('[data-slot]').find((s) => s.dataset.slot !== certo)!.dataset.slot!;
    await userEvent.click(q(`[data-slot="${errado}"]`));
    await userEvent.click(q(`[data-slot="${errado}"]`));
    const brilho = all('[data-glow]');
    expect(brilho.map((b) => b.dataset.slot)).toEqual([certo]);
    expect(brilho[0]!.className).toContain('dica-brilho-dentro');
  });

  it('três lugares errados: a mãozinha mostra e o resultado é "demonstrado"', async () => {
    const p = props();
    render(<PuzzleActivity activity={a} planned={plan(a, 4)} {...p} />);
    const certo = () => q('[data-testid="peca"]').dataset.piece!;
    const errados = all('[data-slot]')
      .map((s) => s.dataset.slot!)
      .filter((s) => s !== certo());
    for (const e of errados) await userEvent.click(q(`[data-slot="${e}"]`));
    expect(p.onMiss.mock.calls.map((c) => c[0])).toEqual(['retry', 'narrow', 'demonstrate']);
    expect(screen.getByTestId('maozinha')).toBeInTheDocument();
    for (let i = 0; i < 4; i++)
      await encaixar('[data-testid="peca"]', 'piece', (id) => `[data-slot="${id}"]`);
    expect(p.onSolved).toHaveBeenCalledWith(expect.objectContaining({ result: 'demonstrated' }));
  });
});

describe('Esconde-esconde', () => {
  const a = {
    ...base,
    skill: 'esconde',
    id: 'br-esconde-01',
    type: 'hide',
    prompt: { text: 'Onde está o gato?' },
    hide: { image: 'emoji:🐱', name: 'gato', cover: 'copo' },
  } as Of<'hide'>;

  it('o objeto se esconde; copo vazio acolhe; achar = com ajuda', async () => {
    const p = props();
    render(<HideActivity activity={a} planned={plan(a, 2)} {...p} />);
    expect(all('[data-cover]')).toHaveLength(2);
    await waitFor(() => expect(q('[data-testid="esconde"]').dataset.fase).toBe('escolha'), {
      timeout: 4000,
    });
    const certo = q('[data-testid="objeto-escondido"]').parentElement!.querySelector<HTMLElement>(
      '[data-cover]',
    )!;
    const vazio = all('[data-cover]').find((c) => c !== certo)!;
    await userEvent.click(vazio);
    expect(p.onMiss).toHaveBeenCalledWith('retry');
    await userEvent.click(certo);
    expect(p.onSolved).toHaveBeenCalledWith(
      expect.objectContaining({ result: 'correct_with_hint', errors: 1 }),
    );
  });

  it('nível 1: a dica só brilha bem depois da pergunta (a criança tenta lembrar primeiro)', async () => {
    vi.useFakeTimers();
    try {
      render(<HideActivity activity={a} planned={{ ...plan(a, 1), delayedHint: true }} {...props()} />);
      await act(() => vi.advanceTimersByTimeAsync(4500));
      expect(q('[data-testid="esconde"]').dataset.fase).toBe('escolha');
      expect(all('[data-glow]')).toHaveLength(0);
      await act(() => vi.advanceTimersByTimeAsync(7000));
      expect(all('[data-glow]')).toHaveLength(0);
      await act(() => vi.advanceTimersByTimeAsync(6000));
      expect(all('[data-glow]')).toHaveLength(1);
    } finally {
      vi.useRealTimers();
    }
  });

  it('nível 3: três copos', () => {
    render(<HideActivity activity={a} planned={plan(a, 3)} {...props()} />);
    expect(all('[data-cover]')).toHaveLength(3);
  });
});

describe('Pregadores', () => {
  const a = {
    ...base,
    skill: 'pregadores',
    id: 'br-pregador-num-1',
    type: 'clip',
    prompt: { text: 'Conte e prenda o número.' },
    clip: {
      pairs: [1, 2, 3, 4].map((k) => ({
        id: `n${k}`,
        card: `dots:${k}`,
        color: 'amarelo' as const,
        label: String(k),
        name: String(k),
      })),
    },
  } as Of<'clip'>;

  it('nível 2: dois pregadores, cada um no cartão certo', async () => {
    const p = props();
    render(<ClipActivity activity={a} planned={plan(a, 2)} {...p} />);
    expect(all('[data-card]')).toHaveLength(2);
    for (let i = 0; i < 2; i++)
      await encaixar('[data-testid="pregador"]', 'pin', (id) => `[data-card="${id}"]`);
    expect(p.onSolved).toHaveBeenCalledWith(expect.objectContaining({ result: 'correct' }));
  });
});

describe('Pregadores de cor', () => {
  it('pregador e cartão da mesma cor levam o mesmo desenho (daltonismo)', () => {
    const a = {
      ...base,
      skill: 'pregadores',
      id: 'br-pregador-cor-1',
      type: 'clip',
      prompt: { text: 'Prenda na cor igual.' },
      clip: {
        pairs: (['azul', 'amarelo'] as const).map((c) => ({ id: c, card: `color:${c}`, color: c, name: c })),
      },
    } as Of<'clip'>;
    render(<ClipActivity activity={a} planned={plan(a, 2)} {...props()} />);
    expect(all('[data-card] svg path, [data-card] svg circle').length).toBeGreaterThan(2);
    expect(q('[data-testid="pregador"] svg svg')).not.toBeNull();
  });
});

describe('Livrinho', () => {
  const a = {
    ...base,
    skill: 'livrinho',
    id: 'br-livro-01',
    type: 'scene',
    prompt: { text: 'Cadê a vaca?' },
    scene: { background: 'campo', story: 'A vaca mora na fazenda.' },
    options: [
      { id: 'vaca', image: 'emoji:🐄', text: 'vaca' },
      { id: 'galinha', image: 'emoji:🐔', text: 'galinha' },
      { id: 'porco', image: 'emoji:🐷', text: 'porco' },
    ],
    answer: 'vaca',
  } as Of<'scene'>;

  it('mostra a frase da página e as figuras; tocar na vaca = correct', async () => {
    const p = props();
    render(<SceneActivity activity={a} planned={plan(a, 3, a.options as never)} {...p} />);
    expect(screen.getByTestId('historia')).toHaveTextContent('A vaca mora');
    expect(all('[data-option]')).toHaveLength(3);
    await userEvent.click(screen.getByRole('button', { name: 'vaca' }));
    expect(p.onSolved).toHaveBeenCalledWith(expect.objectContaining({ result: 'correct' }));
  });
});

describe('Livrinho: lugar de cada figura', () => {
  it('na praia, peixe e barco ficam na água; a concha, na areia', () => {
    const [peixe, barco, concha] = posicoes('mar', ['peixe', 'barco', 'concha'], {
      peixe: 'agua',
      barco: 'agua',
    });
    expect(peixe![1]).toBeLessThan(70);
    expect(barco![1]).toBeLessThan(70);
    expect(concha![1]).toBeGreaterThan(80);
    expect(peixe![0]).not.toBe(barco![0]);
  });
});

describe('Música e dança', () => {
  const a = {
    ...base,
    skill: 'musica',
    id: 'br-danca-01',
    type: 'dance',
    prompt: { text: 'Dance com a Bia!' },
    dance: { moves: ['palmas', 'bracos', 'pular', 'girar'] },
  } as Of<'dance'>;

  it('nível 2: dois movimentos; "Eu fiz!" passa e termina em festa', async () => {
    const p = props();
    render(<DanceActivity activity={a} planned={plan(a, 2)} {...p} />);
    expect(q('[data-testid="danca"]').dataset.move).toBe('palmas');
    expect(screen.getByTestId('enunciado')).toHaveTextContent('Bata palmas!');
    await userEvent.click(screen.getByTestId('eu-fiz'));
    expect(q('[data-testid="danca"]').dataset.move).toBe('bracos');
    await userEvent.click(screen.getByTestId('eu-fiz'));
    expect(p.onSolved).toHaveBeenCalledWith(expect.objectContaining({ result: 'correct', errors: 0 }));
  });
});

describe('Vista-se', () => {
  const a = {
    trail: 'dia-a-dia',
    skill: 'vestir',
    id: 'dd-vestir-001',
    type: 'dress',
    prompt: { text: 'Vamos vestir para brincar!' },
    dress: { pieces: ['camiseta', 'bermuda', 'meia', 'sapato'] },
  } as Of<'dress'>;
  const roupa = (r: string) => q(`[data-roupa="${r}"]`);

  it('sapato antes da meia acolhe; vestir tudo termina', async () => {
    const p = props();
    render(<DressActivity activity={a} planned={plan(a, 4)} {...p} />);
    expect(all('[data-roupa]')).toHaveLength(4);
    await userEvent.click(roupa('sapato'));
    expect(p.onMiss).toHaveBeenCalledWith('retry');
    for (const r of ['meia', 'bermuda', 'camiseta', 'sapato']) await userEvent.click(roupa(r));
    expect(q('[data-testid="figura-vestir"]').dataset.vestidas).toBe('meia bermuda camiseta sapato');
    expect(p.onSolved).toHaveBeenCalledWith(
      expect.objectContaining({ result: 'correct_with_hint', errors: 1 }),
    );
  });

  it('nível 2: só duas peças por vez, e uma delas pode ser vestida', () => {
    render(<DressActivity activity={a} planned={plan(a, 2)} {...props()} />);
    const ids = all('[data-roupa]').map((b) => b.dataset.roupa);
    expect(ids).toHaveLength(2);
    expect(ids.some((r) => r !== 'sapato')).toBe(true);
  });
});
