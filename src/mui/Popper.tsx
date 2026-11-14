'use client';
/**
 * Popper. Ported from @mui/material 5.18 Popper and Popper/BasePopper (MIT,
 * MUI team), positioned by popperCore (a port of the @popperjs/core MUI
 * used), lean: the props ezinputs passes — open, anchorEl, placement, style,
 * modifiers, children — and what Tooltip passes it (popperRef, popperOptions,
 * transition and a function child, id, className, event handlers). The same
 * DOM (`role="tooltip"`, `MuiPopper-root`), the same inline styles and
 * `data-popper-*` attributes. Not ported: `component`, `components`/`slots`,
 * `componentsProps`/`slotProps`, `container`, `disablePortal`, `keepMounted`.
 */
import * as React from 'react';
import { createPopper, type Instance, type Modifier, type Placement, type VirtualElement } from './popperCore';
import Portal from './Portal';
import { styled, useTheme } from './styles/material';
import { useDefaultProps } from './system/theming';
import { composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import { ownerDocument, useEnhancedEffect, useForkRef, useSlotProps } from './utils';

export type PopperPlacementType = Placement;

export function getPopperUtilityClass(slot: string) {
    return generateUtilityClass('MuiPopper', slot);
}

export const popperClasses = generateUtilityClasses('MuiPopper', ['root']);

type AnchorEl = Element | VirtualElement | null | undefined | (() => Element | VirtualElement | null);

export interface PopperChildrenProps {
    placement: Placement;
    TransitionProps?: { in: boolean; onEnter: () => void; onExited: () => void };
}

export interface PopperProps {
    open: boolean;
    anchorEl?: AnchorEl;
    placement?: Placement;
    modifiers?: Array<Partial<Modifier> & { name: string }>;
    style?: React.CSSProperties;
    children?: React.ReactNode | ((props: PopperChildrenProps) => React.ReactNode);
    className?: string;
}

/** What Tooltip passes a Popper on top of the public props. */
export interface PopperInternalProps extends PopperProps {
    popperRef?: React.Ref<Instance | null>;
    popperOptions?: { modifiers?: Modifier[]; [key: string]: any };
    transition?: boolean;
    [key: string]: any;
}

function flipPlacement(placement: Placement, direction: string): Placement {
    if (direction === 'ltr') return placement;
    switch (placement) {
    case 'bottom-end': return 'bottom-start';
    case 'bottom-start': return 'bottom-end';
    case 'top-end': return 'top-start';
    case 'top-start': return 'top-end';
    default: return placement;
    }
}

function resolveAnchorEl(anchorEl: AnchorEl) {
    return typeof anchorEl === 'function' ? anchorEl() : anchorEl;
}

function isHTMLElement(element: any): element is Element {
    return element.nodeType !== undefined;
}

const defaultPopperOptions = {};

const PopperTooltip = React.forwardRef<HTMLDivElement, any>(function PopperTooltip(props, forwardedRef) {
    const {
        anchorEl, children, direction, disablePortal, modifiers, open, placement: initialPlacement, popperOptions, popperRef: popperRefProp, slotProps = {},
        slots = {}, TransitionProps, ownerState: _ownerState, ...other
    } = props;
    const tooltipRef = React.useRef<HTMLDivElement | null>(null);
    const ownRef = useForkRef(tooltipRef, forwardedRef);
    const popperRef = React.useRef<Instance | null>(null);
    const handlePopperRef = useForkRef(popperRef, popperRefProp);
    const handlePopperRefRef = React.useRef(handlePopperRef);
    useEnhancedEffect(() => {
        handlePopperRefRef.current = handlePopperRef;
    }, [handlePopperRef]);
    React.useImperativeHandle(popperRefProp, () => popperRef.current, []);

    const rtlPlacement = flipPlacement(initialPlacement, direction);
    // The placement can change while open, when flip moves it.
    const [placement, setPlacement] = React.useState(rtlPlacement);
    const [resolvedAnchorElement, setResolvedAnchorElement] = React.useState(resolveAnchorEl(anchorEl));

    React.useEffect(() => {
        if (popperRef.current) popperRef.current.forceUpdate();
    });

    React.useEffect(() => {
        // The anchor is resolved after mount, as in MUI.
        if (anchorEl) setResolvedAnchorElement(resolveAnchorEl(anchorEl));
    }, [anchorEl]);

    useEnhancedEffect(() => {
        if (!resolvedAnchorElement || !open) return undefined;
        const handlePopperUpdate = (data: { placement: Placement }) => {
            setPlacement(data.placement);
        };
        let popperModifiers: Modifier[] = [
            { name: 'preventOverflow', options: { altBoundary: disablePortal } },
            { name: 'flip', options: { altBoundary: disablePortal } },
            { name: 'onUpdate', enabled: true, phase: 'afterWrite', fn: ({ state }) => { handlePopperUpdate(state); } },
        ];
        if (modifiers != null) popperModifiers = popperModifiers.concat(modifiers);
        if (popperOptions && popperOptions.modifiers != null) popperModifiers = popperModifiers.concat(popperOptions.modifiers);
        const popper = createPopper(resolvedAnchorElement, tooltipRef.current as HTMLElement, { placement: rtlPlacement, ...popperOptions, modifiers: popperModifiers });
        handlePopperRefRef.current?.(popper);
        return () => {
            popper.destroy();
            handlePopperRefRef.current?.(null);
        };
    }, [resolvedAnchorElement, disablePortal, modifiers, open, popperOptions, rtlPlacement]);

    const childProps: PopperChildrenProps = { placement };
    if (TransitionProps !== null) childProps.TransitionProps = TransitionProps;
    const classes = composeClasses({ root: ['root'] }, getPopperUtilityClass, props.classes);
    const Root = slots.root ?? 'div';
    const rootProps = useSlotProps({
        elementType: Root,
        externalSlotProps: slotProps.root,
        externalForwardedProps: other,
        additionalProps: { role: 'tooltip', ref: ownRef },
        ownerState: props,
        className: classes.root,
    });
    return <Root {...rootProps}>{typeof children === 'function' ? children(childProps) : children}</Root>;
});

const BasePopper = React.forwardRef<HTMLDivElement, any>(function Popper(props, forwardedRef) {
    const {
        anchorEl, children, container: containerProp, direction = 'ltr', disablePortal = false, keepMounted = false, modifiers, open, placement = 'bottom',
        popperOptions = defaultPopperOptions, popperRef, style, transition = false, slotProps = {}, slots = {}, ...other
    } = props;
    const [exited, setExited] = React.useState(true);
    const handleEnter = () => {
        setExited(false);
    };
    const handleExited = () => {
        setExited(true);
    };
    if (!keepMounted && !open && (!transition || exited)) return null;
    // A container defaults to the anchor's document body, so it lives in the same frame.
    let container;
    if (containerProp) {
        container = containerProp;
    } else if (anchorEl) {
        const resolvedAnchorEl = resolveAnchorEl(anchorEl);
        container = resolvedAnchorEl && isHTMLElement(resolvedAnchorEl) ? ownerDocument(resolvedAnchorEl).body : ownerDocument(null).body;
    }
    const display = !open && keepMounted && (!transition || exited) ? 'none' : undefined;
    const transitionProps = transition ? { in: open, onEnter: handleEnter, onExited: handleExited } : undefined;
    return (
        <Portal disablePortal={disablePortal} container={container}>
            <PopperTooltip
                anchorEl={anchorEl}
                direction={direction}
                disablePortal={disablePortal}
                modifiers={modifiers}
                ref={forwardedRef}
                open={transition ? !exited : open}
                placement={placement}
                popperOptions={popperOptions}
                popperRef={popperRef}
                slotProps={slotProps}
                slots={slots}
                {...other}
                style={{ position: 'fixed', top: 0, left: 0, display, ...style }}
                TransitionProps={transitionProps}
            >
                {children}
            </PopperTooltip>
        </Portal>
    );
});

const PopperRoot = styled(BasePopper, {
    name: 'MuiPopper',
    slot: 'Root',
    overridesResolver: (_props, styles) => styles.root,
})({});

/** The component, typed with the props Tooltip passes it too. */
export const PopperBase = React.forwardRef<HTMLDivElement, PopperInternalProps>(function Popper(inProps, ref) {
    const theme = useTheme<any>();
    const props = useDefaultProps({ props: inProps, name: 'MuiPopper' });
    const {
        anchorEl, component, components, componentsProps, container, disablePortal, keepMounted, modifiers, open, placement, popperOptions, popperRef,
        transition, slots, slotProps, ...other
    } = props;
    const RootComponent = slots?.root ?? components?.Root;
    const otherProps = { anchorEl, container, disablePortal, keepMounted, modifiers, open, placement, popperOptions, popperRef, transition, ...other };
    return <PopperRoot as={component} direction={theme?.direction} slots={{ root: RootComponent }} slotProps={slotProps ?? componentsProps} {...otherProps} ref={ref} />;
});

const Popper = PopperBase as React.ForwardRefExoticComponent<PopperProps & React.RefAttributes<HTMLDivElement>>;

export default Popper;
