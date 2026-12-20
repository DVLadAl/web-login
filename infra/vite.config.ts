import { defineConfig } from 'vitest/config';

export default defineConfig({
    base: './',
    server: {
        port: 5173,
    },
    preview: {
        port: 4173,
    },
    test: {
        environment: 'jsdom',
        include: ['tests/**/*.test.ts'],
        restoreMocks: true,
        coverage: {
            provider: 'v8',
            reporter: ['text', 'html'],
            include: ['src/**/*.ts'],
            exclude: ['src/main.ts', 'src/types.ts'],
        },
    },
});
