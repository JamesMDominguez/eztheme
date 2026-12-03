/**
 * The opt-in M3 look (README, "The M3 look"): the tonal Button, DialogHead,
 * and the stylesheet rules that only apply inside [data-ez-look="m3"], so the
 * kit's default (MUI) look stays as it was for apps that don't opt in.
 */
import { describe, it, expect, vi } from 'vitest';
import * as React from 'react';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Button } from '@ezinputs/ui/Button';
import { Dialog, DialogHead, DialogContent } from '@ezinputs/ui/Dialog';
import { NavRail, NavRailItem } from '@ezinputs/ui/NavRail';
import { Switch } from '@ezinputs/ui/Switch';
import { Chip } from '@ezinputs/ui/Chip';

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

describe('Switch', () => {
    it('draws the check in the thumb only when on (the M3 look shows it)', () => {
        const { container, rerender } = render(<Switch checked={false} onChange={() => undefined} inputProps={{ 'aria-label': 'Alerts' }} />);
        expect(container.querySelector('.ez-switch-thumb svg')).toBeNull();
        rerender(<Switch checked onChange={() => undefined} inputProps={{ 'aria-label': 'Alerts' }} />);
        expect(container.querySelector('.ez-switch-thumb svg')).toBeTruthy();
        expect((screen.getByRole('checkbox', { name: 'Alerts' }) as HTMLInputElement).checked).toBe(true);
    });
});

describe('Chip selected (a filter chip)', () => {
    it('is a toggle: aria-pressed follows selected, and a check leads when on', () => {
        const onClick = vi.fn();
        const { rerender } = render(<Chip label="In progress" selected={false} onClick={onClick} icon={<span data-testid="own" />} />);
        const chip = screen.getByRole('button', { name: 'In progress' });
        expect(chip.getAttribute('aria-pressed')).toBe('false');
        expect(screen.getByTestId('own')).toBeTruthy();
        expect(chip.className).not.toMatch(/ez-chip-selected/);
        fireEvent.click(chip);
        expect(onClick).toHaveBeenCalledTimes(1);
        rerender(<Chip label="In progress" selected onClick={onClick} icon={<span data-testid="own" />} />);
        expect(chip.getAttribute('aria-pressed')).toBe('true');
        expect(chip.className).toMatch(/ez-chip-selected/);
        expect(screen.queryByTestId('own')).toBeNull();
        expect(chip.querySelector('svg.ez-chip-icon')).toBeTruthy();
    });

    it('stays a plain chip without selected', () => {
        render(<Chip label="Draft" onClick={() => undefined} />);
        expect(screen.getByRole('button', { name: 'Draft' }).hasAttribute('aria-pressed')).toBe(false);
    });
});

describe('the M3 rules are opt-in', () => {
    it.each(['Button.module.css', 'Dialog.module.css', 'Menu.module.css', 'Input.module.css', 'Switch.module.css', 'Chip.module.css', 'ControlLabel.module.css'])('%s scopes its M3 rules to [data-ez-look="m3"]', (file) => {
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

describe('NavRail sliding tab', () => {
    // jsdom lays nothing out, so give every rail item a box: 58px tall, stacked.
    function laidOut() {
        const h = vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (this: HTMLElement) {
            return this.classList.contains('ez-nav-rail-item') ? 58 : 0;
        });
        const t = vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function (this: HTMLElement) {
            const items = [...(this.parentElement?.querySelectorAll('.ez-nav-rail-item') ?? [])];
            return 46 + items.indexOf(this) * 58;
        });
        const c = vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(600);
        return () => { h.mockRestore(); t.mockRestore(); c.mockRestore(); };
    }

    function Rail() {
        const [open, setOpen] = React.useState('Home');
        return (
            <NavRail aria-label="Main">
                {['Home', 'Inbox', 'Forms'].map((l) => (
                    <NavRailItem key={l} icon={<svg />} label={l} selected={open === l} onClick={() => setOpen(l)} />
                ))}
            </NavRail>
        );
    }

    it('places one tab on the open item and follows it', async () => {
        const restore = laidOut();
        try {
            const { container } = render(<Rail />);
            const nav = container.querySelector('nav')!;
            const tab = () => container.querySelector<HTMLElement>('.ez-nav-rail-tab')!;
            expect(nav.hasAttribute('data-ez-tab')).toBe(true);
            expect(container.querySelectorAll('.ez-nav-rail-tab')).toHaveLength(1);
            expect(tab().getAttribute('aria-hidden')).toBe('true');
            expect(tab().style.top).toBe('46px');
            expect(tab().style.bottom).toBe(`${600 - 46 - 58}px`);
            fireEvent.click(screen.getByRole('button', { name: 'Forms' }));
            await waitFor(() => expect(tab().style.top).toBe(`${46 + 2 * 58}px`));
        } finally {
            restore();
        }
    });

    it('draws no tab before layout: the open item paints its own', () => {
        const { container } = render(<Rail />);
        expect(container.querySelector('.ez-nav-rail-tab')).toBeNull();
        expect(container.querySelector('nav')!.hasAttribute('data-ez-tab')).toBe(false);
    });
});
