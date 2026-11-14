'use client';
/**
 * LinearProgress. Ported from @mui/material 5.18 LinearProgress (MIT, MUI
 * team), lean: determinate (the app's only use) and the default
 * indeterminate, with MUI's DOM, classes, keyframes and template text. Not
 * ported: the `buffer` and `query` variants, `valueBuffer`, right-to-left.
 */
import * as React from 'react';
import { darken, lighten } from '../color';
import { css, keyframes } from './engine/serialize';
import { LINEARPROGRESS__T, LINEARPROGRESS__T2, LINEARPROGRESS__T5, LINEARPROGRESS__T6 } from './progress.templates';
import { styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { capitalize, clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import type { SxProps } from './types';

export function getLinearProgressUtilityClass(slot: string) {
    return generateUtilityClass('MuiLinearProgress', slot);
}

export const linearProgressClasses = generateUtilityClasses('MuiLinearProgress', [
    'root', 'colorPrimary', 'colorSecondary', 'determinate', 'indeterminate', 'buffer', 'query', 'dashed', 'dashedColorPrimary', 'dashedColorSecondary', 'bar',
    'barColorPrimary', 'barColorSecondary', 'bar1Indeterminate', 'bar1Determinate', 'bar1Buffer', 'bar2Indeterminate', 'bar2Buffer',
]);

export interface LinearProgressProps {
    variant?: 'determinate' | 'indeterminate';
    value?: number;
    color?: 'inherit' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';
    className?: string;
    classes?: Record<string, string>;
    sx?: SxProps;
    style?: React.CSSProperties;
    [dataOrAria: `data-${string}` | `aria-${string}`]: any;
}

const TRANSITION_DURATION = 4; // seconds
const indeterminate1Keyframe = keyframes(LINEARPROGRESS__T);
const indeterminate2Keyframe = keyframes(LINEARPROGRESS__T2);

const getColorShade = (theme: any, color: string) => {
    if (color === 'inherit') return 'currentColor';
    return theme.palette.mode === 'light' ? lighten(theme.palette[color].main, 0.62) : darken(theme.palette[color].main, 0.5);
};

const LinearProgressRoot = styled('span', {
    name: 'MuiLinearProgress',
    slot: 'Root',
    overridesResolver: (props, styles) => [styles.root, styles[`color${capitalize(props.ownerState.color)}`], styles[props.ownerState.variant]],
})(({ ownerState, theme }: any) => ({
    position: 'relative',
    overflow: 'hidden',
    display: 'block',
    height: 4,
    zIndex: 0,
    '@media print': { colorAdjust: 'exact' },
    backgroundColor: getColorShade(theme, ownerState.color),
    ...(ownerState.color === 'inherit' && {
        backgroundColor: 'none',
        '&::before': { content: '""', position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, backgroundColor: 'currentColor', opacity: 0.3 },
    }),
}));

const LinearProgressBar1 = styled('span', {
    name: 'MuiLinearProgress',
    slot: 'Bar1',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [
            styles.bar,
            styles[`barColor${capitalize(ownerState.color)}`],
            ownerState.variant === 'indeterminate' && styles.bar1Indeterminate,
            ownerState.variant === 'determinate' && styles.bar1Determinate,
        ];
    },
})(
    ({ ownerState, theme }: any) => ({
        width: '100%',
        position: 'absolute',
        left: 0,
        bottom: 0,
        top: 0,
        transition: 'transform 0.2s linear',
        transformOrigin: 'left',
        backgroundColor: ownerState.color === 'inherit' ? 'currentColor' : theme.palette[ownerState.color].main,
        ...(ownerState.variant === 'determinate' && { transition: `transform .${TRANSITION_DURATION}s linear` }),
    }),
    ({ ownerState }: any) => ownerState.variant === 'indeterminate' && css(LINEARPROGRESS__T5, indeterminate1Keyframe),
);

const LinearProgressBar2 = styled('span', {
    name: 'MuiLinearProgress',
    slot: 'Bar2',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [styles.bar, styles[`barColor${capitalize(ownerState.color)}`], ownerState.variant === 'indeterminate' && styles.bar2Indeterminate];
    },
})(
    ({ ownerState, theme }: any) => ({
        width: '100%',
        position: 'absolute',
        left: 0,
        bottom: 0,
        top: 0,
        transition: 'transform 0.2s linear',
        transformOrigin: 'left',
        backgroundColor: ownerState.color === 'inherit' ? 'currentColor' : theme.palette[ownerState.color].main,
        ...(ownerState.color === 'inherit' && { opacity: 0.3 }),
    }),
    ({ ownerState }: any) => ownerState.variant === 'indeterminate' && css(LINEARPROGRESS__T6, indeterminate2Keyframe),
);

const LinearProgress = React.forwardRef<HTMLSpanElement, LinearProgressProps>(function LinearProgress(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiLinearProgress' });
    const { className, color = 'primary', value, variant = 'indeterminate', ...other } = props;
    const ownerState = { ...props, color, variant };
    const classes = composeClasses(
        {
            root: ['root', `color${capitalize(color)}`, variant],
            bar1: ['bar', `barColor${capitalize(color)}`, variant === 'indeterminate' && 'bar1Indeterminate', variant === 'determinate' && 'bar1Determinate'],
            bar2: ['bar', `barColor${capitalize(color)}`, variant === 'indeterminate' && 'bar2Indeterminate'],
        },
        getLinearProgressUtilityClass,
        props.classes,
    );
    const rootProps: Record<string, any> = {};
    const bar1Style: React.CSSProperties = {};
    if (variant === 'determinate' && value !== undefined) {
        rootProps['aria-valuenow'] = Math.round(value);
        rootProps['aria-valuemin'] = 0;
        rootProps['aria-valuemax'] = 100;
        bar1Style.transform = `translateX(${value - 100}%)`;
    }
    return (
        <LinearProgressRoot className={clsx(classes.root, className)} ownerState={ownerState} role="progressbar" {...rootProps} ref={ref} {...other}>
            <LinearProgressBar1 className={classes.bar1} ownerState={ownerState} style={bar1Style} />
            {variant === 'determinate' ? null : <LinearProgressBar2 className={classes.bar2} ownerState={ownerState} style={{}} />}
        </LinearProgressRoot>
    );
});

export default LinearProgress;
