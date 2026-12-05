/**
 * Estado global leve: criança que está jogando + configurações, e se o
 * portão parental está aberto (sessão do adulto expira sozinha).
 */
import { create } from 'zustand';
import { configureAudio } from '@/audio/context';
import { mic } from '@/audio/mic';
import { music } from '@/audio/music';
import type { Child, ChildSettings } from '@/data/types';

/** A área do adulto fecha após 15 min sem uso. */
export const ADULT_SESSION_MS = 15 * 60 * 1000;
const CHILD_KEY = 'mdc:criancaAtual';

type AppState = {
  child: Child | null;
  settings: ChildSettings | null;
  adultUntil: number;
  selectChild: (child: Child, settings: ChildSettings) => void;
  setSettings: (settings: ChildSettings) => void;
  clearChild: () => void;
  unlockAdult: () => void;
  touchAdult: () => void;
  lockAdult: () => void;
};

function applyAudio(child: Child | null, s: ChildSettings | null) {
  configureAudio({
    childName: child?.nickname ?? '',
    volume: s?.volume ?? 0.8,
    voiceOn: s?.voiceOn ?? true,
    voiceRate: s?.voiceRate ?? 1,
    musicOn: s?.musicOn ?? false,
  });
  mic.configure(s?.micOn ?? false);
  music.sync();
}

export const useApp = create<AppState>((set, get) => ({
  child: null,
  settings: null,
  adultUntil: 0,
  selectChild: (child, settings) => {
    sessionStorage.setItem(CHILD_KEY, child.id);
    applyAudio(child, settings);
    set({ child, settings });
  },
  setSettings: (settings) => {
    applyAudio(get().child, settings);
    set({ settings });
  },
  clearChild: () => {
    sessionStorage.removeItem(CHILD_KEY);
    configureAudio({ musicOn: false, childName: '' });
    mic.configure(false);
    music.stop();
    set({ child: null, settings: null });
  },
  unlockAdult: () => set({ adultUntil: Date.now() + ADULT_SESSION_MS }),
  touchAdult: () => {
    if (get().adultUntil > Date.now()) set({ adultUntil: Date.now() + ADULT_SESSION_MS });
  },
  lockAdult: () => set({ adultUntil: 0 }),
}));

export function storedChildId(): string | null {
  return typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(CHILD_KEY) : null;
}

export function isAdultUnlocked(): boolean {
  return useApp.getState().adultUntil > Date.now();
}
