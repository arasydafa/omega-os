import '@testing-library/jest-dom/vitest';
import { configure } from '@testing-library/react';

// Lazy imports (react-markdown) can take longer than the 1s default on a busy machine or CI runner.
configure({ asyncUtilTimeout: 5000 });
