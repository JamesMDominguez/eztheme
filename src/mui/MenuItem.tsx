'use client';
/**
 * MenuItem. Ported from @mui/material 5.18 MenuItem (MIT, MUI team), lean:
 * the props ezinputs passes — value, selected, disabled, onClick,
 * onMouseEnter, onMouseDown, role, sx, aria-*, data-* and children — and
 * what MenuList passes it (autoFocus, tabIndex). A ButtonBase `li` with MUI's
 * classes and CSS, dense inside a dense list. Not ported: `component`,
 * `dense`, `divider`, `disableGutters`, `focusVisibleClassName`.
 */
import * as React from 'react';
import { alpha } from '../color';
import ButtonBase from './ButtonBase';
import { dividerClasses } from './Divider';
import { ListContext, listItemIconClasses, listItemTextClasses } from './List';
import { styled, rootShouldForwardProp } from './styles/material';
import { useDefaultProps } from './system/theming';
import { clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import { useEnhancedEffect, useForkRef } from './utils';
import type { SxProps } from './types';

export function getMenuItemUtilityClass(slot: string) {
    return generateUtilityClass('MuiMenuItem', slot);
}

export const menuItemClasses = generateUtilityClasses('MuiMenuItem', ['root', 'focusVisible', 'dense', 'disabled', 'divider', 'gutters', 'selected']);

export interface MenuItemProps extends Omit<React.LiHTMLAttributes<HTMLLIElement>, 'color' | 'value'> {
    children?: React.ReactNode;
    value?: any;
    selected?: boolean;
    disabled?: boolean;
    autoFocus?: boolean;
    sx?: SxProps;
    [dataAttribute: `data-${string}`]: any;
}

const MenuItemRoot = styled(ButtonBase, {
    shouldForwardProp: (prop: string) => rootShouldForwardProp(prop) || prop === 'classes',
    name: 'MuiMenuItem',
    slot: 'Root',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [styles.root, ownerState.dense && styles.dense, ownerState.divider && styles.divider, !ownerState.disableGutters && styles.gutters];
    },
})(({ theme, ownerState }: any) => ({
    ...theme.typography.body1,
    display: 'flex',
    justifyContent: 'flex-start',
    alignItems: 'center',
    position: 'relative',
    textDecoration: 'none',
    minHeight: 48,
    paddingTop: 6,
    paddingBottom: 6,
    boxSizing: 'border-box',
    whiteSpace: 'nowrap',
    ...(!ownerState.disableGutters && { paddingLeft: 16, paddingRight: 16 }),
    ...(ownerState.divider && { borderBottom: `1px solid ${(theme.vars || theme).palette.divider}`, backgroundClip: 'padding-box' }),
    '&:hover': {
        textDecoration: 'none',
        backgroundColor: (theme.vars || theme).palette.action.hover,
        // Reset on touch devices, it doesn't add specificity
        '@media (hover: none)': {
            backgroundColor: 'transparent',
        },
    },
    [`&.${menuItemClasses.selected}`]: {
        backgroundColor: theme.vars ? `rgba(${theme.vars.palette.primary.mainChannel} / ${theme.vars.palette.action.selectedOpacity})` : alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity),
        [`&.${menuItemClasses.focusVisible}`]: {
            backgroundColor: theme.vars
                ? `rgba(${theme.vars.palette.primary.mainChannel} / calc(${theme.vars.palette.action.selectedOpacity} + ${theme.vars.palette.action.focusOpacity}))`
                : alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity + theme.palette.action.focusOpacity),
        },
    },
    [`&.${menuItemClasses.selected}:hover`]: {
        backgroundColor: theme.vars
            ? `rgba(${theme.vars.palette.primary.mainChannel} / calc(${theme.vars.palette.action.selectedOpacity} + ${theme.vars.palette.action.hoverOpacity}))`
            : alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity + theme.palette.action.hoverOpacity),
        // Reset on touch devices, it doesn't add specificity
        '@media (hover: none)': {
            backgroundColor: theme.vars ? `rgba(${theme.vars.palette.primary.mainChannel} / ${theme.vars.palette.action.selectedOpacity})` : alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity),
        },
    },
    [`&.${menuItemClasses.focusVisible}`]: {
        backgroundColor: (theme.vars || theme).palette.action.focus,
    },
    [`&.${menuItemClasses.disabled}`]: {
        opacity: (theme.vars || theme).palette.action.disabledOpacity,
    },
    [`& + .${dividerClasses.root}`]: {
        marginTop: theme.spacing(1),
        marginBottom: theme.spacing(1),
    },
    [`& + .${dividerClasses.inset}`]: {
        marginLeft: 52,
    },
    [`& .${listItemTextClasses.root}`]: {
        marginTop: 0,
        marginBottom: 0,
    },
    [`& .${listItemTextClasses.inset}`]: {
        paddingLeft: 36,
    },
    [`& .${listItemIconClasses.root}`]: {
        minWidth: 36,
    },
    ...(!ownerState.dense && {
        [theme.breakpoints.up('sm')]: {
            minHeight: 'auto',
        },
    }),
    ...(ownerState.dense && {
        minHeight: 32, // https://m2.material.io/components/menus#specs > Dense
        paddingTop: 4,
        paddingBottom: 4,
        ...theme.typography.body2,
        [`& .${listItemIconClasses.root} svg`]: {
            fontSize: '1.25rem',
        },
    }),
}));

const MenuItem = React.forwardRef<HTMLLIElement, MenuItemProps>(function MenuItem(inProps, ref) {
    const props = useDefaultProps({ props: inProps as MenuItemProps & Record<string, any>, name: 'MuiMenuItem' });
    const { autoFocus = false, role = 'menuitem', tabIndex: tabIndexProp, className, ...other } = props;
    const component = 'li';
    const dense = false;
    const divider = false;
    const disableGutters = false;
    const context = React.useContext(ListContext);
    const childContext = React.useMemo(() => ({ dense: dense || context.dense || false, disableGutters }), [context.dense, dense, disableGutters]);
    const menuItemRef = React.useRef<HTMLLIElement | null>(null);
    useEnhancedEffect(() => {
        if (autoFocus && menuItemRef.current) menuItemRef.current.focus();
    }, [autoFocus]);
    const ownerState = { ...props, dense: childContext.dense, divider, disableGutters };
    // MUI derives the classes from the props, not from the list's density.
    const classes = {
        ...props.classes,
        ...composeClasses(
            { root: ['root', props.dense && 'dense', props.disabled && 'disabled', !props.disableGutters && 'gutters', props.divider && 'divider', props.selected && 'selected'] },
            getMenuItemUtilityClass,
            props.classes,
        ),
    };
    const handleRef = useForkRef(menuItemRef, ref);
    let tabIndex;
    if (!props.disabled) tabIndex = tabIndexProp !== undefined ? tabIndexProp : -1;
    return (
        <ListContext.Provider value={childContext}>
            <MenuItemRoot
                ref={handleRef}
                role={role}
                tabIndex={tabIndex}
                component={component}
                focusVisibleClassName={clsx(classes.focusVisible, undefined)}
                className={clsx(classes.root, className)}
                {...other}
                ownerState={ownerState}
                classes={classes}
            />
        </ListContext.Provider>
    );
});

export default MenuItem;
