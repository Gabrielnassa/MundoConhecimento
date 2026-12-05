/**
 * Estado da sessão de jogo (Zustand). Os efeitos (áudio, banco) ficam na
 * tela da sessão; aqui só a máquina de estados, fácil de testar.
 */
import { create } from 'zustand';
import type { MascotMood } from '@/components/pictures/Mascots';
import type { Session } from '@/data/types';
import type { PlannedActivity } from '@/engine/types';

export type SessionStatus = 'carregando' | 'jogando' | 'comemorando' | 'esperando-proxima' | 'fim';

type SessionState = {
  status: SessionStatus;
  session: Session | null;
  planned: PlannedActivity[];
  index: number;
  stars: number;
  /** Acertos sem ajuda seguidos (festa a cada 3). */
  streak: number;
  mood: MascotMood;
  moodPulse: number;
  newSticker: boolean;
  /** Conquistas ganhas nesta sessão (ids). */
  achievements: string[];
  /** Amigos novos do baú de surpresas (ids). */
  friends: string[];
  reset: () => void;
  start: (session: Session, planned: PlannedActivity[]) => void;
  setSession: (session: Session) => void;
  celebrate: (unaided: boolean) => number;
  addStar: () => void;
  waitNext: () => void;
  next: () => void;
  finish: (newSticker: boolean, achievements?: string[], friends?: string[]) => void;
  setMood: (mood: MascotMood) => void;
};

const initial = {
  status: 'carregando' as SessionStatus,
  session: null,
  planned: [],
  index: 0,
  stars: 0,
  streak: 0,
  mood: 'feliz' as MascotMood,
  moodPulse: 0,
  newSticker: false,
  achievements: [] as string[],
  friends: [] as string[],
};

export const useSessionStore = create<SessionState>((set, get) => ({
  ...initial,
  reset: () => set({ ...initial }),
  start: (session, planned) => set({ ...initial, status: 'jogando', session, planned }),
  setSession: (session) => set({ session }),
  celebrate: (unaided) => {
    const streak = unaided ? get().streak + 1 : 0;
    set({ status: 'comemorando', streak, mood: 'festa', moodPulse: get().moodPulse + 1 });
    return streak;
  },
  // Uma estrela por atividade terminada, mesmo se a animação avisar duas vezes.
  addStar: () => set({ stars: Math.min(get().stars + 1, get().index + 1) }),
  waitNext: () => set({ status: 'esperando-proxima' }),
  next: () =>
    set({
      status: 'jogando',
      index: get().index + 1,
      mood: 'feliz',
      stars: Math.max(get().stars, get().index + 1),
    }),
  finish: (newSticker, achievements = [], friends = []) =>
    set({
      status: 'fim',
      newSticker,
      achievements,
      friends,
      mood: 'festa',
      moodPulse: get().moodPulse + 1,
      stars: get().planned.length,
    }),
  setMood: (mood) => set({ mood, moodPulse: get().moodPulse + 1 }),
}));
