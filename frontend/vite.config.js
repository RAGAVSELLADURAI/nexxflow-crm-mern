import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/nexxflow-crm-mern/',
  plugins: [react()],
  server: {
    port: 5173,
  },
});
