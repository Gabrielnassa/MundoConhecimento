import { describe, expect, it } from 'vitest';
import { DICAS_CASA, dicasDaSemana, preencherDica } from '@/content/dicasCasa';
import { newSkillProgress } from './adaptation';
import { palavrasFaladas, parentSummary, ultimos7Dias } from './parentReport';
import type { ReportAttempt, ReportSession } from './report';

const NOW = new Date(2026, 11, 5, 15, 0); // sábado, 05/12/2026
const diasAtras = (n: number, h = 10) => new Date(2026, 11, 5 - n, h, 0).toISOString();

const att = (createdAt: string): ReportAttempt => ({
  sessionId: 's1',
  result: 'correct',
  skill: 'contar-ate-5',
  trail: 'numeros',
  createdAt,
});

const sess = (startedAt: string, min: number): ReportSession => ({
  id: startedAt,
  trail: 'numeros',
  phaseId: 'contar-5',
  startedAt,
  endedAt: new Date(new Date(startedAt).getTime() + min * 60_000).toISOString(),
  plannedCount: 5,
  completedCount: 5,
  status: 'concluida',
  abandonedAtIndex: null,
});

describe('relatório dos pais', () => {
  it('marca os 7 últimos dias, hoje por último', () => {
    const dias = ultimos7Dias([att(diasAtras(0)), att(diasAtras(2)), att(diasAtras(9))], NOW);
    expect(dias).toHaveLength(7);
    expect(dias.map((d) => d.brincou)).toEqual([false, false, false, false, true, false, true]);
    expect(dias[6]!.data.getDate()).toBe(5);
  });

  it('lista as palavras faladas sem repetir, a mais recente primeiro', () => {
    const ps = palavrasFaladas(
      [
        { target: 'Peixe', createdAt: diasAtras(3), kind: 'say-word' },
        { target: 'Bola', createdAt: diasAtras(1), kind: 'fale-agora' },
        { target: 'peixe', createdAt: diasAtras(0), kind: 'fale-agora' },
        { target: 'Gato', createdAt: diasAtras(40), kind: 'fale-agora' },
      ],
      NOW,
    );
    expect(ps.map((p) => [p.texto, p.vezes])).toEqual([
      ['Peixe', 2],
      ['Bola', 1],
    ]);
  });

  it('resume a semana: dias, minutos, atividades, falas e novidades', () => {
    const recente = { ...newSkillProgress('c', 'cores'), masteredAt: diasAtras(3) };
    const antiga = { ...newSkillProgress('c', 'formas'), masteredAt: diasAtras(30) };
    const r = parentSummary({
      sessions: [sess(diasAtras(1), 10), sess(diasAtras(20), 30)],
      attempts: [att(diasAtras(1)), att(diasAtras(1)), att(diasAtras(20))],
      trials: [{ target: 'Bola', createdAt: diasAtras(0), kind: 'fale-agora' }],
      progress: [recente, antiga],
      now: NOW,
    });
    expect(r.semana).toEqual({ dias: 2, minutos: 10, atividades: 2, falas: 1 });
    expect(r.novidades).toEqual(['cores']);
    expect(r.palavras.map((p) => p.texto)).toEqual(['Bola']);
  });

  it('dicas: palmas primeiro quando há palavra, e as outras mudam com a semana', () => {
    expect(dicasDaSemana(0, true)[0]!.id).toBe('palmas');
    expect(dicasDaSemana(0, false).some((d) => d.id === 'palmas')).toBe(false);
    expect(dicasDaSemana(0, false)).toHaveLength(3);
    expect(dicasDaSemana(1, false)[0]!.id).not.toBe(dicasDaSemana(0, false)[0]!.id);
    const palmas = DICAS_CASA.find((d) => d.id === 'palmas')!;
    expect(preencherDica(palmas.texto, { nome: 'Lu', palavra: 'peixe', silabas: 'pei-xe' })).toBe(
      'Fale "peixe" devagar e bata uma palma em cada pedaço: pei-xe. Depois Lu tenta com você.',
    );
  });
});
