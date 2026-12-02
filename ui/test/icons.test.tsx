/**
 * @vitest-environment node
 *
 * The kit's icons (src/icons): the set, and the props call sites
 * pass.
 */
import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const dir = path.join(__dirname, '..', 'src/icons');
const names = fs.readdirSync(dir).filter((f) => /^[A-Z].*\.tsx$/.test(f)).map((f) => f.replace(/\.tsx$/, ''));

// Vitest can't require() a .tsx file, so the set is loaded through the bundler.
const modules = import.meta.glob<{ default: React.ComponentType<any> }>('../src/icons/[A-Z]*.tsx', { eager: true });
const iconOf = (name: string) => modules[`../src/icons/${name}.tsx`].default;

const svgOf = (el: React.ReactElement) => renderToStaticMarkup(el);
const parts = (html: string) => {
    const m = /^<svg([^>]*)>([\s\S]*)<\/svg>$/.exec(html);
    if (!m) throw new Error(`not an svg: ${html.slice(0, 80)}`);
    const attrs = Object.fromEntries([...m[1].matchAll(/([\w-]+)="([^"]*)"/g)].map((a) => [a[1], a[2]]));
    return { attrs, inner: m[2] };
};

describe('vendored icons', () => {
    it('has a sizeable set', () => expect(names.length).toBeGreaterThan(300));

    it.each(names)('%s draws a glyph on the shared svg', (name) => {
        const Icon = iconOf(name);
        const { attrs, inner } = parts(svgOf(React.createElement(Icon)));
        expect(inner).toMatch(/<(path|circle|rect|g|polygon)\b/);
        expect(attrs).toMatchObject({ focusable: 'false', 'aria-hidden': 'true', 'data-testid': `${name}Icon` });
        expect(attrs.class.split(' ')).toContain('ez-icon');
    });

    it('takes the props call sites pass', () => {
        const Close = iconOf('Close');
        const html = svgOf(React.createElement(Close, { fontSize: 'small', color: 'error', titleAccess: 'Close', className: 'x' }));
        const { attrs, inner } = parts(html);
        expect(attrs.class.split(' ')).toEqual(expect.arrayContaining(['ez-icon', 'icon', 'small', 'tinted', 'x']));
        expect(attrs.style).toBe('--ez-icon-tint:var(--ez-danger)');
        expect(attrs.role).toBe('img');
        expect(attrs['aria-hidden']).toBeUndefined();
        expect(inner).toContain('<title>Close</title>');
    });

    it('sets size and colour through its own class, not an inline style, so parent rules still win', () => {
        const Close = iconOf('Close');
        const { attrs } = parts(svgOf(React.createElement(Close, { size: 16.8, tint: '#2563eb' })));
        expect(attrs.class.split(' ')).toEqual(expect.arrayContaining(['ez-icon', 'icon', 'sized', 'tinted']));
        expect(attrs.class.split(' ')).not.toContain('medium');
        expect(attrs.style).toBe('--ez-icon-size:16.8px;--ez-icon-tint:#2563eb');
    });

    it('puts htmlColor on the color attribute and leaves style inline', () => {
        const Close = iconOf('Close');
        const { attrs } = parts(svgOf(React.createElement(Close, { htmlColor: '#c00', style: { width: 18 } })));
        expect(attrs.color).toBe('#c00');
        expect(attrs.style).toBe('width:18px');
    });
});
