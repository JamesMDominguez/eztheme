/**
 * The app's theme object: a palette and a type scale completed from design
 * data, with the corner unit, the elevation ramp and the component overrides.
 * Ported from the parts of @mui/material 5.18 createTheme (MIT, MUI team) that
 * the app reads; breakpoints, spacing, transitions, zIndex, mixins and the sx
 * system are not built, since nothing reads them (--ez-* tokens and CSS
 * Modules do that work).
 */
import createPalette from './createPalette';
import createTypography from './createTypography';
import { deepmerge } from './merge';
import type { ResolvedTheme } from './resolvedTheme';
import { shadows } from './shadows';

export { deepmerge };

export interface PaletteColor {
    main: string;
    light: string;
    dark: string;
    contrastText: string;
    /** The colour as text or an icon; see app/lib/theme/primaryInk. Set on primary only. */
    ink?: string;
}

export interface Theme extends ResolvedTheme {
    palette: ResolvedTheme['palette'] & {
        mode: 'light' | 'dark';
        primary: PaletteColor;
        background: { paper: string; default: string };
    };
    [key: string]: any;
}

export type ThemeOptions = Record<string, any>;

/**
 * `options` is design data, or a theme already built; further arguments are
 * deep-merged on top. The palette and the type scale are built from `options`
 * alone, so merge before calling when a later layer changes the font.
 */
export function createTheme(options: ThemeOptions = {}, ...overrides: ThemeOptions[]): Theme {
    const { palette: paletteInput = {}, typography: typographyInput = {}, shape: shapeInput = {}, ...other } = options;
    const palette = createPalette(paletteInput);
    const base = {
        components: {},
        palette,
        shape: { borderRadius: 4, ...shapeInput },
        shadows: shadows.slice(),
        typography: createTypography(palette, typographyInput),
    };
    return overrides.reduce<any>((theme, override) => deepmerge(theme, override), deepmerge(base, other));
}
