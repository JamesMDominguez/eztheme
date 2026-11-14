'use client';
/**
 * List, ListContext, ListItem, ListItemButton, ListItemIcon, ListItemText and
 * ListSubheader. Ported from @mui/material 5.18 (MIT, MUI team), lean: the
 * props ezinputs passes — List's component, dense, disablePadding,
 * subheader; ListItem's disablePadding; ListItemButton's selected, dense,
 * disableRipple, onClick, title and DOM attributes; ListItemText's primary,
 * secondary and their Typography props; ListSubheader's disableSticky; sx,
 * key and ref on all — with MUI's DOM, classes and CSS. Not ported: ListItem's
 * `button`, `secondaryAction`, `ContainerComponent` and the
 * ListItemSecondaryAction container; `alignItems`, `divider`, `inset`,
 * `disableGutters`, `autoFocus` (MenuItem passes its own), `href`/`to`,
 * `disableTypography`, ListSubheader's `color`.
 */
import * as React from 'react';
import { alpha } from '../color';
import ButtonBase from './ButtonBase';
import { styled, rootShouldForwardProp } from './styles/material';
import { useDefaultProps } from './system/theming';
import { capitalize, clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import Typography from './Typography';
import { useEnhancedEffect, useForkRef } from './utils';
import type { SxProps } from './types';

export const ListContext = React.createContext<{ dense?: boolean; alignItems?: string; disableGutters?: boolean }>({});

// ---------------------------------------------------------------- List

export function getListUtilityClass(slot: string) {
    return generateUtilityClass('MuiList', slot);
}

export const listClasses = generateUtilityClasses('MuiList', ['root', 'padding', 'dense', 'subheader']);

export interface ListProps extends Omit<React.HTMLAttributes<HTMLUListElement>, 'color'> {
    children?: React.ReactNode;
    component?: React.ElementType;
    dense?: boolean;
    disablePadding?: boolean;
    subheader?: React.ReactNode;
    sx?: SxProps;
}

const ListRoot = styled('ul', {
    name: 'MuiList',
    slot: 'Root',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [styles.root, !ownerState.disablePadding && styles.padding, ownerState.dense && styles.dense, ownerState.subheader && styles.subheader];
    },
})(({ ownerState }: any) => ({
    listStyle: 'none',
    margin: 0,
    padding: 0,
    position: 'relative',
    ...(!ownerState.disablePadding && { paddingTop: 8, paddingBottom: 8 }),
    ...(ownerState.subheader && { paddingTop: 0 }),
}));

export const List = React.forwardRef<any, ListProps>(function List(inProps, ref) {
    const props = useDefaultProps({ props: inProps as ListProps & Record<string, any>, name: 'MuiList' });
    const { children, className, component = 'ul', dense = false, disablePadding = false, subheader, ...other } = props;
    const context = React.useMemo(() => ({ dense }), [dense]);
    const ownerState = { ...props, component, dense, disablePadding };
    const classes = composeClasses({ root: ['root', !disablePadding && 'padding', dense && 'dense', !!subheader && 'subheader'] }, getListUtilityClass, props.classes);
    return (
        <ListContext.Provider value={context}>
            <ListRoot as={component} className={clsx(classes.root, className)} ref={ref} ownerState={ownerState} {...other}>
                {subheader}
                {children}
            </ListRoot>
        </ListContext.Provider>
    );
});

// ---------------------------------------------------------------- ListItemButton

export function getListItemButtonUtilityClass(slot: string) {
    return generateUtilityClass('MuiListItemButton', slot);
}

export const listItemButtonClasses = generateUtilityClasses('MuiListItemButton', [
    'root', 'focusVisible', 'dense', 'alignItemsFlexStart', 'disabled', 'divider', 'gutters', 'selected',
]);

export interface ListItemButtonProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'color'> {
    children?: React.ReactNode;
    selected?: boolean;
    dense?: boolean;
    disableRipple?: boolean;
    disabled?: boolean;
    sx?: SxProps;
    [dataAttribute: `data-${string}`]: any;
}

