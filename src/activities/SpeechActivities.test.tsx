import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Activity, SupportLevel } from '@/content/schema';
import { defaultSettings } from '@/data/types';
import type { Frame, SoundKind } from '@/engine/speech';
import type { Outcome, PlannedActivity } from '@/engine/types';
import { FaleAgora } from '@/features/child/FaleAgora';
import { useApp } from '@/store/appStore';
import { BlowActivity } from './BlowActivity';
import { MouthActivity } from './MouthActivity';
import { PhraseActivity } from './PhraseActivity';
import { SayWordActivity } from './SayWordActivity';
import { SoundActivity } from './SoundActivity';
import { SyllablesActivity } from './SyllablesActivity';

/** Microfone de mentira: a atividade escuta e o teste entrega os quadros. */
const fake = vi.hoisted(() => ({ usable: false, cb: null as ((f: Frame) => void) | null }));
vi.mock('@/audio/mic', () => ({
  mic: {
    onStatus: () => () => {},
    get usable() {
      return fake.usable;
    },
    listen(cb: (f: Frame) => void) {
      fake.cb = cb;
      return () => {
        if (fake.cb === cb) fake.cb = null;
      };
    },
    configure() {},
  },
}));

let t = 0;
/** Entrega quadros de 40 ms ao microfone de mentira. */
function soar(spec: [SoundKind, number][]) {
  act(() => {
    for (const [kind, ms] of spec)
      for (let k = 0; k < ms / 40; k++) {
        fake.cb?.({ t, db: kind === 'silencio' ? -70 : -25, kind, level: kind === 'silencio' ? 0 : 0.8 });
        t += 40;
      }
  });
}

type Of<T extends Activity['type']> = Extract<Activity, { type: T }>;
const plan = (activity: Activity, supportLevel: SupportLevel = 1): PlannedActivity => ({
  key: 'k',
  activity,
  supportLevel,
  options: [],
  delayedHint: false,
  review: false,
});
const props = (onSolved = vi.fn<(o: Outcome) => void>()) => ({
  onSolved,
  onMiss: vi.fn(),
  setReplay: () => {},
});
const base = { trail: 'falar' } as const;
const fala = (o: ReturnType<typeof vi.fn>) => (o.mock.calls[0]?.[0] as Outcome | undefined)?.speech;

beforeEach(() => {
  fake.usable = false;
  fake.cb = null;
  useApp.setState({ settings: defaultSettings('c') });
});

describe('Som comprido', () => {
  const a = {
    ...base,
    id: 'fa-som-a',
    skill: 'sons',
    type: 'sound',
    phonemes: ['a'],
    prompt: { text: 'Abra a boca e faça: aaa!', image: 'text:A' },
    sound: { text: 'aaa', toy: 'balao', accept: 'som' },
  } as Of<'sound'>;

  it('o balão enche com o som (microfone no aparelho) e comemora sozinho', async () => {
    fake.usable = true;
    const onSolved = vi.fn<(o: Outcome) => void>();
    render(<SoundActivity activity={a} planned={plan(a, 1)} {...props(onSolved)} />);
    await waitFor(() => expect(fake.cb).not.toBeNull());
    soar([
      ['voz', 600],
      ['silencio', 400],
    ]);
    expect(screen.getByTestId('ouvindo')).toBeInTheDocument();
    expect(onSolved).not.toHaveBeenCalled();
    soar([['voz', 600]]);
    await waitFor(() => expect(onSolved).toHaveBeenCalled(), { timeout: 3000 });
    expect(fala(onSolved)).toMatchObject({ target: 'aaa', source: 'microfone', phonemes: ['a'] });
    expect(fala(onSolved)!.soundMs).toBeGreaterThanOrEqual(1000);
    expect(fala(onSolved)!.longestMs).toBeLessThan(1000);
  });

  it('nível mais alto pede som mais comprido', async () => {
    fake.usable = true;
    const onSolved = vi.fn<(o: Outcome) => void>();
    render(<SoundActivity activity={a} planned={plan(a, 4)} {...props(onSolved)} />);
    await waitFor(() => expect(fake.cb).not.toBeNull());
    soar([['voz', 2000]]);
    await new Promise((r) => setTimeout(r, 1300));
    expect(onSolved).not.toHaveBeenCalled();
  });

  it('sem microfone, "Eu fiz!" termina em festa', async () => {
    const onSolved = vi.fn<(o: Outcome) => void>();
    render(<SoundActivity activity={a} planned={plan(a)} {...props(onSolved)} />);
    expect(screen.queryByTestId('ouvindo')).toBeNull();
    await userEvent.click(screen.getByTestId('eu-fiz'));
    await waitFor(() => expect(onSolved).toHaveBeenCalled(), { timeout: 3000 });
    expect(fala(onSolved)).toMatchObject({ source: 'toque', soundMs: null, rating: null });
  });
});

