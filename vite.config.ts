import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/postcss';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5050',
        changeOrigin: true,
      },
      '/health': {
        target: 'http://localhost:5050',
        changeOrigin: true,
      },
    },
  },
  css: {
    postcss: {
      plugins: [tailwind()],
    },
  },
});
