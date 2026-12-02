/**
 * The kit's toast queue: how many show at once, what times out and when, what
 * waits, what is dropped as a duplicate, and how one is closed.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as React from 'react';
import { render, screen, act, fireEvent } from '@testing-library/react';
import { SnackbarProvider, useSnackbar, type SnackbarContextValue, type SnackbarProviderProps } from '@ezinputs/ui/toast';

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });

function mount(props: SnackbarProviderProps = {}) {
    const ref = {} as { api: SnackbarContextValue };
    function Grab() {
        ref.api = useSnackbar();
        return null;
    }
    render(<SnackbarProvider {...props}><Grab /></SnackbarProvider>);
    return ref;
}
const tick = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });
/** Long enough for any slide in, or a slide out, wait and collapse. Each step
 *  is its own act, as each schedules the next from a render. */
const settle = () => { for (let i = 0; i < 12; i += 1) tick(50); };
/** Run the clock in small steps so chained timers fire. */
const run = (ms: number) => { for (let t = 0; t < ms; t += 25) tick(Math.min(25, ms - t)); };
const enqueue = (t: { api: SnackbarContextValue }, ...args: Parameters<SnackbarContextValue['enqueueSnackbar']>) => {
    let key!: string | number;
    act(() => { key = t.api.enqueueSnackbar(...args); });
    return key;
};
const shown = (text: string) => screen.queryByText(text) !== null;

describe('max visible', () => {
    it('stacks up to maxSnack', () => {
        const t = mount({ maxSnack: 2 });
        enqueue(t, 'one');
        enqueue(t, 'two');
        expect([shown('one'), shown('two')]).toEqual([true, true]);
    });

    it('retires the oldest for one more, and shows it only once the oldest has gone', () => {
        const t = mount({ maxSnack: 1 });
        enqueue(t, 'one');
        settle();
        enqueue(t, 'two');
        expect([shown('one'), shown('two')]).toEqual([true, false]);
        settle();
        expect([shown('one'), shown('two')]).toEqual([false, true]);
    });

    it('lets a toast that is still arriving finish before retiring it, and keeps the order', () => {
        const t = mount({ maxSnack: 1 });
        enqueue(t, 'one');
        enqueue(t, 'two');
        enqueue(t, 'three');
        expect([shown('one'), shown('two'), shown('three')]).toEqual([true, false, false]);
        run(3000);
        expect([shown('one'), shown('two'), shown('three')]).toEqual([false, false, true]);
    });

    it('spares a persistent toast while another can go', () => {
        const t = mount({ maxSnack: 2 });
        enqueue(t, 'stays', { persist: true });
        enqueue(t, 'goes');
        settle();
        enqueue(t, 'next');
        settle();
        expect([shown('stays'), shown('goes'), shown('next')]).toEqual([true, false, true]);
    });

    it('retires the oldest when every toast persists', () => {
        const t = mount({ maxSnack: 1 });
        enqueue(t, 'one', { persist: true });
        settle();
        enqueue(t, 'two', { persist: true });
        settle();
        expect([shown('one'), shown('two')]).toEqual([false, true]);
    });
});

describe('auto-hide', () => {
    it('uses the provider’s duration, then slides out, waits and collapses', () => {
        const t = mount({ autoHideDuration: 4000, transitionDuration: { enter: 320, exit: 200 } });
        enqueue(t, 'saved');
        run(3975);
        expect(shown('saved')).toBe(true);
        run(25 + 200 + 125);
        expect(shown('saved')).toBe(true); // still closing up its space
        run(250);
        expect(shown('saved')).toBe(false);
    });

    it('prefers the call’s duration, and falls back to 5000', () => {
        const t = mount();
        enqueue(t, 'short', { autoHideDuration: 1000 });
        enqueue(t, 'default');
        run(1800);
        expect([shown('short'), shown('default')]).toEqual([false, true]);
        run(4000);
        expect(shown('default')).toBe(false);
    });

    it('stops under the pointer and restarts at half the duration', () => {
        const t = mount({ autoHideDuration: 4000 });
        enqueue(t, 'read me');
        run(3000);
        fireEvent.mouseEnter(screen.getByText('read me').closest('.ez-snackbar')!);
        run(10000);
        expect(shown('read me')).toBe(true);
        fireEvent.mouseLeave(screen.getByText('read me').closest('.ez-snackbar')!);
        run(1900);
        expect(shown('read me')).toBe(true);
        run(900);
        expect(shown('read me')).toBe(false);
    });

    it('stops while the window is away and restarts when it returns', () => {
        const t = mount({ autoHideDuration: 4000 });
        enqueue(t, 'read me');
        run(1000);
        act(() => { window.dispatchEvent(new Event('blur')); });
        run(10000);
        expect(shown('read me')).toBe(true);
        act(() => { window.dispatchEvent(new Event('focus')); });
        run(2800);
        expect(shown('read me')).toBe(false);
    });

    it('never times out a persistent toast, nor one with a null duration', () => {
        const t = mount({ autoHideDuration: 4000 });
        enqueue(t, 'persists', { persist: true, autoHideDuration: 100 });
        enqueue(t, 'no timer', { autoHideDuration: null });
        run(60000);
        expect([shown('persists'), shown('no timer')]).toEqual([true, true]);
    });
});

