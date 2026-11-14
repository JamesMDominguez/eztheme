/**
 * MUI's `styled`: the engine's `styled`, plus the theme's component overrides
 * and variants, and `sx`, layered after a component's own styles in that
 * order. Ported from @mui/system 5.18 createStyled.js (MIT, MUI team).
 */
import { createEmotionStyled, type ShouldForwardProp } from '../engine/react';
import { serializeStyles } from '../engine/serialize';
import { createSystemTheme } from './createTheme';
import styleFunctionSx from './styleFunctionSx';
import { capitalize, isPlainObject } from './utils';

function isEmpty(obj: object) {
    return Object.keys(obj).length === 0;
}

// Is it a lowercase (DOM) tag, rather than a component?
function isStringTag(tag: unknown) {
    return typeof tag === 'string' && tag.charCodeAt(0) > 96;
}

export function shouldForwardProp(prop: string) {
    return prop !== 'ownerState' && prop !== 'theme' && prop !== 'sx' && prop !== 'as';
}

function shallowLayer(serialized: any, layerName?: string) {
    if (layerName && serialized && typeof serialized === 'object' && serialized.styles && !serialized.styles.startsWith('@layer')) {
        serialized.styles = `@layer ${layerName}{${String(serialized.styles)}}`;
    }
    return serialized;
}

export const systemDefaultTheme = createSystemTheme();

const lowercaseFirstLetter = (string?: string) => (string ? string.charAt(0).toLowerCase() + string.slice(1) : string);

function resolveTheme({ defaultTheme, theme, themeId }: { defaultTheme: any; theme: any; themeId?: string }) {
    return isEmpty(theme) ? defaultTheme : (themeId && theme[themeId]) || theme;
}

function defaultOverridesResolver(slot?: string) {
    if (!slot) return null;
    return (_props: any, styles: any) => styles[slot];
}

function processStyleArg(callableStyle: any, { ownerState, ...props }: any, layerName?: string): any {
    const resolvedStylesArg = typeof callableStyle === 'function' ? callableStyle({ ownerState, ...props }) : callableStyle;
    if (Array.isArray(resolvedStylesArg)) {
        return resolvedStylesArg.flatMap((resolvedStyle) => processStyleArg(resolvedStyle, { ownerState, ...props }, layerName));
    }
    if (!!resolvedStylesArg && typeof resolvedStylesArg === 'object' && Array.isArray(resolvedStylesArg.variants)) {
        const { variants = [], ...otherStyles } = resolvedStylesArg;
        let result: any = otherStyles;
        variants.forEach((variant: any) => {
            let isMatch = true;
            if (typeof variant.props === 'function') {
                isMatch = variant.props({ ownerState, ...props, ...ownerState });
            } else {
                Object.keys(variant.props).forEach((key) => {
                    if (ownerState?.[key] !== variant.props[key] && props[key] !== variant.props[key]) isMatch = false;
                });
            }
            if (isMatch) {
                if (!Array.isArray(result)) result = [result];
                const variantStyle = typeof variant.style === 'function' ? variant.style({ ownerState, ...props, ...ownerState }) : variant.style;
                result.push(layerName ? shallowLayer(serializeStyles([variantStyle]), layerName) : variantStyle);
            }
        });
        return result;
    }
    return layerName ? shallowLayer(serializeStyles([resolvedStylesArg]), layerName) : resolvedStylesArg;
}

export interface CreateStyledOptions {
    themeId?: string;
    defaultTheme?: any;
    rootShouldForwardProp?: ShouldForwardProp;
    slotShouldForwardProp?: ShouldForwardProp;
}

export interface MuiStyledOptions {
    name?: string;
    slot?: string;
    skipVariantsResolver?: boolean;
    skipSx?: boolean;
    overridesResolver?: ((props: any, styles: any) => any) | null;
    shouldForwardProp?: ShouldForwardProp;
    label?: string;
    target?: string;
}

/** The props a style function receives: the component's own, the theme, and its ownerState. */
export type StyleFunctionProps<P> = P & { theme: any; ownerState?: any; [prop: string]: any };
type StyleArg<P> = ((props: StyleFunctionProps<P>) => any) | object | string | number | boolean | null | undefined;

/** `styled(tag, options)`: takes styles (or a template), with the extra props as a type argument as in MUI. */
export interface StyledResolver {
    <P extends object = object>(first: StyleArg<P> | TemplateStringsArray, ...rest: Array<StyleArg<P>>): any;
}

