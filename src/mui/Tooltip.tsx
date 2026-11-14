'use client';
/**
 * Tooltip. Ported from @mui/material 5.18 Tooltip (MIT, MUI team), lean: the
 * props ezinputs passes — title, placement, arrow, enterDelay,
 * disableHoverListener, componentsProps.tooltip — with MUI's DOM, classes and
 * CSS. It opens on hover (after enterDelay, or enterNextDelay right after
 * another closed), keyboard focus and a long touch, closes on leave, blur
 * and Escape, labels its child, and is placed by Popper with the arrow
 * modifier, growing in. Not ported: `open`/`onOpen`/`onClose` (controlled),
 * `describeChild`, `followCursor`, `disableInteractive`, `disableFocusListener`,
 * `disableTouchListener`, `enterNextDelay`, `enterTouchDelay`, `leaveDelay`,
 * `leaveTouchDelay`, `id`, `PopperProps`, `PopperComponent`,
 * `TransitionComponent`/`TransitionProps`, `slots`/`components`, `slotProps`,
 * componentsProps other than `tooltip`.
 */
import * as React from 'react';
import { alpha } from '../color';
import { PopperBase } from './Popper';
import type { Placement } from './popperCore';
import { styled, useTheme } from './styles/material';
import { useDefaultProps } from './system/theming';
import { capitalize, clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import { Grow } from './transitions';
import { appendOwnerState, getReactElementRef, Timeout, useControlled, useEventCallback, useForkRef, useId, useIsFocusVisible, useRtl, useTimeout } from './utils';

export function getTooltipUtilityClass(slot: string) {
    return generateUtilityClass('MuiTooltip', slot);
}

export const tooltipClasses = generateUtilityClasses('MuiTooltip', [
    'popper', 'popperInteractive', 'popperArrow', 'popperClose', 'tooltip', 'tooltipArrow', 'touch', 'tooltipPlacementLeft', 'tooltipPlacementRight',
    'tooltipPlacementTop', 'tooltipPlacementBottom', 'arrow',
]);

export interface TooltipProps {
    title: React.ReactNode;
    children: React.ReactElement<any>;
    placement?: Placement;
    arrow?: boolean;
    enterDelay?: number;
    disableHoverListener?: boolean;
    componentsProps?: { tooltip?: Record<string, any> };
}

function round(value: number) {
    return Math.round(value * 1e5) / 1e5;
}

const TooltipPopper = styled(PopperBase, {
    name: 'MuiTooltip',
    slot: 'Popper',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [styles.popper, !ownerState.disableInteractive && styles.popperInteractive, ownerState.arrow && styles.popperArrow, !ownerState.open && styles.popperClose];
    },
})(({ theme, ownerState, open }: any) => ({
    zIndex: (theme.vars || theme).zIndex.tooltip,
    pointerEvents: 'none',
    ...(!ownerState.disableInteractive && { pointerEvents: 'auto' }),
    ...(!open && { pointerEvents: 'none' }),
    ...(ownerState.arrow && {
        [`&[data-popper-placement*="bottom"] .${tooltipClasses.arrow}`]: {
            top: 0,
            marginTop: '-0.71em',
            '&::before': {
                transformOrigin: '0 100%',
            },
        },
        [`&[data-popper-placement*="top"] .${tooltipClasses.arrow}`]: {
            bottom: 0,
            marginBottom: '-0.71em',
            '&::before': {
                transformOrigin: '100% 0',
            },
        },
        [`&[data-popper-placement*="right"] .${tooltipClasses.arrow}`]: {
            ...(!ownerState.isRtl ? { left: 0, marginLeft: '-0.71em' } : { right: 0, marginRight: '-0.71em' }),
            height: '1em',
            width: '0.71em',
            '&::before': {
                transformOrigin: '100% 100%',
            },
        },
        [`&[data-popper-placement*="left"] .${tooltipClasses.arrow}`]: {
            ...(!ownerState.isRtl ? { right: 0, marginRight: '-0.71em' } : { left: 0, marginLeft: '-0.71em' }),
            height: '1em',
            width: '0.71em',
            '&::before': {
                transformOrigin: '0 0',
            },
        },
    }),
}));