const ListItemButtonRoot = styled(ButtonBase, {
    shouldForwardProp: (prop: string) => rootShouldForwardProp(prop) || prop === 'classes',
    name: 'MuiListItemButton',
    slot: 'Root',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [styles.root, ownerState.dense && styles.dense, ownerState.alignItems === 'flex-start' && styles.alignItemsFlexStart, ownerState.divider && styles.divider, !ownerState.disableGutters && styles.gutters];
    },
})(({ theme, ownerState }: any) => ({
    display: 'flex',
    flexGrow: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    position: 'relative',
    textDecoration: 'none',
    minWidth: 0,
    boxSizing: 'border-box',
    textAlign: 'left',
    paddingTop: 8,
    paddingBottom: 8,
    transition: theme.transitions.create('background-color', { duration: theme.transitions.duration.shortest }),
    '&:hover': {
        textDecoration: 'none',
        backgroundColor: (theme.vars || theme).palette.action.hover,
        // Reset on touch devices, it doesn't add specificity
        '@media (hover: none)': {
            backgroundColor: 'transparent',
        },
    },
    [`&.${listItemButtonClasses.selected}`]: {
        backgroundColor: theme.vars ? `rgba(${theme.vars.palette.primary.mainChannel} / ${theme.vars.palette.action.selectedOpacity})` : alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity),
        [`&.${listItemButtonClasses.focusVisible}`]: {
            backgroundColor: theme.vars
                ? `rgba(${theme.vars.palette.primary.mainChannel} / calc(${theme.vars.palette.action.selectedOpacity} + ${theme.vars.palette.action.focusOpacity}))`
                : alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity + theme.palette.action.focusOpacity),
        },
    },
    [`&.${listItemButtonClasses.selected}:hover`]: {
        backgroundColor: theme.vars
            ? `rgba(${theme.vars.palette.primary.mainChannel} / calc(${theme.vars.palette.action.selectedOpacity} + ${theme.vars.palette.action.hoverOpacity}))`
            : alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity + theme.palette.action.hoverOpacity),
        // Reset on touch devices, it doesn't add specificity
        '@media (hover: none)': {
            backgroundColor: theme.vars ? `rgba(${theme.vars.palette.primary.mainChannel} / ${theme.vars.palette.action.selectedOpacity})` : alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity),
        },
    },
    [`&.${listItemButtonClasses.focusVisible}`]: {
        backgroundColor: (theme.vars || theme).palette.action.focus,
    },
    [`&.${listItemButtonClasses.disabled}`]: {
        opacity: (theme.vars || theme).palette.action.disabledOpacity,
    },
    ...(ownerState.divider && { borderBottom: `1px solid ${(theme.vars || theme).palette.divider}`, backgroundClip: 'padding-box' }),
    ...(ownerState.alignItems === 'flex-start' && { alignItems: 'flex-start' }),
    ...(!ownerState.disableGutters && { paddingLeft: 16, paddingRight: 16 }),
    ...(ownerState.dense && { paddingTop: 4, paddingBottom: 4 }),
}));

export const ListItemButton = React.forwardRef<HTMLDivElement, ListItemButtonProps>(function ListItemButton(inProps, ref) {
    const props = useDefaultProps({ props: inProps as ListItemButtonProps & Record<string, any>, name: 'MuiListItemButton' });
    const {
        alignItems = 'center', autoFocus = false, component = 'div', children, dense = false, disableGutters = false, divider = false, focusVisibleClassName,
        selected = false, className, ...other
    } = props;
    const context = React.useContext(ListContext);
    const childContext = React.useMemo(() => ({ dense: dense || context.dense || false, alignItems, disableGutters }), [alignItems, context.dense, dense, disableGutters]);
    const listItemRef = React.useRef<HTMLElement | null>(null);
    useEnhancedEffect(() => {
        if (autoFocus && listItemRef.current) listItemRef.current.focus();
    }, [autoFocus]);
    const ownerState = { ...props, alignItems, dense: childContext.dense, disableGutters, divider, selected };
    const { disabled } = props;
    const classes = {
        ...props.classes,
        ...composeClasses(
            { root: ['root', childContext.dense && 'dense', !disableGutters && 'gutters', divider && 'divider', disabled && 'disabled', alignItems === 'flex-start' && 'alignItemsFlexStart', selected && 'selected'] },
            getListItemButtonUtilityClass,
            props.classes,
        ),
    };
    const handleRef = useForkRef(listItemRef, ref);
    return (
        <ListContext.Provider value={childContext}>
            <ListItemButtonRoot
                ref={handleRef}
                href={other.href || other.to}
                // `ButtonBase` processes `href` or `to` if `component` is set to 'button'
                component={(other.href || other.to) && component === 'div' ? 'button' : component}
                focusVisibleClassName={clsx(classes.focusVisible, focusVisibleClassName)}
                ownerState={ownerState}
                className={clsx(classes.root, className)}
                {...other}
                classes={classes}
            >
                {children}
            </ListItemButtonRoot>
        </ListContext.Provider>
    );
});

