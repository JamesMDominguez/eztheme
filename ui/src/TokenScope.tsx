'use client';
/**
 * A subtree that carries its own theme tokens.
 *
 * The kit reads its theme as `--ez-*` CSS variables. ThemeTokens publishes
 * them on <html> for admin, portal and super-admin; a surface with a theme of
 * its own (the public form, `form-react`) publishes them on its own root
 * element instead. CSS variables inherit down the DOM, but an overlay is
 * portalled to <body>, outside that root: so the scope also hands the same
 * tokens to the overlays opened inside it (Dialog, Menu, Select's list,
 * Popover, Tooltip), which set them on their own portal root.
 *
 *   const tokens = buildKitTokens(theme);
 *   <div style={tokens}> <TokenScope tokens={tokens}> … </TokenScope> </div>
 *
 * `useScopeStyle()` is what an overlay spreads into its root's `style`.
 */
import * as React from 'react';

export type ScopeTokens = Record<string, string>;

const ScopeContext = React.createContext<ScopeTokens | null>(null);

export function TokenScope({ tokens, children }: { tokens: ScopeTokens | null | undefined; children?: React.ReactNode }) {
    return <ScopeContext.Provider value={tokens || null}>{children}</ScopeContext.Provider>;
}

/** The enclosing scope's tokens, or null outside one. */
export function useScopeTokens(): ScopeTokens | null {
    return React.useContext(ScopeContext);
}

/** The scope's tokens as a style object for an overlay's portal root (undefined outside a scope). */
export function useScopeStyle(): React.CSSProperties | undefined {
    const tokens = React.useContext(ScopeContext);
    return tokens ? (tokens as React.CSSProperties) : undefined;
}

export default TokenScope;
