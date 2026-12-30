import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // The licence data is part of the bundle, so the main file is larger than Vite's default limit.
    chunkSizeWarningLimit: 700,
  },
});