// ---------------------------------------------------------------- ListItem

export function getListItemUtilityClass(slot: string) {
    return generateUtilityClass('MuiListItem', slot);
}

export const listItemClasses = generateUtilityClasses('MuiListItem', [
    'root', 'container', 'focusVisible', 'dense', 'alignItemsFlexStart', 'disabled', 'divider', 'gutters', 'padding', 'button', 'secondaryAction', 'selected',
]);

export interface ListItemProps extends Omit<React.HTMLAttributes<HTMLLIElement>, 'color'> {
    children?: React.ReactNode;
    disablePadding?: boolean;
    sx?: SxProps;
}

export const ListItemRoot = styled('div', {
    name: 'MuiListItem',
    slot: 'Root',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [
            styles.root, ownerState.dense && styles.dense, ownerState.alignItems === 'flex-start' && styles.alignItemsFlexStart, ownerState.divider && styles.divider,
            !ownerState.disableGutters && styles.gutters, !ownerState.disablePadding && styles.padding, ownerState.button && styles.button,
            ownerState.hasSecondaryAction && styles.secondaryAction,
        ];
    },
})(({ theme, ownerState }: any) => ({
    display: 'flex',
    justifyContent: 'flex-start',
    alignItems: 'center',
    position: 'relative',
    textDecoration: 'none',
    width: '100%',
    boxSizing: 'border-box',
    textAlign: 'left',
    ...(!ownerState.disablePadding && {
        paddingTop: 8,
        paddingBottom: 8,
        ...(ownerState.dense && { paddingTop: 4, paddingBottom: 4 }),
        ...(!ownerState.disableGutters && { paddingLeft: 16, paddingRight: 16 }),
        ...(!!ownerState.secondaryAction && { paddingRight: 48 }),
    }),
    ...(!!ownerState.secondaryAction && { [`& > .${listItemButtonClasses.root}`]: { paddingRight: 48 } }),
    [`&.${listItemClasses.focusVisible}`]: {
        backgroundColor: (theme.vars || theme).palette.action.focus,
    },
    [`&.${listItemClasses.selected}`]: {
        backgroundColor: theme.vars ? `rgba(${theme.vars.palette.primary.mainChannel} / ${theme.vars.palette.action.selectedOpacity})` : alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity),
        [`&.${listItemClasses.focusVisible}`]: {
            backgroundColor: theme.vars
                ? `rgba(${theme.vars.palette.primary.mainChannel} / calc(${theme.vars.palette.action.selectedOpacity} + ${theme.vars.palette.action.focusOpacity}))`
                : alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity + theme.palette.action.focusOpacity),
        },
    },
    [`&.${listItemClasses.disabled}`]: {
        opacity: (theme.vars || theme).palette.action.disabledOpacity,
    },
    ...(ownerState.alignItems === 'flex-start' && { alignItems: 'flex-start' }),
    ...(ownerState.divider && { borderBottom: `1px solid ${(theme.vars || theme).palette.divider}`, backgroundClip: 'padding-box' }),
    ...(ownerState.button && {
        transition: theme.transitions.create('background-color', { duration: theme.transitions.duration.shortest }),
        '&:hover': {
            textDecoration: 'none',
            backgroundColor: (theme.vars || theme).palette.action.hover,
            // Reset on touch devices, it doesn't add specificity
            '@media (hover: none)': {
                backgroundColor: 'transparent',
            },
        },
        [`&.${listItemClasses.selected}:hover`]: {
            backgroundColor: theme.vars
                ? `rgba(${theme.vars.palette.primary.mainChannel} / calc(${theme.vars.palette.action.selectedOpacity} + ${theme.vars.palette.action.hoverOpacity}))`
                : alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity + theme.palette.action.hoverOpacity),
            // Reset on touch devices, it doesn't add specificity
            '@media (hover: none)': {
                backgroundColor: theme.vars ? `rgba(${theme.vars.palette.primary.mainChannel} / ${theme.vars.palette.action.selectedOpacity})` : alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity),
            },
        },
    }),
    ...(ownerState.hasSecondaryAction && { paddingRight: 48 }),
}));

