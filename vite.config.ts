/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig(({ mode }) => ({
  // Demonstração (`npm run build:demo`): caminhos relativos e sem service worker,
  // para rodar dentro de uma página hospedada.
  base: mode === 'demo' ? './' : '/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      disable: mode === 'demo',
      registerType: 'autoUpdate',
      injectRegister: false,
      includeAssets: ['icone.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Mundo do Conhecimento',
        short_name: 'Mundo',
        description: 'Brincar e aprender no seu tempo.',
        lang: 'pt-BR',
        start_url: '/',
        display: 'standalone',
        orientation: 'any',
        background_color: '#FFF8EC',
        theme_color: '#FFF8EC',
        icons: [
          { src: 'icone-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icone-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icone-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'icone.svg', sizes: 'any', type: 'image/svg+xml' },
        ],
      },
      workbox: {
        // Tudo que a criança precisa para jogar fica no cache (offline-first).
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,json,mp3}'],
        navigateFallback: '/index.html',
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
      },
    }),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    // O app inteiro fica em cache no aparelho (PWA offline); o pacote principal
    // (~230 kB gzip) inclui todo o conteúdo das trilhas de propósito.
    chunkSizeWarningLimit: 900,
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'supabase/tests/**/*.test.ts'],
    css: false,
  },
}));
