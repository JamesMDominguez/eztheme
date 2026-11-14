'use client';
/**
 * CircularProgress. Ported from @mui/material 5.18 CircularProgress (MIT, MUI
 * team): indeterminate (the app's only use) and determinate, with MUI's
 * keyframes, template text, SVG geometry and classes. Not ported:
 * `disableShrink`.
 */
import * as React from 'react';
import { css, keyframes } from './engine/serialize';
import { CIRCULARPROGRESS__T, CIRCULARPROGRESS__T2, CIRCULARPROGRESS__T3, CIRCULARPROGRESS__T4 } from './progress.templates';
import { styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { capitalize, clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import type { SxProps } from './types';

export function getCircularProgressUtilityClass(slot: string) {
    return generateUtilityClass('MuiCircularProgress', slot);
}

export const circularProgressClasses = generateUtilityClasses('MuiCircularProgress', [
    'root', 'determinate', 'indeterminate', 'colorPrimary', 'colorSecondary', 'svg', 'circle', 'circleDeterminate', 'circleIndeterminate', 'circleDisableShrink',
]);

export interface CircularProgressProps {
    size?: number | string;
    color?: 'inherit' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';
    thickness?: number;
    value?: number;
    variant?: 'indeterminate' | 'determinate';
    className?: string;
    classes?: Record<string, string>;
    sx?: SxProps;
    style?: React.CSSProperties;
    [dataOrAria: `data-${string}` | `aria-${string}`]: any;
}

const SIZE = 44;
const circularRotateKeyframe = keyframes(CIRCULARPROGRESS__T);
const circularDashKeyframe = keyframes(CIRCULARPROGRESS__T2);

const CircularProgressRoot = styled('span', {
    name: 'MuiCircularProgress',
    slot: 'Root',
    overridesResolver: (props, styles) => [styles.root, styles[props.ownerState.variant], styles[`color${capitalize(props.ownerState.color)}`]],
})(
    ({ ownerState, theme }: any) => ({
        display: 'inline-block',
        ...(ownerState.variant === 'determinate' && { transition: theme.transitions.create('transform') }),
        ...(ownerState.color !== 'inherit' && { color: theme.palette[ownerState.color].main }),
    }),
    ({ ownerState }: any) => ownerState.variant === 'indeterminate' && css(CIRCULARPROGRESS__T3, circularRotateKeyframe),
);

const CircularProgressSVG = styled('svg', { name: 'MuiCircularProgress', slot: 'Svg', overridesResolver: (_props, styles) => styles.svg })({
    display: 'block',
});

const CircularProgressCircle = styled('circle', {
    name: 'MuiCircularProgress',
    slot: 'Circle',
    overridesResolver: (props, styles) => [styles.circle, styles[`circle${capitalize(props.ownerState.variant)}`], props.ownerState.disableShrink && styles.circleDisableShrink],
})(
    ({ ownerState, theme }: any) => ({
        stroke: 'currentColor',
        ...(ownerState.variant === 'determinate' && { transition: theme.transitions.create('stroke-dashoffset') }),
        ...(ownerState.variant === 'indeterminate' && { strokeDasharray: '80px, 200px', strokeDashoffset: 0 }),
    }),
    ({ ownerState }: any) => ownerState.variant === 'indeterminate' && !ownerState.disableShrink && css(CIRCULARPROGRESS__T4, circularDashKeyframe),
);

const CircularProgress = React.forwardRef<HTMLSpanElement, CircularProgressProps>(function CircularProgress(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiCircularProgress' });
    const { className, color = 'primary', size = 40, style, thickness = 3.6, value = 0, variant = 'indeterminate', ...other } = props;
    const ownerState = { ...props, color, disableShrink: false, size, thickness, value, variant };
    const classes = composeClasses(
        { root: ['root', variant, `color${capitalize(color)}`], svg: ['svg'], circle: ['circle', `circle${capitalize(variant)}`] },
        getCircularProgressUtilityClass,
        props.classes,
    );
    const circleStyle: React.CSSProperties = {};
    const rootStyle: React.CSSProperties = {};
    const rootProps: Record<string, any> = {};
    if (variant === 'determinate') {
        const circumference = 2 * Math.PI * ((SIZE - thickness) / 2);
        circleStyle.strokeDasharray = circumference.toFixed(3);
        rootProps['aria-valuenow'] = Math.round(value);
        circleStyle.strokeDashoffset = `${(((100 - value) / 100) * circumference).toFixed(3)}px`;
        rootStyle.transform = 'rotate(-90deg)';
    }
    return (
        <CircularProgressRoot className={clsx(classes.root, className)} style={{ width: size, height: size, ...rootStyle, ...style }} ownerState={ownerState} ref={ref} role="progressbar" {...rootProps} {...other}>
            <CircularProgressSVG className={classes.svg} ownerState={ownerState} viewBox={`${SIZE / 2} ${SIZE / 2} ${SIZE} ${SIZE}`}>
                <CircularProgressCircle className={classes.circle} style={circleStyle} ownerState={ownerState} cx={SIZE} cy={SIZE} r={(SIZE - thickness) / 2} fill="none" strokeWidth={thickness} />
            </CircularProgressSVG>
        </CircularProgressRoot>
    );
});

export default CircularProgress;
