import { getPhase } from '@/content';
import type { PlannedActivity } from '@/engine/types';
import { resetDBForTests } from './db';
import { abandonSession, finishSession, recordAttempt, startSession } from './gameplay';
import { repo } from './repo';

const phase = getPhase('numeros', 'contar-5')!;

async function child() {
  return repo.createChild({ nickname: ' Gabi ', avatar: 'gato', ageBand: '4-5', tratamento: 'menina' });
}

function planned(id = 'nu-contar-001'): PlannedActivity {
  return {
    key: 'k',
    activity: {
      id,
      trail: 'numeros',
      skill: 'contar-ate-5',
      type: 'count-tap',
      prompt: { text: 'Quantas?' },
      count: { image: 'emoji:🍎', quantity: 3 },
      options: [{ id: 'n3', text: '3' }],
      answer: 'n3',
    },
    supportLevel: 1,
    options: [],
    delayedHint: true,
    review: false,
  };
}

beforeEach(async () => {
  await resetDBForTests();
});

describe('dados de jogo (IndexedDB)', () => {
  it('cria criança com apelido limpo, pseudônimo e configurações padrão', async () => {
    const c = await child();
    expect(c.nickname).toBe('Gabi');
    expect(c.pseudonym).toMatch(/^C-[A-Z0-9]{4}$/);
    const s = await repo.getSettings(c.id);
    expect(s.activitiesPerSession).toBe(5);
    expect(s.voiceOn).toBe(true);
    expect(s.musicOn).toBe(false);
  });

  it('grava tentativas, atualiza progresso e dá figurinha só na 1ª conclusão da fase', async () => {
    const c = await child();
    let session = await startSession({
      childId: c.id,
      trail: 'numeros',
      phaseId: phase.id,
      activityIds: ['a', 'b'],
    });
    for (let i = 0; i < 2; i++) {
      ({ session } = await recordAttempt({
        session,
        planned: planned(),
        outcome: { result: 'correct', errors: 0, responseTimeMs: 1234.6 },
        maxLevel: 4,
      }));
    }
    expect(session.completedCount).toBe(2);
    const attempts = await repo.listAttempts(c.id);
    expect(attempts).toHaveLength(2);
    expect(attempts[0]).toMatchObject({
      result: 'correct',
      errorsBeforeCorrect: 0,
      responseTimeMs: 1235,
      supportLevel: 1,
      synced: 0,
    });
    const first = await finishSession(session, phase);
    expect(first.newSticker).toBe(true);
    expect((await repo.listRewards(c.id)).map((r) => r.ref)).toEqual([phase.sticker.id]);
    const prog = await repo.getProgress(c.id, 'contar-ate-5');
    expect(prog.totalAttempts).toBe(2);
    expect(prog.masterySessionIds).toEqual([session.id]);

    const s2 = await startSession({ childId: c.id, trail: 'numeros', phaseId: phase.id, activityIds: ['a'] });
    expect((await finishSession(s2, phase)).newSticker).toBe(false);
    expect(await repo.playDays(c.id)).toHaveLength(1);
  });

  it('sessão interrompida vira "abandonada" com a atividade onde parou', async () => {
    const c = await child();
    const s = await startSession({
      childId: c.id,
      trail: 'numeros',
      phaseId: phase.id,
      activityIds: ['x', 'y', 'z'],
    });
    await abandonSession(s, 1, 'y');
    expect(await repo.getSession(s.id)).toMatchObject({
      status: 'abandonada',
      abandonedAtIndex: 1,
      abandonedActivityId: 'y',
    });

    // App fechado no meio: na próxima sessão, a anterior é marcada abandonada.
    const s2 = await startSession({
      childId: c.id,
      trail: 'numeros',
      phaseId: phase.id,
      activityIds: ['p', 'q'],
    });
    await startSession({ childId: c.id, trail: 'numeros', phaseId: phase.id, activityIds: ['r'] });
    expect(await repo.getSession(s2.id)).toMatchObject({
      status: 'abandonada',
      abandonedAtIndex: 0,
      abandonedActivityId: 'p',
    });
  });

  it('excluir criança apaga todos os dados dela', async () => {
    const c = await child();
    const other = await child();
    const s = await startSession({ childId: c.id, trail: 'numeros', phaseId: phase.id, activityIds: ['a'] });
    await recordAttempt({
      session: s,
      planned: planned(),
      outcome: { result: 'correct', errors: 0, responseTimeMs: 1 },
      maxLevel: 4,
    });
    await finishSession(s, phase);
    await repo.deleteChild(c.id);
    expect(await repo.getChild(c.id)).toBeUndefined();
    expect(await repo.listAttempts(c.id)).toEqual([]);
    expect(await repo.listSessions(c.id)).toEqual([]);
    expect(await repo.listRewards(c.id)).toEqual([]);
    expect(await repo.getProgressMap(c.id)).toEqual({});
    expect(await repo.getChild(other.id)).toBeDefined();
  });
});

describe('consentimento', () => {
  it('o último aceite vale (mesmo com ids fora de ordem)', async () => {
    await repo.addConsent({ guardianId: 'g', version: 'v1', research: false });
    await new Promise((r) => setTimeout(r, 5));
    await repo.addConsent({ guardianId: 'g', version: 'v1', research: true });
    await new Promise((r) => setTimeout(r, 5));
    await repo.addConsent({ guardianId: 'g', version: 'v1', research: false });
    expect((await repo.currentConsent('v1'))?.research).toBe(false);
    await new Promise((r) => setTimeout(r, 5));
    await repo.addConsent({ guardianId: 'g', version: 'v1', research: true });
    expect((await repo.currentConsent('v1'))?.research).toBe(true);
  });
});
