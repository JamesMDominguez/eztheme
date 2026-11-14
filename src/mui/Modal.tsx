'use client';
/**
 * Modal, with the useModal hook behind it. Ported from @mui/material 5.18
 * Modal and Modal/useModal (MIT, MUI team), lean: the props ezinputs passes —
 * open, onClose, slots/slotProps for the backdrop, closeAfterTransition,
 * disableEnforceFocus, sx — and the plumbing Dialog, Drawer and Popover
 * build on (container, the focus options, disableScrollLock, the backdrop's
 * `components`/`componentsProps`/`BackdropProps`, hideBackdrop). The same
 * DOM, classes and CSS; Escape and backdrop clicks close it, focus is trapped
 * and restored, the page behind is `aria-hidden` and its scroll locked
 * (ModalManager). Not ported: `keepMounted`, `disablePortal`,
 * `disableEscapeKeyDown` on Modal itself (Dialog passes it), `onBackdropClick`,
 * `component`, `slots.root`.
 */
import * as React from 'react';
import Backdrop from './Backdrop';
import FocusTrap from './FocusTrap';
import { ariaHidden, ModalManager } from './ModalManager';
import Portal, { type PortalContainer } from './Portal';
import { styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import { createChainedFunction, extractEventHandlers, ownerDocument, useEventCallback, useForkRef, useSlotProps } from './utils';
import type { SxProps } from './types';

export { ModalManager } from './ModalManager';

export function getModalUtilityClass(slot: string) {
    return generateUtilityClass('MuiModal', slot);
}

export const modalClasses = generateUtilityClasses('MuiModal', ['root', 'hidden', 'backdrop']);

export type ModalCloseReason = 'backdropClick' | 'escapeKeyDown';

export interface ModalProps {
    open: boolean;
    onClose?: (event: React.SyntheticEvent, reason: ModalCloseReason) => void;
    children: React.ReactElement<any>;
    slots?: { backdrop?: React.ElementType };
    slotProps?: { backdrop?: Record<string, any> };
    closeAfterTransition?: boolean;
    disableEnforceFocus?: boolean;
    sx?: SxProps;
    className?: string;
    style?: React.CSSProperties;
}

/** What Dialog, Drawer and Popover pass a Modal on top of the public props. */
export interface ModalInternalProps extends ModalProps {
    BackdropComponent?: React.ElementType;
    BackdropProps?: Record<string, any>;
    components?: { Backdrop?: React.ElementType };
    componentsProps?: { backdrop?: Record<string, any> };
    container?: PortalContainer;
    disableAutoFocus?: boolean;
    disableEscapeKeyDown?: boolean;
    disableRestoreFocus?: boolean;
    disableScrollLock?: boolean;
    hideBackdrop?: boolean;
    [key: string]: any;
}

// ---------------------------------------------------------------- useModal

function getContainer(container: PortalContainer) {
    return typeof container === 'function' ? container() : container;
}

function getHasTransition(children: React.ReactElement<any> | undefined) {
    return children ? Object.prototype.hasOwnProperty.call(children.props, 'in') : false;
}

// One manager for every modal, as in MUI: the stack decides which one Escape closes.
const defaultManager = new ModalManager();

function useModal(parameters: Record<string, any>) {
    const {
        container, disableEscapeKeyDown = false, disableScrollLock = false, closeAfterTransition = false, onTransitionEnter, onTransitionExited,
        children, onClose, open, rootRef,
    } = parameters;
    const manager = defaultManager;
    const modal = React.useRef<{ modalRef?: Element | null; mount?: Element | null }>({});
    const mountNodeRef = React.useRef<Element | null>(null);
    const modalRef = React.useRef<HTMLElement | null>(null);
    const handleRef = useForkRef(modalRef, rootRef);
    const [exited, setExited] = React.useState(!open);
    const hasTransition = getHasTransition(children);
    let ariaHiddenProp = true;
    if (parameters['aria-hidden'] === 'false' || parameters['aria-hidden'] === false) ariaHiddenProp = false;

    const getDoc = () => ownerDocument(mountNodeRef.current);
    const getModal = () => {
        modal.current.modalRef = modalRef.current;
        modal.current.mount = mountNodeRef.current;
        return modal.current;
    };
    const handleMounted = () => {
        manager.mount(getModal(), { disableScrollLock });
        // Fix a bug on Chrome where the scroll isn't initially 0.
        if (modalRef.current) modalRef.current.scrollTop = 0;
    };
    const handleOpen = useEventCallback(() => {
        const resolvedContainer = getContainer(container) || getDoc().body;
        manager.add(getModal(), resolvedContainer as HTMLElement);
        // The element was already mounted.
        if (modalRef.current) handleMounted();
    });
    // The refs are read when it is called, never during render.
    const isTopModal = React.useCallback(() => manager.isTopModal(getModal()), [manager]);
    const handlePortalRef = useEventCallback((node: Element | null) => {
        mountNodeRef.current = node;
        if (!node) return;
        if (open && isTopModal()) handleMounted();
        else if (modalRef.current) ariaHidden(modalRef.current, ariaHiddenProp);
    });
    const handleClose = React.useCallback(() => {
        manager.remove(getModal(), ariaHiddenProp);
    }, [ariaHiddenProp, manager]);

    React.useEffect(() => () => {
        handleClose();
    }, [handleClose]);

    React.useEffect(() => {
        if (open) handleOpen();
        else if (!hasTransition || !closeAfterTransition) handleClose();
    }, [open, handleClose, hasTransition, closeAfterTransition, handleOpen]);

    const createHandleKeyDown = (otherHandlers: Record<string, any>) => (event: React.KeyboardEvent) => {
        otherHandlers.onKeyDown?.(event);
        // 229 is an IME composition; only the top modal answers Escape.
        if (event.key !== 'Escape' || event.which === 229 || !isTopModal()) return;
        if (!disableEscapeKeyDown) {
            // Swallow the event, in case someone is listening for the escape key on the body.
            event.stopPropagation();
            if (onClose) onClose(event, 'escapeKeyDown');
        }
    };
    const createHandleBackdropClick = (otherHandlers: Record<string, any>) => (event: React.MouseEvent) => {
        otherHandlers.onClick?.(event);
        if (event.target !== event.currentTarget) return;
        if (onClose) onClose(event, 'backdropClick');
    };
    const getRootProps = (otherHandlers: Record<string, any> = {}) => {
        const propsEventHandlers = extractEventHandlers(parameters);
        // The transition callbacks aren't DOM events.
        delete propsEventHandlers.onTransitionEnter;
        delete propsEventHandlers.onTransitionExited;
        const externalEventHandlers = { ...propsEventHandlers, ...otherHandlers };
        return { role: 'presentation', ...externalEventHandlers, onKeyDown: createHandleKeyDown(externalEventHandlers), ref: handleRef };
    };
    const getBackdropProps = (otherHandlers: Record<string, any> = {}) => {
        const externalEventHandlers = otherHandlers;
        return { 'aria-hidden': true, ...externalEventHandlers, onClick: createHandleBackdropClick(externalEventHandlers), open };
    };
    const getTransitionProps = () => {
        const handleEnter = () => {
            setExited(false);
            if (onTransitionEnter) onTransitionEnter();
        };
        const handleExited = () => {
            setExited(true);
            if (onTransitionExited) onTransitionExited();
            if (closeAfterTransition) handleClose();
        };
        return {
            onEnter: createChainedFunction(handleEnter, children?.props.onEnter),
            onExited: createChainedFunction(handleExited, children?.props.onExited),
        };
    };
    return { getRootProps, getBackdropProps, getTransitionProps, rootRef: handleRef, portalRef: handlePortalRef, isTopModal, exited, hasTransition };
}

// ---------------------------------------------------------------- Modal

const ModalRoot = styled('div', {
    name: 'MuiModal',
    slot: 'Root',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [styles.root, !ownerState.open && ownerState.exited && styles.hidden];
    },
})(({ theme, ownerState }: any) => ({
    position: 'fixed',
    zIndex: (theme.vars || theme).zIndex.modal,
    right: 0,
    bottom: 0,
    top: 0,
    left: 0,
    ...(!ownerState.open && ownerState.exited && { visibility: 'hidden' }),
}));

