// vite.config.js — configuração do Vite para o painel admin
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3001,          // porta separada do app principal (3000)
    proxy: {
      '/api': {
        target: 'http://localhost:5000', // backend Node.js
        changeOrigin: true,
      }
    }
  },
  build: {
    outDir: 'dist',
  }
});
