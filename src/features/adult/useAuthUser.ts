import { useEffect, useState } from 'react';
import { getSupabase, supabaseEnabled } from '@/data/supabase';

export type AuthUser = { id: string; email: string | null; role: string };

/** Usuário logado no Supabase (null sem login; sempre null no modo local). */
export function useAuthUser(): { user: AuthUser | null; ready: boolean } {
  const [state, setState] = useState<{ user: AuthUser | null; ready: boolean }>({
    user: null,
    ready: !supabaseEnabled,
  });
  useEffect(() => {
    if (!supabaseEnabled) return;
    let unsub: (() => void) | undefined;
    let alive = true;
    void getSupabase().then(async (sb) => {
      if (!sb || !alive) return;
      const toUser = (
        u: { id: string; email?: string | null; user_metadata?: Record<string, unknown> } | null,
      ) =>
        u ? { id: u.id, email: u.email ?? null, role: String(u.user_metadata?.role ?? 'responsavel') } : null;
      const { data } = await sb.auth.getUser();
      if (alive) setState({ user: toUser(data.user), ready: true });
      const { data: sub } = sb.auth.onAuthStateChange((_e, session) => {
        if (alive) setState({ user: toUser(session?.user ?? null), ready: true });
      });
      unsub = () => sub.subscription.unsubscribe();
    });
    return () => {
      alive = false;
      unsub?.();
    };
  }, []);
  return state;
}
