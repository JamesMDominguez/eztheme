/**
 * The pieces apps share to look like ezInputs (0.7.0): the theme sheet,
 * iconMarkup for plain-JS pages, and the rail's ezInputs sizes.
 */
import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { iconMarkup } from '../src/iconMarkup';
import HomeRounded from '../src/icons/HomeRounded';

const root = path.join(__dirname, '..');

describe('iconMarkup', () => {
    it('draws a kit icon as the same SVG the component renders', () => {
        const html = iconMarkup(HomeRounded, { size: 22 });
        expect(html).toMatch(/^<svg[^>]*class="ez-icon /);
        expect(html).toContain('viewBox="0 0 24 24"');
        expect(html).toContain('--ez-icon-size:22px');
        expect(html).toContain('<path');
    });
});

describe('the ezInputs theme sheet', () => {
    const brand = fs.readFileSync(path.join(root, 'src/themes/ezinputs.brand.css'), 'utf8');
    it('sets the brand gold and the Studio surfaces in light and dark', () => {
        expect(brand).toMatch(/:root\[data-eztheme="light"\] \{[^}]*--ez-accent: #c18b2f;/);
        expect(brand).toMatch(/:root\[data-eztheme="dark"\] \{[^}]*--ez-accent-ink:/);
        for (const v of ['--bg', '--sheet', '--card', '--row']) expect(brand).toContain(`${v}:`);
    });
    it('sets every colour the kit otherwise falls back to black for', () => {
        for (const v of ['--ez-action-active', '--ez-action-hover', '--ez-text-disabled', '--ez-sheet-bg', '--ez-font-family']) expect(brand).toContain(`${v}:`);
    });
    it('is built from eztheme\'s own Light and Dark blocks', () => {
        const built = path.join(root, 'dist/themes/ezinputs.css');
        if (!fs.existsSync(built)) return; // before the first build
        const text = fs.readFileSync(built, 'utf8');
        const themes = fs.readFileSync(path.join(root, '../dist/themes.css'), 'utf8');
        const light = themes.match(/\/\* Light \(app\) \*\/\n:root\[data-eztheme="light"\] \{[^}]*\}/)![0];
        expect(text).toContain(light);
        expect(text.indexOf(light)).toBeLessThan(text.indexOf('--ez-accent: #c18b2f'));
    });
});

describe('NavRail sizes', () => {
    const css = fs.readFileSync(path.join(root, 'src/NavRail.module.css'), 'utf8');
    it('is ezInputs\' rail: 4px padding, an 11px label, the open icon in accent ink', () => {
        expect(css).toMatch(/\.item \{[^}]*padding: 4px 2px;/);
        expect(css).toMatch(/--ez-rail-label-size, 11px/);
        expect(css).toMatch(/\.selected \.icon \{ color: var\(--ez-accent-ink/);
    });
});

describe('appBar.css', () => {
    const css = fs.readFileSync(path.join(root, 'src/appBar.css'), 'utf8');
    it('is ezInputs\' bar: 64px, a 48px search, bare 40px actions with 20px icons', () => {
        expect(css).toMatch(/\.ez-app-bar \{[^}]*height: var\(--ez-bar-height, 64px\);/);
        expect(css).toMatch(/\.ez-app-bar-search \{[^}]*height: 48px;/);
        expect(css).toMatch(/\.ez-app-bar-action \{[^}]*width: 40px;[^}]*height: 40px;/);
        expect(css).toMatch(/\.ez-app-bar-action svg \{ width: 20px; height: 20px; \}/);
        expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    });
    it('sits in the kit layer, and the theme sets the bar height', () => {
        expect(css).toContain('@layer ez-kit {');
        expect(fs.readFileSync(path.join(root, 'src/themes/ezinputs.brand.css'), 'utf8')).toContain('--ez-bar-height: 64px;');
    });
});
