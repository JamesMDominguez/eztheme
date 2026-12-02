// tsc compiles the components but leaves their CSS Modules behind; copy them
// into dist beside the compiled files so the built package is whole.
import { cpSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const pkg = join(dirname(fileURLToPath(import.meta.url)), '..');
const walk = (d) => readdirSync(d).flatMap((n) => { const f = join(d, n); return statSync(f).isDirectory() ? walk(f) : [f]; });
let n = 0;
for (const f of walk(join(pkg, 'src')).filter((f) => f.endsWith('.css'))) {
    cpSync(f, join(pkg, 'dist', relative(join(pkg, 'src'), f)));
    n++;
}
console.log(`copied ${n} CSS file(s) to dist`);
