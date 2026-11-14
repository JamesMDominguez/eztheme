/**
 * `@mui/material/styles`, as far as the app uses it: the theme, its
 * provider and hook, `styled`, and the colour helpers.
 */
export { createTheme, duration, easing, getOverlayAlpha, type Theme, type ThemeOptions } from './createTheme';
export { THEME_ID, ThemeProvider, useTheme, useThemeProps, styled, rootShouldForwardProp, slotShouldForwardProp } from './material';
export { hexToRgb, rgbToHex, hslToRgb, decomposeColor, recomposeColor, getContrastRatio, getLuminance, emphasize, alpha, darken, lighten } from '../../color';
export { css, keyframes } from '../engine/serialize';
export { default as createPalette } from './createPalette';
export { default as createTypography } from './createTypography';

/** `SxProps<Theme>`: what an `sx` prop accepts. */
export type SxProps<_Theme = any> = any;
