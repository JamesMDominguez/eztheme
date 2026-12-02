// The kit's tokens for an eztheme theme.
//
// eztheme's themeTokens() publishes the colour roles (--ez-accent, --ez-text,
// --ez-surface, …), but the kit reads about 190 more: the type scale, the
// -strong / on- colours, the action opacities, the elevation ramp and a few
// constants picked by mode. In the ezinputs app those come from its
// ThemeTokens (packages/form-react/src/kitTokens.ts there). This is a port of
// that builder, minus the app's own recipe inks, fed by the kit's own
// createTheme so the values match what the app publishes.
//
// It is also a draft of what eztheme could publish itself, so an app that
// installs the kit doesn't have to write this file.

import { createTheme } from '@ezinputs/ui/theme/createTheme';
import { alpha, darken, lighten } from '@ezinputs/ui/color';
import type { AppTheme, Theme } from 'eztheme';

type AnyRecord = Record<string, any>;

export const KIT_TYPE_VARIANTS = ['body1', 'body2', 'caption', 'subtitle1', 'subtitle2', 'overline', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'button'] as const;

const PALETTE_STEMS: Record<string, string> = {
    primary: 'accent',
    secondary: 'secondary',
    error: 'danger',
    warning: 'warning',
    info: 'info',
    success: 'success',
};

const UNITLESS = new Set(['fontWeight', 'lineHeight']);
const cssValue = (prop: string, value: unknown): string | null => {
    if (value === undefined || value === null || value === '') return null;
    if (typeof value === 'number') return UNITLESS.has(prop) ? String(value) : `${value}px`;
    return String(value);
};

const TYPE_PROPS: Array<[string, string]> = [
    ['fontFamily', 'family'],
    ['fontWeight', 'weight'],
    ['fontSize', 'size'],
    ['lineHeight', 'line'],
    ['letterSpacing', 'tracking'],
    ['textTransform', 'case'],
];

function paperOverlayAlpha(elevation: number): number {
    const a = elevation < 1 ? 5.11916 * elevation ** 2 : 4.5 * Math.log(elevation + 1) + 2;
    return Number((a / 100).toFixed(2));
}

/** The palette, type and corner a theme gives the kit's createTheme. */
export interface KitThemeInput {
    palette: AnyRecord;
    font: { body: string; heading: string };
    radius: number;
}

/** The kit's createTheme input for an app theme (its palette is MUI-shaped already). */
export function kitInputForAppTheme(t: AppTheme): KitThemeInput {
    return { palette: t.palette as AnyRecord, font: t.font, radius: t.radius };
}

/**
 * The kit's createTheme input for a theme that is only CSS (Studio): read the
 * roles eztheme has just written on `el`. Custom properties compute with their
 * var() references substituted, so these are plain colours.
 */
export function kitInputFromElement(el: HTMLElement, mode: 'light' | 'dark'): KitThemeInput {
    const cs = getComputedStyle(el);
    // The first of the names that is set: Studio has no secondary or tertiary role.
    const v = (...names: string[]) => {
        for (const n of names) {
            const value = n.startsWith('--') ? cs.getPropertyValue(n).trim() : n;
            if (value) return value;
        }
        return '';
    };
    const onDefault = mode === 'dark' ? '#000' : '#fff';
    return {
        palette: {
            mode,
            primary: { main: v('--md-sys-color-primary', '--ez-accent'), contrastText: v('--md-sys-color-on-primary', '--ez-on-accent', onDefault) },
            secondary: { main: v('--md-sys-color-secondary', '--md-sys-color-primary', '--ez-accent'), contrastText: v('--md-sys-color-on-secondary', '--md-sys-color-on-primary', onDefault) },
            error: { main: v('--md-sys-color-error', '--ez-danger'), contrastText: v('--md-sys-color-on-error', onDefault) },
            info: { main: v('--md-sys-color-tertiary', '--ez-info-ink', '--ez-accent'), contrastText: v('--md-sys-color-on-tertiary', onDefault) },
            warning: { main: v('--ez-warning', '#ed6c02') },
            success: { main: v('--ez-success', '#2e7d32') },
            background: { default: v('--ez-surface-muted'), paper: v('--ez-surface') },
            text: { primary: v('--ez-text'), secondary: v('--ez-text-muted') },
            divider: v('--md-sys-color-outline-variant', '--ez-border'),
        },
        font: { body: v('--ez-font-body', 'system-ui, sans-serif'), heading: v('--ez-font-heading', '--ez-font-body', 'system-ui, sans-serif') },
        radius: parseFloat(v('--md-sys-shape-corner-extra-small', '4')) || 4,
    };
}