describe('Soprar', () => {
  const a = {
    ...base,
    id: 'fa-sopro-vela',
    skill: 'sopro',
    type: 'blow',
    prompt: { text: 'Sopre a vela!' },
    blow: { toy: 'vela' },
  } as Of<'blow'>;

  it('só o sopro apaga a vela (falar "aaa" não conta)', async () => {
    fake.usable = true;
    const onSolved = vi.fn<(o: Outcome) => void>();
    render(<BlowActivity activity={a} planned={plan(a, 1)} {...props(onSolved)} />);
    await waitFor(() => expect(fake.cb).not.toBeNull());
    soar([['voz', 1500]]);
    expect(document.querySelector('[data-chama]')).not.toBeNull();
    soar([['sopro', 700]]);
    await waitFor(() => expect(document.querySelector('[data-chama]')).toBeNull());
    await waitFor(() => expect(onSolved).toHaveBeenCalled(), { timeout: 3000 });
    expect(fala(onSolved)).toMatchObject({ target: 'vela', source: 'microfone' });
  });

  it('2 s depois da vez da criança, o barquinho anda sozinho e a festa vem', async () => {
    const barco = { ...a, id: 'fa-sopro-barco', blow: { toy: 'barco' } } as Of<'blow'>;
    const onSolved = vi.fn<(o: Outcome) => void>();
    render(<BlowActivity activity={barco} planned={plan(barco, 1)} {...props(onSolved)} />);
    await new Promise((r) => setTimeout(r, 1500));
    expect(screen.getByTestId('sopro').dataset.feito).toBeUndefined();
    await waitFor(() => expect(screen.getByTestId('sopro').dataset.feito).toBe('true'), { timeout: 6000 });
    await waitFor(() => expect(onSolved).toHaveBeenCalled(), { timeout: 3000 });
    expect(fala(onSolved)).toMatchObject({ target: 'barco', source: 'toque' });
  }, 12_000);
});

describe('Sílabas', () => {
  const a = {
    ...base,
    id: 'fa-silaba-pa',
    skill: 'silabas',
    type: 'syllables',
    phonemes: ['p'],
    prompt: { text: 'Pule com o sapo: pa, pa, pa!' },
    syllables: { syllable: 'pa', image: 'emoji:🦆' },
  } as Of<'syllables'>;

  it('cada "pa" ouvido é um pulo do sapo', async () => {
    fake.usable = true;
    const onSolved = vi.fn<(o: Outcome) => void>();
    render(<SyllablesActivity activity={a} planned={plan(a, 3)} {...props(onSolved)} />);
    await waitFor(() => expect(fake.cb).not.toBeNull());
    soar([
      ['silencio', 500],
      ['voz', 200],
      ['silencio', 120],
      ['voz', 200],
    ]);
    expect(screen.getByTestId('silabas').dataset.pulos).toBe('2');
    soar([
      ['silencio', 120],
      ['voz', 200],
    ]);
    await waitFor(() => expect(onSolved).toHaveBeenCalled(), { timeout: 3000 });
    expect(fala(onSolved)).toMatchObject({ target: 'pa', source: 'microfone', bursts: 3 });
  });

  it('sem microfone, cada toque no botão é um pulo', async () => {
    const onSolved = vi.fn<(o: Outcome) => void>();
    render(<SyllablesActivity activity={a} planned={plan(a, 1)} {...props(onSolved)} />);
    expect(screen.getByTestId('eu-fiz').textContent).toContain('pa!');
    await userEvent.click(screen.getByTestId('eu-fiz'));
    expect(screen.getByTestId('silabas').dataset.pulos).toBe('1');
    expect(onSolved).not.toHaveBeenCalled();
    await userEvent.click(screen.getByTestId('eu-fiz'));
    await waitFor(() => expect(onSolved).toHaveBeenCalled(), { timeout: 3000 });
    expect(fala(onSolved)).toMatchObject({ source: 'toque' });
  });
});

