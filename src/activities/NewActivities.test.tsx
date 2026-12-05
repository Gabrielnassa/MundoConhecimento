import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Activity, SupportLevel } from '@/content/schema';
import type { Outcome, PlannedActivity } from '@/engine/types';
import { BodyTapActivity } from './BodyTapActivity';
import { MemoryActivity } from './MemoryActivity';
import { SayWordActivity } from './SayWordActivity';
import { SortActivity } from './SortActivity';

const plan = (activity: Activity, supportLevel: SupportLevel = 3): PlannedActivity => ({
  key: 'k',
  activity,
  supportLevel,
  options: [],
  delayedHint: false,
  review: false,
});
const q = (sel: string) => document.querySelector(sel) as HTMLButtonElement;
const base = { trail: 'nomes', skill: 'nomes-bichos' } as const;

describe('Fale comigo', () => {
  const a = {
    ...base,
    id: 'no-bichos-gato-fale',
    type: 'say-word',
    prompt: { text: 'Fale comigo: gato!', image: 'emoji:🐱' },
    say: { word: 'gato', syllables: ['ga', 'to'], audio: 'palavras/gato.mp3' },
  } as Extract<Activity, { type: 'say-word' }>;

  it('mostra a palavra em bolinhas de sílaba; falar tocando cada uma termina em festa', async () => {
    const onSolved = vi.fn<(o: Outcome) => void>();
    render(
      <SayWordActivity
        activity={a}
        planned={plan(a)}
        onSolved={onSolved}
        onMiss={vi.fn()}
        setReplay={() => {}}
      />,
    );
    const bolinhas = () => [...document.querySelectorAll<HTMLButtonElement>('[data-bolinha]')];
    expect(bolinhas().map((b) => b.textContent)).toEqual(['ga', 'to']);
    expect(screen.queryByTestId('eu-falei')).toBeNull();
    await waitFor(() => expect(bolinhas()[0]!.disabled).toBe(false));
    await userEvent.click(bolinhas()[0]!);
    expect(onSolved).not.toHaveBeenCalled();
    expect(screen.getByTestId('bolinhas').dataset.acesas).toBe('1');
    await userEvent.click(bolinhas()[1]!);
    await waitFor(() =>
      expect(onSolved).toHaveBeenCalledWith(
        expect.objectContaining({
          result: 'correct',
          errors: 0,
          speech: expect.objectContaining({ target: 'gato', source: 'toque', rating: null }),
        }),
      ),
    );
  });
});

describe('Separar', () => {
  const a = {
    ...base,
    id: 'no-bichos-separar',
    type: 'sort',
    prompt: { text: 'Bicho ou comida?' },
    sort: {
      groups: [
        { id: 'bichos', label: 'Bichos', image: 'emoji:🐾' },
        { id: 'comidas', label: 'Comidas', image: 'emoji:🍽️' },
      ],
      items: [
        { id: 'gato', image: 'emoji:🐱', text: 'gato', group: 'bichos' },
        { id: 'uva', image: 'emoji:🍇', text: 'uva', group: 'comidas' },
        { id: 'pato', image: 'emoji:🦆', text: 'pato', group: 'bichos' },
        { id: 'pao', image: 'emoji:🍞', text: 'pão', group: 'comidas' },
      ],
    },
  } as Extract<Activity, { type: 'sort' }>;

  const atual = () => q('[data-testid="objeto-separar"]').dataset.item!;
  const cesta = (id: string) => q(`[data-group="${id}"]`);
  const grupoDe = (id: string) => a.sort.items.find((i) => i.id === id)!.group;

  it('nível 1–2 usa 2 objetos; tudo certo = correct', async () => {
    const onSolved = vi.fn<(o: Outcome) => void>();
    render(
      <SortActivity
        activity={a}
        planned={plan(a, 2)}
        onSolved={onSolved}
        onMiss={vi.fn()}
        setReplay={() => {}}
      />,
    );
    await userEvent.click(cesta(grupoDe(atual())));
    await waitFor(() => expect(atual()).toBe('uva'));
    await userEvent.click(cesta(grupoDe(atual())));
    expect(onSolved).toHaveBeenCalledWith(expect.objectContaining({ result: 'correct', errors: 0 }));
  });

  it('erro acolhe; no 2º só sobra a cesta certa, brilhando', async () => {
    const onSolved = vi.fn<(o: Outcome) => void>();
    const onMiss = vi.fn();
    render(
      <SortActivity
        activity={a}
        planned={plan(a, 4)}
        onSolved={onSolved}
        onMiss={onMiss}
        setReplay={() => {}}
      />,
    );
    await userEvent.click(cesta('comidas'));
    expect(onMiss).toHaveBeenLastCalledWith('retry');
    await userEvent.click(cesta('comidas'));
    expect(onMiss).toHaveBeenLastCalledWith('narrow');
    expect(cesta('comidas').disabled).toBe(true);
    expect(cesta('bichos').dataset.glow).toBe('true');
    await userEvent.click(cesta('bichos'));
    expect(onSolved).not.toHaveBeenCalled();
  });
});

