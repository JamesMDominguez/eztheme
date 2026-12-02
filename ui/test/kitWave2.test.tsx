/**
 * The kit pieces added in stage 2, wave 2: Divider, CircularProgress,
 * Skeleton and useMediaQuery. The element each renders, its stable `ez-*`
 * class, and the behaviour MUI's had. The look is proven against MUI per
 * theme by scripts/parity/kit-compare.mjs (/kit-compare, SubmissionsCases).
 */
import { describe, it, expect, afterEach } from 'vitest';
import * as React from 'react';
import { render, screen, act } from '@testing-library/react';
import { Divider } from '@ezinputs/ui/Divider';
import { CircularProgress } from '@ezinputs/ui/CircularProgress';
import { Skeleton } from '@ezinputs/ui/Skeleton';
import { useMediaQuery, BREAKPOINT_DOWN, BREAKPOINT_UP } from '@ezinputs/ui/useMediaQuery';

describe('Divider', () => {
    it('is an hr with the ez-divider class, as MUI drew it (no role: an hr is a separator already)', () => {
        const { container } = render(<Divider className="mine" />);
        const hr = container.querySelector('hr')!;
        expect(hr.className).toContain('ez-divider');
        expect(hr.className).toContain('mine');
        expect(hr.getAttribute('role')).toBeNull();
    });

    it('takes orientation and flexItem as classes', () => {
        const { container } = render(<><Divider /><Divider orientation="vertical" flexItem /></>);
        const [h, v] = Array.from(container.querySelectorAll('hr'));
        expect(v.className.split(' ').length).toBeGreaterThan(h.className.split(' ').length + 1);
    });
});

describe('CircularProgress', () => {
    it('is a progressbar span sized by `size`, holding MUI\'s 44-unit SVG circle', () => {
        render(<CircularProgress size={16} />);
        const bar = screen.getByRole('progressbar');
        expect(bar.tagName).toBe('SPAN');
        expect(bar.className).toContain('ez-circular-progress');
        expect(bar.style.width).toBe('16px');
        expect(bar.style.height).toBe('16px');
        const svg = bar.querySelector('svg')!;
        expect(svg.getAttribute('viewBox')).toBe('22 22 44 44');
        const circle = svg.querySelector('circle')!;
        expect(circle.getAttribute('r')).toBe(String((44 - 3.6) / 2));
        expect(circle.getAttribute('stroke-width')).toBe('3.6');
        expect(circle.getAttribute('fill')).toBe('none');
    });

    it('defaults to 40px', () => {
        render(<CircularProgress />);
        expect(screen.getByRole('progressbar').style.width).toBe('40px');
    });
});

describe('Skeleton', () => {
    it('is a span with the ez-skeleton class, its size inline as MUI set it', () => {
        const { container } = render(<Skeleton variant="circular" width={32} height={32} animation="wave" />);
        const el = container.querySelector('span')!;
        expect(el.className).toContain('ez-skeleton');
        expect(el.style.width).toBe('32px');
        expect(el.style.height).toBe('32px');
    });

    it('takes a percentage width', () => {
        const { container } = render(<Skeleton width="60%" />);
        expect(container.querySelector('span')!.style.width).toBe('60%');
    });
});

describe('useMediaQuery', () => {
    const original = window.matchMedia;
    afterEach(() => { window.matchMedia = original; });

    const fakeMatchMedia = (matches: { current: boolean }) => {
        const listeners = new Set<() => void>();
        window.matchMedia = ((query: string) => ({
            get matches() { return matches.current; },
            media: query,
            addEventListener: (_: string, fn: () => void) => listeners.add(fn),
            removeEventListener: (_: string, fn: () => void) => listeners.delete(fn),
        })) as any;
        return () => listeners.forEach((fn) => fn());
    };

    function Probe({ query }: { query: string }) {
        return <span>{useMediaQuery(query) ? 'yes' : 'no'}</span>;
    }

    it('writes MUI\'s default breakpoint queries', () => {
        expect(BREAKPOINT_DOWN.sm).toBe('(max-width:599.95px)');
        expect(BREAKPOINT_DOWN.lg).toBe('(max-width:1199.95px)');
        expect(BREAKPOINT_UP.md).toBe('(min-width:900px)');
    });

    it('answers at once on a client render and follows changes', () => {
        const matches = { current: true };
        const fire = fakeMatchMedia(matches);
        render(<Probe query={BREAKPOINT_DOWN.sm} />);
        expect(screen.getByText('yes')).toBeTruthy();
        act(() => { matches.current = false; fire(); });
        expect(screen.getByText('no')).toBeTruthy();
    });
});
