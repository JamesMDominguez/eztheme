'use client';
/**
 * CssBaseline. Ported from @mui/material 5.18 CssBaseline (MIT, MUI team): the
 * same global styles (html, box-sizing, strong, body from the theme) followed
 * by the theme's MuiCssBaseline overrides, through GlobalStyles. Not ported:
 * `enableColorScheme` (the app doesn't set it; CSS-variables color schemes).
 */
import * as React from 'react';
import { GlobalStyles } from './styles/material';
import { useDefaultProps } from './system/theming';

export const html = (_theme: any) => ({
    WebkitFontSmoothing: 'antialiased',
    MozOsxFontSmoothing: 'grayscale',
    boxSizing: 'border-box',
    WebkitTextSizeAdjust: '100%',
});

export const body = (theme: any) => ({
    color: theme.palette.text.primary,
    ...theme.typography.body1,
    backgroundColor: theme.palette.background.default,
    '@media print': { backgroundColor: theme.palette.common.white },
});

export const styles = (theme: any) => {
    let defaultStyles: any = {
        html: html(theme),
        '*, *::before, *::after': { boxSizing: 'inherit' },
        'strong, b': { fontWeight: theme.typography.fontWeightBold },
        body: { margin: 0, ...body(theme), '&::backdrop': { backgroundColor: theme.palette.background.default } },
    };
    const themeOverrides = theme.components?.MuiCssBaseline?.styleOverrides;
    if (themeOverrides) defaultStyles = [defaultStyles, themeOverrides];
    return defaultStyles;
};

export default function CssBaseline(inProps: { children?: React.ReactNode }) {
    const props = useDefaultProps({ props: inProps, name: 'MuiCssBaseline' });
    return (
        <>
            <GlobalStyles styles={(theme: any) => styles(theme)} />
            {props.children}
        </>
    );
}
