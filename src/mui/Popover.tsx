'use client';
/**
 * Popover. Ported from @mui/material 5.18 Popover (MIT, MUI team), lean: the
 * props ezinputs passes — open, onClose, anchorEl, anchorOrigin,
 * transformOrigin, anchorReference ('anchorEl' | 'anchorPosition'),
 * anchorPosition, slotProps.paper, PaperProps, container, disableScrollLock,
 * disableAutoFocus, disableEnforceFocus, disableRestoreFocus, sx, aria-label
 * — and what Menu passes it (slots, slotProps.root, TransitionProps,
 * transitionDuration, classes). The paper is placed as MUI placed it: from
 * the anchor's rect, the transform origin and the 16px margin threshold, on
 * entering, on every render while open, on resize and (with scroll lock off)
 * on scroll, and grows in with Grow. Not ported: `action`, `elevation`,
 * `marginThreshold`, `anchorReference="none"`, `TransitionComponent`.
 */
import * as React from 'react';
import { ModalBase } from './Modal';
import type { PortalContainer } from './Portal';
import PaperBase from './Paper';
import { styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import { Grow } from './transitions';
import { debounce, isHostComponent, ownerDocument, ownerWindow, useForkRef, useSlotProps } from './utils';
import type { SxProps } from './types';

export function getPopoverUtilityClass(slot: string) {
    return generateUtilityClass('MuiPopover', slot);
}

export const popoverClasses = generateUtilityClasses('MuiPopover', ['root', 'paper']);

type Vertical = 'top' | 'center' | 'bottom' | number;
type Horizontal = 'left' | 'center' | 'right' | number;
export interface PopoverOrigin {
    vertical: Vertical;
    horizontal: Horizontal;
}
export interface PopoverPosition {
    top: number;
    left: number;
}
type AnchorEl = Element | null | undefined | (() => Element | null);

export interface PopoverProps {
    open: boolean;
    onClose?: (event: React.SyntheticEvent, reason: 'backdropClick' | 'escapeKeyDown') => void;
    children?: React.ReactNode;
    anchorEl?: AnchorEl;
    anchorOrigin?: PopoverOrigin;
    transformOrigin?: PopoverOrigin;
    anchorReference?: 'anchorEl' | 'anchorPosition';
    anchorPosition?: PopoverPosition;
    slotProps?: { paper?: Record<string, any> };
    PaperProps?: Record<string, any>;
    container?: PortalContainer;
    disableScrollLock?: boolean;
    disableAutoFocus?: boolean;
    disableEnforceFocus?: boolean;
    disableRestoreFocus?: boolean;
    className?: string;
    sx?: SxProps;
    'aria-label'?: string;
}

/** What Menu passes a Popover on top of the public props. */
export interface PopoverInternalProps extends Omit<PopoverProps, 'slotProps'> {
    slots?: { root?: React.ElementType; paper?: React.ElementType };
    slotProps?: { root?: Record<string, any>; paper?: Record<string, any> };
    TransitionProps?: Record<string, any>;
    transitionDuration?: 'auto' | number | { appear?: number; enter?: number; exit?: number };
    classes?: Record<string, string>;
    [key: string]: any;
}

export function getOffsetTop(rect: { height: number }, vertical: Vertical): number {
    let offset = 0;
    if (typeof vertical === 'number') offset = vertical;
    else if (vertical === 'center') offset = rect.height / 2;
    else if (vertical === 'bottom') offset = rect.height;
    return offset;
}

export function getOffsetLeft(rect: { width: number }, horizontal: Horizontal): number {
    let offset = 0;
    if (typeof horizontal === 'number') offset = horizontal;
    else if (horizontal === 'center') offset = rect.width / 2;
    else if (horizontal === 'right') offset = rect.width;
    return offset;
}

function getTransformOriginValue(transformOrigin: { vertical: number | string; horizontal: number | string }) {
    return [transformOrigin.horizontal, transformOrigin.vertical].map((n) => (typeof n === 'number' ? `${n}px` : n)).join(' ');
}

function resolveAnchorEl(anchorEl: AnchorEl) {
    return typeof anchorEl === 'function' ? anchorEl() : anchorEl;
}

export const PopoverRoot = styled(ModalBase, {
    name: 'MuiPopover',
    slot: 'Root',
    overridesResolver: (_props, styles) => styles.root,
})({});

export const PopoverPaper = styled(PaperBase, {
    name: 'MuiPopover',
    slot: 'Paper',
    overridesResolver: (_props, styles) => styles.paper,
})({
    position: 'absolute',
    overflowY: 'auto',
    overflowX: 'hidden',
    // So we see the popover when it's empty.
    // It's most likely on issue on userland.
    minWidth: 16,
    minHeight: 16,
    maxWidth: 'calc(100% - 32px)',
    maxHeight: 'calc(100% - 32px)',
    // We disable the focus ring for mouse, touch and keyboard users.
    outline: 0,
});

/** The component, typed with the props Menu passes it too. */
export const PopoverBase = React.forwardRef<HTMLDivElement, PopoverInternalProps>(function Popover(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiPopover' });
    const {
        action: _action, anchorEl, anchorOrigin = { vertical: 'top', horizontal: 'left' }, anchorPosition, anchorReference = 'anchorEl', children: _children,
        className, container: containerProp, elevation = 8, marginThreshold = 16, open, PaperProps: PaperPropsProp = {}, slots, slotProps,
        transformOrigin = { vertical: 'top', horizontal: 'left' }, TransitionComponent = Grow, transitionDuration: transitionDurationProp = 'auto',
        TransitionProps: { onEntering, ...TransitionProps } = {}, disableScrollLock = false, ...other
    } = props;
    const { children } = props;
    const externalPaperSlotProps = slotProps?.paper ?? PaperPropsProp;
    const paperRef = React.useRef<HTMLElement | null>(null);
    const handlePaperRef = useForkRef(paperRef, externalPaperSlotProps.ref);
    const ownerState = {
        ...props, anchorOrigin, anchorReference, elevation, marginThreshold, externalPaperSlotProps, transformOrigin, TransitionComponent,
        transitionDuration: transitionDurationProp, TransitionProps,
    };
    const classes = composeClasses({ root: ['root'], paper: ['paper'] }, getPopoverUtilityClass, props.classes);

    // The point on the anchor the paper's transform origin goes to.
    const getAnchorOffset = React.useCallback(() => {
        if (anchorReference === 'anchorPosition') return anchorPosition as PopoverPosition;
        const resolvedAnchorEl = resolveAnchorEl(anchorEl);
        // With no anchor element, the body is the anchor.
        const anchorElement = resolvedAnchorEl && resolvedAnchorEl.nodeType === 1 ? resolvedAnchorEl : ownerDocument(paperRef.current).body;
        const anchorRect = anchorElement.getBoundingClientRect();
        return {
            top: anchorRect.top + getOffsetTop(anchorRect, anchorOrigin.vertical),
            left: anchorRect.left + getOffsetLeft(anchorRect, anchorOrigin.horizontal),
        };
    }, [anchorEl, anchorOrigin.horizontal, anchorOrigin.vertical, anchorPosition, anchorReference]);

    const getTransformOrigin = React.useCallback((elemRect: { width: number; height: number }) => ({
        vertical: getOffsetTop(elemRect, transformOrigin.vertical),
        horizontal: getOffsetLeft(elemRect, transformOrigin.horizontal),
    }), [transformOrigin.horizontal, transformOrigin.vertical]);

    const getPositioningStyle = React.useCallback((element: HTMLElement) => {
        const elemRect = { width: element.offsetWidth, height: element.offsetHeight };
        const elemTransformOrigin = getTransformOrigin(elemRect);
        const anchorOffset = getAnchorOffset();
        let top = anchorOffset.top - elemTransformOrigin.vertical;
        let left = anchorOffset.left - elemTransformOrigin.horizontal;
        const bottom = top + elemRect.height;
        const right = left + elemRect.width;
        const containerWindow = ownerWindow(resolveAnchorEl(anchorEl) as Element);
        const heightThreshold = containerWindow.innerHeight - marginThreshold;
        const widthThreshold = containerWindow.innerWidth - marginThreshold;
        // Kept on screen, the transform origin following it.
        if (marginThreshold !== null && top < marginThreshold) {
            const diff = top - marginThreshold;
            top -= diff;
            elemTransformOrigin.vertical += diff;
        } else if (marginThreshold !== null && bottom > heightThreshold) {
            const diff = bottom - heightThreshold;
            top -= diff;
            elemTransformOrigin.vertical += diff;
        }
        if (marginThreshold !== null && left < marginThreshold) {
            const diff = left - marginThreshold;
            left -= diff;
            elemTransformOrigin.horizontal += diff;
        } else if (right > widthThreshold) {
            const diff = right - widthThreshold;
            left -= diff;
            elemTransformOrigin.horizontal += diff;
        }
        return { top: `${Math.round(top)}px`, left: `${Math.round(left)}px`, transformOrigin: getTransformOriginValue(elemTransformOrigin) };
    }, [anchorEl, getAnchorOffset, getTransformOrigin, marginThreshold]);

    const [isPositioned, setIsPositioned] = React.useState(open);
    const setPositioningStyles = React.useCallback(() => {
        const element = paperRef.current;
        if (!element) return;
        const positioning = getPositioningStyle(element);
        if (positioning.top !== null) element.style.top = positioning.top;
        if (positioning.left !== null) element.style.left = positioning.left;
        element.style.transformOrigin = positioning.transformOrigin;
        setIsPositioned(true);
    }, [getPositioningStyle]);

    React.useEffect(() => {
        if (disableScrollLock) window.addEventListener('scroll', setPositioningStyles);
        return () => window.removeEventListener('scroll', setPositioningStyles);
    }, [anchorEl, disableScrollLock, setPositioningStyles]);

    const handleEntering = (element: HTMLElement, isAppearing?: boolean) => {
        if (onEntering) onEntering(element, isAppearing);
        setPositioningStyles();
    };
    const handleExited = () => {
        setIsPositioned(false);
    };

    React.useEffect(() => {
        if (open) setPositioningStyles();
    });

    React.useEffect(() => {
        if (!open) return undefined;
        const handleResize = debounce(() => {
            setPositioningStyles();
        });
        const containerWindow = ownerWindow(anchorEl as Element);
        containerWindow.addEventListener('resize', handleResize);
        return () => {
            handleResize.clear();
            containerWindow.removeEventListener('resize', handleResize);
        };
    }, [anchorEl, open, setPositioningStyles]);

    let transitionDuration = transitionDurationProp;
    if (transitionDurationProp === 'auto' && !(TransitionComponent as any).muiSupportAuto) transitionDuration = undefined;

    // A container defaults to the anchor's document body, so it lives in the same frame.
    const container = containerProp || (anchorEl ? ownerDocument(resolveAnchorEl(anchorEl) as Element).body : undefined);
    const RootSlot = slots?.root ?? PopoverRoot;
    const PaperSlot = slots?.paper ?? PopoverPaper;

    const paperProps = useSlotProps({
        elementType: PaperSlot,
        externalSlotProps: {
            ...externalPaperSlotProps,
            style: isPositioned ? externalPaperSlotProps.style : { ...externalPaperSlotProps.style, opacity: 0 },
        },
        additionalProps: { elevation, ref: handlePaperRef },
        ownerState,
        className: clsx(classes.paper, externalPaperSlotProps?.className),
    });
    const { slotProps: rootSlotPropsProp, ...rootProps } = useSlotProps({
        elementType: RootSlot,
        externalSlotProps: slotProps?.root || {},
        externalForwardedProps: other,
        additionalProps: { ref, slotProps: { backdrop: { invisible: true } }, container, open },
        ownerState,
        className: clsx(classes.root, className),
    });

    return (
        <RootSlot {...rootProps} {...(!isHostComponent(RootSlot) && { slotProps: rootSlotPropsProp, disableScrollLock })}>
            <TransitionComponent appear in={open} onEntering={handleEntering} onExited={handleExited} timeout={transitionDuration} {...TransitionProps}>
                <PaperSlot {...paperProps}>{children}</PaperSlot>
            </TransitionComponent>
        </RootSlot>
    );
});

const Popover = PopoverBase as React.ForwardRefExoticComponent<PopoverProps & React.RefAttributes<HTMLDivElement>>;

export default Popover;
