// tsc compiles the components but leaves their CSS Modules behind; copy them
// into dist beside the CommonJS files so the built package is whole.
//
// The ES-module build (dist/esm) imports the same stylesheets: its
// `import './X.module.css'` lines are pointed one folder up, so an app that
// loads a component and also imports `@ezinputs/ui/X.module.css` directly
// gets ONE stylesheet module, not two copies with different class names.
import { cpSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const pkg = join(dirname(fileURLToPath(import.meta.url)), '..');
const walk = (d) => readdirSync(d).flatMap((n) => { const f = join(d, n); return statSync(f).isDirectory() ? walk(f) : [f]; });

let n = 0;
for (const f of walk(join(pkg, 'src')).filter((f) => f.endsWith('.css'))) {
    cpSync(f, join(pkg, 'dist', relative(join(pkg, 'src'), f)));
    n++;
}
console.log(`copied ${n} CSS file(s) to dist`);

const esm = join(pkg, 'dist', 'esm');
let m = 0;
for (const f of walk(esm).filter((f) => f.endsWith('.js'))) {
    const text = readFileSync(f, 'utf8');
    const next = text.replace(/(from\s+|import\s+)(['"])(\.{1,2}\/[^'"]+\.css)\2/g, (_, lead, q, spec) => {
        // Where the sheet sits in the ESM tree, mapped to the same place under dist.
        const inEsm = join(dirname(f), spec);
        const target = join(pkg, 'dist', relative(esm, inEsm));
        let rel = relative(dirname(f), target).split(sep).join('/');
        if (!rel.startsWith('.')) rel = './' + rel;
        m++;
        return `${lead}${q}${rel}${q}`;
    });
    if (next !== text) writeFileSync(f, next);
}
// Node reads .js under dist/esm as ES modules (the package itself is CommonJS).
writeFileSync(join(esm, 'package.json'), '{ "type": "module" }\n');
console.log(`pointed ${m} stylesheet import(s) in dist/esm at dist`);

// Every rewritten import must land on a real sheet under dist, outside esm/.
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
const broken = [];
for (const f of walk(esm).filter((f) => f.endsWith('.js'))) {
    for (const [, spec] of readFileSync(f, 'utf8').matchAll(/['"](\.{1,2}\/[^'"]+\.css)['"]/g)) {
        const t = resolve(dirname(f), spec);
        if (!existsSync(t) || t.startsWith(esm + sep)) broken.push(`${relative(pkg, f)} → ${spec}`);
    }
}
if (broken.length) {
    console.error(`stylesheet imports that miss:\n  ${broken.join('\n  ')}`);
    process.exit(1);
}
