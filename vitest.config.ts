import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './config/vitest.setup.ts',
    coverage: {
      reporter: ['text', 'html'],
      include: ['components/**/*.ts', 'components/**/*.tsx', 'lib/**/*.ts'],
    },
  },
});
