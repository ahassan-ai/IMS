import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';
import { visualizer } from 'rollup-plugin-visualizer';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'favicon.ico'],
      useCredentials: true,
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        runtimeCaching: [
          {
            urlPattern: /^\/api\/v1\/(audits|documents|findings|ncrs|capa|certificates|risks)/,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'ims-api-cache',
              expiration: { maxEntries: 200, maxAgeSeconds: 86400 },
              backgroundSync: { name: 'ims-sync-queue' },
            },
          },
          {
            urlPattern: /^\/api\/v1\/(users|departments|sites|roles)/,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'ims-reference-cache',
              expiration: { maxEntries: 100, maxAgeSeconds: 3600 },
            },
          },
        ],
      },
    }),
    process.env.ANALYZE === 'true' && visualizer({
      open: true,
      gzipSize: true,
      brotliSize: true,
      filename: 'dist/stats.html',
    }),
  ].filter(Boolean),
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: false,
        secure: false,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      external: ['fsevents'],
      output: {
        manualChunks(id: string) {
          if (id.includes('node_modules/react-router-dom')) return 'router';
          if (id.includes('node_modules/recharts')) return 'recharts';
          if (id.includes('node_modules/react-big-calendar')) return 'calendar';
          if (id.includes('node_modules/vite-plugin-pwa')) return 'pwa';
          if (id.includes('node_modules/lucide-react') || id.includes('node_modules/react-hot-toast') || id.includes('node_modules/clsx')) return 'ui';
          if (id.includes('node_modules/react-hook-form') || id.includes('node_modules/zod') || id.includes('node_modules/@hookform/resolvers')) return 'forms';
          if (id.includes('node_modules/i18next') || id.includes('node_modules/react-i18next') || id.includes('node_modules/i18next-browser-languagedetector')) return 'i18n';
          if (id.includes('node_modules/zustand') || id.includes('node_modules/@tanstack/react-query')) return 'state';
          if (id.includes('node_modules/axios')) return 'network';
          if (id.includes('node_modules/date-fns')) return 'dates';
          if (id.includes('node_modules/react-dnd')) return 'dnd';
        },
      },
    },
  },
});