export const ListItem = React.forwardRef<HTMLLIElement, ListItemProps>(function ListItem(inProps, ref) {
    const props = useDefaultProps({ props: inProps as ListItemProps & Record<string, any>, name: 'MuiListItem' });
    const {
        alignItems = 'center', children: childrenProp, className, dense = false, disabled = false, disableGutters = false, disablePadding = false,
        divider = false, selected = false, ...other
    } = props;
    const context = React.useContext(ListContext);
    const childContext = React.useMemo(() => ({ dense: dense || context.dense || false, alignItems, disableGutters }), [alignItems, context.dense, dense, disableGutters]);
    const children = React.Children.toArray(childrenProp);
    // ListItemSecondaryAction isn't ported, so a last child is never one; MUI's falsy value is kept.
    const hasSecondaryAction = children.length && false;
    const ownerState = { ...props, alignItems, autoFocus: false, button: false, dense: childContext.dense, disabled, disableGutters, disablePadding, divider, hasSecondaryAction, selected };
    const classes = composeClasses(
        {
            root: [
                'root', childContext.dense && 'dense', !disableGutters && 'gutters', !disablePadding && 'padding', divider && 'divider', disabled && 'disabled',
                alignItems === 'flex-start' && 'alignItemsFlexStart', selected && 'selected',
            ],
            container: ['container'],
        },
        getListItemUtilityClass,
        props.classes,
    );
    return (
        <ListContext.Provider value={childContext}>
            <ListItemRoot as="li" ref={ref} ownerState={ownerState} className={clsx(classes.root, undefined, className)} disabled={disabled} {...other}>
                {children}
                {false}
            </ListItemRoot>
        </ListContext.Provider>
    );
});

// ---------------------------------------------------------------- ListItemIcon

export function getListItemIconUtilityClass(slot: string) {
    return generateUtilityClass('MuiListItemIcon', slot);
}

export const listItemIconClasses = generateUtilityClasses('MuiListItemIcon', ['root', 'alignItemsFlexStart']);

export interface ListItemIconProps {
    children?: React.ReactNode;
    className?: string;
    sx?: SxProps;
}

const ListItemIconRoot = styled('div', {
    name: 'MuiListItemIcon',
    slot: 'Root',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [styles.root, ownerState.alignItems === 'flex-start' && styles.alignItemsFlexStart];
    },
})(({ theme, ownerState }: any) => ({
    minWidth: 56,
    color: (theme.vars || theme).palette.action.active,
    flexShrink: 0,
    display: 'inline-flex',
    ...(ownerState.alignItems === 'flex-start' && { marginTop: 8 }),
}));

export const ListItemIcon = React.forwardRef<HTMLDivElement, ListItemIconProps>(function ListItemIcon(inProps, ref) {
    const props = useDefaultProps({ props: inProps as ListItemIconProps & Record<string, any>, name: 'MuiListItemIcon' });
    const { className, ...other } = props;
    const context = React.useContext(ListContext);
    const ownerState = { ...props, alignItems: context.alignItems };
    const classes = composeClasses({ root: ['root', ownerState.alignItems === 'flex-start' && 'alignItemsFlexStart'] }, getListItemIconUtilityClass, props.classes);
    return <ListItemIconRoot className={clsx(classes.root, className)} ownerState={ownerState} ref={ref} {...other} />;
});

// ---------------------------------------------------------------- ListItemText

export function getListItemTextUtilityClass(slot: string) {
    return generateUtilityClass('MuiListItemText', slot);
}

export const listItemTextClasses = generateUtilityClasses('MuiListItemText', ['root', 'multiline', 'dense', 'inset', 'primary', 'secondary']);

export interface ListItemTextProps {
    children?: React.ReactNode;
    primary?: React.ReactNode;
    secondary?: React.ReactNode;
    primaryTypographyProps?: Record<string, any>;
    secondaryTypographyProps?: Record<string, any>;
    className?: string;
    sx?: SxProps;
}

const ListItemTextRoot = styled('div', {
    name: 'MuiListItemText',
    slot: 'Root',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [
            { [`& .${listItemTextClasses.primary}`]: styles.primary },
            { [`& .${listItemTextClasses.secondary}`]: styles.secondary },
            styles.root, ownerState.inset && styles.inset, ownerState.primary && ownerState.secondary && styles.multiline, ownerState.dense && styles.dense,
        ];
    },
})(({ ownerState }: any) => ({
    flex: '1 1 auto',
    minWidth: 0,
    marginTop: 4,
    marginBottom: 4,
    ...(ownerState.primary && ownerState.secondary && { marginTop: 6, marginBottom: 6 }),
    ...(ownerState.inset && { paddingLeft: 56 }),
}));

