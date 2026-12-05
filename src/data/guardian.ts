import { uid } from '@/lib/random';
import { repo } from './repo';

/**
 * Id do adulto. No modo local, um id gerado uma vez por aparelho; com
 * Supabase, o id do usuário autenticado substitui este (ver sync.ts).
 */
export async function getGuardianId(): Promise<string> {
  const auth = await repo.getMeta<string>('authUserId');
  if (auth) return auth;
  let id = await repo.getMeta<string>('localGuardianId');
  if (!id) {
    id = uid('local');
    await repo.setMeta('localGuardianId', id);
  }
  return id;
}