export default function createStyled(input: CreateStyledOptions = {}) {
    const { themeId, defaultTheme = systemDefaultTheme, rootShouldForwardProp = shouldForwardProp, slotShouldForwardProp = shouldForwardProp } = input;

    const systemSx: any = (props: any) => styleFunctionSx({ ...props, theme: resolveTheme({ ...props, defaultTheme, themeId }) });
    systemSx.__mui_systemSx = true;

    return (tag: any, inputOptions: MuiStyledOptions = {}): StyledResolver => {
        // Styling a styled component again: drop its sx, which runs last anyway.
        if (Array.isArray(tag.__emotion_styles)) tag.__emotion_styles = tag.__emotion_styles.filter((style: any) => !style?.__mui_systemSx);

        const {
            name: componentName,
            slot: componentSlot,
            skipVariantsResolver: inputSkipVariantsResolver,
            skipSx: inputSkipSx,
            overridesResolver = defaultOverridesResolver(lowercaseFirstLetter(componentSlot)),
            ...options
        } = inputOptions;

        const layerName = (componentName && componentName.startsWith('Mui')) || !!componentSlot ? 'components' : 'custom';
        const skipVariantsResolver = inputSkipVariantsResolver !== undefined
            ? inputSkipVariantsResolver
            : (componentSlot && componentSlot !== 'Root' && componentSlot !== 'root') || false;
        const skipSx = inputSkipSx || false;

        let label: string | undefined;
        if (process.env.NODE_ENV !== 'production' && componentName) {
            label = `${componentName}-${lowercaseFirstLetter(componentSlot || 'Root')}`;
        }

        let shouldForwardPropOption: ShouldForwardProp | undefined = shouldForwardProp;
        if (componentSlot === 'Root' || componentSlot === 'root') shouldForwardPropOption = rootShouldForwardProp;
        else if (componentSlot) shouldForwardPropOption = slotShouldForwardProp;
        else if (isStringTag(tag)) shouldForwardPropOption = undefined;

        const defaultStyledResolver = createEmotionStyled(tag, { shouldForwardProp: shouldForwardPropOption, label, ...options });

        const transformStyleArg = (stylesArg: any) => {
            if ((typeof stylesArg === 'function' && stylesArg.__emotion_real !== stylesArg) || isPlainObject(stylesArg)) {
                return (props: any) => {
                    const theme = resolveTheme({ theme: props.theme, defaultTheme, themeId });
                    return processStyleArg(stylesArg, { ...props, theme }, theme.modularCssLayers ? layerName : undefined);
                };
            }
            return stylesArg;
        };

        const muiStyledResolver = (styleArg: any, ...expressions: any[]) => {
            let transformedStyleArg = transformStyleArg(styleArg);
            const expressionsWithDefaultTheme = expressions ? expressions.map(transformStyleArg) : [];

            if (componentName && overridesResolver) {
                expressionsWithDefaultTheme.push((props: any) => {
                    const theme = resolveTheme({ ...props, defaultTheme, themeId });
                    if (!theme.components || !theme.components[componentName] || !theme.components[componentName].styleOverrides) return null;
                    const { styleOverrides } = theme.components[componentName];
                    const resolvedStyleOverrides: Record<string, any> = {};
                    Object.entries(styleOverrides).forEach(([slotKey, slotStyle]) => {
                        resolvedStyleOverrides[slotKey] = processStyleArg(slotStyle, { ...props, theme }, theme.modularCssLayers ? 'theme' : undefined);
                    });
                    return overridesResolver(props, resolvedStyleOverrides);
                });
            }

            if (componentName && !skipVariantsResolver) {
                expressionsWithDefaultTheme.push((props: any) => {
                    const theme = resolveTheme({ ...props, defaultTheme, themeId });
                    const themeVariants = theme?.components?.[componentName]?.variants;
                    return processStyleArg({ variants: themeVariants }, { ...props, theme }, theme.modularCssLayers ? 'theme' : undefined);
                });
            }

            if (!skipSx) expressionsWithDefaultTheme.push(systemSx);

            const numOfCustomFnsApplied = expressionsWithDefaultTheme.length - expressions.length;
            if (Array.isArray(styleArg) && numOfCustomFnsApplied > 0) {
                const placeholders = new Array(numOfCustomFnsApplied).fill('');
                transformedStyleArg = [...styleArg, ...placeholders];
                transformedStyleArg.raw = [...(styleArg as any).raw, ...placeholders];
            }

            const Component = defaultStyledResolver(transformedStyleArg, ...expressionsWithDefaultTheme);
            if (process.env.NODE_ENV !== 'production') {
                let displayName;
                if (componentName) displayName = `${componentName}${capitalize(componentSlot || '')}`;
                if (displayName === undefined) displayName = `Styled(${typeof tag === 'string' ? tag : tag.displayName || tag.name || 'Component'})`;
                Component.displayName = displayName;
            }
            if (tag.muiName) Component.muiName = tag.muiName;
            return Component;
        };

        return muiStyledResolver;
    };
}
