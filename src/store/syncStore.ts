import { create } from 'zustand';
import { pendingCount, syncNow, type SyncResult } from '@/data/sync';
import { supabaseEnabled } from '@/data/supabase';

type SyncState = {
  running: boolean;
  last: SyncResult | null;
  pending: number;
  run: () => Promise<SyncResult | null>;
  refreshPending: () => Promise<void>;
};

export const useSync = create<SyncState>((set, get) => ({
  running: false,
  last: null,
  pending: 0,
  run: async () => {
    if (!supabaseEnabled || get().running || !navigator.onLine) return null;
    set({ running: true });
    try {
      const last = await syncNow();
      set({ last });
      return last;
    } catch (e) {
      const last: SyncResult = { status: 'erro', sent: 0, received: 0, errors: [(e as Error).message] };
      set({ last });
      return last;
    } finally {
      set({ running: false });
      void get().refreshPending();
    }
  },
  refreshPending: async () => set({ pending: await pendingCount() }),
}));

let timer: ReturnType<typeof setTimeout> | undefined;

/** Pede uma sincronização em breve (agrupa vários pedidos seguidos). */
export function requestSync(delayMs = 2000) {
  if (!supabaseEnabled) return;
  clearTimeout(timer);
  timer = setTimeout(() => void useSync.getState().run(), delayMs);
}

/** Sincroniza ao abrir, ao voltar a internet e a cada 5 minutos. Só com Supabase ligado. */
export function startAutoSync() {
  if (!supabaseEnabled) return;
  requestSync(3000);
  window.addEventListener('online', () => requestSync(1000));
  setInterval(() => requestSync(0), 5 * 60_000);
}
