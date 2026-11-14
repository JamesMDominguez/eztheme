/**
 * The `sx` prop: theme-aware shorthand → a style object, breakpoints sorted
 * into media queries in theme order. Ported from @mui/system 5.18 (MIT, MUI
 * team) — styleFunctionSx.js, defaultSxConfig.js and extendSxProp.js.
 */
import {
    borderRadius, borderTransform, columnGap, createEmptyBreakpointObject, gap, getPath, getStyleValue, handleBreakpoints,
    margin, maxWidth, merge, padding, paletteTransform, removeUnusedBreakpoints, rowGap, sizingTransform, type StyleFunction,
} from './style';
import { capitalize, isPlainObject } from './utils';

export interface SxConfigEntry {
    cssProperty?: string | false;
    themeKey?: string;
    transform?: (value: any, userValue?: any, themeMapping?: any) => any;
    style?: StyleFunction;
}

export type SxConfig = Record<string, SxConfigEntry>;

export const defaultSxConfig: SxConfig = {
    // borders
    border: { themeKey: 'borders', transform: borderTransform },
    borderTop: { themeKey: 'borders', transform: borderTransform },
    borderRight: { themeKey: 'borders', transform: borderTransform },
    borderBottom: { themeKey: 'borders', transform: borderTransform },
    borderLeft: { themeKey: 'borders', transform: borderTransform },
    borderColor: { themeKey: 'palette' },
    borderTopColor: { themeKey: 'palette' },
    borderRightColor: { themeKey: 'palette' },
    borderBottomColor: { themeKey: 'palette' },
    borderLeftColor: { themeKey: 'palette' },
    outline: { themeKey: 'borders', transform: borderTransform },
    outlineColor: { themeKey: 'palette' },
    borderRadius: { themeKey: 'shape.borderRadius', style: borderRadius },
    // palette
    color: { themeKey: 'palette', transform: paletteTransform },
    bgcolor: { themeKey: 'palette', cssProperty: 'backgroundColor', transform: paletteTransform },
    backgroundColor: { themeKey: 'palette', transform: paletteTransform },
    // spacing
    p: { style: padding },
    pt: { style: padding },
    pr: { style: padding },
    pb: { style: padding },
    pl: { style: padding },
    px: { style: padding },
    py: { style: padding },
    padding: { style: padding },
    paddingTop: { style: padding },
    paddingRight: { style: padding },
    paddingBottom: { style: padding },
    paddingLeft: { style: padding },
    paddingX: { style: padding },
    paddingY: { style: padding },
    paddingInline: { style: padding },
    paddingInlineStart: { style: padding },
    paddingInlineEnd: { style: padding },
    paddingBlock: { style: padding },
    paddingBlockStart: { style: padding },
    paddingBlockEnd: { style: padding },
    m: { style: margin },
    mt: { style: margin },
    mr: { style: margin },
    mb: { style: margin },
    ml: { style: margin },
    mx: { style: margin },
    my: { style: margin },
    margin: { style: margin },
    marginTop: { style: margin },
    marginRight: { style: margin },
    marginBottom: { style: margin },
    marginLeft: { style: margin },
    marginX: { style: margin },
    marginY: { style: margin },
    marginInline: { style: margin },
    marginInlineStart: { style: margin },
    marginInlineEnd: { style: margin },
    marginBlock: { style: margin },
    marginBlockStart: { style: margin },
    marginBlockEnd: { style: margin },
    // display
    displayPrint: { cssProperty: false, transform: (value) => ({ '@media print': { display: value } }) },
    display: {},
    overflow: {},
    textOverflow: {},
    visibility: {},
    whiteSpace: {},
    // flexbox
    flexBasis: {},
    flexDirection: {},
    flexWrap: {},
    justifyContent: {},
    alignItems: {},
    alignContent: {},
    order: {},
    flex: {},
    flexGrow: {},
    flexShrink: {},
    alignSelf: {},
    justifyItems: {},
    justifySelf: {},
    // grid
    gap: { style: gap },
    rowGap: { style: rowGap },
    columnGap: { style: columnGap },
    gridColumn: {},
    gridRow: {},
    gridAutoFlow: {},
    gridAutoColumns: {},
    gridAutoRows: {},
    gridTemplateColumns: {},
    gridTemplateRows: {},
    gridTemplateAreas: {},
    gridArea: {},
    // positions
    position: {},
    zIndex: { themeKey: 'zIndex' },
    top: {},
    right: {},
    bottom: {},
    left: {},
    // shadows
    boxShadow: { themeKey: 'shadows' },
    // sizing
    width: { transform: sizingTransform },
    maxWidth: { style: maxWidth },
    minWidth: { transform: sizingTransform },
    height: { transform: sizingTransform },
    maxHeight: { transform: sizingTransform },
    minHeight: { transform: sizingTransform },
    boxSizing: {},
    // typography
    fontFamily: { themeKey: 'typography' },
    fontSize: { themeKey: 'typography' },
    fontStyle: { themeKey: 'typography' },
    fontWeight: { themeKey: 'typography' },
    letterSpacing: {},
    textTransform: {},
    lineHeight: {},
    textAlign: {},
    typography: { cssProperty: false, themeKey: 'typography' },
};

