import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' so the production build also works when opened directly from disk
export default defineConfig({
  base: './',
  plugins: [react()],
});
