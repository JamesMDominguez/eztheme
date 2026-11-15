#!/usr/bin/env node
// Points a package's built output at the MUI compatibility layer.
//
//   node ../ui/scripts/rewrite-mui-imports.mjs dist
//
// The app aliases @mui/* to packages/ui/src/mui (tsconfig paths, Jest), so its
// sources keep importing '@mui/material'. A package's own `tsc` build copies
// those specifiers into dist unchanged, which would leave the published files
// needing the real MUI. This rewrites them, in the .js and .d.ts files, to
// @ezinputs/ui's built layer (its `exports` map "./*" to dist/*.js):
//
//   @mui/material             → @ezinputs/ui/mui/index
//   @mui/material/styles      → @ezinputs/ui/mui/styles/index
//   @mui/material/<Name>      → @ezinputs/ui/mui/<Name>
//   @mui/icons-material       → @ezinputs/ui/mui/icons/index
//   @mui/icons-material/<Ic>  → @ezinputs/ui/mui/icons/<Ic>
//   @mui/utils                → @ezinputs/ui/mui/muiUtils
//
// It fails if any other @mui/* or @emotion/* specifier is left, so a new kind
// of import can't slip into a build unnoticed.

import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = process.argv[2];
if (!dist) {
    console.error('usage: rewrite-mui-imports.mjs <distDir>');
    process.exit(2);
}

const target = (spec) => {
    if (spec === '@mui/material') return '@ezinputs/ui/mui/index';
    if (spec === '@mui/material/styles') return '@ezinputs/ui/mui/styles/index';
    if (spec.startsWith('@mui/material/')) return `@ezinputs/ui/mui/${spec.slice('@mui/material/'.length)}`;
    if (spec === '@mui/icons-material') return '@ezinputs/ui/mui/icons/index';
    if (spec.startsWith('@mui/icons-material/')) return `@ezinputs/ui/mui/icons/${spec.slice('@mui/icons-material/'.length)}`;
    if (spec === '@mui/utils') return '@ezinputs/ui/mui/muiUtils';
    return null;
};

// A quoted module specifier after require( / from / import( / import.
const SPECIFIER = /((?:require\(|from\s+|import\(|import\s+)\s*)(['"])(@(?:mui|emotion)\/[^'"]+)\2/g;

function walk(dir, out = []) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = join(dir, entry.name);
        if (entry.isDirectory()) walk(full, out);
        else if (/\.(js|cjs|mjs|d\.ts)$/.test(entry.name)) out.push(full);
    }
    return out;
}

let files = 0;
let rewrites = 0;
const left = [];
for (const file of walk(dist)) {
    const src = readFileSync(file, 'utf8');
    const out = src.replace(SPECIFIER, (whole, lead, quote, spec) => {
        const to = target(spec);
        if (!to) {
            left.push(`${relative(dist, file)}: ${spec}`);
            return whole;
        }
        rewrites++;
        return `${lead}${quote}${to}${quote}`;
    });
    if (out !== src) {
        writeFileSync(file, out);
        files++;
    }
}
if (left.length) {
    console.error(`rewrite-mui-imports: no target for:\n  ${left.join('\n  ')}`);
    process.exit(1);
}
console.log(`rewrite-mui-imports: ${rewrites} import(s) in ${files} file(s) now point at @ezinputs/ui/mui`);
