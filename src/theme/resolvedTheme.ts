/**
 * The resolved theme: the plain data every surface's tokens and colour helpers
 * are computed from, with none of the MUI object around it.
 *
 * It carries exactly what the app reads off a theme today, under the names the
 * readers already use (`palette.primary.main`, `shape.borderRadius`, …), so
 * buildThemeTokens, buildKitTokens, getSurfaces, getStatusColors and the
 * accent roles take it as they took the MUI theme. See
 * docs/theme-rework-plan.md.
 *
 * No @mui imports here and none from packages/ui/src/mui: the point of the
 * type is to stand without the compatibility layer.
 */

type AnyRecord = Record<string, any>;

export interface ResolvedTheme {
    /** The shell theme's id ('light', 'retro', …); getSurfaces and friends key their remaps on it. */
    ezThemeMode?: string;
    /** Palette roles: mode, primary/secondary/error/warning/info/success (+ primary.ink), background, text, divider, action, common, grey. */
    palette: AnyRecord;
    /** `borderRadius` is the corner unit in px. */
    shape: { borderRadius: number } & AnyRecord;
    /** Resolved per variant, plus fontFamily, fontWeightMedium and pxToRem. */
    typography: AnyRecord;
    shadows: string[];
    /** The theme's component overrides; the kit reads the keys in KIT_OVERRIDE_KEYS. */
    components: AnyRecord;
}

/**
 * The resolved theme of a theme object (the MUI-shaped one the surfaces still
 * build): the fields above, by reference, so whatever is computed from the
 * snapshot is what was computed from the theme. Pure.
 */
export function snapshotOf(theme: AnyRecord): ResolvedTheme {
    return {
        ezThemeMode: theme?.ezThemeMode,
        palette: theme?.palette,
        shape: theme?.shape,
        typography: theme?.typography,
        shadows: theme?.shadows,
        components: theme?.components,
    };
}
