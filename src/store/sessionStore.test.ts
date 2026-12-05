import type { Session } from '@/data/types';
import type { PlannedActivity } from '@/engine/types';
import { useSessionStore } from './sessionStore';

const planned = Array.from({ length: 5 }, (_, i) => ({ key: `k${i}` }) as PlannedActivity);

describe('sessionStore: frutinhas de progresso', () => {
  it('uma estrela por atividade, mesmo se a animação avisar duas vezes', () => {
    const s = () => useSessionStore.getState();
    s().start({} as Session, planned);
    s().celebrate(true);
    s().addStar();
    s().addStar();
    expect(s().stars).toBe(1);
    s().next();
    s().celebrate(true);
    s().addStar();
    s().addStar();
    expect(s().stars).toBe(2);
  });
});
