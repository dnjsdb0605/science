import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';

export default defineConfig({
  // GitHub Pages(dnjsdb0605.github.io/science/)에서 열리도록 상대 경로로 빌드해요.
  base: './',
  plugins: [react()],
});
