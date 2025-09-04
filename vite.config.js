import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/user': 'http://localhost:3000',
      '/doctors': 'http://localhost:3000',
      '/appointment': 'http://localhost:3000',
      '/offices': 'http://localhost:3000',
      '/medications': 'http://localhost:3000'
    }
  }
});
