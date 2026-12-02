/**
 * The kit's overlays and their keyboard (README, "Rules": each
 * menu, list and tooltip ships with a keyboard test).
 *
 * Menu, Select, Dialog and Tooltip, driven the way a person drives them:
 * arrow keys, Home / End, type-to-jump, Enter, Escape, Tab, and focus back on
 * the trigger afterwards. What each draws is proven against MUI in a browser
 * by scripts/parity/kit-compare.mjs; this is the behaviour.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { Menu, MenuItem, MenuDivider, MenuList, MenuSubheader } from '@ezinputs/ui/Menu';
import { Select } from '@ezinputs/ui/Select';
import { Dialog, DialogTitle, DialogContent, DialogActions } from '@ezinputs/ui/Dialog';
import { Tooltip } from '@ezinputs/ui/Tooltip';
import { Button } from '@ezinputs/ui/Button';

const flush = async () => {
    await act(async () => { vi.advanceTimersByTime(50); });
};
const key = (target: Element, k: string, opts: Record<string, unknown> = {}) => fireEvent.keyDown(target, { key: k, ...opts });
const focused = () => document.activeElement as HTMLElement;

beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(document, 'hasFocus').mockReturnValue(true);
});
afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
});

function MenuHarness({ onClose }: { onClose?: (reason: string) => void }) {
    const [anchor, setAnchor] = React.useState<HTMLElement | null>(null);
    const close = (_e: unknown, reason: string) => { onClose?.(reason); setAnchor(null); };
    return (
        <>
            <button type="button" onClick={(e) => setAnchor(e.currentTarget)}>Actions</button>
            <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={close}>
                <MenuItem>Profile</MenuItem>
                <MenuItem>Groups</MenuItem>
                <MenuItem disabled>Archived</MenuItem>
                <MenuDivider />
                <MenuItem>Gamma</MenuItem>
                <MenuItem>Delete</MenuItem>
            </Menu>
        </>
    );
}

describe('Menu', () => {
    it('opens with focus on the first item; arrows move, wrap and skip disabled items; Home / End jump', async () => {
        render(<MenuHarness />);
        const trigger = screen.getByText('Actions');
        trigger.focus();
        fireEvent.click(trigger);
        await flush();
        expect(screen.getByRole('menu')).toBeTruthy();
        expect(focused().textContent).toBe('Profile');
        key(focused(), 'ArrowDown');
        expect(focused().textContent).toBe('Groups');
        key(focused(), 'ArrowDown');
        expect(focused().textContent).toBe('Gamma');
        key(focused(), 'ArrowDown');
        expect(focused().textContent).toBe('Delete');
        key(focused(), 'ArrowDown');
        expect(focused().textContent).toBe('Profile');
        key(focused(), 'ArrowUp');
        expect(focused().textContent).toBe('Delete');
        key(focused(), 'Home');
        expect(focused().textContent).toBe('Profile');
        key(focused(), 'End');
        expect(focused().textContent).toBe('Delete');
    });

    it('jumps to what is typed, and the same letter again moves to the next match', async () => {
        render(<MenuHarness />);
        fireEvent.click(screen.getByText('Actions'));
        await flush();
        key(focused(), 'g');
        expect(focused().textContent).toBe('Groups');
        key(focused(), 'g');
        expect(focused().textContent).toBe('Gamma');
        vi.advanceTimersByTime(600);
        key(focused(), 'd');
        expect(focused().textContent).toBe('Delete');
    });

    it('Escape closes it and puts focus back on the trigger', async () => {
        const reasons: string[] = [];
        render(<MenuHarness onClose={(r) => reasons.push(r)} />);
        const trigger = screen.getByText('Actions');
        trigger.focus();
        fireEvent.click(trigger);
        await flush();
        key(focused(), 'Escape');
        await act(async () => { vi.advanceTimersByTime(500); });
        expect(reasons).toEqual(['escapeKeyDown']);
        expect(screen.queryByRole('menu')).toBeNull();
        expect(focused()).toBe(trigger);
    });

    it('Tab and a click outside close it too, with their reasons', async () => {
        const reasons: string[] = [];
        render(<MenuHarness onClose={(r) => reasons.push(r)} />);
        fireEvent.click(screen.getByText('Actions'));
        await flush();
        key(focused(), 'Tab');
        await act(async () => { vi.advanceTimersByTime(500); });
        fireEvent.click(screen.getByText('Actions'));
        await flush();
        const backdrop = document.querySelector('.ez-menu > [aria-hidden]') as HTMLElement;
        fireEvent.click(backdrop);
        expect(reasons).toEqual(['tabKeyDown', 'backdropClick']);
    });

    it('locks the page scroll while open and gives it back after', async () => {
        render(<MenuHarness />);
        fireEvent.click(screen.getByText('Actions'));
        await flush();
        expect(document.body.style.overflow).toBe('hidden');
        key(focused(), 'Escape');
        await act(async () => { vi.advanceTimersByTime(500); });
        expect(document.body.style.overflow).toBe('');
    });
});

describe('MenuList', () => {
    function ListHarness({ selected, onPick }: { selected?: string; onPick?: (label: string) => void }) {
        const items = ['Profile', 'Groups', 'Gamma', 'Archived', 'Delete'];
        return (
            <>
                <button type="button">Before</button>
                <MenuList dense aria-label="Account" subheader={<MenuSubheader>Switch workspace</MenuSubheader>}>
                    {items.map((label) => (
                        <MenuItem key={label} disabled={label === 'Archived'} selected={label === selected} onClick={() => onPick?.(label)}>{label}</MenuItem>
                    ))}
                    <MenuDivider />
                    <MenuItem onClick={() => onPick?.('Sign out')}>Sign out</MenuItem>
                </MenuList>
            </>
        );
    }
    const item = (label: string) => screen.getByText(label).closest('[data-ez-menu-item]') as HTMLElement;

    it('is a menu with one tab stop: the first item, or the selected one', () => {
        const { unmount } = render(<ListHarness />);
        expect(screen.getByRole('menu').getAttribute('aria-label')).toBe('Account');
        const stops = Array.from(document.querySelectorAll('[data-ez-menu-item]')).filter((el) => el.getAttribute('tabindex') === '0');
        expect(stops.map((el) => el.textContent)).toEqual(['Profile']);
        unmount();
        render(<ListHarness selected="Gamma" />);
        const stops2 = Array.from(document.querySelectorAll('[data-ez-menu-item]')).filter((el) => el.getAttribute('tabindex') === '0');
        expect(stops2.map((el) => el.textContent)).toEqual(['Gamma']);
    });

    it('arrows move, wrap and skip disabled items and the divider; Home / End jump', () => {
        render(<ListHarness />);
        item('Profile').focus();
        key(focused(), 'ArrowDown');
        expect(focused().textContent).toBe('Groups');
        key(focused(), 'ArrowDown');
        key(focused(), 'ArrowDown');
        expect(focused().textContent).toBe('Delete');
        key(focused(), 'ArrowDown');
        expect(focused().textContent).toBe('Sign out');
        key(focused(), 'ArrowDown');
        expect(focused().textContent).toBe('Profile');
        key(focused(), 'ArrowUp');
        expect(focused().textContent).toBe('Sign out');
        key(focused(), 'Home');
        expect(focused().textContent).toBe('Profile');
        key(focused(), 'End');
        expect(focused().textContent).toBe('Sign out');
    });

    it('stops at the ends with disableListWrap', () => {
        render(<MenuList disableListWrap><MenuItem>One</MenuItem><MenuItem>Two</MenuItem></MenuList>);
        item('Two').focus();
        key(focused(), 'ArrowDown');
        expect(focused().textContent).toBe('Two');
        item('One').focus();
        key(focused(), 'ArrowUp');
        expect(focused().textContent).toBe('One');
    });

    it('jumps to what is typed, and the same letter again moves to the next match', () => {
        render(<ListHarness />);
        item('Profile').focus();
        key(focused(), 'g');
        expect(focused().textContent).toBe('Groups');
        key(focused(), 'g');
        expect(focused().textContent).toBe('Gamma');
        vi.advanceTimersByTime(600);
        key(focused(), 's');
        expect(focused().textContent).toBe('Sign out');
    });

    it("makes its items dense, and a click is the item's own", () => {
        const picked: string[] = [];
        render(<ListHarness onPick={(l) => picked.push(l)} />);
        expect(item('Profile').classList.contains('ez-menu-item-dense')).toBe(true);
        fireEvent.click(item('Groups'));
        expect(picked).toEqual(['Groups']);
    });

    it("leaves a Menu's items as they were: not dense unless asked", async () => {
        render(<MenuHarness />);
        fireEvent.click(screen.getByText('Actions'));
        await flush();
        expect(document.querySelector('.ez-menu-item-dense')).toBeNull();
        render(<MenuList><MenuItem dense>Alone</MenuItem></MenuList>);
        expect(item('Alone').classList.contains('ez-menu-item-dense')).toBe(true);
    });
});

function SelectHarness({ onChange }: { onChange?: (v: string) => void }) {
    const [value, setValue] = React.useState('b');
    return (
        <Select value={value} aria-label="Fruit" onChange={(e) => { setValue(String(e.target.value)); onChange?.(String(e.target.value)); }}>
            <MenuItem value="a">Apple</MenuItem>
            <MenuItem value="b">Banana</MenuItem>
            <MenuItem value="c">Cherry</MenuItem>
            <MenuItem value="d">Damson</MenuItem>
        </Select>
    );
}

describe('Select', () => {
    it('opens from the keyboard with the chosen option focused, and does not wrap', async () => {
        render(<SelectHarness />);
        const field = screen.getByRole('combobox');
        expect(field.textContent).toBe('Banana');
        field.focus();
        key(field, 'ArrowDown');
        await flush();
        expect(screen.getByRole('listbox')).toBeTruthy();
        expect(field.getAttribute('aria-expanded')).toBe('true');
        expect(focused().textContent).toBe('Banana');
        expect(focused().getAttribute('aria-selected')).toBe('true');
        key(focused(), 'ArrowUp');
        expect(focused().textContent).toBe('Apple');
        key(focused(), 'ArrowUp');
        expect(focused().textContent).toBe('Apple');
        key(focused(), 'End');
        expect(focused().textContent).toBe('Damson');
        key(focused(), 'ArrowDown');
        expect(focused().textContent).toBe('Damson');
    });

    it('Space and Enter open it; type-to-jump; Enter chooses, closes, and hands the field its value', async () => {
        const changes: string[] = [];
        render(<SelectHarness onChange={(v) => changes.push(v)} />);
        const field = screen.getByRole('combobox');
        field.focus();
        key(field, ' ');
        await flush();
        key(focused(), 'c');
        expect(focused().textContent).toBe('Cherry');
        key(focused(), 'Enter');
        await act(async () => { vi.advanceTimersByTime(500); });
        expect(changes).toEqual(['c']);
        expect(screen.queryByRole('listbox')).toBeNull();
        expect(field.textContent).toBe('Cherry');
        expect(focused()).toBe(field);
        key(field, 'Enter');
        await flush();
        expect(screen.getByRole('listbox')).toBeTruthy();
    });

    it('Escape closes it without a change and focus returns to the field', async () => {
        const changes: string[] = [];
        render(<SelectHarness onChange={(v) => changes.push(v)} />);
        const field = screen.getByRole('combobox');
        field.focus();
        fireEvent.mouseDown(field, { button: 0 });
        await flush();
        key(focused(), 'ArrowDown');
        key(focused(), 'Escape');
        await act(async () => { vi.advanceTimersByTime(500); });
        expect(changes).toEqual([]);
        expect(screen.queryByRole('listbox')).toBeNull();
        expect(focused()).toBe(field);
    });
});

function DialogHarness({ onClose }: { onClose?: (reason: string) => void }) {
    const [open, setOpen] = React.useState(false);
    return (
        <>
            <button type="button" onClick={() => setOpen(true)}>Edit</button>
            <Dialog open={open} onClose={(_e, reason) => { onClose?.(reason); setOpen(false); }} maxWidth="xs" fullWidth>
                <DialogTitle>Rename</DialogTitle>
                <DialogContent><input aria-label="Name" /></DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    <Button variant="contained">Save</Button>
                </DialogActions>
            </Dialog>
        </>
    );
}

describe('Dialog', () => {
    it('is labelled by its title, takes focus, holds Tab inside, and closes on Escape with focus back on the trigger', async () => {
        const reasons: string[] = [];
        render(<DialogHarness onClose={(r) => reasons.push(r)} />);
        const trigger = screen.getByText('Edit');
        trigger.focus();
        fireEvent.click(trigger);
        await flush();
        const dialog = document.querySelector('dialog.ez-dialog') as HTMLDialogElement;
        expect(dialog.getAttribute('aria-labelledby')).toBe(screen.getByText('Rename').id);
        expect(dialog.contains(focused())).toBe(true);
        // Tab from the last control wraps to the first; Shift+Tab from the first to the last.
        screen.getByText('Save').focus();
        key(focused(), 'Tab');
        expect(focused()).toBe(screen.getByLabelText('Name'));
        key(focused(), 'Tab', { shiftKey: true });
        expect(focused()).toBe(screen.getByText('Save'));
        key(focused(), 'Escape');
        await act(async () => { vi.advanceTimersByTime(500); });
        expect(reasons).toEqual(['escapeKeyDown']);
        expect(document.querySelector('dialog.ez-dialog')).toBeNull();
        expect(focused()).toBe(trigger);
    });

    it('a click on the backdrop closes it; a click on the paper does not', async () => {
        const reasons: string[] = [];
        render(<DialogHarness onClose={(r) => reasons.push(r)} />);
        fireEvent.click(screen.getByText('Edit'));
        await flush();
        const paper = document.querySelector('.ez-dialog-paper') as HTMLElement;
        fireEvent.mouseDown(paper);
        fireEvent.click(paper);
        expect(reasons).toEqual([]);
        const container = paper.parentElement as HTMLElement;
        fireEvent.mouseDown(container);
        fireEvent.click(container);
        expect(reasons).toEqual(['backdropClick']);
    });

    it('pulls focus back in when it wanders out', async () => {
        render(<><button type="button">Outside</button><DialogHarness /></>);
        fireEvent.click(screen.getByText('Edit'));
        await flush();
        screen.getByText('Outside').focus();
        expect(document.querySelector('dialog.ez-dialog')?.contains(focused())).toBe(true);
    });
});

describe('Tooltip', () => {
    it('names its child, opens on hover after the enter delay, and Escape closes it', async () => {
        render(<Tooltip title="Delete preset"><button type="button">x</button></Tooltip>);
        const button = screen.getByRole('button', { name: 'Delete preset' });
        fireEvent.mouseOver(button);
        expect(screen.queryByRole('tooltip')).toBeNull();
        await act(async () => { vi.advanceTimersByTime(100); });
        expect(screen.getByRole('tooltip').textContent).toBe('Delete preset');
        fireEvent.keyDown(document, { key: 'Escape' });
        await act(async () => { vi.advanceTimersByTime(300); });
        expect(screen.queryByRole('tooltip')).toBeNull();
        expect(button.getAttribute('aria-label')).toBe('Delete preset');
    });

    it('opens on keyboard focus and closes on blur', async () => {
        const matches = vi.spyOn(Element.prototype, 'matches').mockImplementation(function (this: Element, sel: string) {
            return sel === ':focus-visible' ? true : Element.prototype.querySelector.call(this.parentNode || document, sel) === this;
        });
        render(<Tooltip title="Copy URL" placement="top" arrow><button type="button">Copy</button></Tooltip>);
        const button = screen.getByRole('button', { name: 'Copy URL' });
        fireEvent.focus(button);
        await act(async () => { vi.advanceTimersByTime(100); });
        expect(screen.getByRole('tooltip').getAttribute('data-popper-placement')).toBe('top');
        expect(document.querySelector('.ez-tooltip-arrow')).toBeTruthy();
        matches.mockRestore();
        fireEvent.blur(button);
        await act(async () => { vi.advanceTimersByTime(10); });
        await act(async () => { vi.advanceTimersByTime(300); });
        expect(screen.queryByRole('tooltip')).toBeNull();
    });

    it('never opens with an empty title, and keeps a child\'s own aria-label', async () => {
        render(<Tooltip title=""><button type="button" aria-label="Own">x</button></Tooltip>);
        const button = screen.getByRole('button', { name: 'Own' });
        fireEvent.mouseOver(button);
        await act(async () => { vi.advanceTimersByTime(200); });
        expect(screen.queryByRole('tooltip')).toBeNull();
    });
});
