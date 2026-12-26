import type { TestingLibraryMatchers } from '@testing-library/jest-dom/matchers';

// jest-dom's own augmentation targets the old `Assertion<T>` shape; Vitest 5 changed it.
declare module 'vitest' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type, @typescript-eslint/no-unused-vars
  interface Matchers<R = unknown, T = unknown> extends TestingLibraryMatchers<unknown, R> {}
}
