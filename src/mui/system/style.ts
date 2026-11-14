/**
 * The style functions behind `sx` and the theme: breakpoints, spacing,
 * borders, sizing, palette lookups and gaps. Ported from @mui/system 5.18
 * (MIT, MUI team) — breakpoints.js, spacing.js, style.js, borders.js,
 * sizing.js, palette.js, cssGrid.js, merge.js and memoize.js.
 */
import { capitalize, deepmerge } from './utils';

type Props = Record<string, any>;
export type StyleFunction = ((props: Props) => any) & { filterProps?: string[] };

export function merge(acc: any, item: any): any {
    if (!item) return acc;
    return deepmerge(acc, item, { clone: false });
}

function memoize<T>(fn: (arg: string) => T): (arg: string) => T {
    const cache: Record<string, T> = {};
    return (arg) => {
        if (cache[arg] === undefined) cache[arg] = fn(arg);
        return cache[arg];
    };
}

// ---------------------------------------------------------------- breakpoints

export const values: Record<string, number> = { xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 };

const defaultBreakpoints = {
    keys: ['xs', 'sm', 'md', 'lg', 'xl'],
    up: (key: string) => `@media (min-width:${values[key]}px)`,
};

export function handleBreakpoints(props: Props, propValue: any, styleFromPropValue: (value: any, breakpoint?: string) => any): any {
    const theme = props.theme || {};
    if (Array.isArray(propValue)) {
        const themeBreakpoints = theme.breakpoints || defaultBreakpoints;
        return propValue.reduce((acc: Props, _item: any, index: number) => {
            acc[themeBreakpoints.up(themeBreakpoints.keys[index])] = styleFromPropValue(propValue[index]);
            return acc;
        }, {});
    }
    if (typeof propValue === 'object') {
        const themeBreakpoints = theme.breakpoints || defaultBreakpoints;
        return Object.keys(propValue).reduce((acc: Props, breakpoint) => {
            if (Object.keys(themeBreakpoints.values || values).indexOf(breakpoint) !== -1) {
                const mediaKey = themeBreakpoints.up(breakpoint);
                acc[mediaKey] = styleFromPropValue(propValue[breakpoint], breakpoint);
            } else {
                const cssKey = breakpoint;
                acc[cssKey] = propValue[cssKey];
            }
            return acc;
        }, {});
    }
    return styleFromPropValue(propValue);
}

export function createEmptyBreakpointObject(breakpointsInput: any = {}): Props {
    const breakpointsInOrder = breakpointsInput.keys?.reduce((acc: Props, key: string) => {
        acc[breakpointsInput.up(key)] = {};
        return acc;
    }, {});
    return breakpointsInOrder || {};
}

export function removeUnusedBreakpoints(breakpointKeys: string[], style: Props): Props {
    return breakpointKeys.reduce((acc, key) => {
        const breakpointOutput = acc[key];
        const isBreakpointUnused = !breakpointOutput || Object.keys(breakpointOutput).length === 0;
        if (isBreakpointUnused) delete acc[key];
        return acc;
    }, style);
}

export function mergeBreakpointsInOrder(breakpointsInput: any, ...styles: any[]): Props {
    const emptyBreakpoints = createEmptyBreakpointObject(breakpointsInput);
    const mergedOutput = [emptyBreakpoints, ...styles].reduce((prev, next) => deepmerge(prev, next), {});
    return removeUnusedBreakpoints(Object.keys(emptyBreakpoints), mergedOutput);
}

export function computeBreakpointsBase(breakpointValues: any, themeBreakpoints: Props): Record<string, boolean> {
    if (typeof breakpointValues !== 'object') return {};
    const base: Record<string, boolean> = {};
    const breakpointsKeys = Object.keys(themeBreakpoints);
    if (Array.isArray(breakpointValues)) {
        breakpointsKeys.forEach((breakpoint, i) => {
            if (i < breakpointValues.length) base[breakpoint] = true;
        });
    } else {
        breakpointsKeys.forEach((breakpoint) => {
            if (breakpointValues[breakpoint] != null) base[breakpoint] = true;
        });
    }
    return base;
}

