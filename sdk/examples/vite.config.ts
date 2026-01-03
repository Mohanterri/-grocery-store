import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  define: {
    // Make sure env vars are available
    'process.env': {}
  },
  server: {
    port: 3000
  }
});