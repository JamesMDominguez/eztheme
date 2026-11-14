'use client';
/**
 * Button. Ported from @mui/material 5.18 Button (MIT, MUI team), lean: the
 * props ezinputs passes — variant (text, outlined, contained), color, size,
 * startIcon, endIcon, disabled, disableElevation, fullWidth, type, href,
 * component, sx and the native attributes. Not ported: the ButtonGroup
 * contexts (the app has no ButtonGroup), `disableFocusRipple`,
 * `focusVisibleClassName`. The CSS is MUI's in full, size `large` included.
 */
import * as React from 'react';
import { alpha } from '../color';
import ButtonBase from './ButtonBase';
import { rootShouldForwardProp, styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { capitalize, clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import type { SxProps } from './types';

export function getButtonUtilityClass(slot: string) {
    return generateUtilityClass('MuiButton', slot);
}

export const buttonClasses = generateUtilityClasses('MuiButton', [
    'root', 'text', 'textInherit', 'textPrimary', 'textSecondary', 'textSuccess', 'textError', 'textInfo', 'textWarning', 'outlined', 'outlinedInherit', 'outlinedPrimary',
    'outlinedSecondary', 'outlinedSuccess', 'outlinedError', 'outlinedInfo', 'outlinedWarning', 'contained', 'containedInherit', 'containedPrimary', 'containedSecondary',
    'containedSuccess', 'containedError', 'containedInfo', 'containedWarning', 'disableElevation', 'focusVisible', 'disabled', 'colorInherit', 'colorPrimary', 'colorSecondary',
    'colorSuccess', 'colorError', 'colorInfo', 'colorWarning', 'textSizeSmall', 'textSizeMedium', 'textSizeLarge', 'outlinedSizeSmall', 'outlinedSizeMedium', 'outlinedSizeLarge',
    'containedSizeSmall', 'containedSizeMedium', 'containedSizeLarge', 'sizeMedium', 'sizeSmall', 'sizeLarge', 'fullWidth', 'startIcon', 'endIcon', 'icon', 'iconSizeSmall',
    'iconSizeMedium', 'iconSizeLarge',
]);

export interface ButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'color'> {
    variant?: 'text' | 'outlined' | 'contained';
    color?: 'inherit' | 'primary' | 'secondary' | 'success' | 'error' | 'info' | 'warning';
    size?: 'small' | 'medium';
    startIcon?: React.ReactNode;
    endIcon?: React.ReactNode;
    disableElevation?: boolean;
    disableRipple?: boolean;
    fullWidth?: boolean;
    href?: string;
    target?: string;
    rel?: string;
    component?: React.ElementType;
    classes?: Record<string, string>;
    sx?: SxProps;
    [dataOrAria: `data-${string}` | `aria-${string}`]: any;
}

const useUtilityClasses = (ownerState: any) => {
    const { color, disableElevation, fullWidth, size, variant, classes } = ownerState;
    const slots = {
        root: ['root', variant, `${variant}${capitalize(color)}`, `size${capitalize(size)}`, `${variant}Size${capitalize(size)}`, `color${capitalize(color)}`, disableElevation && 'disableElevation', fullWidth && 'fullWidth'],
        label: ['label'],
        startIcon: ['icon', 'startIcon', `iconSize${capitalize(size)}`],
        endIcon: ['icon', 'endIcon', `iconSize${capitalize(size)}`],
    };
    const composedClasses = composeClasses(slots, getButtonUtilityClass, classes);
    return { ...classes, ...composedClasses };
};

const commonIconStyles = (ownerState: any) => ({
    ...(ownerState.size === 'small' && { '& > *:nth-of-type(1)': { fontSize: 18 } }),
    ...(ownerState.size === 'medium' && { '& > *:nth-of-type(1)': { fontSize: 20 } }),
    ...(ownerState.size === 'large' && { '& > *:nth-of-type(1)': { fontSize: 22 } }),
});

const ButtonRoot = styled(ButtonBase, {
    shouldForwardProp: (prop: string) => rootShouldForwardProp(prop) || prop === 'classes',
    name: 'MuiButton',
    slot: 'Root',
    overridesResolver: (props: any, styles: any) => {
        const { ownerState } = props;
        return [
            styles.root,
            styles[ownerState.variant],
            styles[`${ownerState.variant}${capitalize(ownerState.color)}`],
            styles[`size${capitalize(ownerState.size)}`],
            styles[`${ownerState.variant}Size${capitalize(ownerState.size)}`],
            ownerState.color === 'inherit' && styles.colorInherit,
            ownerState.disableElevation && styles.disableElevation,
            ownerState.fullWidth && styles.fullWidth,
        ];
    },
})(
    ({ theme, ownerState }: any) => {
        const inheritContainedBackgroundColor = theme.palette.mode === 'light' ? theme.palette.grey[300] : theme.palette.grey[800];
        const inheritContainedHoverBackgroundColor = theme.palette.mode === 'light' ? theme.palette.grey.A100 : theme.palette.grey[700];
        return {
            ...theme.typography.button,
            minWidth: 64,
            padding: '6px 16px',
            borderRadius: (theme.vars || theme).shape.borderRadius,
            transition: theme.transitions.create(['background-color', 'box-shadow', 'border-color', 'color'], { duration: theme.transitions.duration.short }),
            '&:hover': {
                textDecoration: 'none',
                backgroundColor: theme.vars
                    ? `rgba(${theme.vars.palette.text.primaryChannel} / ${theme.vars.palette.action.hoverOpacity})`
                    : alpha(theme.palette.text.primary, theme.palette.action.hoverOpacity),
                // Reset on touch devices, it doesn't add specificity
                '@media (hover: none)': { backgroundColor: 'transparent' },
                ...(ownerState.variant === 'text' && ownerState.color !== 'inherit' && {
                    backgroundColor: theme.vars
                        ? `rgba(${theme.vars.palette[ownerState.color].mainChannel} / ${theme.vars.palette.action.hoverOpacity})`
                        : alpha(theme.palette[ownerState.color].main, theme.palette.action.hoverOpacity),
                    '@media (hover: none)': { backgroundColor: 'transparent' },
                }),
                ...(ownerState.variant === 'outlined' && ownerState.color !== 'inherit' && {
                    border: `1px solid ${(theme.vars || theme).palette[ownerState.color].main}`,
                    backgroundColor: theme.vars
                        ? `rgba(${theme.vars.palette[ownerState.color].mainChannel} / ${theme.vars.palette.action.hoverOpacity})`
                        : alpha(theme.palette[ownerState.color].main, theme.palette.action.hoverOpacity),
                    '@media (hover: none)': { backgroundColor: 'transparent' },
                }),
                ...(ownerState.variant === 'contained' && {
                    backgroundColor: theme.vars ? theme.vars.palette.Button.inheritContainedHoverBg : inheritContainedHoverBackgroundColor,
                    boxShadow: (theme.vars || theme).shadows[4],
                    '@media (hover: none)': { boxShadow: (theme.vars || theme).shadows[2], backgroundColor: (theme.vars || theme).palette.grey[300] },
                }),
                ...(ownerState.variant === 'contained' && ownerState.color !== 'inherit' && {
                    backgroundColor: (theme.vars || theme).palette[ownerState.color].dark,
                    '@media (hover: none)': { backgroundColor: (theme.vars || theme).palette[ownerState.color].main },
                }),
            },
            '&:active': { ...(ownerState.variant === 'contained' && { boxShadow: (theme.vars || theme).shadows[8] }) },
            [`&.${buttonClasses.focusVisible}`]: { ...(ownerState.variant === 'contained' && { boxShadow: (theme.vars || theme).shadows[6] }) },
            [`&.${buttonClasses.disabled}`]: {
                color: (theme.vars || theme).palette.action.disabled,
                ...(ownerState.variant === 'outlined' && { border: `1px solid ${(theme.vars || theme).palette.action.disabledBackground}` }),
                ...(ownerState.variant === 'contained' && {
                    color: (theme.vars || theme).palette.action.disabled,
                    boxShadow: (theme.vars || theme).shadows[0],
                    backgroundColor: (theme.vars || theme).palette.action.disabledBackground,
                }),
            },
            ...(ownerState.variant === 'text' && { padding: '6px 8px' }),
            ...(ownerState.variant === 'text' && ownerState.color !== 'inherit' && { color: (theme.vars || theme).palette[ownerState.color].main }),
            ...(ownerState.variant === 'outlined' && { padding: '5px 15px', border: '1px solid currentColor' }),
            ...(ownerState.variant === 'outlined' && ownerState.color !== 'inherit' && {
                color: (theme.vars || theme).palette[ownerState.color].main,
                border: theme.vars ? `1px solid rgba(${theme.vars.palette[ownerState.color].mainChannel} / 0.5)` : `1px solid ${alpha(theme.palette[ownerState.color].main, 0.5)}`,
            }),
            ...(ownerState.variant === 'contained' && {
                // grey does not change between the default light and dark modes
                color: theme.vars ? theme.vars.palette.text.primary : theme.palette.getContrastText?.(theme.palette.grey[300]),
                backgroundColor: theme.vars ? theme.vars.palette.Button.inheritContainedBg : inheritContainedBackgroundColor,
                boxShadow: (theme.vars || theme).shadows[2],
            }),
            ...(ownerState.variant === 'contained' && ownerState.color !== 'inherit' && {
                color: (theme.vars || theme).palette[ownerState.color].contrastText,
                backgroundColor: (theme.vars || theme).palette[ownerState.color].main,
            }),
            ...(ownerState.color === 'inherit' && { color: 'inherit', borderColor: 'currentColor' }),
            ...(ownerState.size === 'small' && ownerState.variant === 'text' && { padding: '4px 5px', fontSize: theme.typography.pxToRem(13) }),
            ...(ownerState.size === 'large' && ownerState.variant === 'text' && { padding: '8px 11px', fontSize: theme.typography.pxToRem(15) }),
            ...(ownerState.size === 'small' && ownerState.variant === 'outlined' && { padding: '3px 9px', fontSize: theme.typography.pxToRem(13) }),
            ...(ownerState.size === 'large' && ownerState.variant === 'outlined' && { padding: '7px 21px', fontSize: theme.typography.pxToRem(15) }),
            ...(ownerState.size === 'small' && ownerState.variant === 'contained' && { padding: '4px 10px', fontSize: theme.typography.pxToRem(13) }),
            ...(ownerState.size === 'large' && ownerState.variant === 'contained' && { padding: '8px 22px', fontSize: theme.typography.pxToRem(15) }),
            ...(ownerState.fullWidth && { width: '100%' }),
        };
    },
    ({ ownerState }: any) => ownerState.disableElevation && {
        boxShadow: 'none',
        '&:hover': { boxShadow: 'none' },
        [`&.${buttonClasses.focusVisible}`]: { boxShadow: 'none' },
        '&:active': { boxShadow: 'none' },
        [`&.${buttonClasses.disabled}`]: { boxShadow: 'none' },
    },
);

const ButtonStartIcon = styled('span', {
    name: 'MuiButton',
    slot: 'StartIcon',
    overridesResolver: (props: any, styles: any) => [styles.startIcon, styles[`iconSize${capitalize(props.ownerState.size)}`]],
})(({ ownerState }: any) => ({
    display: 'inherit',
    marginRight: 8,
    marginLeft: -4,
    ...(ownerState.size === 'small' && { marginLeft: -2 }),
    ...commonIconStyles(ownerState),
}));

const ButtonEndIcon = styled('span', {
    name: 'MuiButton',
    slot: 'EndIcon',
    overridesResolver: (props: any, styles: any) => [styles.endIcon, styles[`iconSize${capitalize(props.ownerState.size)}`]],
})(({ ownerState }: any) => ({
    display: 'inherit',
    marginRight: -4,
    marginLeft: 8,
    ...(ownerState.size === 'small' && { marginRight: -2 }),
    ...commonIconStyles(ownerState),
}));

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(inProps, ref) {
    // MUI resolves the ButtonGroup context's props first; with no ButtonGroup that is a copy of the props.
    const props = useDefaultProps({ props: { ...inProps }, name: 'MuiButton' });
    const {
        children,
        color = 'primary',
        component = 'button',
        className,
        disabled = false,
        disableElevation = false,
        endIcon: endIconProp,
        fullWidth = false,
        size = 'medium',
        startIcon: startIconProp,
        type,
        variant = 'text',
        ...other
    } = props;
    const disableFocusRipple = false;
    const ownerState = { ...props, color, component, disabled, disableElevation, disableFocusRipple, fullWidth, size, type, variant };
    const classes = useUtilityClasses(ownerState);
    const startIcon = startIconProp && <ButtonStartIcon className={classes.startIcon} ownerState={ownerState}>{startIconProp}</ButtonStartIcon>;
    const endIcon = endIconProp && <ButtonEndIcon className={classes.endIcon} ownerState={ownerState}>{endIconProp}</ButtonEndIcon>;
    return (
        <ButtonRoot
            ownerState={ownerState}
            className={clsx(classes.root, className)}
            component={component}
            disabled={disabled}
            focusRipple={!disableFocusRipple}
            focusVisibleClassName={clsx(classes.focusVisible, undefined)}
            ref={ref}
            type={type}
            {...other}
            classes={classes}
        >
            {startIcon}
            {children}
            {endIcon}
        </ButtonRoot>
    );
});

export default Button;
