// The looks the docs can show, and how one is put on an element: eztheme's
// own tokens first (applyTheme), the Studio layout's sizes (applyLayout: 72px
// bar, 104px rail column, the sheet's corners and padding), then the kit's
// tokens on top (kitTokens.ts).

import { applyLayout, applyTheme } from 'eztheme/dom';
import { getTheme, isAppTheme } from 'eztheme';
import { buildKitTokens, kitInputForAppTheme, kitInputFromElement } from './kitTokens';

export interface SiteTheme {
    /** The docs' own id, used in the URL. */
    id: string;
    name: string;
    /** The eztheme theme it shows. */
    theme: string;
    /** Studio's light or dark; app themes carry their own. */
    scheme?: 'light' | 'dark';
    /**
     * The ground the Shell paints around the Sheet: ezInputs' shell ground for
     * the same theme (SHELL_THEME_TOKENS.rootBg in form-core's themeRegistry),
     * a clear step darker than the sheet. eztheme's --ez-surface-muted is the
     * page background, too close to the sheet to hold it apart.
     */
    ground?: string;
}

export const SITE_THEMES: SiteTheme[] = [
    { id: 'light', name: 'Light', theme: 'light', ground: '#f0f2f5' },
    { id: 'dark', name: 'Dark', theme: 'dark', ground: '#060a13' },
    { id: 'studio', name: 'Studio', theme: 'studio', scheme: 'light' },
    { id: 'studio-dark', name: 'Studio dark', theme: 'studio', scheme: 'dark' },
    { id: 'corkboard', name: 'Corkboard', theme: 'corkboard', ground: '#c49a6c' },
    { id: 'blueprint', name: 'Blueprint', theme: 'blueprint', ground: '#173f70' },
    { id: 'synthwave-noir', name: 'Synthwave Noir', theme: 'synthwave-noir', ground: '#090614' },
    { id: 'neo-brutalism', name: 'Neo-brutalism', theme: 'neo-brutalism', ground: '#ffe66d' },
    { id: 'green-earthy', name: 'Green Earthy', theme: 'green-earthy', ground: '#9fb04f' },
];

export const DEFAULT_SITE_THEME = 'light';

export const siteTheme = (id: string | null | undefined): SiteTheme =>
    SITE_THEMES.find((t) => t.id === id) || SITE_THEMES[0];

/** ezInputs' Studio frame, measured on its admin Home (Dec 2026). */
const EZINPUTS_FRAME: Record<string, string> = {
    '--ez-bar-height': '64px',
    '--ez-rail-column': '96px',
    '--ez-rail-label-size': '11px',
    '--ez-sheet-inset': '12px',
};

const kitWritten = new WeakMap<HTMLElement, string[]>();
const ezWritten = new WeakMap<HTMLElement, Set<string>>();

/** The names eztheme itself wrote on `el` last time (the rest come from kitTokens). */
export const ezthemeNames = (el: HTMLElement = document.documentElement): Set<string> => ezWritten.get(el) || new Set();

/** Put a look on `el` (the page root, or a preview tile). Returns the kit tokens written. */
export function applySiteTheme(id: string, el: HTMLElement = document.documentElement): Record<string, string> {
    const s = siteTheme(id);
    const theme = getTheme(s.theme);
    if (!theme) return {};
    for (const k of kitWritten.get(el) || []) el.style.removeProperty(k);
    const ez = applyTheme(theme, { target: el, scheme: s.scheme ?? 'auto' });
    ezWritten.set(el, new Set(Object.keys(ez)));
    applyLayout('studio', { target: el, mode: 'studio' });
    // ezInputs' Studio sizes, which are tighter than Photo Studio's that
    // applyLayout writes: a 64px bar, a 96px rail, a 12px gap around the sheet.
    for (const [k, v] of Object.entries(EZINPUTS_FRAME)) el.style.setProperty(k, v);
    const mode: 'light' | 'dark' = isAppTheme(theme) ? theme.mode : (s.scheme ?? 'light');
    const input = isAppTheme(theme) ? kitInputForAppTheme(theme) : kitInputFromElement(el, mode);
    const tokens = buildKitTokens(input);
    for (const [k, v] of Object.entries(tokens)) el.style.setProperty(k, v);
    kitWritten.set(el, Object.keys(tokens));
    if (s.ground) el.style.setProperty('--d-ground', s.ground);
    else el.style.removeProperty('--d-ground');
    el.dataset.docsTheme = s.id;
    el.dataset.docsMode = mode;
    return tokens;
}
