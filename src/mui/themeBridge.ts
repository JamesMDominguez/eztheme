'use client';
/**
 * The one place code off the MUI API reads the MUI theme in context.
 *
 * A surface that publishes its own kit tokens (the public form, which has no
 * ThemeTokens) must publish the theme its MUI components drew with, or a kit
 * component there would draw differently from the MUI one it replaced. That
 * theme is whatever the compatibility layer's useTheme answers at that point
 * in the tree: the default theme where no ThemeProvider is above (the public
 * form at /form/[slug]), the surface's own theme where one is (the builder's
 * canvas and preview, the portal, the submission review).
 *
 * Goes with the compatibility layer: when the last MUI call site has moved,
 * the surface's own theme object is what gets published instead.
 */
export { useTheme as useCompatTheme } from './styles/material';
