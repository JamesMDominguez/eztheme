/**
 * @ezinputs/ui/color computes exactly what MUI's colour functions did, string
 * for string. colorFixtures.json holds the answers MUI System 5.18 gave,
 * recorded before the package was removed.
 */
import { describe, it, expect, vi, afterAll } from 'vitest';
import * as ours from '@ezinputs/ui/color';
import fixtures from './colorFixtures.json';

const COLOURS = Object.keys(fixtures);
const result = (f: () => unknown) => { try { return f(); } catch (e: any) { return `THROWS ${e.message}`; } };
// The fixture went through JSON, so the answers do too.
const asStored = (value: unknown) => JSON.parse(JSON.stringify(value));

describe('@ezinputs/ui/color', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    afterAll(() => quiet.mockRestore());

    it.each(COLOURS)('%s: decompose, recompose, luminance, hex', (c) => {
        const want = (fixtures as any)[c];
        expect(asStored(result(() => ours.decomposeColor(c)))).toEqual(want.decompose);
        expect(asStored(result(() => ours.recomposeColor(ours.decomposeColor(c))))).toEqual(want.recompose);
        expect(asStored(result(() => ours.getLuminance(c)))).toEqual(want.luminance);
        if (want.hex !== null) expect(asStored(result(() => ours.rgbToHex(c)))).toEqual(want.hex);
    });

    it.each(COLOURS)('%s: alpha, darken, lighten, emphasize at every amount', (c) => {
        for (const [a, alpha, darken, lighten, emphasize] of (fixtures as any)[c].amounts) {
            expect(asStored([a, result(() => ours.alpha(c, a)), result(() => ours.darken(c, a)), result(() => ours.lighten(c, a)), result(() => ours.emphasize(c, a))]))
                .toEqual([a, alpha, darken, lighten, emphasize]);
        }
    });

    it('contrast ratios on every pair', () => {
        for (const a of COLOURS) {
            expect([a, asStored(COLOURS.map((b) => result(() => ours.getContrastRatio(a, b))))]).toEqual([a, (fixtures as any)[a].contrast]);
        }
    });

    it('throws on a CSS variable', () => {
        expect(() => ours.alpha('var(--ez-accent)', 0.1)).toThrow(/Unsupported/);
    });
});
