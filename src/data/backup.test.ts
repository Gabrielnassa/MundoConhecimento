import { exportBackup, importBackup } from './backup';
import { resetDBForTests } from './db';
import { repo } from './repo';

beforeEach(async () => {
  await resetDBForTests();
});

describe('cópia dos dados (portabilidade)', () => {
  it('exporta e restaura em outro aparelho', async () => {
    const c = await repo.createChild({
      nickname: 'Lia',
      avatar: 'gato',
      ageBand: '4-5',
      tratamento: 'menina',
    });
    await repo.addReward({ childId: c.id, kind: 'figurinha', ref: 'fig-polvo' });
    const b = await exportBackup();
    await resetDBForTests();
    expect(await importBackup(JSON.parse(JSON.stringify(b)))).toBeGreaterThanOrEqual(3);
    expect((await repo.listChildren())[0]?.nickname).toBe('Lia');
    expect(await repo.listRewards(c.id)).toHaveLength(1);
  });

  it('recusa arquivo que não é cópia do app', async () => {
    await expect(importBackup({ qualquer: 1 })).rejects.toThrow(/não é uma cópia/);
  });
});