const TooltipTooltip = styled('div', {
    name: 'MuiTooltip',
    slot: 'Tooltip',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [styles.tooltip, ownerState.touch && styles.touch, ownerState.arrow && styles.tooltipArrow, styles[`tooltipPlacement${capitalize(ownerState.placement.split('-')[0])}`]];
    },
})(({ theme, ownerState }: any) => ({
    backgroundColor: theme.vars ? theme.vars.palette.Tooltip.bg : alpha(theme.palette.grey[700], 0.92),
    borderRadius: (theme.vars || theme).shape.borderRadius,
    color: (theme.vars || theme).palette.common.white,
    fontFamily: theme.typography.fontFamily,
    padding: '4px 8px',
    fontSize: theme.typography.pxToRem(11),
    maxWidth: 300,
    margin: 2,
    wordWrap: 'break-word',
    fontWeight: theme.typography.fontWeightMedium,
    ...(ownerState.arrow && { position: 'relative', margin: 0 }),
    ...(ownerState.touch && {
        padding: '8px 16px',
        fontSize: theme.typography.pxToRem(14),
        lineHeight: `${round(16 / 14)}em`,
        fontWeight: theme.typography.fontWeightRegular,
    }),
    [`.${tooltipClasses.popper}[data-popper-placement*="left"] &`]: {
        transformOrigin: 'right center',
        ...(!ownerState.isRtl
            ? { marginRight: '14px', ...(ownerState.touch && { marginRight: '24px' }) }
            : { marginLeft: '14px', ...(ownerState.touch && { marginLeft: '24px' }) }),
    },
    [`.${tooltipClasses.popper}[data-popper-placement*="right"] &`]: {
        transformOrigin: 'left center',
        ...(!ownerState.isRtl
            ? { marginLeft: '14px', ...(ownerState.touch && { marginLeft: '24px' }) }
            : { marginRight: '14px', ...(ownerState.touch && { marginRight: '24px' }) }),
    },
    [`.${tooltipClasses.popper}[data-popper-placement*="top"] &`]: {
        transformOrigin: 'center bottom',
        marginBottom: '14px',
        ...(ownerState.touch && { marginBottom: '24px' }),
    },
    [`.${tooltipClasses.popper}[data-popper-placement*="bottom"] &`]: {
        transformOrigin: 'center top',
        marginTop: '14px',
        ...(ownerState.touch && { marginTop: '24px' }),
    },
}));

const TooltipArrow = styled('span', {
    name: 'MuiTooltip',
    slot: 'Arrow',
    overridesResolver: (_props, styles) => styles.arrow,
})(({ theme }: any) => ({
    overflow: 'hidden',
    position: 'absolute',
    width: '1em',
    height: '0.71em' /* = width / sqrt(2) = (length of the hypotenuse) */,
    boxSizing: 'border-box',
    color: theme.vars ? theme.vars.palette.Tooltip.bg : alpha(theme.palette.grey[700], 0.9),
    '&::before': {
        content: '""',
        margin: 'auto',
        display: 'block',
        width: '100%',
        height: '100%',
        backgroundColor: 'currentColor',
        transform: 'rotate(45deg)',
    },
}));

// Shared across tooltips: right after one closes, the next opens with enterNextDelay.
let hystersisOpen = false;
const hystersisTimer = new Timeout();

/** Clears the shared state between tests, as MUI's testReset does. */
export function testReset() {
    hystersisOpen = false;
    hystersisTimer.clear();
}

function composeEventHandler(handler: (...args: any[]) => void, eventHandler?: (...args: any[]) => void) {
    return (event: any, ...params: any[]) => {
        if (eventHandler) eventHandler(event, ...params);
        handler(event, ...params);
    };
}