export const ListItemText = React.forwardRef<HTMLDivElement, ListItemTextProps>(function ListItemText(inProps, ref) {
    const props = useDefaultProps({ props: inProps as ListItemTextProps & Record<string, any>, name: 'MuiListItemText' });
    const { children, className, primary: primaryProp, primaryTypographyProps, secondary: secondaryProp, secondaryTypographyProps, ...other } = props;
    const disableTypography = false;
    const inset = false;
    const { dense } = React.useContext(ListContext);
    let primary: any = primaryProp != null ? primaryProp : children;
    let secondary: any = secondaryProp;
    const ownerState = { ...props, disableTypography, inset, primary: !!primary, secondary: !!secondary, dense };
    const classes = composeClasses(
        { root: ['root', inset && 'inset', dense && 'dense', !!primary && !!secondary && 'multiline'], primary: ['primary'], secondary: ['secondary'] },
        getListItemTextUtilityClass,
        props.classes,
    );
    if (primary != null && primary.type !== Typography && !disableTypography) {
        primary = (
            <Typography variant={dense ? 'body2' : 'body1'} className={classes.primary} component={primaryTypographyProps?.variant ? undefined : 'span'} display="block" {...primaryTypographyProps}>
                {primary}
            </Typography>
        );
    }
    if (secondary != null && secondary.type !== Typography && !disableTypography) {
        secondary = (
            <Typography variant="body2" className={classes.secondary} color="text.secondary" display="block" {...secondaryTypographyProps}>
                {secondary}
            </Typography>
        );
    }
    return (
        <ListItemTextRoot className={clsx(classes.root, className)} ownerState={ownerState} ref={ref} {...other}>
            {primary}
            {secondary}
        </ListItemTextRoot>
    );
});

// ---------------------------------------------------------------- ListSubheader

export function getListSubheaderUtilityClass(slot: string) {
    return generateUtilityClass('MuiListSubheader', slot);
}

export const listSubheaderClasses = generateUtilityClasses('MuiListSubheader', ['root', 'colorPrimary', 'colorInherit', 'gutters', 'inset', 'sticky']);

export interface ListSubheaderProps {
    children?: React.ReactNode;
    disableSticky?: boolean;
    className?: string;
    sx?: SxProps;
}

const ListSubheaderRoot = styled('li', {
    name: 'MuiListSubheader',
    slot: 'Root',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [
            styles.root, ownerState.color !== 'default' && styles[`color${capitalize(ownerState.color)}`], !ownerState.disableGutters && styles.gutters,
            ownerState.inset && styles.inset, !ownerState.disableSticky && styles.sticky,
        ];
    },
})(({ theme, ownerState }: any) => ({
    boxSizing: 'border-box',
    lineHeight: '48px',
    listStyle: 'none',
    color: (theme.vars || theme).palette.text.secondary,
    fontFamily: theme.typography.fontFamily,
    fontWeight: theme.typography.fontWeightMedium,
    fontSize: theme.typography.pxToRem(14),
    ...(ownerState.color === 'primary' && { color: (theme.vars || theme).palette.primary.main }),
    ...(ownerState.color === 'inherit' && { color: 'inherit' }),
    ...(!ownerState.disableGutters && { paddingLeft: 16, paddingRight: 16 }),
    ...(ownerState.inset && { paddingLeft: 72 }),
    ...(!ownerState.disableSticky && {
        position: 'sticky',
        top: 0,
        zIndex: 1,
        backgroundColor: (theme.vars || theme).palette.background.paper,
    }),
}));

export const ListSubheader: React.ForwardRefExoticComponent<ListSubheaderProps & React.RefAttributes<HTMLLIElement>> & { muiSkipListHighlight?: boolean } = React.forwardRef<HTMLLIElement, ListSubheaderProps>(function ListSubheader(inProps, ref) {
    const props = useDefaultProps({ props: inProps as ListSubheaderProps & Record<string, any>, name: 'MuiListSubheader' });
    const { className, disableSticky = false, ...other } = props;
    const color = 'default';
    const component = 'li';
    const disableGutters = false;
    const inset = false;
    const ownerState = { ...props, color, component, disableGutters, disableSticky, inset };
    const classes = composeClasses({ root: ['root', !disableGutters && 'gutters', !disableSticky && 'sticky'] }, getListSubheaderUtilityClass, props.classes);
    return <ListSubheaderRoot as={component} className={clsx(classes.root, className)} ref={ref} ownerState={ownerState} {...other} />;
});
ListSubheader.muiSkipListHighlight = true;

export default List;
