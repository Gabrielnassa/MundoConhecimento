import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { loadAudioManifest } from './audio/voice';
import './index.css';
import { startAutoSync } from './store/syncStore';

void loadAudioManifest();
startAutoSync();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// PWA: service worker só no build de produção (evita cache confuso no dev).
if (import.meta.env.PROD && import.meta.env.MODE !== 'demo') {
  void import('virtual:pwa-register').then(({ registerSW }) => registerSW({ immediate: true }));
}
