#!/usr/bin/env node
// Adds Material icons to the kit (src/icons/, one file each), from the
// SVGs in @material-design-icons/svg (Google's Material Icons, Apache-2.0).
//
//   npm run icons:add -- SearchRounded Bolt
//
// A name is the PascalCase glyph plus a style suffix: none (filled), Outlined,
// Rounded, Sharp or TwoTone. An icon the kit already has is left alone unless
// --force: most were first drawn from MUI, whose path data is written
// differently. --out <dir> writes somewhere else.

import { createRequire } from 'node:module';
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(join(root, 'package.json'));
const source = dirname(require.resolve('@material-design-icons/svg/package.json'));
const kitDir = join(root, 'src/icons');

const SUFFIXES = [['TwoTone', 'two-tone'], ['Outlined', 'outlined'], ['Rounded', 'round'], ['Sharp', 'sharp']];

// A name can't start with a digit, so a glyph's leading number is spelled out
// (360 → ThreeSixty, 4k → FourK), as MUI's names did.
const NUMBERS = {
    1: 'One', 2: 'Two', 3: 'Three', 4: 'Four', 5: 'Five', 6: 'Six', 7: 'Seven', 8: 'Eight', 9: 'Nine',
    10: 'Ten', 11: 'Eleven', 12: 'Twelve', 13: 'Thirteen', 14: 'Fourteen', 15: 'Fifteen', 16: 'Sixteen',
    17: 'Seventeen', 18: 'Eighteen', 19: 'Nineteen', 20: 'Twenty', 21: 'TwentyOne', 22: 'TwentyTwo',
    23: 'TwentyThree', 24: 'TwentyFour', 30: 'Thirty', 60: 'Sixty', 123: 'OneTwoThree', 360: 'ThreeSixty',
};

const capital = (word) => word.charAt(0).toUpperCase() + word.slice(1);

/** The kit's name for a source file: `ac_unit` → `AcUnit`. */
export function pascalName(file) {
    return file.split('_').map((word, i) => {
        const number = i === 0 && /^(\d+)(.*)$/.exec(word);
        return number && NUMBERS[number[1]] ? NUMBERS[number[1]] + capital(number[2]) : capital(word);
    }).join('');
}

/** `SearchRounded` → { variant: 'round', file: 'search' }, or null if there is no such glyph. */
export function resolveIcon(name) {
    const [suffix, variant] = SUFFIXES.find(([s]) => name.endsWith(s) && name !== s) ?? ['', 'filled'];
    const stem = name.slice(0, name.length - suffix.length);
    const file = readdirSync(join(source, variant))
        .map((f) => f.replace(/\.svg$/, ''))
        .find((f) => pascalName(f) === stem);
    return file ? { variant, file } : null;
}

// HTML attribute names → JSX prop names for the few SVG attributes icons use.
const toJsx = (inner) => inner
    .replace(/\b(fill|clip)-(rule|opacity)=/g, (_, a, b) => `${a}${capital(b)}=`)
    .replace(/\benable-background="[^"]*"\s*/g, '')
    .replace(/<(\w+)([^<>]*?)><\/\1>/g, '<$1$2/>')
    .replace(/\s*\/>/g, ' />');

/** The text of one icon file. */
export function iconModule(name) {
    const found = resolveIcon(name);
    if (!found) throw new Error(`No Material icon is named ${name}`);
    const svg = readFileSync(join(source, found.variant, `${found.file}.svg`), 'utf8').trim();
    const m = /^<svg[^>]*viewBox="([^"]+)"[^>]*>([\s\S]*)<\/svg>$/.exec(svg);
    if (!m) throw new Error(`Unexpected markup for ${name}: ${svg.slice(0, 120)}`);
    const [, viewBox, markup] = m;
    // The source pads some glyphs with an invisible 24×24 box.
    const inner = toJsx(markup.replace(/<path[^<>]*fill="none"[^<>]*\/>|<path[^<>]*fill="none"[^<>]*><\/path>/g, ''));
    const unknown = /\s([a-z]+[-:][a-z:-]+)=/.exec(inner);
    if (unknown) throw new Error(`${name} uses the attribute ${unknown[1]}, which toJsx doesn't translate`);
    return `// A Material Icons glyph (Google), Apache-2.0.
import { createIcon } from './createIcon';

export default createIcon(${JSON.stringify(name)}, ${viewBox === '0 0 24 24' ? 'undefined' : JSON.stringify(viewBox)}, <>${inner}</>);
`;
}

function main(argv) {
    const args = [...argv];
    const force = args.includes('--force');
    if (force) args.splice(args.indexOf('--force'), 1);
    const at = args.indexOf('--out');
    const outDir = at < 0 ? kitDir : resolve(args.splice(at, 2)[1] ?? '');
    if (!args.length || args.some((a) => !/^[A-Z][A-Za-z0-9]*$/.test(a))) {
        throw new Error('usage: npm run icons:add -- <IconName>... [--force] [--out <dir>]');
    }
    // Build every file first, so one wrong name writes nothing.
    const files = args.map((name) => [name, iconModule(name)]);
    mkdirSync(outDir, { recursive: true });
    for (const [name, body] of files) {
        const file = join(outDir, `${name}.tsx`);
        if (existsSync(file) && !force) {
            console.log(`${name}: already there, left alone (--force to redraw it)`);
            continue;
        }
        writeFileSync(file, body);
        console.log(`${name}: wrote ${relative(root, file)}`);
    }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    try {
        main(process.argv.slice(2));
    } catch (e) {
        console.error(e.message);
        process.exit(1);
    }
}