function objectsHaveSameKeys(...objects: Record<string, any>[]) {
    const allKeys = objects.reduce<string[]>((keys, object) => keys.concat(Object.keys(object)), []);
    const union = new Set(allKeys);
    return objects.every((object) => union.size === Object.keys(object).length);
}

function callIfFn(maybeFn: any, arg: any) {
    return typeof maybeFn === 'function' ? maybeFn(arg) : maybeFn;
}

export function unstable_createStyleFunctionSx() {
    function getThemeValue(prop: string, val: any, theme: any, config: SxConfig) {
        const props = { [prop]: val, theme };
        const options = config[prop];
        if (!options) return { [prop]: val };
        const { cssProperty = prop, themeKey, transform, style } = options;
        if (val == null) return null;
        if (themeKey === 'typography' && val === 'inherit') return { [prop]: val };
        const themeMapping = getPath(theme, themeKey) || {};
        if (style) return style(props);
        const styleFromPropValue = (propValueFinal: any) => {
            let value = getStyleValue(themeMapping, transform, propValueFinal);
            if (propValueFinal === value && typeof propValueFinal === 'string') {
                value = getStyleValue(themeMapping, transform, `${prop}${propValueFinal === 'default' ? '' : capitalize(propValueFinal)}`, propValueFinal);
            }
            if (cssProperty === false) return value;
            return { [cssProperty]: value };
        };
        return handleBreakpoints(props, val, styleFromPropValue);
    }

    function styleFunctionSx(props: any): any {
        const { sx, theme = {}, nested } = props || {};
        if (!sx) return null;
        const config: SxConfig = theme.unstable_sxConfig ?? defaultSxConfig;

        function traverse(sxInput: any): any {
            let sxObject = sxInput;
            if (typeof sxInput === 'function') sxObject = sxInput(theme);
            else if (typeof sxInput !== 'object') return sxInput;
            if (!sxObject) return null;
            const emptyBreakpoints = createEmptyBreakpointObject(theme.breakpoints);
            const breakpointsKeys = Object.keys(emptyBreakpoints);
            let css: any = emptyBreakpoints;
            Object.keys(sxObject).forEach((styleKey) => {
                const value = callIfFn(sxObject[styleKey], theme);
                if (value !== null && value !== undefined) {
                    if (typeof value === 'object') {
                        if (config[styleKey]) {
                            css = merge(css, getThemeValue(styleKey, value, theme, config));
                        } else {
                            const breakpointsValues = handleBreakpoints({ theme }, value, (x) => ({ [styleKey]: x }));
                            if (objectsHaveSameKeys(breakpointsValues, value)) {
                                css[styleKey] = styleFunctionSx({ sx: value, theme, nested: true });
                            } else {
                                css = merge(css, breakpointsValues);
                            }
                        }
                    } else {
                        css = merge(css, getThemeValue(styleKey, value, theme, config));
                    }
                }
            });
            if (!nested && theme.modularCssLayers) return { '@layer sx': removeUnusedBreakpoints(breakpointsKeys, css) };
            return removeUnusedBreakpoints(breakpointsKeys, css);
        }

        return Array.isArray(sx) ? sx.map(traverse) : traverse(sx);
    }

    return styleFunctionSx;
}

const styleFunctionSx = unstable_createStyleFunctionSx() as ReturnType<typeof unstable_createStyleFunctionSx> & { filterProps: string[] };
styleFunctionSx.filterProps = ['sx'];
export default styleFunctionSx;

/** Move a component's system props (`mt`, `color`, `alignItems`, …) into its `sx`. */
export function extendSxProp(props: Record<string, any>): Record<string, any> {
    const { sx: inSx, ...other } = props;
    const systemProps: Record<string, any> = {};
    const otherProps: Record<string, any> = {};
    const config: SxConfig = props?.theme?.unstable_sxConfig ?? defaultSxConfig;
    Object.keys(other).forEach((prop) => {
        if (config[prop]) systemProps[prop] = other[prop];
        else otherProps[prop] = other[prop];
    });
    let finalSx;
    if (Array.isArray(inSx)) {
        finalSx = [systemProps, ...inSx];
    } else if (typeof inSx === 'function') {
        finalSx = (...args: any[]) => {
            const result = inSx(...args);
            if (!isPlainObject(result)) return systemProps;
            return { ...systemProps, ...result };
        };
    } else {
        finalSx = { ...systemProps, ...inSx };
    }
    return { ...otherProps, sx: finalSx };
}