describe('preventDuplicate', () => {
    it('drops a message already showing', () => {
        const t = mount();
        enqueue(t, 'again', { preventDuplicate: true });
        enqueue(t, 'again', { preventDuplicate: true });
        expect(screen.getAllByText('again')).toHaveLength(1);
    });

    it('drops one already waiting, set on the provider, and lets a call opt out', () => {
        const t = mount({ maxSnack: 3, preventDuplicate: true });
        enqueue(t, 'a');
        enqueue(t, 'a');
        expect(screen.getAllByText('a')).toHaveLength(1);
        enqueue(t, 'a', { preventDuplicate: false });
        expect(screen.getAllByText('a')).toHaveLength(2);
    });

    it('compares keys when one is given', () => {
        const t = mount();
        enqueue(t, 'first', { key: 'k', preventDuplicate: true });
        expect(enqueue(t, 'second', { key: 'k', preventDuplicate: true })).toBe('k');
        expect([shown('first'), shown('second')]).toEqual([true, false]);
    });

    it('is off by default', () => {
        const t = mount();
        enqueue(t, 'twice');
        enqueue(t, 'twice');
        expect(screen.getAllByText('twice')).toHaveLength(2);
    });
});

describe('closing', () => {
    it('closes the toast with the key and no other', () => {
        const t = mount();
        const key = enqueue(t, 'one', { persist: true });
        enqueue(t, 'two', { persist: true });
        settle();
        act(() => { t.api.closeSnackbar(key); });
        settle();
        expect([shown('one'), shown('two')]).toEqual([false, true]);
    });

    it('closes everything showing when given no key', () => {
        const t = mount();
        enqueue(t, 'one', { persist: true });
        enqueue(t, 'two', { persist: true });
        settle();
        act(() => { t.api.closeSnackbar(); });
        settle();
        expect([shown('one'), shown('two')]).toEqual([false, false]);
    });

    it('closes one closed before it had arrived', () => {
        const t = mount();
        const key = enqueue(t, 'brief', { persist: true });
        act(() => { t.api.closeSnackbar(key); });
        settle();
        settle();
        expect(shown('brief')).toBe(false);
    });

    it('takes a waiting toast out of the queue', () => {
        const t = mount({ maxSnack: 1 });
        enqueue(t, 'one');
        const key = enqueue(t, 'waiting');
        act(() => { t.api.closeSnackbar(key); });
        run(2000);
        expect(shown('waiting')).toBe(false);
    });

    it('hands an action function the toast’s key', () => {
        const t = mount();
        const key = enqueue(t, 'moved', {
            persist: true,
            action: (id) => <button type="button" onClick={() => t.api.closeSnackbar(id)}>Undo {String(id)}</button>,
        });
        settle();
        fireEvent.click(screen.getByRole('button', { name: `Undo ${key}` }));
        settle();
        expect(shown('moved')).toBe(false);
    });
});

describe('what draws and announces a toast', () => {
    it('has a polite live region on the page before any toast, and puts toasts in it', () => {
        const t = mount();
        const region = screen.getByRole('status');
        expect(region.getAttribute('aria-live')).toBe('polite');
        expect(region.getAttribute('aria-atomic')).toBe('false');
        enqueue(t, 'announced');
        expect(region.contains(screen.getByText('announced'))).toBe(true);
    });

    it('gives a variant to its component', () => {
        const Mine = React.forwardRef<HTMLDivElement, { message?: React.ReactNode; variant?: string }>(
            function Mine({ message, variant }, ref) { return <div ref={ref} data-variant={variant}>{message}</div>; },
        );
        const t = mount({ Components: { success: Mine } });
        enqueue(t, 'drawn', { variant: 'success' });
        expect(screen.getByText('drawn').getAttribute('data-variant')).toBe('success');
    });

    it('slides away from the anchored edge unless told otherwise', () => {
        const t = mount({ anchorOrigin: { vertical: 'bottom', horizontal: 'right' }, slideDirection: 'up' });
        enqueue(t, 'rising');
        expect(screen.getByText('rising').closest<HTMLElement>('.ez-snackbar-content')!.style.transition).toContain('transform');
    });

    it('stops its transitions under reduced motion', () => {
        const fs = require('fs');
        const path = require('path');
        expect(fs.readFileSync(path.join(__dirname, '../src/Snackbar.module.css'), 'utf8'))
            .toMatch(/@media \(prefers-reduced-motion: reduce\) \{\s*\.slot,\s*\.item > \* \{ transition: none !important; \}/);
    });
});
