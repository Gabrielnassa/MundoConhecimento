import { describe, expect, it } from 'vitest';
import { ACTIVITIES, activitiesOfTrail } from '@/content';
import { alvoFala, fonemaInicial } from './falaAlvo';
import { SOM_IDS } from './sons';

const act = (over: Partial<Parameters<typeof alvoFala>[0]>) => ({
  type: 'choose-image',
  trail: 'nomes',
  prompt: { image: undefined as string | undefined },
  ...over,
});

describe('alvoFala: a palavra do "Agora fale!"', () => {
  it('tira "Isso," e o artigo; mantém "A de abelha"', () => {
    expect(alvoFala(act({ celebrate: 'Gato!' }))?.texto).toBe('Gato');
    expect(alvoFala(act({ celebrate: 'Isso, o nariz!' }))?.texto).toBe('nariz');
    expect(alvoFala(act({ celebrate: 'É uma bola!' }))?.texto).toBe('bola');
    expect(alvoFala(act({ celebrate: 'A de abelha!' }))?.texto).toBe('A de abelha');
    expect(alvoFala(act({ celebrate: 'Três maçãs!' }))?.texto).toBe('Três maçãs');
    expect(alvoFala(act({ celebrate: 'Isso é dinheiro!' }))?.texto).toBe('dinheiro');
    expect(alvoFala(act({ celebrate: 'A meia!' }))?.texto).toBe('meia');
    expect(alvoFala(act({ celebrate: 'Os óculos!' }))?.texto).toBe('óculos');
    expect(alvoFala(act({ celebrate: 'A pipa voa!' }))?.texto).toBe('A pipa voa');
    expect(alvoFala(act({ celebrate: 'Uma bola!' }))?.texto).toBe('Uma bola');
  });

  it('frase comprida, tipo sem palavra clara ou lugar "Falar" não pedem fala', () => {
    expect(alvoFala(act({ celebrate: 'Que dia bonito no parque!' }))).toBeNull();
    expect(alvoFala(act({ type: 'dance', celebrate: 'Pulou!' }))).toBeNull();
    expect(alvoFala(act({ trail: 'falar', celebrate: 'Bola!' }))).toBeNull();
    expect(alvoFala(act({}))).toBeNull();
  });

  it('a figura é a da resposta certa', () => {
    const a = act({
      celebrate: 'Gato!',
      answer: 'b',
      options: [
        { id: 'a', image: 'emoji:🐶' },
        { id: 'b', image: 'emoji:🐱' },
      ],
    });
    expect(alvoFala(a)).toEqual({ texto: 'Gato', imagem: 'emoji:🐱' });
  });

  it('todo o conteúdo: alvos curtos e com figura; nenhum no lugar "Falar"', () => {
    const alvos = ACTIVITIES.map((a) => [a, alvoFala(a)] as const).filter(([, x]) => x);
    expect(alvos.length).toBeGreaterThan(50);
    for (const [a, x] of alvos) {
      expect(a.trail).not.toBe('falar');
      expect(x!.texto.split(/\s+/).length, a.id).toBeLessThanOrEqual(3);
      expect(x!.texto, a.id).not.toMatch(/[!?]/);
    }
    expect(activitiesOfTrail('falar').every((a) => alvoFala(a) === null)).toBe(true);
  });
});

describe('fonemaInicial', () => {
  it.each([
    ['gato', 'g'],
    ['girafa', 'j'],
    ['casa', 'k'],
    ['cebola', 's'],
    ['queijo', 'k'],
    ['chave', 'x'],
    ['xícara', 'x'],
    ['hora', 'o'],
    ['água', 'a'],
    ['Três', 't'],
    ['rato', 'r'],
    ['nhoque', 'nh'],
  ])('%s → %s', (w, f) => {
    expect(fonemaInicial(w)).toBe(f);
    expect(SOM_IDS).toContain(f);
  });

  it('sem som conhecido devolve null', () => {
    expect(fonemaInicial('')).toBeNull();
    expect(fonemaInicial('7')).toBeNull();
  });
});