export function resolveBreakpointValues({ values: breakpointValues, breakpoints: themeBreakpoints, base: customBase }: { values: any; breakpoints?: Props; base?: Record<string, boolean> }): any {
    const base = customBase || computeBreakpointsBase(breakpointValues, themeBreakpoints as Props);
    const keys = Object.keys(base);
    if (keys.length === 0) return breakpointValues;
    let previous: any;
    return keys.reduce((acc: Props, breakpoint, i) => {
        if (Array.isArray(breakpointValues)) {
            acc[breakpoint] = breakpointValues[i] != null ? breakpointValues[i] : breakpointValues[previous];
            previous = i;
        } else if (typeof breakpointValues === 'object') {
            acc[breakpoint] = breakpointValues[breakpoint] != null ? breakpointValues[breakpoint] : breakpointValues[previous];
            previous = breakpoint;
        } else {
            acc[breakpoint] = breakpointValues;
        }
        return acc;
    }, {});
}

// ---------------------------------------------------------------- theme lookups

export function getPath(obj: any, path: unknown, checkVars = true): any {
    if (!path || typeof path !== 'string') return null;
    if (obj && obj.vars && checkVars) {
        const val = `vars.${path}`.split('.').reduce((acc: any, item) => (acc && acc[item] ? acc[item] : null), obj);
        if (val != null) return val;
    }
    return path.split('.').reduce((acc: any, item) => {
        if (acc && acc[item] != null) return acc[item];
        return null;
    }, obj);
}

export function getStyleValue(themeMapping: any, transform: ((...args: any[]) => any) | undefined, propValueFinal: any, userValue = propValueFinal): any {
    let value;
    if (typeof themeMapping === 'function') value = themeMapping(propValueFinal);
    else if (Array.isArray(themeMapping)) value = themeMapping[propValueFinal] || userValue;
    else value = getPath(themeMapping, propValueFinal) || userValue;
    if (transform) value = transform(value, userValue, themeMapping);
    return value;
}

export interface StyleOptions {
    prop: string;
    cssProperty?: string | false;
    themeKey?: string;
    transform?: (value: any, userValue?: any, themeMapping?: any) => any;
}

export function style(options: StyleOptions): StyleFunction {
    const { prop, cssProperty = options.prop, themeKey, transform } = options;
    const fn: StyleFunction = (props) => {
        if (props[prop] == null) return null;
        const propValue = props[prop];
        const theme = props.theme;
        const themeMapping = getPath(theme, themeKey) || {};
        const styleFromPropValue = (propValueFinal: any) => {
            let value = getStyleValue(themeMapping, transform, propValueFinal);
            if (propValueFinal === value && typeof propValueFinal === 'string') {
                value = getStyleValue(themeMapping, transform, `${prop}${propValueFinal === 'default' ? '' : capitalize(propValueFinal)}`, propValueFinal);
            }
            if (cssProperty === false) return value;
            return { [cssProperty]: value };
        };
        return handleBreakpoints(props, propValue, styleFromPropValue);
    };
    fn.filterProps = [prop];
    return fn;
}

// ---------------------------------------------------------------- spacing

const properties: Record<string, string> = { m: 'margin', p: 'padding' };
const directions: Record<string, string | string[]> = { t: 'Top', r: 'Right', b: 'Bottom', l: 'Left', x: ['Left', 'Right'], y: ['Top', 'Bottom'] };
const aliases: Record<string, string> = { marginX: 'mx', marginY: 'my', paddingX: 'px', paddingY: 'py' };

const getCssProperties = memoize((prop: string): string[] => {
    if (prop.length > 2) {
        if (aliases[prop]) prop = aliases[prop];
        else return [prop];
    }
    const [a, b] = prop.split('');
    const property = properties[a];
    const direction = directions[b] || '';
    return Array.isArray(direction) ? direction.map((dir) => property + dir) : [property + direction];
});

export const marginKeys = ['m', 'mt', 'mr', 'mb', 'ml', 'mx', 'my', 'margin', 'marginTop', 'marginRight', 'marginBottom', 'marginLeft', 'marginX', 'marginY', 'marginInline', 'marginInlineStart', 'marginInlineEnd', 'marginBlock', 'marginBlockStart', 'marginBlockEnd'];
export const paddingKeys = ['p', 'pt', 'pr', 'pb', 'pl', 'px', 'py', 'padding', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'paddingX', 'paddingY', 'paddingInline', 'paddingInlineStart', 'paddingInlineEnd', 'paddingBlock', 'paddingBlockStart', 'paddingBlockEnd'];
const spacingKeys = [...marginKeys, ...paddingKeys];

