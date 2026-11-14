'use client';
/**
 * Theme context, default props, media queries and global styles. Ported from
 * @mui/system 5.18 (MIT, MUI team): ThemeProvider, useThemeWithoutDefault,
 * useTheme, DefaultPropsProvider, useThemeProps, useMediaQuery and
 * GlobalStyles. MUI kept a second "private" theme context for its legacy
 * JSS package; nothing here reads it, so there is one context.
 */
import * as React from 'react';
import { Global, ThemeContext } from '../engine/react';
import { createSystemTheme } from './createTheme';
import { resolveProps } from './utils';

const EMPTY_THEME: Record<string, any> = {};

function isObjectEmpty(obj: object) {
    return Object.keys(obj).length === 0;
}

export function useThemeWithoutDefault<T = any>(defaultTheme: T | null = null): T {
    const contextTheme = React.useContext(ThemeContext);
    return !contextTheme || isObjectEmpty(contextTheme) ? (defaultTheme as T) : contextTheme;
}

export const systemDefaultTheme = createSystemTheme();

export function useSystemTheme(defaultTheme: any = systemDefaultTheme) {
    return useThemeWithoutDefault(defaultTheme);
}

// ---------------------------------------------------------------- default props

const PropsContext = React.createContext<any>(undefined);

export function DefaultPropsProvider({ value, children }: { value: any; children?: React.ReactNode }) {
    return <PropsContext.Provider value={value}>{children}</PropsContext.Provider>;
}

function getDefaultPropsFromComponents({ theme, name, props }: { theme: any; name: string; props: any }) {
    if (!theme || !theme.components || !theme.components[name]) return props;
    const config = theme.components[name];
    if (config.defaultProps) return resolveProps(config.defaultProps, props);
    if (!config.styleOverrides && !config.variants) return resolveProps(config, props);
    return props;
}

/** A component's props with the theme's `components[name].defaultProps` filled in. */
export function useDefaultProps<P extends Record<string, any>>({ props, name }: { props: P; name: string }): P {
    const ctx = React.useContext(PropsContext);
    return getDefaultPropsFromComponents({ props, name, theme: { components: ctx } });
}

export function getThemeProps({ theme, name, props }: { theme: any; name: string; props: any }) {
    if (!theme || !theme.components || !theme.components[name] || !theme.components[name].defaultProps) return props;
    return resolveProps(theme.components[name].defaultProps, props);
}

export function useSystemThemeProps({ props, name, defaultTheme, themeId }: { props: any; name: string; defaultTheme?: any; themeId?: string }) {
    let theme = useSystemTheme(defaultTheme);
    if (themeId) theme = theme[themeId] || theme;
    return getThemeProps({ theme, name, props });
}

// ---------------------------------------------------------------- ThemeProvider

function useThemeScoping(themeId: string | undefined, upperTheme: any, localTheme: any) {
    return React.useMemo(() => {
        const resolvedTheme = themeId ? upperTheme[themeId] || upperTheme : upperTheme;
        if (typeof localTheme === 'function') {
            const mergedTheme = localTheme(resolvedTheme);
            return themeId ? { ...upperTheme, [themeId]: mergedTheme } : mergedTheme;
        }
        return themeId ? { ...upperTheme, [themeId]: localTheme } : { ...upperTheme, ...localTheme };
    }, [themeId, upperTheme, localTheme]);
}

export function SystemThemeProvider({ children, theme: localTheme, themeId }: { children?: React.ReactNode; theme: any; themeId?: string }) {
    const upperTheme = useThemeWithoutDefault(EMPTY_THEME);
    if (process.env.NODE_ENV !== 'production') {
        if ((upperTheme === null && typeof localTheme === 'function') || (themeId && upperTheme && !upperTheme[themeId] && typeof localTheme === 'function')) {
            console.error('MUI: You are providing a theme function prop to the ThemeProvider component, but no outer theme is present.');
        }
    }
    const engineTheme = useThemeScoping(themeId, upperTheme, localTheme);
    return (
        <ThemeContext.Provider value={engineTheme}>
            <DefaultPropsProvider value={engineTheme?.components}>{children}</DefaultPropsProvider>
        </ThemeContext.Provider>
    );
}

// ---------------------------------------------------------------- useMediaQuery