const Tooltip = React.forwardRef<HTMLElement, TooltipProps>(function Tooltip(inProps, ref) {
    const props: Record<string, any> = useDefaultProps({ props: inProps as TooltipProps & Record<string, any>, name: 'MuiTooltip' });
    const {
        arrow = false, children: childrenProp, classes: classesProp, components: _components, componentsProps = {} as Record<string, any>, disableHoverListener = false, enterDelay = 100,
        placement = 'bottom', title, ...other
    } = props;
    const describeChild = false;
    const disableFocusListener = false;
    const disableInteractiveProp = false;
    const disableTouchListener = false;
    const enterNextDelay = 0;
    const enterTouchDelay = 700;
    const followCursor = false;
    const leaveDelay = 0;
    const leaveTouchDelay = 1500;
    // A non-element child is wrapped in a span, so it can take a ref and events.
    const children = React.isValidElement(childrenProp) ? childrenProp : <span>{childrenProp}</span>;
    const theme = useTheme<any>();
    const isRtl = useRtl();
    const [childNode, setChildNode] = React.useState<HTMLElement | undefined>();
    const [arrowRef, setArrowRef] = React.useState<HTMLElement | null>(null);
    const ignoreNonTouchEvents = React.useRef(false);
    const disableInteractive = disableInteractiveProp || followCursor;
    const closeTimer = useTimeout();
    const enterTimer = useTimeout();
    const leaveTimer = useTimeout();
    const touchTimer = useTimeout();
    const [openState, setOpenState] = useControlled({ controlled: undefined, default: false, name: 'Tooltip', state: 'open' });
    let open = openState;
    const id = useId(undefined);
    const prevUserSelect = React.useRef<string | undefined>(undefined);

    const stopTouchInteraction = useEventCallback(() => {
        if (prevUserSelect.current !== undefined) {
            (document.body.style as any).WebkitUserSelect = prevUserSelect.current;
            prevUserSelect.current = undefined;
        }
        touchTimer.clear();
    });
    React.useEffect(() => stopTouchInteraction, [stopTouchInteraction]);

    const handleOpen = () => {
        hystersisTimer.clear();
        hystersisOpen = true;
        // The mouseover event will trigger for every nested element in the tooltip.
        // We can skip rerendering when the tooltip is already open.
        setOpenState(true);
    };
    const handleClose = useEventCallback((_event?: any) => {
        hystersisTimer.start(800 + leaveDelay, () => {
            hystersisOpen = false;
        });
        setOpenState(false);
        closeTimer.start(theme.transitions.duration.shortest, () => {
            ignoreNonTouchEvents.current = false;
        });
    });
    const handleMouseOver = (event: any) => {
        if (ignoreNonTouchEvents.current && event.type !== 'touchstart') return;
        // Remove the title ahead of time; we don't want the native tooltip too.
        if (childNode) childNode.removeAttribute('title');
        enterTimer.clear();
        leaveTimer.clear();
        if (enterDelay || (hystersisOpen && enterNextDelay)) {
            enterTimer.start(hystersisOpen ? enterNextDelay : enterDelay, () => {
                handleOpen();
            });
        } else {
            handleOpen();
        }
    };
    const handleMouseLeave = (event: any) => {
        enterTimer.clear();
        leaveTimer.start(leaveDelay, () => {
            handleClose(event);
        });
    };

    const { isFocusVisibleRef, onBlur: handleBlurVisible, onFocus: handleFocusVisible, ref: focusVisibleRef } = useIsFocusVisible();
    // We don't necessarily care about the focusVisible state (which is safe to access via ref anyway).
    // We just need to re-render the Tooltip if the focus-visible state changes.
    const [, setChildIsFocusVisible] = React.useState(false);
    const handleBlur = (event: any) => {
        handleBlurVisible();
        if (isFocusVisibleRef.current === false) {
            setChildIsFocusVisible(false);
            handleMouseLeave(event);
        }
    };
    const handleFocus = (event: any) => {
        // Workaround for https://github.com/facebook/react/issues/7769
        // The autoFocus of React might trigger the event before the componentDidMount.
        // We need to account for this eventuality.
        if (!childNode) setChildNode(event.currentTarget);
        handleFocusVisible(event);
        if (isFocusVisibleRef.current === true) {
            setChildIsFocusVisible(true);
            handleMouseOver(event);
        }
    };
    const detectTouchStart = (event: any) => {
        ignoreNonTouchEvents.current = true;
        const childrenProps = children.props as any;
        if (childrenProps.onTouchStart) childrenProps.onTouchStart(event);
    };
    const handleTouchStart = (event: any) => {
        detectTouchStart(event);
        leaveTimer.clear();
        closeTimer.clear();
        stopTouchInteraction();
        prevUserSelect.current = (document.body.style as any).WebkitUserSelect;
        // Prevent iOS text selection on long-tap.
        (document.body.style as any).WebkitUserSelect = 'none';
        touchTimer.start(enterTouchDelay, () => {
            (document.body.style as any).WebkitUserSelect = prevUserSelect.current;
            handleMouseOver(event);
        });
    };
    const handleTouchEnd = (event: any) => {
        if ((children.props as any).onTouchEnd) (children.props as any).onTouchEnd(event);
        stopTouchInteraction();
        leaveTimer.start(leaveTouchDelay, () => {
            handleClose(event);
        });
    };

    React.useEffect(() => {
        if (!open) return undefined;
        function handleKeyDown(nativeEvent: KeyboardEvent) {
            // IE11, Edge (prior to using Bink?) use 'Esc'
            if (nativeEvent.key === 'Escape' || nativeEvent.key === 'Esc') handleClose(nativeEvent);
        }
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [handleClose, open]);

    const handleRef = useForkRef(getReactElementRef(children), focusVisibleRef, setChildNode as any, ref);

    // There is no point in displaying an empty tooltip.
    // So we exclude all falsy values, except 0, which is valid.
    if (!title && title !== 0) open = false;

    const popperRef = React.useRef<any>(undefined);

    const nameOrDescProps: Record<string, any> = {};
    const titleIsString = typeof title === 'string';
    if (describeChild) {
        nameOrDescProps.title = !open && titleIsString && !disableHoverListener ? title : null;
        nameOrDescProps['aria-describedby'] = open ? id : null;
    } else {
        nameOrDescProps['aria-label'] = titleIsString ? title : null;
        nameOrDescProps['aria-labelledby'] = open && !titleIsString ? id : null;
    }

    const childrenProps: Record<string, any> = {
        ...nameOrDescProps,
        ...other,
        ...(children.props as any),
        className: clsx(other.className, (children.props as any).className),
        onTouchStart: detectTouchStart,
        ref: handleRef,
    };
    if (process.env.NODE_ENV !== 'production') childrenProps['data-mui-internal-clone-element'] = true;

    const interactiveWrapperListeners: Record<string, any> = {};
    if (!disableTouchListener) {
        childrenProps.onTouchStart = handleTouchStart;
        childrenProps.onTouchEnd = handleTouchEnd;
    }
    if (!disableHoverListener) {
        childrenProps.onMouseOver = composeEventHandler(handleMouseOver, childrenProps.onMouseOver);
        childrenProps.onMouseLeave = composeEventHandler(handleMouseLeave, childrenProps.onMouseLeave);
        if (!disableInteractive) {
            interactiveWrapperListeners.onMouseOver = handleMouseOver;
            interactiveWrapperListeners.onMouseLeave = handleMouseLeave;
        }
    }
    if (!disableFocusListener) {
        childrenProps.onFocus = composeEventHandler(handleFocus, childrenProps.onFocus);
        childrenProps.onBlur = composeEventHandler(handleBlur, childrenProps.onBlur);
        if (!disableInteractive) {
            interactiveWrapperListeners.onFocus = handleFocus;
            interactiveWrapperListeners.onBlur = handleBlur;
        }
    }

    // MUI's `PopperProps = {}` default is a new object each render, so popperOptions (and the
    // popper.js instance behind it) is rebuilt on every render; kept, so it behaves the same.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const PopperProps: Record<string, any> = {};
    const popperOptions = React.useMemo(() => {
        let tooltipModifiers: any[] = [{ name: 'arrow', enabled: Boolean(arrowRef), options: { element: arrowRef, padding: 4 } }];
        if (PopperProps.popperOptions?.modifiers) tooltipModifiers = tooltipModifiers.concat(PopperProps.popperOptions.modifiers);
        return { ...PopperProps.popperOptions, modifiers: tooltipModifiers };
    }, [arrowRef, PopperProps]);

    const ownerState = { ...props, isRtl, arrow, disableInteractive, placement, PopperComponentProp: undefined, touch: ignoreNonTouchEvents.current };
    const classes = composeClasses(
        {
            popper: ['popper', !disableInteractive && 'popperInteractive', arrow && 'popperArrow'],
            tooltip: ['tooltip', arrow && 'tooltipArrow', ownerState.touch && 'touch', `tooltipPlacement${capitalize(placement.split('-')[0])}`],
            arrow: ['arrow'],
        },
        getTooltipUtilityClass,
        classesProp,
    );
    const PopperComponent = TooltipPopper;
    const TransitionComponent = Grow;
    const TooltipComponent = TooltipTooltip;
    const ArrowComponent = TooltipArrow;
    const popperProps = appendOwnerState(PopperComponent, { ...PopperProps, ...componentsProps.popper, className: clsx(classes.popper, PopperProps?.className, componentsProps.popper?.className) }, ownerState);
    const transitionProps = appendOwnerState(TransitionComponent, { ...componentsProps.transition }, ownerState);
    const tooltipProps = appendOwnerState(TooltipComponent, { ...componentsProps.tooltip, className: clsx(classes.tooltip, componentsProps.tooltip?.className) }, ownerState);
    const tooltipArrowProps = appendOwnerState(ArrowComponent, { ...componentsProps.arrow, className: clsx(classes.arrow, componentsProps.arrow?.className) }, ownerState);

    return (
        <React.Fragment>
            {React.cloneElement(children, childrenProps)}
            <PopperComponent
                as={PopperBase}
                placement={placement}
                anchorEl={childNode}
                popperRef={popperRef}
                open={childNode ? open : false}
                id={id}
                transition
                {...interactiveWrapperListeners}
                {...popperProps}
                popperOptions={popperOptions}
            >
                {({ TransitionProps: TransitionPropsInner }: any) => (
                    <TransitionComponent timeout={theme.transitions.duration.shorter} {...TransitionPropsInner} {...transitionProps}>
                        <TooltipComponent {...tooltipProps}>
                            {title}
                            {arrow ? <ArrowComponent {...tooltipArrowProps} ref={setArrowRef} /> : null}
                        </TooltipComponent>
                    </TransitionComponent>
                )}
            </PopperComponent>
        </React.Fragment>
    );
});

export default Tooltip;