export function createUnaryUnit(theme: any, themeKey: string, defaultValue: any, propName: string): (abs: any) => any {
    const themeSpacing = getPath(theme, themeKey, false) ?? defaultValue;
    if (typeof themeSpacing === 'number') {
        return (abs) => {
            if (typeof abs === 'string') return abs;
            if (process.env.NODE_ENV !== 'production' && typeof abs !== 'number') {
                console.error(`MUI: Expected ${propName} argument to be a number or a string, got ${abs}.`);
            }
            return themeSpacing * abs;
        };
    }
    if (Array.isArray(themeSpacing)) {
        return (abs) => {
            if (typeof abs === 'string') return abs;
            return themeSpacing[abs];
        };
    }
    if (typeof themeSpacing === 'function') return themeSpacing;
    if (process.env.NODE_ENV !== 'production') {
        console.error([`MUI: The \`theme.${themeKey}\` value (${themeSpacing}) is invalid.`, 'It should be a number, an array or a function.'].join('\n'));
    }
    return () => undefined;
}

export function createUnarySpacing(theme: any) {
    return createUnaryUnit(theme, 'spacing', 8, 'spacing');
}

export function getValue(transformer: (abs: any) => any, propValue: any): any {
    if (typeof propValue === 'string' || propValue == null) return propValue;
    const abs = Math.abs(propValue);
    const transformed = transformer(abs);
    if (propValue >= 0) return transformed;
    if (typeof transformed === 'number') return -transformed;
    return `-${transformed}`;
}

function getStyleFromPropValue(cssProperties: string[], transformer: (abs: any) => any) {
    return (propValue: any) => cssProperties.reduce((acc: Props, cssProperty) => {
        acc[cssProperty] = getValue(transformer, propValue);
        return acc;
    }, {});
}

function resolveCssProperty(props: Props, keys: string[], prop: string, transformer: (abs: any) => any) {
    if (keys.indexOf(prop) === -1) return null;
    const cssProperties = getCssProperties(prop);
    const styleFromPropValue = getStyleFromPropValue(cssProperties, transformer);
    return handleBreakpoints(props, props[prop], styleFromPropValue);
}

function spacingStyle(props: Props, keys: string[]) {
    const transformer = createUnarySpacing(props.theme);
    return Object.keys(props).map((prop) => resolveCssProperty(props, keys, prop, transformer)).reduce(merge, {});
}

export const margin: StyleFunction = (props) => spacingStyle(props, marginKeys);
margin.filterProps = marginKeys;
export const padding: StyleFunction = (props) => spacingStyle(props, paddingKeys);
padding.filterProps = paddingKeys;
export const spacing: StyleFunction = (props) => spacingStyle(props, spacingKeys);
spacing.filterProps = spacingKeys;

// ---------------------------------------------------------------- borders, sizing, palette, gaps

export function borderTransform(value: any) {
    if (typeof value !== 'number') return value;
    return `${value}px solid`;
}

export const borderRadius: StyleFunction = (props) => {
    if (props.borderRadius !== undefined && props.borderRadius !== null) {
        const transformer = createUnaryUnit(props.theme, 'shape.borderRadius', 4, 'borderRadius');
        return handleBreakpoints(props, props.borderRadius, (propValue) => ({ borderRadius: getValue(transformer, propValue) }));
    }
    return null;
};
borderRadius.filterProps = ['borderRadius'];

export function sizingTransform(value: any) {
    return value <= 1 && value !== 0 ? `${value * 100}%` : value;
}

export const maxWidth: StyleFunction = (props) => {
    if (props.maxWidth !== undefined && props.maxWidth !== null) {
        const styleFromPropValue = (propValue: any) => {
            const breakpoint = props.theme?.breakpoints?.values?.[propValue] || values[propValue];
            if (!breakpoint) return { maxWidth: sizingTransform(propValue) };
            if (props.theme?.breakpoints?.unit !== 'px') return { maxWidth: `${breakpoint}${props.theme.breakpoints.unit}` };
            return { maxWidth: breakpoint };
        };
        return handleBreakpoints(props, props.maxWidth, styleFromPropValue);
    }
    return null;
};
maxWidth.filterProps = ['maxWidth'];

export function paletteTransform(value: any, userValue: any) {
    if (userValue === 'grey') return userValue;
    return value;
}

function gapStyle(prop: 'gap' | 'rowGap' | 'columnGap'): StyleFunction {
    const fn: StyleFunction = (props) => {
        if (props[prop] !== undefined && props[prop] !== null) {
            const transformer = createUnaryUnit(props.theme, 'spacing', 8, prop);
            return handleBreakpoints(props, props[prop], (propValue) => ({ [prop]: getValue(transformer, propValue) }));
        }
        return null;
    };
    fn.filterProps = [prop];
    return fn;
}

export const gap = gapStyle('gap');
export const rowGap = gapStyle('rowGap');
export const columnGap = gapStyle('columnGap');
