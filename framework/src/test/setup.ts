import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// В jsdom нет window.matchMedia — задаём безопасную заглушку по умолчанию.
Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: (query: string) => ({
        matches: false,
        media: query,
    }),
});

afterEach(() => {
    cleanup();
});
