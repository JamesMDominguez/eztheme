/**
 * @vitest-environment node
 *
 * `npm run icons:add` (scripts/generate-icons.mjs): an icon name finds
 * its glyph in @material-design-icons/svg, and the file comes out in the kit's
 * format. The script is an ES module, so it runs as a child process.
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
const { execFileSync, spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const root = path.join(__dirname, '..');
const script = path.join(root, 'scripts/generate-icons.mjs');
// npm may hoist it to the repo root, so find it the way Node does.
const source = path.dirname(require.resolve('@material-design-icons/svg/package.json'));

// Each kit name → the source file it must be drawn from.
const KNOWN = {
    Settings: 'filled/settings',
    SettingsOutlined: 'outlined/settings',
    SearchRounded: 'round/search',
    AcUnitRounded: 'round/ac_unit',
    DeleteSharp: 'sharp/delete',
    HomeTwoTone: 'two-tone/home',
    QrCode2Outlined: 'outlined/qr_code_2',
    OutlinedFlag: 'filled/outlined_flag',
    RoundedCornerRounded: 'round/rounded_corner',
    ThreeSixty: 'filled/360',
    FourK: 'filled/4k',
};

describe('generate-icons', () => {
    let out;
    beforeAll(() => {
        out = fs.mkdtempSync(path.join(os.tmpdir(), 'ez-icons-'));
        execFileSync(process.execPath, [script, ...Object.keys(KNOWN), '--out', out]);
    });
    afterAll(() => fs.rmSync(out, { recursive: true, force: true }));

    it.each(Object.entries(KNOWN))('draws %s from %s', (name, from) => {
        const file = fs.readFileSync(path.join(out, `${name}.tsx`), 'utf8');
        const svg = fs.readFileSync(path.join(source, `${from}.svg`), 'utf8');
        // The glyph's last visible path (earlier ones can be invisible padding).
        const d = [...svg.matchAll(/ d="([^"]+)"/g)].pop()[1];
        expect(file).toContain(`d="${d}"`);
        expect(file.startsWith(
            "// A Material Icons glyph (Google), Apache-2.0.\nimport { createIcon } from './createIcon';\n\n" +
            `export default createIcon("${name}", undefined, <>`,
        )).toBe(true);
        expect(file.endsWith('</>);\n')).toBe(true);
        expect(file).not.toMatch(/fill="none"|\s[a-z]+-[a-z]+=/);
    });

    it('writes nothing when a name matches no glyph', () => {
        const empty = path.join(out, 'none');
        const run = spawnSync(process.execPath, [script, 'Settings', 'NoSuchGlyphRounded', '--out', empty], { encoding: 'utf8' });
        expect(run.status).toBe(1);
        expect(run.stderr).toContain('NoSuchGlyphRounded');
        expect(fs.existsSync(empty)).toBe(false);
    });

    it('leaves an existing file alone without --force', () => {
        const file = path.join(out, 'Settings.tsx');
        fs.writeFileSync(file, 'kept');
        execFileSync(process.execPath, [script, 'Settings', '--out', out]);
        expect(fs.readFileSync(file, 'utf8')).toBe('kept');
    });
});
