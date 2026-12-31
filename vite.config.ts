import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const basePath = process.env.VITE_BASE_PATH || '/';

export default defineConfig({
  base: basePath,
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['logo.png', 'favicon.svg', 'apple-touch-icon.svg'],
      manifest: {
        name: 'LearnPocket — Révisions & Rappel Actif',
        short_name: 'LearnPocket',
        description:
          'Planification et suivi des révisions par répétition espacée et rappel actif, par matière, avec fiches PDF 2 pages recto-verso (FR/EN/AR).',
        theme_color: '#003399',
        background_color: '#f6f8fc',
        display: 'standalone',
        orientation: 'any',
        id: basePath,
        start_url: `${basePath}index.html`,
        scope: basePath,
        icons: [
          {
            src: 'logo.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
          {
            src: 'favicon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/fonts\.(?:googleapis|gstatic)\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
            },
          },
        ],
      },
    }),
  ],
});