describe('Palavras e frases', () => {
  const frase = {
    ...base,
    id: 'fa-frase-quero-agua',
    skill: 'frases',
    type: 'phrase',
    prompt: { text: 'Fale comigo: Quero água!' },
    phrase: {
      words: [
        { text: 'Quero', image: 'emoji:🤲' },
        { text: 'água', image: 'emoji:💧' },
      ],
    },
  } as Of<'phrase'>;

  it('as palavras acendem enquanto a criança fala; a pausa no fim comemora', async () => {
    fake.usable = true;
    const onSolved = vi.fn<(o: Outcome) => void>();
    render(<PhraseActivity activity={frase} planned={plan(frase)} {...props(onSolved)} />);
    await waitFor(() => expect(fake.cb).not.toBeNull());
    soar([
      ['silencio', 500],
      ['voz', 200],
      ['silencio', 100],
      ['voz', 200],
    ]);
    expect(document.querySelectorAll('[data-acesa]')).toHaveLength(1);
    soar([
      ['silencio', 100],
      ['voz', 200],
      ['silencio', 100],
      ['voz', 200],
      ['silencio', 1000],
    ]);
    await waitFor(() => expect(onSolved).toHaveBeenCalled(), { timeout: 3000 });
    expect(fala(onSolved)).toMatchObject({ target: 'Quero água', source: 'microfone', bursts: 4 });
  });

  it('sem microfone: fala tocando cada figura da frase, em ordem', async () => {
    const onSolved = vi.fn<(o: Outcome) => void>();
    render(<PhraseActivity activity={frase} planned={plan(frase)} {...props(onSolved)} />);
    const figuras = () => [...document.querySelectorAll<HTMLButtonElement>('[data-palavra-frase]')];
    expect(screen.queryByTestId('eu-falei')).toBeNull();
    await waitFor(() => expect(figuras()[0]!.disabled).toBe(false));
    // Tocar a segunda primeiro também acende da esquerda para a direita.
    await userEvent.click(figuras()[1]!);
    expect(figuras()[0]!.dataset.acesa).toBe('true');
    expect(onSolved).not.toHaveBeenCalled();
    await userEvent.click(figuras()[1]!);
    await waitFor(() => expect(onSolved).toHaveBeenCalled(), { timeout: 3000 });
    expect(fala(onSolved)).toMatchObject({ target: 'Quero água', source: 'toque' });
  });

  it('"Fale comigo" ouve no aparelho e não espera o toque', async () => {
    fake.usable = true;
    const a = {
      ...base,
      id: 'fa-palavra-bola',
      skill: 'palavras',
      type: 'say-word',
      prompt: { text: 'Fale comigo: bola!', image: 'emoji:⚽' },
      say: { word: 'bola', syllables: ['bo', 'la'] },
    } as Of<'say-word'>;
    const onSolved = vi.fn<(o: Outcome) => void>();
    render(<SayWordActivity activity={a} planned={plan(a)} {...props(onSolved)} />);
    await waitFor(() => expect(fake.cb).not.toBeNull());
    soar([
      ['silencio', 500],
      ['voz', 400],
      ['silencio', 800],
    ]);
    await waitFor(() => expect(onSolved).toHaveBeenCalled(), { timeout: 3000 });
    expect(fala(onSolved)).toMatchObject({ target: 'bola', source: 'microfone' });
  });
});

