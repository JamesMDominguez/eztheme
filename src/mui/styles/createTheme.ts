/**
 * `createTheme`, as @mui/material 5.18 builds it (MIT, MUI team): the system
 * theme, then palette, typography, transitions, shadows, zIndex and mixins,
 * then the caller's own keys and any further themes deep-merged on top.
 * Ported from styles/createTheme.js, createTransitions.js, shadows.js,
 * zIndex.js, createMixins.js and getOverlayAlpha.js.
 */
import { createSystemTheme } from '../system/createTheme';
import styleFunctionSx, { defaultSxConfig } from '../system/styleFunctionSx';
import { deepmerge, generateUtilityClass } from '../system/utils';
import createPalette from './createPalette';
import createTypography from './createTypography';

export type Theme = any;
export type ThemeOptions = any;

// ---------------------------------------------------------------- transitions

export const easing = {
    easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
    easeOut: 'cubic-bezier(0.0, 0, 0.2, 1)',
    easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
    sharp: 'cubic-bezier(0.4, 0, 0.6, 1)',
};

export const duration = {
    shortest: 150,
    shorter: 200,
    short: 250,
    standard: 300,
    complex: 375,
    enteringScreen: 225,
    leavingScreen: 195,
};

function formatMs(milliseconds: number) {
    return `${Math.round(milliseconds)}ms`;
}

function getAutoHeightDuration(height: number) {
    if (!height) return 0;
    const constant = height / 36;
    return Math.round((4 + 15 * constant ** 0.25 + constant / 5) * 10);
}

export function createTransitions(inputTransitions: any) {
    const mergedEasing = { ...easing, ...inputTransitions.easing };
    const mergedDuration = { ...duration, ...inputTransitions.duration };
    const create = (props: string | string[] = ['all'], options: any = {}) => {
        const { duration: durationOption = mergedDuration.standard, easing: easingOption = mergedEasing.easeInOut, delay = 0 } = options;
        return (Array.isArray(props) ? props : [props])
            .map((animatedProp) => `${animatedProp} ${typeof durationOption === 'string' ? durationOption : formatMs(durationOption)} ${easingOption} ${typeof delay === 'string' ? delay : formatMs(delay)}`)
            .join(',');
    };
    return { getAutoHeightDuration, create, ...inputTransitions, easing: mergedEasing, duration: mergedDuration };
}

// ---------------------------------------------------------------- shadows, zIndex, mixins

function createShadow(...px: number[]) {
    return [
        `${px[0]}px ${px[1]}px ${px[2]}px ${px[3]}px rgba(0,0,0,0.2)`,
        `${px[4]}px ${px[5]}px ${px[6]}px ${px[7]}px rgba(0,0,0,0.14)`,
        `${px[8]}px ${px[9]}px ${px[10]}px ${px[11]}px rgba(0,0,0,0.12)`,
    ].join(',');
}

export const shadows = [
    'none',
    createShadow(0, 2, 1, -1, 0, 1, 1, 0, 0, 1, 3, 0),
    createShadow(0, 3, 1, -2, 0, 2, 2, 0, 0, 1, 5, 0),
    createShadow(0, 3, 3, -2, 0, 3, 4, 0, 0, 1, 8, 0),
    createShadow(0, 2, 4, -1, 0, 4, 5, 0, 0, 1, 10, 0),
    createShadow(0, 3, 5, -1, 0, 5, 8, 0, 0, 1, 14, 0),
    createShadow(0, 3, 5, -1, 0, 6, 10, 0, 0, 1, 18, 0),
    createShadow(0, 4, 5, -2, 0, 7, 10, 1, 0, 2, 16, 1),
    createShadow(0, 5, 5, -3, 0, 8, 10, 1, 0, 3, 14, 2),
    createShadow(0, 5, 6, -3, 0, 9, 12, 1, 0, 3, 16, 2),
    createShadow(0, 6, 6, -3, 0, 10, 14, 1, 0, 4, 18, 3),
    createShadow(0, 6, 7, -4, 0, 11, 15, 1, 0, 4, 20, 3),
    createShadow(0, 7, 8, -4, 0, 12, 17, 2, 0, 5, 22, 4),
    createShadow(0, 7, 8, -4, 0, 13, 19, 2, 0, 5, 24, 4),
    createShadow(0, 7, 9, -4, 0, 14, 21, 2, 0, 5, 26, 4),
    createShadow(0, 8, 9, -5, 0, 15, 22, 2, 0, 6, 28, 5),
    createShadow(0, 8, 10, -5, 0, 16, 24, 2, 0, 6, 30, 5),
    createShadow(0, 8, 11, -5, 0, 17, 26, 2, 0, 6, 32, 5),
    createShadow(0, 9, 11, -5, 0, 18, 28, 2, 0, 7, 34, 6),
    createShadow(0, 9, 12, -6, 0, 19, 29, 2, 0, 7, 36, 6),
    createShadow(0, 10, 13, -6, 0, 20, 31, 3, 0, 8, 38, 7),
    createShadow(0, 10, 13, -6, 0, 21, 33, 3, 0, 8, 40, 7),
    createShadow(0, 10, 14, -6, 0, 22, 35, 3, 0, 8, 42, 7),
    createShadow(0, 11, 14, -7, 0, 23, 36, 3, 0, 9, 44, 8),
    createShadow(0, 11, 15, -7, 0, 24, 38, 3, 0, 9, 46, 8),
];

