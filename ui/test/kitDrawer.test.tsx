/**
 * The kit's temporary Drawer: a right-hand sheet on the kit Modal. What it
 * draws is proven against MUI's in a browser (scripts/parity/kit-compare.mjs,
 * the "drawer" cases); this is the behaviour, and the theme rules it is in.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { Drawer } from '@ezinputs/ui/Drawer';

const fs = require('fs');
const path = require('path');

const focused = () => document.activeElement as HTMLElement;

beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(document, 'hasFocus').mockReturnValue(true);
});
afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
});

function Harness({ onClose }: { onClose?: (reason: string) => void }) {
    const [open, setOpen] = React.useState(false);
    return (
        <>
            <button type="button" onClick={() => setOpen(true)}>Settings</button>
            <Drawer
                anchor="right"
                open={open}
                onClose={(_e, reason) => { onClose?.(reason); setOpen(false); }}
                paperClassName="sheet"
                paperProps={{ 'aria-label': 'Display settings', role: 'dialog' }}
            >
                <button type="button">Compact</button>
            </Drawer>
        </>
    );
}

describe('Drawer', () => {
    it('opens a right-hand paper with its stable classes and takes focus', async () => {
        render(<Harness />);
        fireEvent.click(screen.getByText('Settings'));
        await act(async () => { vi.advanceTimersByTime(50); });
        const paper = document.querySelector('.ez-drawer-paper') as HTMLElement;
        expect(paper).not.toBeNull();
        expect(paper.classList.contains('ez-drawer-paper-anchor-right')).toBe(true);
        expect(paper.classList.contains('ez-paper')).toBe(true);
        expect(paper.classList.contains('sheet')).toBe(true);
        expect(paper.getAttribute('aria-label')).toBe('Display settings');
        expect(paper.closest('.ez-drawer.ez-modal')).not.toBeNull();
        expect(paper.contains(focused())).toBe(true);
    });

    it('closes on Escape, with focus back on the trigger', async () => {
        const reasons: string[] = [];
        render(<Harness onClose={(r) => reasons.push(r)} />);
        const trigger = screen.getByText('Settings');
        trigger.focus();
        fireEvent.click(trigger);
        await act(async () => { vi.advanceTimersByTime(50); });
        fireEvent.keyDown(focused(), { key: 'Escape' });
        await act(async () => { vi.advanceTimersByTime(500); });
        expect(reasons).toEqual(['escapeKeyDown']);
        expect(document.querySelector('.ez-drawer-paper')).toBeNull();
        expect(focused()).toBe(trigger);
    });

    it('a click on the scrim closes it; a click on the paper does not', async () => {
        const reasons: string[] = [];
        render(<Harness onClose={(r) => reasons.push(r)} />);
        fireEvent.click(screen.getByText('Settings'));
        await act(async () => { vi.advanceTimersByTime(50); });
        fireEvent.click(document.querySelector('.ez-drawer-paper') as HTMLElement);
        expect(reasons).toEqual([]);
        fireEvent.click(document.querySelector('.ez-drawer .ez-backdrop') as HTMLElement);
        expect(reasons).toEqual(['backdropClick']);
    });
});

describe('the docked drawer (variant="permanent")', () => {
    const css = fs.readFileSync(path.join(__dirname, '../src/Drawer.module.css'), 'utf8');

    it('is a column in the page, not a modal: no scrim, no dialog, always shown', () => {
        const { container } = render(
            <Drawer variant="permanent" anchor="left" className="column" paperClassName="sheet">
                <a href="/home">Home</a>
            </Drawer>,
        );
        const column = container.firstElementChild as HTMLElement;
        expect(column.className).toContain('ez-drawer-docked');
        expect(column.className).toContain('column');
        const paper = column.firstElementChild as HTMLElement;
        for (const cls of ['ez-drawer-paper', 'ez-drawer-paper-anchor-left', 'ez-paper', 'sheet']) expect(paper.classList.contains(cls)).toBe(true);
        expect(screen.getByRole('link', { name: 'Home' })).toBeTruthy();
        expect(document.querySelector('.ez-modal, .ez-backdrop')).toBeNull();
    });

    it('reports the pointer coming and going on the column', () => {
        const enter = vi.fn();
        const leave = vi.fn();
        const { container } = render(<Drawer variant="permanent" onMouseEnter={enter} onMouseLeave={leave}>nav</Drawer>);
        fireEvent.mouseEnter(container.firstElementChild as HTMLElement);
        fireEvent.mouseLeave(container.firstElementChild as HTMLElement);
        expect(enter).toHaveBeenCalledTimes(1);
        expect(leave).toHaveBeenCalledTimes(1);
    });

    it('docks left with a divider on its right, and its sheet is listed ahead of globals.css', () => {
        expect(css).toMatch(/\.docked \{\s*flex: 0 0 auto;/);
        expect(css).toMatch(/\.anchor-left \{\s*left: 0;/);
        expect(css).toMatch(/\.docked-left \{\s*border-right: 1px solid var\(--ez-border/);
        expect(fs.readFileSync(path.join(__dirname, '../src/styles.ts'), 'utf8')).toContain("import './Drawer.module.css';");
    });
});
