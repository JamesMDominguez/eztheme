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
}

export const SITE_THEMES: SiteTheme[] = [
    { id: 'light', name: 'Light', theme: 'light' },
    { id: 'dark', name: 'Dark', theme: 'dark' },
    { id: 'studio', name: 'Studio', theme: 'studio', scheme: 'light' },
    { id: 'studio-dark', name: 'Studio dark', theme: 'studio', scheme: 'dark' },
    { id: 'corkboard', name: 'Corkboard', theme: 'corkboard' },
    { id: 'blueprint', name: 'Blueprint', theme: 'blueprint' },
    { id: 'synthwave-noir', name: 'Synthwave Noir', theme: 'synthwave-noir' },
    { id: 'neo-brutalism', name: 'Neo-brutalism', theme: 'neo-brutalism' },
    { id: 'green-earthy', name: 'Green Earthy', theme: 'green-earthy' },
];

export const DEFAULT_SITE_THEME = 'light';

export const siteTheme = (id: string | null | undefined): SiteTheme =>
    SITE_THEMES.find((t) => t.id === id) || SITE_THEMES[0];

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
    const mode: 'light' | 'dark' = isAppTheme(theme) ? theme.mode : (s.scheme ?? 'light');
    const input = isAppTheme(theme) ? kitInputForAppTheme(theme) : kitInputFromElement(el, mode);
    const tokens = buildKitTokens(input);
    for (const [k, v] of Object.entries(tokens)) el.style.setProperty(k, v);
    kitWritten.set(el, Object.keys(tokens));
    el.dataset.docsTheme = s.id;
    el.dataset.docsMode = mode;
    return tokens;
}
