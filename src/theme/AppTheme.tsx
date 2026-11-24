'use client';
/**
 * The surface's resolved theme, in context.
 *
 * Mounted beside the compatibility layer's ThemeProvider by each surface that
 * has a theme (admin, portal, super-admin), with a snapshot of the same theme
 * object, so the two cannot differ. A reader that wants colours, or the app's
 * token builders, reads it here instead of through the MUI hook.
 */
import * as React from 'react';
import type { ResolvedTheme } from './resolvedTheme';

const AppThemeContext = React.createContext<ResolvedTheme | null>(null);

export function AppThemeProvider({ theme, children }: { theme: ResolvedTheme | null | undefined; children?: React.ReactNode }) {
    return <AppThemeContext.Provider value={theme || null}>{children}</AppThemeContext.Provider>;
}

/** The enclosing surface's resolved theme; null where none is mounted (the public form). */
export function useAppTheme(): ResolvedTheme | null {
    return React.useContext(AppThemeContext);
}

export default AppThemeProvider;
