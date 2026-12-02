/**
 * The opt-in M3 look (README, "The M3 look"): the tonal Button, DialogHead,
 * and the stylesheet rules that only apply inside [data-ez-look="m3"], so the
 * kit's default (MUI) look stays as it was for apps that don't opt in.
 */
import { describe, it, expect, vi } from 'vitest';
import * as React from 'react';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from '@ezinputs/ui/Button';
import { Dialog, DialogHead, DialogContent } from '@ezinputs/ui/Dialog';

// Split a selector list on its top-level commas, not those inside :is() or :where().
const parts = (sel: string) => {
    const out: string[] = [];
    let depth = 0, cur = '';
    for (const ch of sel) {
        if (ch === '(') depth++;
        if (ch === ')') depth--;
        if (ch === ',' && depth === 0) { out.push(cur); cur = ''; } else cur += ch;
    }
    return [...out, cur];
};
const css = (name: string) => fs.readFileSync(path.join(__dirname, '..', 'src', name), 'utf8');

describe('Button variant="tonal"', () => {
    it('renders a button with the tonal class', () => {
        render(<Button variant="tonal">Save draft</Button>);
        const b = screen.getByRole('button', { name: 'Save draft' });
        expect(b.className).toMatch(/tonal/);
        expect(b.className).not.toMatch(/contained/);
    });
});

describe('DialogHead', () => {
    it('labels the dialog with its title and closes from the round button', () => {
        const onClose = vi.fn();
        render(
            <Dialog open onClose={() => undefined}>
                <DialogHead icon={<span>i</span>} title="Rename form" subtitle="Members see the new name." onClose={onClose} />
                <DialogContent>Body</DialogContent>
            </Dialog>,
        );
        const dialog = screen.getByRole('dialog', { name: 'Rename form' });
        expect(screen.getByRole('heading', { level: 2, name: 'Rename form' })).toBeTruthy();
        expect(dialog.textContent).toContain('Members see the new name.');
        fireEvent.click(screen.getByRole('button', { name: 'Close' }));
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('has no close button without onClose, and takes a tone and a custom tile', () => {
        render(
            <Dialog open onClose={() => undefined}>
                <DialogHead tone="danger" title="Delete form" tile={<span data-testid="mine" />} />
            </Dialog>,
        );
        expect(screen.queryByRole('button', { name: 'Close' })).toBeNull();
        expect(screen.getByTestId('mine')).toBeTruthy();
        expect(document.querySelector('.ez-dialog-head-tile')).toBeNull();
    });
});

describe('the M3 rules are opt-in', () => {
    it.each(['Button.module.css', 'Dialog.module.css', 'Menu.module.css'])('%s scopes its M3 rules to [data-ez-look="m3"]', (file) => {
        const src = css(file);
        expect(src).toContain(':where([data-ez-look="m3"])');
        // Every rule after the M3 marker is scoped, so the default look is untouched.
        const after = src.slice(src.lastIndexOf('/*', src.indexOf('── The M3 look ──')));
        const selectors = after
            .replace(/\/\*[\s\S]*?\*\//g, '')
            .split('{')
            .slice(0, -1)
            .map((s) => s.split('}').pop()!.trim())
            .filter((s) => s && !s.startsWith('@'));
        for (const sel of selectors) {
            for (const part of parts(sel)) expect(part.trim()).toMatch(/^:where\(\[data-ez-look="m3"\]\)/);
        }
    });
});
