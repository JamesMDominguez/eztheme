// The @ezinputs/ui docs: `npm run docs` at the repo root.
// The kit and eztheme are imported from source (ui/src, src), so the docs
// always show the code in this checkout, not a release.
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
    root: here('.'),
    base: './',
    resolve: {
        alias: [
            { find: /^@ezinputs\/ui\/(.*)$/, replacement: `${here('../ui/src')}/$1` },
            { find: /^eztheme\/dom$/, replacement: here('../src/dom.ts') },
            { find: /^eztheme$/, replacement: here('../src/index.ts') },
        ],
    },
    esbuild: { jsx: 'automatic' },
    server: { port: 4180, host: '127.0.0.1' },
    preview: { port: 4181, host: '127.0.0.1' },
    build: { outDir: here('dist'), emptyOutDir: true },
});
