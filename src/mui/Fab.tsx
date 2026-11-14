'use client';
/**
 * Fab. Ported from @mui/material 5.18 Fab (MIT, MUI team), lean: the props
 * ezinputs passes — variant (circular, extended), onClick, aria-label, sx,
 * children. Not ported: `color` (always default), `size` (always large),
 * `disableFocusRipple`, `focusVisibleClassName`, `component`. The CSS is
 * MUI's in full, every size and colour branch included.
 */
import * as React from 'react';
import ButtonBase from './ButtonBase';
import { rootShouldForwardProp, styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { capitalize, clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import type { SxProps } from './types';

export function getFabUtilityClass(slot: string) {
    return generateUtilityClass('MuiFab', slot);
}

export const fabClasses = generateUtilityClasses('MuiFab', [
    'root', 'primary', 'secondary', 'extended', 'circular', 'focusVisible', 'disabled', 'colorInherit', 'sizeSmall', 'sizeMedium', 'sizeLarge', 'info', 'error', 'warning', 'success',
]);

export interface FabProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'circular' | 'extended';
    classes?: Record<string, string>;
    sx?: SxProps;
    [dataOrAria: `data-${string}` | `aria-${string}`]: any;
}

const useUtilityClasses = (ownerState: any) => {
    const { color, variant, classes, size } = ownerState;
    const slots = { root: ['root', variant, `size${capitalize(size)}`, color === 'inherit' ? 'colorInherit' : color] };
    const composedClasses = composeClasses(slots, getFabUtilityClass, classes);
    return { ...classes, ...composedClasses };
};

const FabRoot = styled(ButtonBase, {
    name: 'MuiFab',
    slot: 'Root',
    shouldForwardProp: (prop: string) => rootShouldForwardProp(prop) || prop === 'classes',
    overridesResolver: (props: any, styles: any) => {
        const { ownerState } = props;
        return [
            styles.root,
            styles[ownerState.variant],
            styles[`size${capitalize(ownerState.size)}`],
            ownerState.color === 'inherit' && styles.colorInherit,
            styles[capitalize(ownerState.size)],
            styles[ownerState.color],
        ];
    },
})(
    ({ theme, ownerState }: any) => ({
        ...theme.typography.button,
        minHeight: 36,
        transition: theme.transitions.create(['background-color', 'box-shadow', 'border-color'], { duration: theme.transitions.duration.short }),
        borderRadius: '50%',
        padding: 0,
        minWidth: 0,
        width: 56,
        height: 56,
        zIndex: (theme.vars || theme).zIndex.fab,
        boxShadow: (theme.vars || theme).shadows[6],
        '&:active': { boxShadow: (theme.vars || theme).shadows[12] },
        color: theme.vars ? theme.vars.palette.text.primary : theme.palette.getContrastText?.(theme.palette.grey[300]),
        backgroundColor: (theme.vars || theme).palette.grey[300],
        '&:hover': {
            backgroundColor: (theme.vars || theme).palette.grey.A100,
            // Reset on touch devices, it doesn't add specificity
            '@media (hover: none)': { backgroundColor: (theme.vars || theme).palette.grey[300] },
            textDecoration: 'none',
        },
        [`&.${fabClasses.focusVisible}`]: { boxShadow: (theme.vars || theme).shadows[6] },
        ...(ownerState.size === 'small' && { width: 40, height: 40 }),
        ...(ownerState.size === 'medium' && { width: 48, height: 48 }),
        ...(ownerState.variant === 'extended' && { borderRadius: 48 / 2, padding: '0 16px', width: 'auto', minHeight: 'auto', minWidth: 48, height: 48 }),
        ...(ownerState.variant === 'extended' && ownerState.size === 'small' && { width: 'auto', padding: '0 8px', borderRadius: 34 / 2, minWidth: 34, height: 34 }),
        ...(ownerState.variant === 'extended' && ownerState.size === 'medium' && { width: 'auto', padding: '0 16px', borderRadius: 40 / 2, minWidth: 40, height: 40 }),
        ...(ownerState.color === 'inherit' && { color: 'inherit' }),
    }),
    ({ theme, ownerState }: any) => ({
        ...(ownerState.color !== 'inherit' && ownerState.color !== 'default' && (theme.vars || theme).palette[ownerState.color] != null && {
            color: (theme.vars || theme).palette[ownerState.color].contrastText,
            backgroundColor: (theme.vars || theme).palette[ownerState.color].main,
            '&:hover': {
                backgroundColor: (theme.vars || theme).palette[ownerState.color].dark,
                '@media (hover: none)': { backgroundColor: (theme.vars || theme).palette[ownerState.color].main },
            },
        }),
    }),
    ({ theme }: any) => ({
        [`&.${fabClasses.disabled}`]: {
            color: (theme.vars || theme).palette.action.disabled,
            boxShadow: (theme.vars || theme).shadows[0],
            backgroundColor: (theme.vars || theme).palette.action.disabledBackground,
        },
    }),
);

const Fab = React.forwardRef<HTMLButtonElement, FabProps>(function Fab(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiFab' });
    const { children, className, disabled = false, variant = 'circular', ...other } = props;
    const color = 'default';
    const component = 'button';
    const disableFocusRipple = false;
    const size = 'large';
    const ownerState = { ...props, color, component, disabled, disableFocusRipple, size, variant };
    const classes = useUtilityClasses(ownerState);
    return (
        <FabRoot
            className={clsx(classes.root, className)}
            component={component}
            disabled={disabled}
            focusRipple={!disableFocusRipple}
            focusVisibleClassName={clsx(classes.focusVisible, undefined)}
            ownerState={ownerState}
            ref={ref}
            {...other}
            classes={classes}
        >
            {children}
        </FabRoot>
    );
});

export default Fab;
