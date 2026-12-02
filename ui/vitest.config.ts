import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

export default defineConfig({
    resolve: { alias: [{ find: /^@ezinputs\/ui\/(.*)$/, replacement: fileURLToPath(new URL('./src/$1', import.meta.url)) }] },
    test: {
        environment: 'jsdom',
        globals: true,
        include: ['test/**/*.test.{ts,tsx,js}'],
        setupFiles: ['test/setup.ts'],
        css: { modules: { classNameStrategy: 'non-scoped' } },
    },
});
