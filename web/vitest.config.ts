import { defineConfig, mergeConfig } from 'vitest/config';
import viteConfig from './vite.config';

// Tests run as a browser in Tokyo would: date output is checked in JST.
// Set before the test workers start, so they inherit it.
process.env.TZ = 'Asia/Tokyo';

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
    },
  }),
);
