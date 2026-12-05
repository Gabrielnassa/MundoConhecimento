import { AMIGOS, ESTRELAS_POR_AMIGO, amigosGanhos, faltamParaProximo } from '@/content/amigos';
import { takeNewFriends } from './achievements';
import { resetDBForTests } from './db';
import { MAX_DESENHOS, repo } from './repo';

beforeEach(async () => {
  await resetDBForTests();
});

const child = () =>
  repo.createChild({ nickname: 'Lu', avatar: 'gato', ageBand: '4-5', tratamento: 'neutro' });

/** Uma estrela = uma atividade feita. */
async function estrelas(childId: string, n: number) {
  for (let i = 0; i < n; i++)
    await repo.addAttempt({
      sessionId: 's1',
      childId,
      activityId: 'a',
      activityType: 'choose-image',
      skill: 'cores',
      trail: 'primeiros-passos',
      supportLevel: 1,
      result: 'correct',
      errorsBeforeCorrect: 0,
      responseTimeMs: 1000,
      review: false,
    });
}

describe('baú de surpresas', () => {
  it('um amigo a cada 8 estrelas, cada um aparece uma vez só', async () => {
    const c = await child();
    await estrelas(c.id, ESTRELAS_POR_AMIGO - 1);
    expect(await takeNewFriends(c.id)).toEqual([]);
    await estrelas(c.id, 1);
    expect((await takeNewFriends(c.id)).map((a) => a.id)).toEqual([AMIGOS[0]!.id]);
    expect(await takeNewFriends(c.id)).toEqual([]);
    await estrelas(c.id, 2 * ESTRELAS_POR_AMIGO);
    expect((await takeNewFriends(c.id)).map((a) => a.id)).toEqual([AMIGOS[1]!.id, AMIGOS[2]!.id]);
  });

  it('conta o que falta para o próximo', () => {
    expect(amigosGanhos(0)).toBe(0);
    expect(faltamParaProximo(0)).toBe(ESTRELAS_POR_AMIGO);
    expect(faltamParaProximo(ESTRELAS_POR_AMIGO + 3)).toBe(ESTRELAS_POR_AMIGO - 3);
    expect(faltamParaProximo(ESTRELAS_POR_AMIGO * AMIGOS.length)).toBeNull();
  });
});

describe('desenhos', () => {
  it('guarda no aparelho, o mais novo primeiro, e apaga junto com a criança', async () => {
    const c = await child();
    await repo.saveDrawing(c.id, 'data:image/jpeg;base64,AAA');
    await new Promise((r) => setTimeout(r, 5));
    const novo = await repo.saveDrawing(c.id, 'data:image/jpeg;base64,BBB');
    const lista = await repo.listDrawings(c.id);
    expect(lista.map((d) => d.id)[0]).toBe(novo.id);
    await repo.deleteChild(c.id);
    expect(await repo.listDrawings(c.id)).toEqual([]);
  });

  it(`mantém só os ${MAX_DESENHOS} mais novos`, async () => {
    const c = await child();
    for (let i = 0; i < MAX_DESENHOS + 2; i++) await repo.saveDrawing(c.id, `data:${i}`);
    expect(await repo.listDrawings(c.id)).toHaveLength(MAX_DESENHOS);
  });
});
