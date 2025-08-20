import { defineConfig } from 'vite';
import path from 'path';
export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: {
        'index.html': path.resolve('index.html'),
      },
    },
  },
});