describe('Boca esperta e modo fono', () => {
  const a = {
    ...base,
    id: 'fa-boca-beijo',
    skill: 'boca',
    type: 'mouth',
    prompt: { text: 'Mande um beijo!' },
    mouth: { moves: ['beijo', 'sorriso', 'bochecha'] },
  } as Of<'mouth'>;

  it('um movimento por vez, quantos o nível pede', async () => {
    const onSolved = vi.fn<(o: Outcome) => void>();
    render(<MouthActivity activity={a} planned={plan(a, 2)} {...props(onSolved)} />);
    expect(screen.getByTestId('boca').dataset.move).toBe('beijo');
    await userEvent.click(screen.getByTestId('eu-fiz'));
    expect(screen.getByTestId('boca').dataset.move).toBe('sorriso');
    await userEvent.click(screen.getByTestId('eu-fiz'));
    await waitFor(() => expect(onSolved).toHaveBeenCalled(), { timeout: 3000 });
    expect(fala(onSolved)).toMatchObject({ target: 'beijo+sorriso', source: 'toque' });
  });

  it('modo fono: depois da festa, o adulto marca como foi', async () => {
    useApp.setState({ settings: { ...defaultSettings('c'), fonoMode: true } });
    const onSolved = vi.fn<(o: Outcome) => void>();
    render(<MouthActivity activity={a} planned={plan(a, 1)} {...props(onSolved)} />);
    expect(screen.queryByTestId('notas-fono')).toBeNull();
    await userEvent.click(screen.getByTestId('eu-fiz'));
    await screen.findByTestId('notas-fono');
    await new Promise((r) => setTimeout(r, 900));
    expect(onSolved).not.toHaveBeenCalled();
    await userEvent.click(document.querySelector('[data-nota=com_ajuda]')!);
    expect(fala(onSolved)).toMatchObject({ target: 'beijo', rating: 'com_ajuda' });
  });
});

describe('"Agora fale!" depois do acerto', () => {
  const alvo = { texto: 'Gato', imagem: 'emoji:🐱' };

  it('sem microfone: falar tocando as bolinhas guarda a tentativa (toque) com o primeiro som', async () => {
    const onDone = vi.fn();
    render(<FaleAgora alvo={alvo} fonoMode={false} onDone={onDone} />);
    expect(screen.getByTestId('fale-alvo').textContent).toContain('Gato');
    const bolinhas = () => [...document.querySelectorAll<HTMLButtonElement>('[data-bolinha]')];
    expect(bolinhas().map((b) => b.textContent)).toEqual(['Ga', 'to']);
    await waitFor(() => expect(bolinhas()[0]!.disabled).toBe(false));
    for (const b of bolinhas()) await userEvent.click(b);
    await waitFor(() => expect(onDone).toHaveBeenCalled(), { timeout: 3000 });
    expect(onDone.mock.calls[0]?.[0]).toMatchObject({
      target: 'Gato',
      phonemes: ['g'],
      source: 'toque',
      rating: null,
    });
  });

  it('com microfone: percebe a fala e segue sozinho', async () => {
    fake.usable = true;
    const onDone = vi.fn();
    render(<FaleAgora alvo={alvo} fonoMode={false} onDone={onDone} />);
    await waitFor(() => expect(fake.cb).not.toBeNull());
    soar([
      ['silencio', 500],
      ['voz', 400],
      ['silencio', 800],
    ]);
    await waitFor(() => expect(onDone).toHaveBeenCalled(), { timeout: 3000 });
    expect(onDone.mock.calls[0]?.[0]).toMatchObject({ source: 'microfone', bursts: 1 });
  });

  it('"Depois" segue sem guardar nada', async () => {
    const onDone = vi.fn();
    render(<FaleAgora alvo={alvo} fonoMode={false} onDone={onDone} />);
    await userEvent.click(screen.getByTestId('fale-depois'));
    expect(onDone).toHaveBeenCalledWith(null);
  });

  it('modo fono: o adulto marca direto, sem esperar a fala', async () => {
    const onDone = vi.fn();
    render(<FaleAgora alvo={alvo} fonoMode onDone={onDone} />);
    expect(screen.queryByTestId('eu-falei')).toBeNull();
    await userEvent.click(document.querySelector('[data-nota=ainda_nao]')!);
    expect(onDone.mock.calls[0]?.[0]).toMatchObject({ target: 'Gato', source: 'toque', rating: 'ainda_nao' });
  });
});