/** The kit's token map for a theme input. Pure: returns { '--ez-…': value }. */
export function buildKitTokens(input: KitThemeInput): Record<string, string> {
    const headings = Object.fromEntries(['h1', 'h2', 'h3', 'h4', 'h5', 'h6'].map((h) => [h, { fontFamily: input.font.heading }]));
    const theme = createTheme({
        palette: input.palette,
        typography: { fontFamily: input.font.body, ...headings },
        shape: { borderRadius: input.radius },
    }) as AnyRecord;

    const out: AnyRecord = {};
    const typography = theme.typography || {};
    const palette = theme.palette || {};
    const light = palette.mode !== 'dark';

    // Type.
    out['--ez-font-family'] = cssValue('fontFamily', typography.fontFamily);
    out['--ez-font-weight-medium'] = cssValue('fontWeight', typography.fontWeightMedium);
    if (typeof typography.pxToRem === 'function') out['--ez-type-subheader-size'] = typography.pxToRem(14);
    for (const variant of KIT_TYPE_VARIANTS) {
        const style = typography[variant] || {};
        for (const [prop, suffix] of TYPE_PROPS) {
            const value = cssValue(prop, style[prop]);
            if (value !== null) out[`--ez-type-${variant}-${suffix}`] = value;
        }
    }

    // Shape.
    out['--ez-shape-radius'] = `${theme.shape?.borderRadius ?? 4}px`;

    // Colour.
    for (const [name, stem] of Object.entries(PALETTE_STEMS)) {
        const colour = palette[name];
        if (!colour?.main) continue;
        out[`--ez-${stem}`] = colour.main;
        out[`--ez-${stem}-strong`] = colour.dark;
        out[`--ez-on-${stem}`] = colour.contrastText;
        if (colour.contrastText) out[`--ez-chip-delete-${stem}`] = alpha(colour.contrastText, 0.7);
        if (colour.light) {
            out[`--ez-alert-${stem}-ink`] = light ? darken(colour.light, 0.6) : lighten(colour.light, 0.6);
            out[`--ez-alert-${stem}-bg`] = light ? lighten(colour.light, 0.9) : darken(colour.light, 0.9);
            out[`--ez-alert-${stem}-edge`] = colour.light;
        }
    }
    // The accent as text: the theme's own ink where it has one.
    const ink = (input.palette.primary as AnyRecord)?.ink;
    if (ink) {
        out['--ez-button-text-primary-color'] = ink;
        out['--ez-button-outlined-primary-color'] = ink;
    }
    out['--ez-text-disabled'] = palette.text?.disabled;
    const action = palette.action || {};
    out['--ez-action-active'] = action.active;
    out['--ez-action-hover'] = action.hover;
    out['--ez-action-selected'] = action.selected;
    out['--ez-action-focus'] = action.focus;
    out['--ez-action-disabled'] = action.disabled;
    out['--ez-action-disabled-bg'] = action.disabledBackground;
    const pct = (v: unknown) => (typeof v === 'number' ? `${Math.round(v * 10000) / 100}%` : null);
    out['--ez-action-hover-opacity'] = pct(action.hoverOpacity);
    out['--ez-action-selected-opacity'] = pct(action.selectedOpacity);
    out['--ez-action-focus-opacity'] = pct(action.focusOpacity);
    out['--ez-action-selected-hover-opacity'] = pct(action.selectedOpacity + action.hoverOpacity);
    out['--ez-action-selected-focus-opacity'] = pct(action.selectedOpacity + action.focusOpacity);
    out['--ez-action-disabled-opacity'] = typeof action.disabledOpacity === 'number' ? String(action.disabledOpacity) : null;
    if (action.active) out['--ez-action-active-hover'] = alpha(action.active, action.hoverOpacity);
    if (action.selected) {
        out['--ez-action-selected-hover'] = alpha(action.selected, action.selectedOpacity + action.hoverOpacity);
        out['--ez-action-selected-focus'] = alpha(action.selected, action.selectedOpacity + action.focusOpacity);
    }

    // Elevation.
    (theme.shadows || []).forEach((shadow: string, n: number) => {
        out[`--ez-shadow-${n}`] = shadow;
        const a = paperOverlayAlpha(n);
        out[`--ez-paper-overlay-${n}`] = light ? 'none' : `linear-gradient(rgba(255, 255, 255, ${a}), rgba(255, 255, 255, ${a}))`;
    });

    // Constants picked by mode.
    const grey = palette.grey || {};
    out['--ez-chip-icon'] = light ? grey[700] : grey[300];
    out['--ez-chip-outline'] = light ? grey[400] : grey[700];
    out['--ez-avatar-fill'] = light ? grey[400] : grey[600];
    out['--ez-avatar-ink'] = palette.background?.default;
    if (palette.primary?.main) out['--ez-progress-track'] = light ? lighten(palette.primary.main, 0.62) : darken(palette.primary.main, 0.5);
    if (palette.divider) out['--ez-table-rule'] = light ? lighten(alpha(palette.divider, 1), 0.88) : darken(alpha(palette.divider, 1), 0.68);
    out['--ez-input-outline'] = light ? 'rgba(0, 0, 0, 0.23)' : 'rgba(255, 255, 255, 0.23)';
    out['--ez-input-underline'] = light ? 'rgba(0, 0, 0, 0.42)' : 'rgba(255, 255, 255, 0.7)';
    out['--ez-input-placeholder-opacity'] = light ? '0.42' : '0.5';
    if (grey[700]) {
        out['--ez-tooltip-bg'] = alpha(grey[700], 0.92);
        out['--ez-tooltip-arrow'] = alpha(grey[700], 0.9);
    }
    out['--ez-tooltip-ink'] = palette.common?.white;
    out['--ez-switch-thumb'] = light ? palette.common?.white : grey[300];
    out['--ez-switch-thumb-disabled'] = light ? grey[100] : grey[600];
    out['--ez-switch-track'] = light ? palette.common?.black : palette.common?.white;
    out['--ez-switch-track-opacity'] = light ? '0.38' : '0.3';
    out['--ez-switch-track-disabled-opacity'] = light ? '0.12' : '0.2';
    out['--ez-step-line'] = light ? grey[400] : grey[600];
    if (palette.primary?.main) out['--ez-switch-checked-disabled'] = light ? lighten(palette.primary.main, 0.62) : darken(palette.primary.main, 0.55);
    if (palette.text?.primary) out['--ez-skeleton-bg'] = alpha(palette.text.primary, light ? 0.11 : 0.13);
    const radius = theme.shape?.borderRadius;
    if (typeof radius === 'number') out['--ez-skeleton-text-radius'] = `${radius}px/${Math.round((radius / 0.6) * 10) / 10}px`;

    for (const k of Object.keys(out)) if (out[k] === null || out[k] === undefined) delete out[k];
    return out;
}

export type { Theme };
