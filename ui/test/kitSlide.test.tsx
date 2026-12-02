/**
 * Slide (MUI's Slide, which the toasts arrive on): it enters from the
 * edge it is directed toward, reports each phase to the callbacks it is given
 * with the node, and parks the child hidden once it has left.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as React from 'react';
import { render, act } from '@testing-library/react';
import { Slide } from '@ezinputs/ui/Slide';

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });

describe('Slide', () => {
    it('slides in on mount: starts past the edge, transitions to none, then reports entered', () => {
        const calls: string[] = [];
        const { getByTestId } = render(
            <Slide in direction="up" timeout={{ enter: 320, exit: 200 }}
                onEnter={() => calls.push('enter')} onEntering={() => calls.push('entering')} onEntered={() => calls.push('entered')}>
                <div data-testid="box">toast</div>
            </Slide>,
        );
        const box = getByTestId('box');
        expect(calls).toEqual(['enter', 'entering']);
        expect(box.style.transition).toContain('transform 320ms');
        expect(box.style.transform).toBe('none');
        act(() => { vi.advanceTimersByTime(320); });
        expect(calls).toEqual(['enter', 'entering', 'entered']);
    });

    it('slides out when `in` turns false, reports exited, and hides the child', () => {
        const calls: string[] = [];
        const ui = (inProp: boolean) => (
            <Slide in={inProp} direction="up" timeout={{ enter: 320, exit: 200 }}
                onExit={() => calls.push('exit')} onExited={() => calls.push('exited')}>
                <div data-testid="box">toast</div>
            </Slide>
        );
        const { getByTestId, rerender } = render(ui(true));
        act(() => { vi.advanceTimersByTime(320); });
        rerender(ui(false));
        const box = getByTestId('box');
        expect(box.style.transition).toContain('transform 200ms');
        expect(box.style.transform).toContain('translateY(');
        act(() => { vi.advanceTimersByTime(200); });
        expect(calls).toEqual(['exit', 'exited']);
        expect(box.style.visibility).toBe('hidden');
    });

    it('is left alone when it starts out of view', () => {
        const { getByTestId } = render(
            <Slide in={false}><div data-testid="box">toast</div></Slide>,
        );
        expect(getByTestId('box').style.visibility).toBe('hidden');
    });
});
