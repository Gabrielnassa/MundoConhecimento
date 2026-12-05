/**
 * Estado global leve: criança que está jogando + configurações.
 * A área dos pais é livre (sem portão nem conta): ver docs/PLANO.md.
 */
import { create } from 'zustand';
import { configureAudio } from '@/audio/context';
import { mic } from '@/audio/mic';
import { music } from '@/audio/music';
import type { Child, ChildSettings } from '@/data/types';
import { configurarConfete } from '@/lib/confetti';

const CHILD_KEY = 'mdc:criancaAtual';

type AppState = {
  child: Child | null;
  settings: ChildSettings | null;
  selectChild: (child: Child, settings: ChildSettings) => void;
  setSettings: (settings: ChildSettings) => void;
  clearChild: () => void;
};

function applyAudio(child: Child | null, s: ChildSettings | null) {
  configureAudio({
    childName: child?.nickname ?? '',
    volume: s?.volume ?? 0.8,
    voiceOn: s?.voiceOn ?? true,
    voiceRate: s?.voiceRate ?? 1,
    musicOn: s?.musicOn ?? false,
    jinglesOn: s?.jinglesOn ?? true,
  });
  configurarConfete(s?.confettiOn ?? true);
  mic.configure(s?.micOn ?? false);
  music.sync();
}

export const useApp = create<AppState>((set, get) => ({
  child: null,
  settings: null,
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
}));

export function storedChildId(): string | null {
  return typeof sessionStorage !== 'undefined' ? sessionStorage.getItem(CHILD_KEY) : null;
}
