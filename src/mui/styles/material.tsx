'use client';
/**
 * The material layer over the system: the default theme, material's
 * ThemeProvider, useTheme, useThemeProps, styled and GlobalStyles. Ported
 * from @mui/material 5.18 styles/ and GlobalStyles/ (MIT, MUI team).
 */
import * as React from 'react';
import createStyled from '../system/createStyled';
import { SystemGlobalStyles, SystemThemeProvider, useSystemTheme, useSystemThemeProps } from '../system/theming';
import { createTheme } from './createTheme';

export const THEME_ID = '$$material';

export const defaultTheme = createTheme();

export function slotShouldForwardProp(prop: string) {
    return prop !== 'ownerState' && prop !== 'theme' && prop !== 'sx' && prop !== 'as';
}

export function rootShouldForwardProp(prop: string) {
    return slotShouldForwardProp(prop) && prop !== 'classes';
}

export const styled = createStyled({ themeId: THEME_ID, defaultTheme, rootShouldForwardProp });

export function useTheme<T = any>(): T {
    const theme = useSystemTheme(defaultTheme);
    if (process.env.NODE_ENV !== 'production') {
        // eslint-disable-next-line react-hooks/rules-of-hooks
        React.useDebugValue(theme);
    }
    return theme[THEME_ID] || theme;
}

export function useThemeProps<P>({ props, name }: { props: P; name: string }): P {
    return useSystemThemeProps({ props, name, defaultTheme, themeId: THEME_ID });
}

export function ThemeProvider({ theme: themeInput, ...props }: { theme: any; children?: React.ReactNode }) {
    const scopedTheme = themeInput[THEME_ID];
    let finalTheme = scopedTheme || themeInput;
    if (typeof themeInput !== 'function') {
        if (scopedTheme && !scopedTheme.vars) finalTheme = { ...scopedTheme, vars: null };
        else if (themeInput && !themeInput.vars) finalTheme = { ...themeInput, vars: null };
    }
    return <SystemThemeProvider {...props} themeId={scopedTheme ? THEME_ID : undefined} theme={finalTheme} />;
}

export function GlobalStyles(props: { styles: any }) {
    return <SystemGlobalStyles {...props} defaultTheme={defaultTheme} themeId={THEME_ID} />;
}
