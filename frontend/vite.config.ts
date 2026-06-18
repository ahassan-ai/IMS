import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig({
  plugins: [
    react(),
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
      output: {
        manualChunks: {
          router: ['react-router-dom'],
          recharts: ['recharts'],
          calendar: ['react-big-calendar'],
          ui: ['lucide-react', 'react-hot-toast', 'clsx'],
          forms: ['react-hook-form', 'zod', '@hookform/resolvers'],
          i18n: ['i18next', 'react-i18next', 'i18next-browser-languagedetector'],
          state: ['zustand', '@tanstack/react-query'],
          network: ['axios'],
          dates: ['date-fns'],
          dnd: ['react-dnd', 'react-dnd-html5-backend'],
        },
      },
    },
  },
});
