'use client';
/**
 * Paper. Ported from @mui/material 5.18 Paper (MIT, MUI team): the same
 * classes (`MuiPaper-root`, `-elevation`/`-outlined`, `-rounded`,
 * `-elevationN`) and the same styles, theme overrides and `sx` after them.
 */
import * as React from 'react';
import { alpha } from '../color';
import { useDefaultProps } from './system/theming';
import { clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import { getOverlayAlpha } from './styles/createTheme';
import { styled, useTheme } from './styles/material';
import type { DivProps, StyledComponent } from './types';

export function getPaperUtilityClass(slot: string) {
    return generateUtilityClass('MuiPaper', slot);
}

export const paperClasses = generateUtilityClasses('MuiPaper', [
    'root', 'rounded', 'outlined', 'elevation',
    ...Array.from({ length: 25 }, (_, i) => `elevation${i}`),
]);

const useUtilityClasses = (ownerState: any) => {
    const { square, elevation, variant, classes } = ownerState;
    const slots = { root: ['root', variant, !square && 'rounded', variant === 'elevation' && `elevation${elevation}`] };
    return composeClasses(slots, getPaperUtilityClass, classes);
};

export const PaperRoot = styled('div', {
    name: 'MuiPaper',
    slot: 'Root',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [styles.root, styles[ownerState.variant], !ownerState.square && styles.rounded, ownerState.variant === 'elevation' && styles[`elevation${ownerState.elevation}`]];
    },
})(({ theme, ownerState }: any) => ({
    backgroundColor: (theme.vars || theme).palette.background.paper,
    color: (theme.vars || theme).palette.text.primary,
    transition: theme.transitions.create('box-shadow'),
    ...(!ownerState.square && { borderRadius: theme.shape.borderRadius }),
    ...(ownerState.variant === 'outlined' && { border: `1px solid ${(theme.vars || theme).palette.divider}` }),
    ...(ownerState.variant === 'elevation' && {
        boxShadow: (theme.vars || theme).shadows[ownerState.elevation],
        ...(!theme.vars && theme.palette.mode === 'dark' && {
            backgroundImage: `linear-gradient(${alpha('#fff', Number(getOverlayAlpha(ownerState.elevation)))}, ${alpha('#fff', Number(getOverlayAlpha(ownerState.elevation)))})`,
        }),
        ...(theme.vars && { backgroundImage: theme.vars.overlays?.[ownerState.elevation] }),
    }),
}));

export type PaperProps = DivProps;

const Paper = React.forwardRef<any, PaperProps>(function Paper(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiPaper' });
    const { className, component = 'div', elevation = 1, square = false, variant = 'elevation', ...other } = props;
    const ownerState = { ...props, component, elevation, square, variant };
    const classes = useUtilityClasses(ownerState);
    if (process.env.NODE_ENV !== 'production') {
        // eslint-disable-next-line react-hooks/rules-of-hooks
        const theme = useTheme<any>();
        if (theme.shadows[elevation] === undefined) {
            console.error(`MUI: The elevation provided <Paper elevation={${elevation}}> is not available in the theme.`);
        }
    }
    return <PaperRoot as={component} ownerState={ownerState} className={clsx(classes.root, className)} ref={ref} {...other} />;
}) as any as StyledComponent<PaperProps>;

export default Paper;
