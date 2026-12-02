/**
 * The kit's display pieces added for the people + portal wave: Avatar,
 * Alert, LinearProgress, Badge, InputBase, Table, Card, List,
 * Collapse, Fade, and Checkbox's own icons. Their look is proven against
 * MUI per theme by scripts/parity/kit-compare.mjs (the avatar, collapse,
 * fade and checkbox cases); this holds the element, the stable classes and
 * the transition behaviour.
 */
import { describe, it, expect, vi } from 'vitest';
import * as React from 'react';
import { render, screen, act, fireEvent } from '@testing-library/react';
import { Avatar } from '@ezinputs/ui/Avatar';
import { Collapse } from '@ezinputs/ui/Collapse';
import { Fade } from '@ezinputs/ui/Fade';
import { Checkbox } from '@ezinputs/ui/Checkbox';
import { Alert } from '@ezinputs/ui/Alert';
import { LinearProgress } from '@ezinputs/ui/LinearProgress';
import { Badge } from '@ezinputs/ui/Badge';
import { InputBase } from '@ezinputs/ui/InputBase';
import { Table, TableHead, TableBody, TableRow, TableCell } from '@ezinputs/ui/Table';
import { Card, CardContent } from '@ezinputs/ui/Card';
import { List, ListItem, ListItemButton, ListItemIcon, ListItemText } from '@ezinputs/ui/List';

describe('Avatar', () => {
    it('holds its children, with the default grey when there is no image', () => {
        render(<Avatar data-testid="a">AL</Avatar>);
        const el = screen.getByTestId('a');
        expect(el.tagName).toBe('DIV');
        expect(el.className).toContain('ez-avatar');
        expect(el.textContent).toBe('AL');
    });

    it('falls back to the person glyph with nothing to show', () => {
        const { container } = render(<Avatar />);
        expect(container.querySelector('.ez-avatar-fallback')).not.toBeNull();
    });

    it('shows the image while it loads', () => {
        const { container } = render(<Avatar src="/me.png" alt="Me" />);
        expect(container.querySelector('img.ez-avatar-img')?.getAttribute('src')).toBe('/me.png');
    });
});

describe('Collapse', () => {
    it('mounts open and entered (no animation), and unmounts after closing', () => {
        vi.useFakeTimers();
        const onExited = vi.fn();
        const { container, rerender } = render(<Collapse in unmountOnExit onExited={onExited}><p>rows</p></Collapse>);
        const root = container.querySelector('.ez-collapse') as HTMLElement;
        expect(root.className).toContain('ez-collapse-entered');
        expect(root.querySelector('.ez-collapse-wrapper > .ez-collapse-wrapper-inner > p')).not.toBeNull();

        rerender(<Collapse in={false} unmountOnExit onExited={onExited}><p>rows</p></Collapse>);
        expect(root.style.transitionDuration).toBe('300ms');
        act(() => { vi.advanceTimersByTime(300); });
        expect(onExited).toHaveBeenCalledTimes(1);
        expect(container.querySelector('.ez-collapse')).toBeNull();
        vi.useRealTimers();
    });

    it('opens to height auto in the given easing', () => {
        vi.useFakeTimers();
        const { container, rerender } = render(<Collapse in={false}><p>rows</p></Collapse>);
        rerender(<Collapse in easing={{ enter: 'linear' }}><p>rows</p></Collapse>);
        const root = container.querySelector('.ez-collapse') as HTMLElement;
        expect(root.style.transitionTimingFunction).toBe('linear');
        act(() => { vi.advanceTimersByTime(300); });
        expect(root.style.height).toBe('auto');
        expect(root.className).toContain('ez-collapse-entered');
        vi.useRealTimers();
    });
});

describe('Fade', () => {
    it('fades its child in on mount and hides it once faded out', () => {
        vi.useFakeTimers();
        const { rerender } = render(<Fade in><div data-testid="f">banner</div></Fade>);
        const el = screen.getByTestId('f');
        expect(el.style.opacity).toBe('1');
        expect(el.style.transition).toContain('opacity 225ms');

        rerender(<Fade in={false}><div data-testid="f">banner</div></Fade>);
        expect(el.style.opacity).toBe('0');
        act(() => { vi.advanceTimersByTime(195); });
        expect(el.style.visibility).toBe('hidden');
        vi.useRealTimers();
    });
});

