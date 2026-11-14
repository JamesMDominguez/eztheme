'use client';
/**
 * IconButton. Ported from @mui/material 5.18 IconButton (MIT, MUI team): a
 * round ButtonBase with a centred ripple, palette colours, edge and size.
 * Part of the shared base because Alert, Autocomplete and the dialogs use it.
 */
import * as React from 'react';
import { alpha } from '../color';
import ButtonBase from './ButtonBase';
import { styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { capitalize, clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import type { ButtonProps, StyledComponent } from './types';

export function getIconButtonUtilityClass(slot: string) {
    return generateUtilityClass('MuiIconButton', slot);
}

export const iconButtonClasses = generateUtilityClasses('MuiIconButton', [
    'root', 'disabled', 'colorInherit', 'colorPrimary', 'colorSecondary', 'colorError', 'colorInfo', 'colorSuccess', 'colorWarning',
    'edgeStart', 'edgeEnd', 'sizeSmall', 'sizeMedium', 'sizeLarge',
]);

const IconButtonRoot = styled(ButtonBase, {
    name: 'MuiIconButton',
    slot: 'Root',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [
            styles.root,
            ownerState.color !== 'default' && styles[`color${capitalize(ownerState.color)}`],
            ownerState.edge && styles[`edge${capitalize(ownerState.edge)}`],
            styles[`size${capitalize(ownerState.size)}`],
        ];
    },
})(
    ({ theme, ownerState }: any) => ({
        textAlign: 'center',
        flex: '0 0 auto',
        fontSize: theme.typography.pxToRem(24),
        padding: 8,
        borderRadius: '50%',
        overflow: 'visible',
        color: (theme.vars || theme).palette.action.active,
        transition: theme.transitions.create('background-color', { duration: theme.transitions.duration.shortest }),
        ...(!ownerState.disableRipple && {
            '&:hover': {
                backgroundColor: theme.vars
                    ? `rgba(${theme.vars.palette.action.activeChannel} / ${theme.vars.palette.action.hoverOpacity})`
                    : alpha(theme.palette.action.active, theme.palette.action.hoverOpacity),
                '@media (hover: none)': { backgroundColor: 'transparent' },
            },
        }),
        ...(ownerState.edge === 'start' && { marginLeft: ownerState.size === 'small' ? -3 : -12 }),
        ...(ownerState.edge === 'end' && { marginRight: ownerState.size === 'small' ? -3 : -12 }),
    }),
    ({ theme, ownerState }: any) => {
        const palette = (theme.vars || theme).palette?.[ownerState.color];
        return {
            ...(ownerState.color === 'inherit' && { color: 'inherit' }),
            ...(ownerState.color !== 'inherit' && ownerState.color !== 'default' && {
                color: palette?.main,
                ...(!ownerState.disableRipple && {
                    '&:hover': {
                        ...(palette && {
                            backgroundColor: theme.vars
                                ? `rgba(${palette.mainChannel} / ${theme.vars.palette.action.hoverOpacity})`
                                : alpha(palette.main, theme.palette.action.hoverOpacity),
                        }),
                        '@media (hover: none)': { backgroundColor: 'transparent' },
                    },
                }),
            }),
            ...(ownerState.size === 'small' && { padding: 5, fontSize: theme.typography.pxToRem(18) }),
            ...(ownerState.size === 'large' && { padding: 12, fontSize: theme.typography.pxToRem(28) }),
            [`&.${iconButtonClasses.disabled}`]: { backgroundColor: 'transparent', color: (theme.vars || theme).palette.action.disabled },
        };
    },
);

export type IconButtonProps = ButtonProps<{ color?: string; size?: 'small' | 'medium' | 'large'; edge?: 'start' | 'end' | false }>;

const IconButton = React.forwardRef<any, IconButtonProps>(function IconButton(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiIconButton' });
    const { edge = false, children, className, color = 'default', disabled = false, disableFocusRipple = false, size = 'medium', ...other } = props;
    const ownerState = { ...props, edge, color, disabled, disableFocusRipple, size };
    const classes = composeClasses(
        { root: ['root', disabled && 'disabled', color !== 'default' && `color${capitalize(color)}`, edge && `edge${capitalize(edge)}`, `size${capitalize(size)}`] },
        getIconButtonUtilityClass,
        props.classes,
    );
    return (
        <IconButtonRoot className={clsx(classes.root, className)} centerRipple focusRipple={!disableFocusRipple} disabled={disabled} ref={ref} {...other} ownerState={ownerState}>
            {children}
        </IconButtonRoot>
    );
}) as any as StyledComponent<IconButtonProps>;

export default IconButton;
