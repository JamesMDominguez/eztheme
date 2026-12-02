/**
 * @vitest-environment node
 *
 * The kit's useMediaQuery on the server: false, as MUI's was with its default
 * options (no ssrMatchMedia), so the server's markup and the first client
 * render (hydration) agree.
 */
import { describe, it, expect } from 'vitest';
import * as React from 'react';
import { renderToString } from 'react-dom/server';
import { useMediaQuery, BREAKPOINT_DOWN } from '@ezinputs/ui/useMediaQuery';

function Probe({ query }: { query: string }) {
    return <span>{useMediaQuery(query) ? 'yes' : 'no'}</span>;
}

describe('useMediaQuery on the server', () => {
    it('answers false', () => {
        expect(renderToString(<Probe query={BREAKPOINT_DOWN.sm} />)).toContain('no');
    });
});
