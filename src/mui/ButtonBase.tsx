'use client';
/**
 * ButtonBase, with its touch ripple. Ported from @mui/material 5.18
 * ButtonBase, TouchRipple and Ripple (MIT, MUI team): the same element
 * choice (button, link or role="button"), keyboard handling, focus-visible
 * state, ripple timing, classes and styles. Every clickable control builds on
 * it — Button, IconButton, Chip, ListItemButton, MenuItem and more.
 */
import * as React from 'react';
import { keyframes } from './engine/serialize';
import { styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import { TransitionGroup } from './transitions/TransitionGroup';
import { useEventCallback, useForkRef, useIsFocusVisible, useTimeout } from './utils';
import { ENTER_KEYFRAME, EXIT_KEYFRAME, PULSATE_KEYFRAME, RIPPLE_STYLES } from './ButtonBase.templates';
import type { ButtonProps, StyledComponent } from './types';

export function getButtonBaseUtilityClass(slot: string) {
    return generateUtilityClass('MuiButtonBase', slot);
}
export const buttonBaseClasses = generateUtilityClasses('MuiButtonBase', ['root', 'disabled', 'focusVisible']);

export function getTouchRippleUtilityClass(slot: string) {
    return generateUtilityClass('MuiTouchRipple', slot);
}
export const touchRippleClasses = generateUtilityClasses('MuiTouchRipple', ['root', 'ripple', 'rippleVisible', 'ripplePulsate', 'child', 'childLeaving', 'childPulsate']);

// ---------------------------------------------------------------- Ripple

function Ripple(props: any) {
    const { className, classes, pulsate = false, rippleX, rippleY, rippleSize, in: inProp, onExited, timeout } = props;
    const [leaving, setLeaving] = React.useState(false);
    const rippleClassName = clsx(className, classes.ripple, classes.rippleVisible, pulsate && classes.ripplePulsate);
    const rippleStyles = { width: rippleSize, height: rippleSize, top: -(rippleSize / 2) + rippleY, left: -(rippleSize / 2) + rippleX };
    const childClassName = clsx(classes.child, leaving && classes.childLeaving, pulsate && classes.childPulsate);
    if (!inProp && !leaving) setLeaving(true);
    React.useEffect(() => {
        if (!inProp && onExited != null) {
            const timeoutId = setTimeout(onExited, timeout);
            return () => {
                clearTimeout(timeoutId);
            };
        }
        return undefined;
    }, [onExited, inProp, timeout]);
    return (
        <span className={rippleClassName} style={rippleStyles}>
            <span className={childClassName} />
        </span>
    );
}

// ---------------------------------------------------------------- TouchRipple

const DURATION = 550;
export const DELAY_RIPPLE = 80;

const enterKeyframe = keyframes(ENTER_KEYFRAME);
const exitKeyframe = keyframes(EXIT_KEYFRAME);
const pulsateKeyframe = keyframes(PULSATE_KEYFRAME);

export const TouchRippleRoot = styled('span', { name: 'MuiTouchRipple', slot: 'Root' })({
    overflow: 'hidden',
    pointerEvents: 'none',
    position: 'absolute',
    zIndex: 0,
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderRadius: 'inherit',
});

export const TouchRippleRipple = styled(Ripple, { name: 'MuiTouchRipple', slot: 'Ripple' })(
    RIPPLE_STYLES,
    touchRippleClasses.rippleVisible,
    enterKeyframe,
    DURATION,
    ({ theme }: any) => theme.transitions.easing.easeInOut,
    touchRippleClasses.ripplePulsate,
    ({ theme }: any) => theme.transitions.duration.shorter,
    touchRippleClasses.child,
    touchRippleClasses.childLeaving,
    exitKeyframe,
    DURATION,
    ({ theme }: any) => theme.transitions.easing.easeInOut,
    touchRippleClasses.childPulsate,
    pulsateKeyframe,
    ({ theme }: any) => theme.transitions.easing.easeInOut,
);

export interface TouchRippleActions {
    start: (event?: any, options?: { pulsate?: boolean; center?: boolean; fakeElement?: boolean }, cb?: () => void) => void;
    pulsate: (event?: any) => void;
    stop: (event?: any, cb?: () => void) => void;
}

export const TouchRipple = React.forwardRef<TouchRippleActions, any>(function TouchRipple(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiTouchRipple' });
    const { center: centerProp = false, classes = {}, className, ...other } = props;
    const [ripples, setRipples] = React.useState<React.ReactElement[]>([]);
    const nextKey = React.useRef(0);
    const rippleCallback = React.useRef<(() => void) | null>(null);
    React.useEffect(() => {
        if (rippleCallback.current) {
            rippleCallback.current();
            rippleCallback.current = null;
        }
    }, [ripples]);
    const ignoringMouseDown = React.useRef(false);
    const startTimer = useTimeout();
    const startTimerCommit = React.useRef<(() => void) | null>(null);
    const container = React.useRef<HTMLElement | null>(null);

    const startCommit = React.useCallback((params: any) => {
        const { pulsate, rippleX, rippleY, rippleSize, cb } = params;
        setRipples((oldRipples) => [
            ...oldRipples,
            <TouchRippleRipple
                key={nextKey.current}
                classes={{
                    ripple: clsx(classes.ripple, touchRippleClasses.ripple),
                    rippleVisible: clsx(classes.rippleVisible, touchRippleClasses.rippleVisible),
                    ripplePulsate: clsx(classes.ripplePulsate, touchRippleClasses.ripplePulsate),
                    child: clsx(classes.child, touchRippleClasses.child),
                    childLeaving: clsx(classes.childLeaving, touchRippleClasses.childLeaving),
                    childPulsate: clsx(classes.childPulsate, touchRippleClasses.childPulsate),
                }}
                timeout={DURATION}
                pulsate={pulsate}
                rippleX={rippleX}
                rippleY={rippleY}
                rippleSize={rippleSize}
            />,
        ]);
        nextKey.current += 1;
        rippleCallback.current = cb;
    }, [classes]);

    const start = React.useCallback((event: any = {}, options: any = {}, cb: () => void = () => {}) => {
        const { pulsate = false, center = centerProp || options.pulsate, fakeElement = false } = options;
        if (event?.type === 'mousedown' && ignoringMouseDown.current) {
            ignoringMouseDown.current = false;
            return;
        }
        if (event?.type === 'touchstart') ignoringMouseDown.current = true;
        const element = fakeElement ? null : container.current;
        const rect = element ? element.getBoundingClientRect() : { width: 0, height: 0, left: 0, top: 0 };
        let rippleX: number;
        let rippleY: number;
        let rippleSize: number;
        if (center || event === undefined || (event.clientX === 0 && event.clientY === 0) || (!event.clientX && !event.touches)) {
            rippleX = Math.round(rect.width / 2);
            rippleY = Math.round(rect.height / 2);
        } else {
            const { clientX, clientY } = event.touches && event.touches.length > 0 ? event.touches[0] : event;
            rippleX = Math.round(clientX - rect.left);
            rippleY = Math.round(clientY - rect.top);
        }
        if (center) {
            rippleSize = Math.sqrt((2 * rect.width ** 2 + rect.height ** 2) / 3);
            if (rippleSize % 2 === 0) rippleSize += 1;
        } else {
            const sizeX = Math.max(Math.abs((element ? element.clientWidth : 0) - rippleX), rippleX) * 2 + 2;
            const sizeY = Math.max(Math.abs((element ? element.clientHeight : 0) - rippleY), rippleY) * 2 + 2;
            rippleSize = Math.sqrt(sizeX ** 2 + sizeY ** 2);
        }
        if (event?.touches) {
            // Touch: wait a moment, so a scroll doesn't flash a ripple.
            if (startTimerCommit.current === null) {
                startTimerCommit.current = () => {
                    startCommit({ pulsate, rippleX, rippleY, rippleSize, cb });
                };
                startTimer.start(DELAY_RIPPLE, () => {
                    if (startTimerCommit.current) {
                        startTimerCommit.current();
                        startTimerCommit.current = null;
                    }
                });
            }
        } else {
            startCommit({ pulsate, rippleX, rippleY, rippleSize, cb });
        }
    }, [centerProp, startCommit, startTimer]);

    const pulsate = React.useCallback(() => {
        start({}, { pulsate: true });
    }, [start]);

    const stop = React.useCallback((event?: any, cb?: () => void) => {
        startTimer.clear();
        if (event?.type === 'touchend' && startTimerCommit.current) {
            startTimerCommit.current();
            startTimerCommit.current = null;
            startTimer.start(0, () => {
                stop(event, cb);
            });
            return;
        }
        startTimerCommit.current = null;
        setRipples((oldRipples) => (oldRipples.length > 0 ? oldRipples.slice(1) : oldRipples));
        rippleCallback.current = cb ?? null;
    }, [startTimer]);

    React.useImperativeHandle(ref, () => ({ pulsate, start, stop }), [pulsate, start, stop]);

    return (
        <TouchRippleRoot className={clsx(touchRippleClasses.root, classes.root, className)} ref={container} {...other}>
            <TransitionGroup component={null} exit>
                {ripples}
            </TransitionGroup>
        </TouchRippleRoot>
    );
});

// ---------------------------------------------------------------- ButtonBase

export const ButtonBaseRoot = styled('button', { name: 'MuiButtonBase', slot: 'Root', overridesResolver: (_props, styles) => styles.root })({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    boxSizing: 'border-box',
    WebkitTapHighlightColor: 'transparent',
    backgroundColor: 'transparent',
    outline: 0,
    border: 0,
    margin: 0,
    borderRadius: 0,
    padding: 0,
    cursor: 'pointer',
    userSelect: 'none',
    verticalAlign: 'middle',
    MozAppearance: 'none',
    WebkitAppearance: 'none',
    textDecoration: 'none',
    color: 'inherit',
    '&::-moz-focus-inner': { borderStyle: 'none' },
    [`&.${buttonBaseClasses.disabled}`]: { pointerEvents: 'none', cursor: 'default' },
    '@media print': { colorAdjust: 'exact' },
});

export type ButtonBaseProps = ButtonProps;

const ButtonBase = React.forwardRef<any, ButtonBaseProps>(function ButtonBase(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiButtonBase' });
    const {
        action,
        centerRipple = false,
        children,
        className,
        component = 'button',
        disabled = false,
        disableRipple = false,
        disableTouchRipple = false,
        focusRipple = false,
        focusVisibleClassName,
        LinkComponent = 'a',
        onBlur,
        onClick,
        onContextMenu,
        onDragLeave,
        onFocus,
        onFocusVisible,
        onKeyDown,
        onKeyUp,
        onMouseDown,
        onMouseLeave,
        onMouseUp,
        onTouchEnd,
        onTouchMove,
        onTouchStart,
        tabIndex = 0,
        TouchRippleProps,
        touchRippleRef,
        type,
        ...other
    } = props;
    const buttonRef = React.useRef<any>(null);
    const rippleRef = React.useRef<TouchRippleActions | null>(null);
    const handleRippleRef = useForkRef(rippleRef, touchRippleRef);
    const { isFocusVisibleRef, onFocus: handleFocusVisible, onBlur: handleBlurVisible, ref: focusVisibleRef } = useIsFocusVisible();
    const [focusVisible, setFocusVisible] = React.useState(false);
    if (disabled && focusVisible) setFocusVisible(false);

    React.useImperativeHandle(action, () => ({
        focusVisible: () => {
            setFocusVisible(true);
            buttonRef.current.focus();
        },
    }), []);

    const [mountedState, setMountedState] = React.useState(false);
    React.useEffect(() => {
        setMountedState(true);
    }, []);
    const enableTouchRipple = mountedState && !disableRipple && !disabled;

    React.useEffect(() => {
        if (focusVisible && focusRipple && !disableRipple && mountedState) rippleRef.current!.pulsate();
    }, [disableRipple, focusRipple, focusVisible, mountedState]);

    // MUI's own name; it calls a hook, once per handler, in a fixed order.
    function useRippleHandler(rippleAction: 'start' | 'stop', eventCallback: ((event: any) => void) | undefined, skipRippleAction = disableTouchRipple) {
        return useEventCallback((event: any) => {
            if (eventCallback) eventCallback(event);
            const ignore = skipRippleAction;
            if (!ignore && rippleRef.current) rippleRef.current[rippleAction](event);
            return true;
        });
    }

    const handleMouseDown = useRippleHandler('start', onMouseDown);
    const handleContextMenu = useRippleHandler('stop', onContextMenu);
    const handleDragLeave = useRippleHandler('stop', onDragLeave);
    const handleMouseUp = useRippleHandler('stop', onMouseUp);
    const handleMouseLeave = useRippleHandler('stop', (event) => {
        if (focusVisible) event.preventDefault();
        if (onMouseLeave) onMouseLeave(event);
    });
    const handleTouchStart = useRippleHandler('start', onTouchStart);
    const handleTouchEnd = useRippleHandler('stop', onTouchEnd);
    const handleTouchMove = useRippleHandler('stop', onTouchMove);
    const handleBlur = useRippleHandler('stop', (event) => {
        handleBlurVisible();
        if (isFocusVisibleRef.current === false) setFocusVisible(false);
        if (onBlur) onBlur(event);
    }, false);

    const handleFocus = useEventCallback((event: any) => {
        if (!buttonRef.current) buttonRef.current = event.currentTarget;
        handleFocusVisible(event);
        if (isFocusVisibleRef.current === true) {
            setFocusVisible(true);
            if (onFocusVisible) onFocusVisible(event);
        }
        if (onFocus) onFocus(event);
    });

    const isNonNativeButton = () => {
        const button = buttonRef.current;
        return component && component !== 'button' && !(button.tagName === 'A' && button.href);
    };

    const keydownRef = React.useRef(false);
    const handleKeyDown = useEventCallback((event: any) => {
        if (focusRipple && !keydownRef.current && focusVisible && rippleRef.current && event.key === ' ') {
            keydownRef.current = true;
            rippleRef.current.stop(event, () => {
                rippleRef.current!.start(event);
            });
        }
        if (event.target === event.currentTarget && isNonNativeButton() && event.key === ' ') event.preventDefault();
        if (onKeyDown) onKeyDown(event);
        if (event.target === event.currentTarget && isNonNativeButton() && event.key === 'Enter' && !disabled) {
            event.preventDefault();
            if (onClick) onClick(event);
        }
    });

    const handleKeyUp = useEventCallback((event: any) => {
        if (focusRipple && event.key === ' ' && rippleRef.current && focusVisible && !event.defaultPrevented) {
            keydownRef.current = false;
            rippleRef.current.stop(event, () => {
                rippleRef.current!.pulsate(event);
            });
        }
        if (onKeyUp) onKeyUp(event);
        if (onClick && event.target === event.currentTarget && isNonNativeButton() && event.key === ' ' && !event.defaultPrevented) onClick(event);
    });

    let ComponentProp = component;
    if (ComponentProp === 'button' && (other.href || other.to)) ComponentProp = LinkComponent;
    const buttonProps: Record<string, any> = {};
    if (ComponentProp === 'button') {
        buttonProps.type = type === undefined ? 'button' : type;
        buttonProps.disabled = disabled;
    } else {
        if (!other.href && !other.to) buttonProps.role = 'button';
        if (disabled) buttonProps['aria-disabled'] = disabled;
    }

    const handleRef = useForkRef(ref, focusVisibleRef, buttonRef);

    const ownerState = { ...props, centerRipple, component, disabled, disableRipple, disableTouchRipple, focusRipple, tabIndex, focusVisible };
    const classes = composeClasses({ root: ['root', disabled && 'disabled', focusVisible && 'focusVisible'] }, getButtonBaseUtilityClass, props.classes);
    if (focusVisible && focusVisibleClassName) classes.root += ` ${focusVisibleClassName}`;

    return (
        <ButtonBaseRoot
            as={ComponentProp}
            className={clsx(classes.root, className)}
            ownerState={ownerState}
            onBlur={handleBlur}
            onClick={onClick}
            onContextMenu={handleContextMenu}
            onFocus={handleFocus}
            onKeyDown={handleKeyDown}
            onKeyUp={handleKeyUp}
            onMouseDown={handleMouseDown}
            onMouseLeave={handleMouseLeave}
            onMouseUp={handleMouseUp}
            onDragLeave={handleDragLeave}
            onTouchEnd={handleTouchEnd}
            onTouchMove={handleTouchMove}
            onTouchStart={handleTouchStart}
            ref={handleRef}
            tabIndex={disabled ? -1 : tabIndex}
            type={type}
            {...buttonProps}
            {...other}
        >
            {children}
            {enableTouchRipple ? <TouchRipple ref={handleRippleRef} center={centerRipple} {...TouchRippleProps} /> : null}
        </ButtonBaseRoot>
    );
}) as any as StyledComponent<ButtonBaseProps>;

export default ButtonBase;
