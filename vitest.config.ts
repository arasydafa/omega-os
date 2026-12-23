import { defineConfig } from 'vitest/config';

// esbuild (built into Vitest) handles TSX with the automatic JSX runtime,
// so no extra transform plugin is needed for tests.
export default defineConfig({
  // The docs app imports the package by name; point it at the source so its tests run against the working tree.
  resolve: { alias: [{ find: /^@omega-os\/ui$/, replacement: new URL('./src/index.ts', import.meta.url).pathname }] },
  test: {
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    globals: true,
    // Vitest blanks stylesheets by default. tokens.css is read as raw text by tokens.test.ts.
    css: { include: [/tokens\.css/] },
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.test.*', 'src/**/*.d.ts', 'src/index.ts'],
    },
  },
});
