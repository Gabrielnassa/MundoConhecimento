import { describe, expect, it } from 'vitest';
import { silabar, silabasDoTexto } from './silabas';
import vocabulario from './vocabulario.json';

describe('silabar', () => {
  it.each([
    ['peixe', 'pei-xe'],
    ['queijo', 'quei-jo'],
    ['água', 'á-gua'],
    ['saúde', 'sa-ú-de'],
    ['rainha', 'ra-i-nha'],
    ['pássaro', 'pás-sa-ro'],
    ['carro', 'car-ro'],
    ['nascer', 'nas-cer'],
    ['mãe', 'mãe'],
    ['dia', 'di-a'],
    ['quatro', 'qua-tro'],
    ['bicicleta', 'bi-ci-cle-ta'],
    ['relógio', 're-ló-gio'],
    ['yakisoba', 'ya-ki-so-ba'],
    ['transporte', 'trans-por-te'],
    ['quebra-cabeça', 'que-bra-ca-be-ça'],
    ['Q', 'Q'],
  ])('%s → %s', (palavra, esperado) => {
    expect(silabar(palavra).join('-')).toBe(esperado);
  });

  it('bate com as sílabas do banco de vocabulário', () => {
    // "ambulância": am-bu-lân-cia e am-bu-lân-ci-a são aceitas.
    const aceitas = new Set(['am-bu-lân-cia']);
    for (const t of vocabulario.temas)
      for (const w of t.palavras) {
        const got = w.nome.split(' ').flatMap(silabar).join('-');
        if (aceitas.has(got)) continue;
        expect(got.toLowerCase(), w.nome).toBe(w.silabas.replace(/ /g, '-').toLowerCase());
      }
  });

  it('texto em palavras, sem pontuação', () => {
    expect(silabasDoTexto('Dois peixes!')).toEqual([
      { palavra: 'Dois', silabas: ['Dois'] },
      { palavra: 'peixes', silabas: ['pei', 'xes'] },
    ]);
  });
});
