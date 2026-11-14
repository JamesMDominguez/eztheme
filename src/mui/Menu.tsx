'use client';
/**
 * Menu. Ported from @mui/material 5.18 Menu (MIT, MUI team), lean: the props
 * ezinputs passes — open, onClose, anchorEl, anchorOrigin, transformOrigin,
 * slotProps.paper, PaperProps, MenuListProps, onClick, container,
 * disableScrollLock, sx — with MUI's DOM, classes and CSS. A Popover holding
 * a MenuList: focus goes to the first (or selected) item on open, Tab
 * closes it with reason "tabKeyDown". Not ported: `autoFocus`,
 * `disableAutoFocusItem`, `variant`, `PopoverClasses`, `transitionDuration`,
 * `TransitionProps`, `slots`, `slotProps.root`.
 */
import * as React from 'react';
import { MenuListBase } from './MenuList';
import { PopoverBase, PopoverPaper, type PopoverOrigin } from './Popover';
import type { PortalContainer } from './Portal';
import { styled, rootShouldForwardProp } from './styles/material';
import { useDefaultProps } from './system/theming';
import { clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import { useRtl, useSlotProps } from './utils';
import type { SxProps } from './types';

export function getMenuUtilityClass(slot: string) {
    return generateUtilityClass('MuiMenu', slot);
}

export const menuClasses = generateUtilityClasses('MuiMenu', ['root', 'paper', 'list']);

export interface MenuProps {
    open: boolean;
    onClose?: (event: React.SyntheticEvent, reason: 'backdropClick' | 'escapeKeyDown' | 'tabKeyDown') => void;
    children?: React.ReactNode;
    anchorEl?: Element | null | (() => Element | null);
    anchorOrigin?: PopoverOrigin;
    transformOrigin?: PopoverOrigin;
    slotProps?: { paper?: Record<string, any> };
    PaperProps?: Record<string, any>;
    MenuListProps?: Record<string, any>;
    onClick?: React.MouseEventHandler;
    container?: PortalContainer;
    disableScrollLock?: boolean;
    className?: string;
    sx?: SxProps;
}

const RTL_ORIGIN: PopoverOrigin = { vertical: 'top', horizontal: 'right' };
const LTR_ORIGIN: PopoverOrigin = { vertical: 'top', horizontal: 'left' };

const MenuRoot = styled(PopoverBase, {
    shouldForwardProp: (prop: string) => rootShouldForwardProp(prop) || prop === 'classes',
    name: 'MuiMenu',
    slot: 'Root',
    overridesResolver: (_props, styles) => styles.root,
})({});

export const MenuPaper = styled(PopoverPaper, {
    name: 'MuiMenu',
    slot: 'Paper',
    overridesResolver: (_props, styles) => styles.paper,
})({
    // specZ: The maximum height of a simple menu should be one or more rows less than the view
    // height. This ensures a tappable area outside of the simple menu with which to dismiss
    // the menu.
    maxHeight: 'calc(100% - 96px)',
    // Add iOS momentum scrolling for iOS < 13.0
    WebkitOverflowScrolling: 'touch',
});

const MenuMenuList = styled(MenuListBase, {
    name: 'MuiMenu',
    slot: 'List',
    overridesResolver: (_props, styles) => styles.list,
})({
    // We disable the focus ring for mouse, touch and keyboard users.
    outline: 0,
});

const Menu = React.forwardRef<HTMLDivElement, MenuProps>(function Menu(inProps, ref) {
    const props: Record<string, any> = useDefaultProps({ props: inProps as MenuProps & Record<string, any>, name: 'MuiMenu' });
    const {
        autoFocus = true, children, className, disableAutoFocusItem = false, MenuListProps = {}, onClose, open, PaperProps = {}, PopoverClasses,
        transitionDuration = 'auto', TransitionProps: { onEntering, ...TransitionProps } = {}, variant = 'selectedMenu', slots = {}, slotProps = {}, ...other
    } = props;
    const isRtl = useRtl();
    const ownerState = { ...props, autoFocus, disableAutoFocusItem, MenuListProps, onEntering, PaperProps, transitionDuration, TransitionProps, variant };
    const classes = composeClasses({ root: ['root'], paper: ['paper'], list: ['list'] }, getMenuUtilityClass, props.classes);
    const autoFocusItem = autoFocus && !disableAutoFocusItem && open;
    const menuListActionsRef = React.useRef<any>(null);

    const handleEntering = (element: HTMLElement, isAppearing?: boolean) => {
        if (menuListActionsRef.current) menuListActionsRef.current.adjustStyleForScrollbar(element, { direction: isRtl ? 'rtl' : 'ltr' });
        if (onEntering) onEntering(element, isAppearing);
    };
    const handleListKeyDown = (event: React.KeyboardEvent) => {
        if (event.key === 'Tab') {
            event.preventDefault();
            if (onClose) onClose(event, 'tabKeyDown');
        }
    };

    // The item that takes focus: the first selected in a selectedMenu, otherwise the first.
    let activeItemIndex = -1;
    React.Children.map(children, (child: any, index) => {
        if (!React.isValidElement(child)) return;
        const childProps = child.props as any;
        if (!childProps.disabled) {
            if (variant === 'selectedMenu' && childProps.selected) activeItemIndex = index;
            else if (activeItemIndex === -1) activeItemIndex = index;
        }
    });

    const PaperSlot = slots.paper ?? MenuPaper;
    const paperExternalSlotProps = slotProps.paper ?? PaperProps;
    const rootSlotProps = useSlotProps({ elementType: slots.root, externalSlotProps: slotProps.root, ownerState, className: [classes.root, className] as any });
    const paperSlotProps = useSlotProps({ elementType: PaperSlot, externalSlotProps: paperExternalSlotProps, ownerState, className: classes.paper });

    return (
        <MenuRoot
            onClose={onClose}
            anchorOrigin={{ vertical: 'bottom', horizontal: isRtl ? 'right' : 'left' }}
            transformOrigin={isRtl ? RTL_ORIGIN : LTR_ORIGIN}
            slots={{ paper: PaperSlot, root: slots.root }}
            slotProps={{ root: rootSlotProps, paper: paperSlotProps }}
            open={open}
            ref={ref}
            transitionDuration={transitionDuration}
            TransitionProps={{ onEntering: handleEntering, ...TransitionProps }}
            ownerState={ownerState}
            {...other}
            classes={PopoverClasses}
        >
            <MenuMenuList
                onKeyDown={handleListKeyDown}
                actions={menuListActionsRef}
                autoFocus={autoFocus && (activeItemIndex === -1 || disableAutoFocusItem)}
                autoFocusItem={autoFocusItem}
                variant={variant}
                {...MenuListProps}
                className={clsx(classes.list, MenuListProps.className)}
            >
                {children}
            </MenuMenuList>
        </MenuRoot>
    );
});

export default Menu;
