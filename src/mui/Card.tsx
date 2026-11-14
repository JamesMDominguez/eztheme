'use client';
/**
 * Card and CardContent. Ported from @mui/material 5.18 (MIT, MUI team), lean:
 * the props ezinputs passes — Card `variant`, `sx`; CardContent `sx` — on
 * MUI's DOM, classes and CSS (Card is a Paper, so the theme's MuiPaper and
 * MuiCard overrides both apply). Not ported: `raised`, `component`.
 */
import * as React from 'react';
import Paper from './Paper';
import { styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import type { SxProps } from './types';

type Common = { className?: string; classes?: Record<string, string>; sx?: SxProps; style?: React.CSSProperties; children?: React.ReactNode; [dataOrAria: `data-${string}` | `aria-${string}`]: any };

export const cardClasses = generateUtilityClasses('MuiCard', ['root']);
export const cardContentClasses = generateUtilityClasses('MuiCardContent', ['root']);

const CardRoot = styled(Paper, { name: 'MuiCard', slot: 'Root', overridesResolver: (_props, styles) => styles.root })(() => ({ overflow: 'hidden' }));

export interface CardProps extends Common {
    variant?: 'elevation' | 'outlined';
    elevation?: number;
    onClick?: React.MouseEventHandler<HTMLDivElement>;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(function Card(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiCard' });
    const { className, ...other } = props;
    const ownerState = { ...props, raised: false };
    const classes = composeClasses({ root: ['root'] }, (slot) => generateUtilityClass('MuiCard', slot), props.classes);
    return <CardRoot className={clsx(classes.root, className)} elevation={undefined} ref={ref} ownerState={ownerState} {...other} />;
});

const CardContentRoot = styled('div', { name: 'MuiCardContent', slot: 'Root', overridesResolver: (_props, styles) => styles.root })(() => ({
    padding: 16,
    '&:last-child': { paddingBottom: 24 },
}));

export const CardContent = React.forwardRef<HTMLDivElement, Common>(function CardContent(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiCardContent' });
    const { className, ...other } = props;
    const ownerState = { ...props, component: 'div' };
    const classes = composeClasses({ root: ['root'] }, (slot) => generateUtilityClass('MuiCardContent', slot), props.classes);
    return <CardContentRoot as="div" className={clsx(classes.root, className)} ownerState={ownerState} ref={ref} {...other} />;
});

export default Card;
