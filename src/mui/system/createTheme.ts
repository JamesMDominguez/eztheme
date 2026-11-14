/**
 * The system half of a theme: breakpoints, spacing, shape, `applyStyles` and
 * the `sx` config. Ported from @mui/system 5.18 createTheme/ (MIT, MUI team).
 */
import { createUnarySpacing } from './style';
import styleFunctionSx, { defaultSxConfig } from './styleFunctionSx';
import { deepmerge } from './utils';

export const breakpointKeys = ['xs', 'sm', 'md', 'lg', 'xl'];

const sortBreakpointsValues = (values: Record<string, number>) => {
    const breakpointsAsArray = Object.keys(values).map((key) => ({ key, val: values[key] })) || [];
    breakpointsAsArray.sort((breakpoint1, breakpoint2) => breakpoint1.val - breakpoint2.val);
    return breakpointsAsArray.reduce<Record<string, number>>((acc, obj) => ({ ...acc, [obj.key]: obj.val }), {});
};

export function createBreakpoints(breakpoints: any) {
    const {
        values = { xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 },
        unit = 'px',
        step = 5,
        ...other
    } = breakpoints;
    const sortedValues = sortBreakpointsValues(values);
    const keys = Object.keys(sortedValues);

    function up(key: any) {
        const value = typeof values[key] === 'number' ? values[key] : key;
        return `@media (min-width:${value}${unit})`;
    }
    function down(key: any) {
        const value = typeof values[key] === 'number' ? values[key] : key;
        return `@media (max-width:${value - step / 100}${unit})`;
    }
    function between(start: any, end: any) {
        const endIndex = keys.indexOf(end);
        return `@media (min-width:${typeof values[start] === 'number' ? values[start] : start}${unit}) and `
            + `(max-width:${(endIndex !== -1 && typeof values[keys[endIndex]] === 'number' ? values[keys[endIndex]] : end) - step / 100}${unit})`;
    }
    function only(key: any) {
        if (keys.indexOf(key) + 1 < keys.length) return between(key, keys[keys.indexOf(key) + 1]);
        return up(key);
    }
    function not(key: any) {
        const keyIndex = keys.indexOf(key);
        if (keyIndex === 0) return up(keys[1]);
        if (keyIndex === keys.length - 1) return down(keys[keyIndex]);
        return between(key, keys[keys.indexOf(key) + 1]).replace('@media', '@media not all and');
    }
    return { keys, values: sortedValues, up, down, between, only, not, unit, ...other };
}

export function createSpacing(spacingInput: any = 8) {
    if (spacingInput.mui) return spacingInput;
    const transform = createUnarySpacing({ spacing: spacingInput });
    const spacing: any = (...argsInput: any[]) => {
        if (process.env.NODE_ENV !== 'production' && !(argsInput.length <= 4)) {
            console.error(`MUI: Too many arguments provided, expected between 0 and 4, got ${argsInput.length}`);
        }
        const args = argsInput.length === 0 ? [1] : argsInput;
        return args
            .map((argument) => {
                const output = transform(argument);
                return typeof output === 'number' ? `${output}px` : output;
            })
            .join(' ');
    };
    spacing.mui = true;
    return spacing;
}

export const shape = { borderRadius: 4 };

export function applyStyles(this: any, key: string, styles: any) {
    const theme = this;
    if (theme.vars && typeof theme.getColorSchemeSelector === 'function') {
        const selector = theme.getColorSchemeSelector(key).replace(/(\[[^\]]+\])/, '*:where($1)');
        return { [selector]: styles };
    }
    if (theme.palette.mode === key) return styles;
    return {};
}

export function createSystemTheme(options: any = {}, ...args: any[]): any {
    const { breakpoints: breakpointsInput = {}, palette: paletteInput = {}, spacing: spacingInput, shape: shapeInput = {}, ...other } = options;
    const breakpoints = createBreakpoints(breakpointsInput);
    const spacing = createSpacing(spacingInput);
    let muiTheme: any = deepmerge(
        {
            breakpoints,
            direction: 'ltr',
            components: {},
            palette: { mode: 'light', ...paletteInput },
            spacing,
            shape: { ...shape, ...shapeInput },
        },
        other,
    );
    muiTheme.applyStyles = applyStyles;
    muiTheme = args.reduce((acc, argument) => deepmerge(acc, argument), muiTheme);
    muiTheme.unstable_sxConfig = { ...defaultSxConfig, ...other?.unstable_sxConfig };
    muiTheme.unstable_sx = function sx(this: any, props: any) {
        return styleFunctionSx({ sx: props, theme: this });
    };
    return muiTheme;
}