export const zIndex = {
    mobileStepper: 1000,
    fab: 1050,
    speedDial: 1050,
    appBar: 1100,
    drawer: 1200,
    modal: 1300,
    snackbar: 1400,
    tooltip: 1500,
};

export function createMixins(breakpoints: any, mixins: any) {
    return {
        toolbar: {
            minHeight: 56,
            [breakpoints.up('xs')]: { '@media (orientation: landscape)': { minHeight: 48 } },
            [breakpoints.up('sm')]: { minHeight: 64 },
        },
        ...mixins,
    };
}

/** The white overlay a dark-mode Paper gains with elevation. */
export function getOverlayAlpha(elevation: number): string {
    let alphaValue;
    if (elevation < 1) alphaValue = 5.11916 * elevation ** 2;
    else alphaValue = 4.5 * Math.log(elevation + 1) + 2;
    return (alphaValue / 100).toFixed(2);
}

// ---------------------------------------------------------------- createTheme

export function createTheme(options: ThemeOptions = {}, ...args: any[]): Theme {
    const {
        breakpoints: _breakpoints,
        mixins: mixinsInput = {},
        spacing: _spacing,
        palette: paletteInput = {},
        transitions: transitionsInput = {},
        typography: typographyInput = {},
        shape: _shape,
        ...other
    } = options;
    if (options.vars && options.generateCssVars === undefined) {
        throw new Error('MUI: `vars` is a private field used for CSS variables support.\nPlease use another name.');
    }
    const palette = createPalette(paletteInput);
    const systemTheme = createSystemTheme(options);
    let muiTheme = deepmerge(systemTheme, {
        mixins: createMixins(systemTheme.breakpoints, mixinsInput),
        palette,
        shadows: shadows.slice(),
        typography: createTypography(palette, typographyInput),
        transitions: createTransitions(transitionsInput),
        zIndex: { ...zIndex },
    });
    muiTheme = deepmerge(muiTheme, other);
    muiTheme = args.reduce((acc, argument) => deepmerge(acc, argument), muiTheme);

    if (process.env.NODE_ENV !== 'production') {
        // A state key (`selected`, `disabled`, …) directly under a slot can't
        // win against the state class; MUI empties it and says so.
        const stateClasses = ['active', 'checked', 'completed', 'disabled', 'error', 'expanded', 'focused', 'focusVisible', 'required', 'selected'];
        const traverse = (node: any, component: string) => {
            for (const key in node) {
                const child = node[key];
                if (stateClasses.indexOf(key) !== -1 && Object.keys(child).length > 0) {
                    const stateClass = generateUtilityClass('', key);
                    console.error([
                        `MUI: The \`${component}\` component increases the CSS specificity of the \`${key}\` internal state.`,
                        'You can not override it like this: ',
                        JSON.stringify(node, null, 2),
                        '',
                        `Instead, you need to use the '&.${stateClass}' syntax:`,
                        JSON.stringify({ root: { [`&.${stateClass}`]: child } }, null, 2),
                        '',
                        'https://mui.com/r/state-classes-guide',
                    ].join('\n'));
                    node[key] = {};
                }
            }
        };
        Object.keys(muiTheme.components).forEach((component) => {
            const { styleOverrides } = muiTheme.components[component];
            if (styleOverrides && component.indexOf('Mui') === 0) traverse(styleOverrides, component);
        });
    }

    muiTheme.unstable_sxConfig = { ...defaultSxConfig, ...other?.unstable_sxConfig };
    muiTheme.unstable_sx = function sx(this: any, props: any) {
        return styleFunctionSx({ sx: props, theme: this });
    };
    return muiTheme;
}

export default createTheme;