export interface UseMediaQueryOptions {
    defaultMatches?: boolean;
    matchMedia?: typeof window.matchMedia | null;
    noSsr?: boolean;
    ssrMatchMedia?: ((query: string) => { matches: boolean }) | null;
}

const useSyncExternalStore: typeof React.useSyncExternalStore | undefined = (React as any)['useSyncExternalStore' + ''];

function useMediaQueryOld(query: string, defaultMatches: boolean, matchMedia: any, ssrMatchMedia: any, noSsr: boolean) {
    const [match, setMatch] = React.useState(() => {
        if (noSsr && matchMedia) return matchMedia(query).matches;
        if (ssrMatchMedia) return ssrMatchMedia(query).matches;
        return defaultMatches;
    });
    const useEnhancedEffect = typeof window !== 'undefined' ? React.useLayoutEffect : React.useEffect;
    useEnhancedEffect(() => {
        let active = true;
        if (!matchMedia) return undefined;
        const queryList = matchMedia(query);
        const updateMatch = () => {
            if (active) setMatch(queryList.matches);
        };
        updateMatch();
        queryList.addListener(updateMatch);
        return () => {
            active = false;
            queryList.removeListener(updateMatch);
        };
    }, [query, matchMedia]);
    return match;
}

function useMediaQueryNew(query: string, defaultMatches: boolean, matchMedia: any, ssrMatchMedia: any, noSsr: boolean) {
    const getDefaultSnapshot = React.useCallback(() => defaultMatches, [defaultMatches]);
    const getServerSnapshot = React.useMemo(() => {
        if (noSsr && matchMedia) return () => matchMedia(query).matches;
        if (ssrMatchMedia !== null) {
            const { matches } = ssrMatchMedia(query);
            return () => matches;
        }
        return getDefaultSnapshot;
    }, [getDefaultSnapshot, query, ssrMatchMedia, noSsr, matchMedia]);
    const [getSnapshot, subscribe] = React.useMemo(() => {
        if (matchMedia === null) return [getDefaultSnapshot, () => () => {}];
        const mediaQueryList = matchMedia(query);
        return [
            () => mediaQueryList.matches,
            (notify: () => void) => {
                mediaQueryList.addListener(notify);
                return () => {
                    mediaQueryList.removeListener(notify);
                };
            },
        ];
    }, [getDefaultSnapshot, matchMedia, query]);
    return useSyncExternalStore!(subscribe as any, getSnapshot as any, getServerSnapshot);
}

export function useMediaQuery<Theme = any>(queryInput: string | ((theme: Theme) => string), options: UseMediaQueryOptions = {}): boolean {
    const theme = useThemeWithoutDefault<any>();
    const supportMatchMedia = typeof window !== 'undefined' && typeof window.matchMedia !== 'undefined';
    const {
        defaultMatches = false,
        matchMedia = supportMatchMedia ? window.matchMedia : null,
        ssrMatchMedia = null,
        noSsr = false,
    } = getThemeProps({ name: 'MuiUseMediaQuery', props: options, theme });
    if (process.env.NODE_ENV !== 'production' && typeof queryInput === 'function' && theme === null) {
        console.error('MUI: The `query` argument provided is invalid. You are providing a function without a theme in the context.');
    }
    let query = typeof queryInput === 'function' ? queryInput(theme) : queryInput;
    query = query.replace(/^@media( ?)/m, '');
    const useImplementation = useSyncExternalStore !== undefined ? useMediaQueryNew : useMediaQueryOld;
    return useImplementation(query, defaultMatches, matchMedia, ssrMatchMedia, noSsr);
}

// ---------------------------------------------------------------- GlobalStyles

export function SystemGlobalStyles({ styles, themeId, defaultTheme = {} }: { styles: any; themeId?: string; defaultTheme?: any }) {
    const upperTheme = useSystemTheme(defaultTheme);
    const resolvedTheme = themeId ? upperTheme[themeId] || upperTheme : upperTheme;
    const globalStyles = typeof styles === 'function' ? styles(resolvedTheme) : styles;
    // The engine's Global, as MUI's styled-engine wrapped Emotion's.
    const engineStyles = typeof globalStyles === 'function'
        ? (themeInput: any) => globalStyles(themeInput === undefined || themeInput === null || Object.keys(themeInput).length === 0 ? defaultTheme : themeInput)
        : globalStyles;
    return <Global styles={engineStyles} />;
}
