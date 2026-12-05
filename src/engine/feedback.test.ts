import { fillName } from '@/audio/phrases';
import { ACERTO, ERRO_1 } from '@/audio/phrases';
import { seeded } from '@/lib/random';
import {
  createPicker,
  errorStage,
  isStreakCelebration,
  nextMissPhrase,
  nextSuccessPhrase,
  resultFor,
  successPool,
} from './feedback';

describe('frases de feedback', () => {
  it('nunca repete a mesma frase duas vezes seguidas (1000 sorteios)', () => {
    const picker = createPicker(ACERTO, seeded(42));
    let last = picker.next();
    for (let i = 0; i < 1000; i++) {
      const cur = picker.next();
      expect(cur).not.toBe(last);
      last = cur;
    }
  });

  it('o sorteador global de acerto e de acolhimento também não repete', () => {
    let a = nextSuccessPhrase('menina');
    let b = nextMissPhrase();
    for (let i = 0; i < 300; i++) {
      const a2 = nextSuccessPhrase('menina');
      const b2 = nextMissPhrase();
      expect(a2).not.toBe(a);
      expect(b2).not.toBe(b);
      // nem frases que soam iguais gravadas sem o nome ("Muito bem!" × "Muito bem, {nome}!")
      expect(fillName(a2.text)).not.toBe(fillName(a.text));
      a = a2;
      b = b2;
    }
  });

  it('concorda o gênero: neutro nunca usa "esperto/esperta"', () => {
    expect(successPool('neutro').some((p) => /espert/.test(p.text))).toBe(false);
    expect(successPool('menino').some((p) => p.text.includes('esperto!'))).toBe(true);
    expect(successPool('menina').some((p) => p.text.includes('esperto!'))).toBe(false);
    expect(successPool('menina').some((p) => p.text.includes('esperta!'))).toBe(true);
  });

  it('nenhuma frase da criança contém "errado"', () => {
    for (const p of [...ACERTO, ...ERRO_1]) expect(p.text.toLowerCase()).not.toMatch(/errad/);
  });
});

describe('escada de acolhimento ao erro', () => {
  it('1º erro acolhe, 2º reduz e brilha, 3º demonstra', () => {
    expect(errorStage(1)).toBe('retry');
    expect(errorStage(2)).toBe('narrow');
    expect(errorStage(3)).toBe('demonstrate');
    expect(errorStage(7)).toBe('demonstrate');
  });

  it('classifica o resultado', () => {
    expect(resultFor(0)).toBe('correct');
    expect(resultFor(0, { waitedForHint: true })).toBe('correct_with_hint');
    expect(resultFor(1)).toBe('correct_with_hint');
    expect(resultFor(2)).toBe('correct_with_hint');
    expect(resultFor(3)).toBe('demonstrated');
    expect(resultFor(1, { demonstrated: true })).toBe('demonstrated');
  });

  it('festa maior a cada 3 acertos seguidos', () => {
    expect([1, 2, 3, 4, 5, 6].map(isStreakCelebration)).toEqual([false, false, true, false, false, true]);
    expect(isStreakCelebration(0)).toBe(false);
  });
});
