// Lets tests import a stylesheet's source text with `?raw` (handled by Vitest/Vite).
declare module '*.css?raw' {
  const source: string;
  export default source;
}