describe('Checkbox icons', () => {
    it('draws the caller\'s icon for each state in place of the box', () => {
        const { container, rerender } = render(<Checkbox checked={false} onChange={() => undefined} icon={<i className="off" />} checkedIcon={<i className="on" />} />);
        expect(container.querySelector('.off')).not.toBeNull();
        rerender(<Checkbox checked onChange={() => undefined} icon={<i className="off" />} checkedIcon={<i className="on" />} />);
        expect(container.querySelector('.on')).not.toBeNull();
        expect(container.querySelector('svg')).toBeNull();
    });
});

describe('Alert', () => {
    it('is a role="alert" paper with the severity icon, and a close button given onClose', () => {
        const onClose = vi.fn();
        render(<Alert severity="error" onClose={onClose}>Could not save</Alert>);
        const el = screen.getByRole('alert');
        expect(el.className).toContain('ez-alert');
        expect(el.className).toContain('ez-paper');
        expect(el.querySelector('.ez-alert-icon svg')).not.toBeNull();
        fireEvent.click(screen.getByRole('button', { name: 'Close' }));
        expect(onClose).toHaveBeenCalledTimes(1);
    });
});

describe('LinearProgress', () => {
    it('reports a determinate value and translates its bar', () => {
        render(<LinearProgress variant="determinate" value={40} />);
        const bar = screen.getByRole('progressbar');
        expect(bar.getAttribute('aria-valuenow')).toBe('40');
        expect((bar.firstChild as HTMLElement).style.transform).toBe('translateX(-60%)');
        expect(bar.children).toHaveLength(1);
    });

    it('draws two bars when indeterminate', () => {
        render(<LinearProgress />);
        expect(screen.getByRole('progressbar').children).toHaveLength(2);
    });
});

describe('Badge', () => {
    it('caps the count at max and hides at zero, keeping the last count', () => {
        const { container, rerender } = render(<Badge badgeContent={120} color="primary"><span>x</span></Badge>);
        const badge = container.querySelector('.ez-badge-badge') as HTMLElement;
        expect(badge.textContent).toBe('99+');
        rerender(<Badge badgeContent={3} color="primary"><span>x</span></Badge>);
        rerender(<Badge badgeContent={0} color="primary"><span>x</span></Badge>);
        expect(badge.className).toContain('ez-badge-invisible');
        expect(badge.textContent).toBe('3');
    });
});

describe('InputBase', () => {
    it('marks its root focused while the input has focus', () => {
        const { container } = render(<InputBase value="" onChange={() => undefined} inputProps={{ 'aria-label': 'Name' }} />);
        const input = screen.getByRole('textbox', { name: 'Name' });
        act(() => { input.focus(); });
        expect(container.querySelector('.ez-input')?.className).toContain('ez-focused');
        act(() => { input.blur(); });
        expect(container.querySelector('.ez-input')?.className).not.toContain('ez-focused');
    });
});

describe('Table', () => {
    it('makes a head cell a th scope="col" and a body cell a td', () => {
        render(<Table size="small"><TableHead><TableRow><TableCell>Name</TableCell></TableRow></TableHead><TableBody><TableRow><TableCell>Ada</TableCell></TableRow></TableBody></Table>);
        expect(screen.getByText('Name').tagName).toBe('TH');
        expect(screen.getByText('Name').getAttribute('scope')).toBe('col');
        expect(screen.getByText('Ada').tagName).toBe('TD');
    });
});

describe('Card', () => {
    it('is a paper, outlined flat', () => {
        const { container } = render(<Card variant="outlined"><CardContent>Hi</CardContent></Card>);
        expect(container.querySelector('.ez-card.ez-paper > .ez-card-content')?.textContent).toBe('Hi');
    });
});

describe('List', () => {
    it('renders ul > li > a pressable row, which Enter and Space activate', () => {
        const onClick = vi.fn();
        const { container } = render(<List><ListItem disablePadding><ListItemButton onClick={onClick}><ListItemIcon><i /></ListItemIcon><ListItemText primary="Drafts" secondary="2 open" /></ListItemButton></ListItem></List>);
        expect(container.querySelector('ul.ez-list > li.ez-list-item > .ez-list-item-button')).not.toBeNull();
        const row = screen.getByRole('button');
        expect(row.tabIndex).toBe(0);
        fireEvent.keyDown(row, { key: 'Enter' });
        fireEvent.keyUp(row, { key: ' ' });
        expect(onClick).toHaveBeenCalledTimes(2);
        expect(screen.getByText('2 open').className).toContain('ez-list-item-text-secondary');
    });
});