describe('Jogo da memória', () => {
  const a = {
    ...base,
    id: 'no-bichos-memoria',
    type: 'memory',
    prompt: { text: 'Ache os pares!' },
    memory: {
      cards: [
        { id: 'gato', image: 'emoji:🐱', text: 'gato' },
        { id: 'pato', image: 'emoji:🦆', text: 'pato' },
        { id: 'vaca', image: 'emoji:🐮', text: 'vaca' },
      ],
    },
  } as Extract<Activity, { type: 'memory' }>;

  it('começa com as cartas abertas, vira e termina quando acha todos os pares', async () => {
    const onSolved = vi.fn<(o: Outcome) => void>();
    render(
      <MemoryActivity
        activity={a}
        planned={plan(a, 2)}
        onSolved={onSolved}
        onMiss={vi.fn()}
        setReplay={() => {}}
      />,
    );
    const cartas = () => [...document.querySelectorAll<HTMLButtonElement>('[data-card]')];
    expect(cartas()).toHaveLength(4); // nível 2: 2 pares
    expect(cartas().every((c) => c.dataset.up)).toBe(true);
    await waitFor(() => expect(cartas().some((c) => c.dataset.up)).toBe(false), { timeout: 4000 });
    for (const id of ['gato', 'pato']) {
      const [x, y] = cartas().filter((c) => c.dataset.card === id);
      await userEvent.click(x!);
      await userEvent.click(y!);
    }
    await waitFor(() =>
      expect(onSolved).toHaveBeenCalledWith(expect.objectContaining({ result: 'correct' })),
    );
  });
});

describe('Esquema corporal', () => {
  const a = {
    trail: 'dia-a-dia',
    skill: 'partes-corpo',
    id: 'dd-corpo-toque-nariz',
    type: 'body-tap',
    prompt: { text: 'Toque no nariz.' },
    body: { view: 'rosto' },
    answer: 'nariz',
  } as Extract<Activity, { type: 'body-tap' }>;

  it('nível 1–2 marca só 2 partes; tocar no nariz = correct', async () => {
    const onSolved = vi.fn<(o: Outcome) => void>();
    render(
      <BodyTapActivity
        activity={a}
        planned={plan(a, 2)}
        onSolved={onSolved}
        onMiss={vi.fn()}
        setReplay={() => {}}
      />,
    );
    const partes = new Set(
      [...document.querySelectorAll<HTMLElement>('[data-part]')].map((b) => b.dataset.part),
    );
    expect(partes).toEqual(new Set(['nariz', 'boca']));
    await userEvent.click(screen.getByRole('button', { name: 'nariz' }));
    expect(onSolved).toHaveBeenCalledWith(expect.objectContaining({ result: 'correct' }));
  });

  it('nível 4: todas as partes, orelha tem duas áreas', () => {
    render(
      <BodyTapActivity
        activity={a}
        planned={plan(a, 4)}
        onSolved={vi.fn()}
        onMiss={vi.fn()}
        setReplay={() => {}}
      />,
    );
    expect(screen.getAllByRole('button', { name: 'orelha' })).toHaveLength(2);
    expect(document.querySelectorAll('[data-part]')).toHaveLength(6);
  });
});
