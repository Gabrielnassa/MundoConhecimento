import { montarPacotes } from '../../scripts/audio-pacotes.mjs';

describe('pacotes de áudio da demonstração', () => {
  it('não mistura pastas e respeita o limite', () => {
    const p = montarPacotes(
      [
        { path: 'feedback/a.mp3', size: 400 },
        { path: 'feedback/b.mp3', size: 400 },
        { path: 'feedback/c.mp3', size: 400 },
        { path: 'geral/d.mp3', size: 100 },
      ],
      1000,
    );
    expect(p.map((x) => x.nome)).toEqual([
      'pacotes/feedback-0.mp3',
      'pacotes/feedback-1.mp3',
      'pacotes/geral-0.mp3',
    ]);
    expect(p[0]!.arquivos).toEqual([
      { path: 'feedback/a.mp3', inicio: 0, tamanho: 400 },
      { path: 'feedback/b.mp3', inicio: 400, tamanho: 400 },
    ]);
    expect(p[1]!.arquivos[0]).toEqual({ path: 'feedback/c.mp3', inicio: 0, tamanho: 400 });
  });

  it('um arquivo maior que o limite fica sozinho no pacote', () => {
    const p = montarPacotes(
      [
        { path: 'x/grande.mp3', size: 5000 },
        { path: 'x/b.mp3', size: 10 },
      ],
      1000,
    );
    expect(p.length).toBe(2);
  });
});