const ModalBackdrop = styled(Backdrop, {
    name: 'MuiModal',
    slot: 'Backdrop',
    overridesResolver: (_props, styles) => styles.backdrop,
})({
    zIndex: -1,
});

/** The component, typed with the props Dialog, Drawer and Popover pass it too. */
export const ModalBase = React.forwardRef<HTMLDivElement, ModalInternalProps>(function Modal(inProps, ref) {
    const props = useDefaultProps({ name: 'MuiModal', props: inProps });
    const {
        BackdropComponent = ModalBackdrop, BackdropProps, classes: classesProp, className, closeAfterTransition = false, children, container, component,
        components = {}, componentsProps = {}, disableAutoFocus = false, disableEnforceFocus = false, disableEscapeKeyDown = false, disablePortal = false,
        disableRestoreFocus = false, disableScrollLock = false, hideBackdrop = false, keepMounted = false, onBackdropClick, onClose: _onClose,
        onTransitionEnter: _onTransitionEnter, onTransitionExited: _onTransitionExited, open, slotProps, slots, theme: _theme, ...other
    } = props;
    const propsWithDefaults = {
        ...props, closeAfterTransition, disableAutoFocus, disableEnforceFocus, disableEscapeKeyDown, disablePortal, disableRestoreFocus, disableScrollLock, hideBackdrop, keepMounted,
    };
    const { getRootProps, getBackdropProps, getTransitionProps, portalRef, isTopModal, exited, hasTransition } = useModal({ ...propsWithDefaults, rootRef: ref });
    const ownerState = { ...propsWithDefaults, exited };
    const classes = composeClasses({ root: ['root', !open && exited && 'hidden'], backdrop: ['backdrop'] }, getModalUtilityClass, classesProp);

    const childProps: Record<string, any> = {};
    if (children.props.tabIndex === undefined) childProps.tabIndex = '-1';
    // The transition's callbacks track when the content has left, so the modal can unmount.
    if (hasTransition) {
        const { onEnter, onExited } = getTransitionProps();
        childProps.onEnter = onEnter;
        childProps.onExited = onExited;
    }

    const RootSlot = slots?.root ?? (components as any).Root ?? ModalRoot;
    const BackdropSlot = slots?.backdrop ?? components.Backdrop ?? BackdropComponent;
    const rootSlotProps = slotProps?.root ?? (componentsProps as any).root;
    const backdropSlotProps = slotProps?.backdrop ?? componentsProps.backdrop;

    const rootProps = useSlotProps({
        elementType: RootSlot,
        externalSlotProps: rootSlotProps,
        externalForwardedProps: other,
        getSlotProps: getRootProps,
        additionalProps: { ref, as: component },
        ownerState,
        className: clsx(className, rootSlotProps?.className, classes?.root, !open && exited && (classes as Record<string, string>)?.hidden),
    });
    const backdropProps = useSlotProps({
        elementType: BackdropSlot,
        externalSlotProps: backdropSlotProps,
        additionalProps: BackdropProps,
        getSlotProps: (otherHandlers) => getBackdropProps({
            ...otherHandlers,
            onClick: (e: React.MouseEvent) => {
                if (onBackdropClick) onBackdropClick(e);
                if (otherHandlers?.onClick) otherHandlers.onClick(e);
            },
        }),
        className: clsx(backdropSlotProps?.className, BackdropProps?.className, classes?.backdrop),
        ownerState,
    });

    if (!keepMounted && !open && (!hasTransition || exited)) return null;

    return (
        <Portal ref={portalRef} container={container} disablePortal={disablePortal}>
            <RootSlot {...rootProps}>
                {!hideBackdrop && BackdropComponent ? <BackdropSlot {...backdropProps} /> : null}
                <FocusTrap disableEnforceFocus={disableEnforceFocus} disableAutoFocus={disableAutoFocus} disableRestoreFocus={disableRestoreFocus} isEnabled={isTopModal} open={open}>
                    {React.cloneElement(children, childProps)}
                </FocusTrap>
            </RootSlot>
        </Portal>
    );
});

const Modal = ModalBase as React.ForwardRefExoticComponent<ModalProps & React.RefAttributes<HTMLDivElement>>;

export default Modal;
