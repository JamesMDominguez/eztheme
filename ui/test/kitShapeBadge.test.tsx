/**
 * ShapeBadge (README, "ShapeBadge"): a glyph on one of Material 3
 * Expressive's shapes, its pick-by-key identity, and the outlines the
 * stylesheet morphs it to.
 */
import { describe, it, expect } from 'vitest';
import * as React from 'react';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { render } from '@testing-library/react';
import { ShapeBadge, HeroBurst, IDENTITY_SHAPES, SHAPE_LIBRARY, shapeForKey, shapeForKeyAt } from '@ezinputs/ui/ShapeBadge';
import { badgeOutline, badgePartner, BADGE_PARTNERS } from '../src/shapeBadgeShapes';
import { shapeTokensBlock } from '../src/shapeBadgeTokens';

const commands = (d: string) => d.replace(/[^A-Za-z]/g, '');

describe('ShapeBadge', () => {
    it('draws one hidden shape in the 100-unit box with the glyph on it', () => {
        const { container } = render(<ShapeBadge fill="red" size={40}><span data-testid="g">F</span></ShapeBadge>);
        const svg = container.querySelector('svg')!;
        expect(svg.getAttribute('viewBox')).toBe('-50 -50 100 100');
        expect(svg.getAttribute('width')).toBe('40');
        expect(svg.getAttribute('aria-hidden')).toBe('true');
        expect(container.querySelectorAll('path')).toHaveLength(1);
        expect(container.querySelector('path')!.getAttribute('fill')).toBe('red');
        expect(container.querySelector('.ez-shape-badge-glyph')!.textContent).toBe('F');
        expect(container.firstElementChild!.tagName).toBe('SPAN');
    });

    it('marks its hover partner, and none on a pixel shape', () => {
        const { container, rerender } = render(<ShapeBadge fill="red" shape="cookie" />);
        expect(BADGE_PARTNERS).toContain(container.querySelector('path')!.getAttribute('data-ez-badge-shape'));
        rerender(<ShapeBadge fill="red" shape="pixelCircle" />);
        expect(container.querySelector('path')!.hasAttribute('data-ez-badge-shape')).toBe(false);
    });

    it('gives every soft badge and its partners the same run of commands, so CSS can morph between them', () => {
        const rest = commands(badgeOutline(SHAPE_LIBRARY.cookie));
        for (const name of IDENTITY_SHAPES) {
            const partner = badgePartner(name);
            if (!partner) continue;
            expect(commands(badgeOutline(SHAPE_LIBRARY[name]))).toBe(rest);
            expect(commands(badgeOutline(SHAPE_LIBRARY[partner]))).toBe(rest);
        }
    });
});

describe('shapeForKey', () => {
    it('is stable for a key and stays in the identity set', () => {
        expect(shapeForKey('Inload Fall 2026')).toBe(shapeForKey('Inload Fall 2026'));
        for (const key of ['a', 'Comptime', 'Resume 2026', '', null]) expect(IDENTITY_SHAPES).toContain(shapeForKey(key));
    });

    it('starts a run on the key\'s own shape and steps on from there', () => {
        expect(shapeForKeyAt('Comptime', 0)).toBe(shapeForKey('Comptime'));
        expect(shapeForKeyAt('Comptime', 1)).not.toBe(shapeForKeyAt('Comptime', 0));
    });
});

describe('HeroBurst', () => {
    it('is a hidden burst of the given size', () => {
        const { container } = render(<HeroBurst fill="blue" size={200} />);
        const svg = container.querySelector('svg')!;
        expect(svg.getAttribute('width')).toBe('200');
        expect(svg.getAttribute('aria-hidden')).toBe('true');
        expect(svg.classList.contains('ez-hero-burst')).toBe(true);
    });
});

describe('the stylesheet', () => {
    const css = fs.readFileSync(path.join(__dirname, '..', 'src', 'ShapeBadge.module.css'), 'utf8');

    it('carries the current outlines (run scripts/generate-shape-tokens.mjs if not)', () => {
        const START = '/* shape-tokens:start */\n';
        const block = css.slice(css.indexOf(START) + START.length, css.indexOf('/* shape-tokens:end */'));
        expect(block).toBe(shapeTokensBlock());
    });

    it('morphs only where the page allows it', () => {
        // Each rule that sets d: its selector, whatever its line breaks.
        const selectors = [...css.matchAll(/([^{}]+)\{[^{}]*\bd: var\(--ez-shape-/g)].map((m) => m[1]);
        expect(selectors.length).toBe(5);
        for (const sel of selectors) expect(sel).toContain(':root:not([data-ez-shape-still])');
    });
});
