/**
 * The Studio layout's frame: Shell, NavRail and Sheet. What they draw is
 * checked on screen in the docs site (site/); this is the structure and the
 * behaviour a call site relies on.
 */
import { describe, it, expect, vi } from 'vitest';
import * as React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Shell } from '@ezinputs/ui/Shell';
import { NavRail, NavRailItem } from '@ezinputs/ui/NavRail';
import { Sheet } from '@ezinputs/ui/Sheet';

function App({ onPick }: { onPick?: (s: string) => void }) {
    return (
        <Shell
            bar={<b>Brand</b>}
            nav={
                <NavRail aria-label="Sections">
                    <NavRailItem icon={<svg />} label="Home" href="#/" selected />
                    <NavRailItem icon={<svg />} label="Photos" onClick={() => onPick?.('photos')} />
                    <NavRailItem icon={<svg />} label="Later" href="#/later" disabled />
                </NavRail>
            }
        >
            <Sheet>Page</Sheet>
        </Shell>
    );
}

describe('Shell', () => {
    it('lays out the bar, the rail and the sheet, with their stable classes', () => {
        const { container } = render(<App />);
        const shell = container.firstElementChild as HTMLElement;
        expect(shell).toHaveProperty('className', expect.stringContaining('ez-shell'));
        expect(shell.querySelector('header.ez-shell-bar')?.textContent).toBe('Brand');
        expect(shell.querySelector('.ez-shell-nav nav.ez-nav-rail')).not.toBeNull();
        expect(screen.getByRole('main').className).toContain('ez-sheet');
    });

    it('leaves out the parts it is not given', () => {
        const { container } = render(<Shell><Sheet>Page</Sheet></Shell>);
        expect(container.querySelector('.ez-shell-bar')).toBeNull();
        expect(container.querySelector('.ez-shell-nav')).toBeNull();
    });

    it('passes its own attributes and class through', () => {
        const { container } = render(<Shell className="mine" data-app="docs" />);
        const shell = container.firstElementChild as HTMLElement;
        expect(shell.className).toContain('mine');
        expect(shell.dataset.app).toBe('docs');
    });
});

describe('NavRail', () => {
    it('is a named navigation landmark', () => {
        render(<App />);
        expect(screen.getByRole('navigation', { name: 'Sections' })).not.toBeNull();
    });

    it('marks the open item as the current page', () => {
        render(<App />);
        const home = screen.getByRole('link', { name: 'Home' });
        expect(home.getAttribute('aria-current')).toBe('page');
        expect(home.className).toContain('ez-selected');
        expect(screen.getByRole('button', { name: 'Photos' }).getAttribute('aria-current')).toBeNull();
    });

    it('draws an item with href as a link, and one without as a button that clicks', () => {
        const onPick = vi.fn();
        render(<App onPick={onPick} />);
        expect(screen.getByRole('link', { name: 'Home' }).getAttribute('href')).toBe('#/');
        const photos = screen.getByRole('button', { name: 'Photos' });
        expect(photos.getAttribute('type')).toBe('button');
        fireEvent.click(photos);
        expect(onPick).toHaveBeenCalledWith('photos');
    });

    it('draws a disabled item as a disabled button, not a link', () => {
        render(<App />);
        expect(screen.queryByRole('link', { name: 'Later' })).toBeNull();
        expect((screen.getByRole('button', { name: 'Later' }) as HTMLButtonElement).disabled).toBe(true);
    });

    it('names each item by its label, not its icon', () => {
        render(<App />);
        const icon = screen.getByRole('link', { name: 'Home' }).querySelector('.ez-nav-rail-icon');
        expect(icon?.getAttribute('aria-hidden')).toBe('true');
    });
});

describe('Sheet', () => {
    it('is the page main by default, and another element on request', () => {
        const { rerender, container } = render(<Sheet>Page</Sheet>);
        expect(container.firstElementChild?.tagName).toBe('MAIN');
        rerender(<Sheet as="section">Page</Sheet>);
        expect(container.firstElementChild?.tagName).toBe('SECTION');
    });

    it('forwards its ref, so a router can scroll it to the top', () => {
        const ref = React.createRef<HTMLElement>();
        render(<Sheet ref={ref}>Page</Sheet>);
        expect(ref.current?.className).toContain('ez-sheet');
    });
});
