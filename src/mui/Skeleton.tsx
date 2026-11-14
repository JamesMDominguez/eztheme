'use client';
/**
 * Skeleton. Ported from @mui/material 5.18 Skeleton (MIT, MUI team): every
 * variant and both animations the app uses (pulse by default, wave, or none),
 * with MUI's keyframes and template text exactly. Not ported: `component`.
 */
import * as React from 'react';
import { alpha } from '../color';
import { css, keyframes } from './engine/serialize';
import { SKELETON__T, SKELETON__T2, SKELETON__T3, SKELETON__T4 } from './progress.templates';
import { styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import type { SxProps } from './types';

export function getSkeletonUtilityClass(slot: string) {
    return generateUtilityClass('MuiSkeleton', slot);
}

export const skeletonClasses = generateUtilityClasses('MuiSkeleton', ['root', 'text', 'rectangular', 'rounded', 'circular', 'pulse', 'wave', 'withChildren', 'fitContent', 'heightAuto']);

export interface SkeletonProps {
    variant?: 'text' | 'rectangular' | 'rounded' | 'circular';
    animation?: 'pulse' | 'wave' | false;
    width?: number | string;
    height?: number | string;
    children?: React.ReactNode;
    className?: string;
    classes?: Record<string, string>;
    sx?: SxProps;
    style?: React.CSSProperties;
    [dataOrAria: `data-${string}` | `aria-${string}`]: any;
}

// MUI's styles/cssUtils.
const getUnit = (input: unknown) => String(input).match(/[\d.\-+]*\s*(.*)/)![1] || '';
const toUnitless = (length: unknown) => parseFloat(length as string);

const pulseKeyframe = keyframes(SKELETON__T);
const waveKeyframe = keyframes(SKELETON__T2);

const SkeletonRoot = styled('span', {
    name: 'MuiSkeleton',
    slot: 'Root',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [
            styles.root,
            styles[ownerState.variant],
            ownerState.animation !== false && styles[ownerState.animation],
            ownerState.hasChildren && styles.withChildren,
            ownerState.hasChildren && !ownerState.width && styles.fitContent,
            ownerState.hasChildren && !ownerState.height && styles.heightAuto,
        ];
    },
})(
    ({ theme, ownerState }: any) => {
        const radiusUnit = getUnit(theme.shape.borderRadius) || 'px';
        const radiusValue = toUnitless(theme.shape.borderRadius);
        return {
            display: 'block',
            backgroundColor: alpha(theme.palette.text.primary, theme.palette.mode === 'light' ? 0.11 : 0.13),
            height: '1.2em',
            ...(ownerState.variant === 'text' && {
                marginTop: 0,
                marginBottom: 0,
                height: 'auto',
                transformOrigin: '0 55%',
                transform: 'scale(1, 0.60)',
                borderRadius: `${radiusValue}${radiusUnit}/${Math.round((radiusValue / 0.6) * 10) / 10}${radiusUnit}`,
                '&:empty:before': { content: '"\\00a0"' },
            }),
            ...(ownerState.variant === 'circular' && { borderRadius: '50%' }),
            ...(ownerState.variant === 'rounded' && { borderRadius: theme.shape.borderRadius }),
            ...(ownerState.hasChildren && { '& > *': { visibility: 'hidden' } }),
            ...(ownerState.hasChildren && !ownerState.width && { maxWidth: 'fit-content' }),
            ...(ownerState.hasChildren && !ownerState.height && { height: 'auto' }),
        };
    },
    ({ ownerState }: any) => ownerState.animation === 'pulse' && css(SKELETON__T3, pulseKeyframe),
    ({ ownerState, theme }: any) => ownerState.animation === 'wave' && css(SKELETON__T4, waveKeyframe, theme.palette.action.hover),
);

const Skeleton = React.forwardRef<HTMLSpanElement, SkeletonProps>(function Skeleton(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiSkeleton' });
    const { animation = 'pulse', className, height, style, variant = 'text', width, ...other } = props;
    const ownerState = { ...props, animation, component: 'span', variant, hasChildren: Boolean(other.children) };
    const classes = composeClasses(
        {
            root: [
                'root', variant, animation as string, ownerState.hasChildren && 'withChildren', ownerState.hasChildren && !width && 'fitContent',
                ownerState.hasChildren && !height && 'heightAuto',
            ],
        },
        getSkeletonUtilityClass,
        props.classes,
    );
    return <SkeletonRoot as="span" ref={ref} className={clsx(classes.root, className)} ownerState={ownerState} {...other} style={{ width, height, ...style }} />;
});

export default Skeleton;
