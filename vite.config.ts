import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Supports both Vercel (base: '/') and GitHub Pages (VITE_BASE_PATH='/repo-name/')
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE_PATH || './',
  build: {
    target: 'es2020',
    sourcemap: false,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          r3f: ['@react-three/fiber', '@react-three/drei'],
        },
      },
    },
  },
});
