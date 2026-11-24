'use client';
/**
 * A media query's answer, as MUI's useMediaQuery gave it (default options):
 * false on the server and through hydration, the live answer on a client
 * render, then kept in step with the query.
 *
 * MUI's breakpoint helpers, written out (theme.breakpoints, 8px theme):
 *   down('sm') → '(max-width:599.95px)'   up('sm') → '(min-width:600px)'
 *   down('md') → '(max-width:899.95px)'   up('md') → '(min-width:900px)'
 * `BREAKPOINT_DOWN` / `BREAKPOINT_UP` hold them.
 */
import * as React from 'react';

export const BREAKPOINT_UP = {
    sm: '(min-width:600px)',
    md: '(min-width:900px)',
    lg: '(min-width:1200px)',
    xl: '(min-width:1536px)',
} as const;

export const BREAKPOINT_DOWN = {
    sm: '(max-width:599.95px)',
    md: '(max-width:899.95px)',
    lg: '(max-width:1199.95px)',
    xl: '(max-width:1535.95px)',
} as const;

const serverSnapshot = () => false;

export function useMediaQuery(query: string): boolean {
    const [getSnapshot, subscribe] = React.useMemo(() => {
        if (typeof window === 'undefined' || typeof window.matchMedia === 'undefined') {
            return [serverSnapshot, () => () => undefined] as const;
        }
        const list = window.matchMedia(query);
        return [
            () => list.matches,
            (notify: () => void) => {
                // Safari before 14 (and older matchMedia stubs) only have the
                // deprecated addListener; MUI's hook fell back to it, so this does too.
                if (typeof list.addEventListener === 'function') {
                    list.addEventListener('change', notify);
                    return () => list.removeEventListener('change', notify);
                }
                list.addListener(notify);
                return () => list.removeListener(notify);
            },
        ] as const;
    }, [query]);
    return React.useSyncExternalStore(subscribe, getSnapshot, serverSnapshot);
}

export default useMediaQuery;
