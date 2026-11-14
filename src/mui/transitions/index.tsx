'use client';
/* eslint-disable react-hooks/refs -- the refs are read inside the enter/exit callbacks the
   Transition runs after commit, never during render; the lint can't see through the helper. */
/**
 * Fade, Grow, Collapse and Slide, with the helpers they share. Ported from
 * @mui/material 5.18 Fade, Grow, Collapse, Slide and transitions/utils (MIT,
 * MUI team): the same inline styles on the same frames, timed from the theme.
 */
import * as React from 'react';
import { styled, useTheme } from '../styles/material';
import { duration } from '../styles/createTheme';
import { useDefaultProps } from '../system/theming';
import { clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from '../system/utils';
import { debounce, getReactElementRef, ownerWindow, useForkRef, useTimeout } from '../utils';
import { Transition } from './TransitionGroup';

export { Transition, TransitionGroup, TransitionGroupContext, config as transitionConfig } from './TransitionGroup';

export const reflow = (node: HTMLElement) => node.scrollTop;

export function getTransitionProps(props: { timeout: any; easing?: any; style?: React.CSSProperties }, options: { mode: 'enter' | 'exit' }) {
    const { timeout, easing, style = {} } = props;
    return {
        duration: style.transitionDuration ?? (typeof timeout === 'number' ? timeout : timeout[options.mode] || 0),
        easing: style.transitionTimingFunction ?? (typeof easing === 'object' ? easing[options.mode] : easing),
        delay: style.transitionDelay,
    };
}

type Callback = ((node: HTMLElement, isAppearing?: boolean) => void) | undefined;

/** Transition calls back with `(isAppearing)` once given a nodeRef; MUI hands its callers the node first. */
function useNormalizedCallback(nodeRef: React.RefObject<HTMLElement | null>) {
    return (callback: Callback) => (maybeIsAppearing?: boolean) => {
        if (callback) {
            const node = nodeRef.current as HTMLElement;
            if (maybeIsAppearing === undefined) callback(node);
            else callback(node, maybeIsAppearing);
        }
    };
}

export interface TransitionComponentProps {
    addEndListener?: (node: HTMLElement, done: () => void) => void;
    appear?: boolean;
    children?: any;
    easing?: string | { enter?: string; exit?: string };
    in?: boolean;
    onEnter?: Callback;
    onEntered?: Callback;
    onEntering?: Callback;
    onExit?: Callback;
    onExited?: Callback;
    onExiting?: Callback;
    style?: React.CSSProperties;
    timeout?: any;
    TransitionComponent?: React.ElementType;
    [key: string]: any;
}

// ---------------------------------------------------------------- Fade

const fadeStyles: Record<string, React.CSSProperties> = { entering: { opacity: 1 }, entered: { opacity: 1 } };

export const Fade = React.forwardRef<any, TransitionComponentProps>(function Fade(props, ref) {
    const theme = useTheme<any>();
    const defaultTimeout = { enter: theme.transitions.duration.enteringScreen, exit: theme.transitions.duration.leavingScreen };
    const {
        addEndListener, appear = true, children, easing, in: inProp, onEnter, onEntered, onEntering, onExit, onExited, onExiting, style,
        timeout = defaultTimeout, TransitionComponent = Transition, ...other
    } = props;
    const nodeRef = React.useRef<HTMLElement | null>(null);
    const handleRef = useForkRef(nodeRef, getReactElementRef(children), ref);
    const normalized = useNormalizedCallback(nodeRef);

    const handleEnter = normalized((node, isAppearing) => {
        reflow(node);
        const transitionProps = getTransitionProps({ style, timeout, easing }, { mode: 'enter' });
        (node.style as any).webkitTransition = theme.transitions.create('opacity', transitionProps);
        node.style.transition = theme.transitions.create('opacity', transitionProps);
        if (onEnter) onEnter(node, isAppearing);
    });
    const handleExit = normalized((node) => {
        const transitionProps = getTransitionProps({ style, timeout, easing }, { mode: 'exit' });
        (node.style as any).webkitTransition = theme.transitions.create('opacity', transitionProps);
        node.style.transition = theme.transitions.create('opacity', transitionProps);
        if (onExit) onExit(node);
    });
    const handleAddEndListener = (next: () => void) => {
        if (addEndListener) addEndListener(nodeRef.current as HTMLElement, next);
    };

    return (
        <TransitionComponent
            appear={appear}
            in={inProp}
            nodeRef={nodeRef}
            onEnter={handleEnter}
            onEntered={normalized(onEntered)}
            onEntering={normalized(onEntering)}
            onExit={handleExit}
            onExited={normalized(onExited)}
            onExiting={normalized(onExiting)}
            addEndListener={handleAddEndListener}
            timeout={timeout}
            {...other}
        >
            {(state: string, childProps: Record<string, any>) => React.cloneElement(children, {
                style: { opacity: 0, visibility: state === 'exited' && !inProp ? 'hidden' : undefined, ...fadeStyles[state], ...style, ...children.props.style },
                ref: handleRef,
                ...childProps,
            })}
        </TransitionComponent>
    );
});

// ---------------------------------------------------------------- Grow

function getScale(value: number) {
    return `scale(${value}, ${value ** 2})`;
}

const growStyles: Record<string, React.CSSProperties> = {
    entering: { opacity: 1, transform: getScale(1) },
    entered: { opacity: 1, transform: 'none' },
};

// MUI kept a workaround for a Safari 15.4 transition bug; it applies only there.
const isWebKit154 = typeof navigator !== 'undefined'
    && /^((?!chrome|android).)*(safari|mobile)/i.test(navigator.userAgent)
    && /(os |version\/)15(.|_)4/i.test(navigator.userAgent);

export const Grow: React.ForwardRefExoticComponent<TransitionComponentProps & React.RefAttributes<any>> & { muiSupportAuto?: boolean } = React.forwardRef<any, TransitionComponentProps>(function Grow(props, ref) {
    const {
        addEndListener, appear = true, children, easing, in: inProp, onEnter, onEntered, onEntering, onExit, onExited, onExiting, style,
        timeout = 'auto', TransitionComponent = Transition, ...other
    } = props;
    const timer = useTimeout();
    const autoTimeout = React.useRef<number | undefined>(undefined);
    const theme = useTheme<any>();
    const nodeRef = React.useRef<HTMLElement | null>(null);
    const handleRef = useForkRef(nodeRef, getReactElementRef(children), ref);
    const normalized = useNormalizedCallback(nodeRef);

    const handleEnter = normalized((node, isAppearing) => {
        reflow(node);
        const { duration: transitionDuration, delay, easing: transitionTimingFunction } = getTransitionProps({ style, timeout, easing }, { mode: 'enter' });
        let enterDuration;
        if (timeout === 'auto') {
            enterDuration = theme.transitions.getAutoHeightDuration(node.clientHeight);
            autoTimeout.current = enterDuration;
        } else {
            enterDuration = transitionDuration;
        }
        node.style.transition = [
            theme.transitions.create('opacity', { duration: enterDuration, delay }),
            theme.transitions.create('transform', { duration: isWebKit154 ? enterDuration : enterDuration * 0.666, delay, easing: transitionTimingFunction }),
        ].join(',');
        if (onEnter) onEnter(node, isAppearing);
    });
    const handleExit = normalized((node) => {
        const { duration: transitionDuration, delay, easing: transitionTimingFunction } = getTransitionProps({ style, timeout, easing }, { mode: 'exit' });
        let exitDuration;
        if (timeout === 'auto') {
            exitDuration = theme.transitions.getAutoHeightDuration(node.clientHeight);
            autoTimeout.current = exitDuration;
        } else {
            exitDuration = transitionDuration;
        }
        node.style.transition = [
            theme.transitions.create('opacity', { duration: exitDuration, delay }),
            theme.transitions.create('transform', {
                duration: isWebKit154 ? exitDuration : exitDuration * 0.666,
                delay: isWebKit154 ? delay : delay || exitDuration * 0.333,
                easing: transitionTimingFunction,
            }),
        ].join(',');
        node.style.opacity = 0 as unknown as string;
        node.style.transform = getScale(0.75);
        if (onExit) onExit(node);
    });
    const handleAddEndListener = (next: () => void) => {
        if (timeout === 'auto') timer.start(autoTimeout.current || 0, next);
        if (addEndListener) addEndListener(nodeRef.current as HTMLElement, next);
    };

    return (
        <TransitionComponent
            appear={appear}
            in={inProp}
            nodeRef={nodeRef}
            onEnter={handleEnter}
            onEntered={normalized(onEntered)}
            onEntering={normalized(onEntering)}
            onExit={handleExit}
            onExited={normalized(onExited)}
            onExiting={normalized(onExiting)}
            addEndListener={handleAddEndListener}
            timeout={timeout === 'auto' ? null : timeout}
            {...other}
        >
            {(state: string, childProps: Record<string, any>) => React.cloneElement(children, {
                style: {
                    opacity: 0,
                    transform: getScale(0.75),
                    visibility: state === 'exited' && !inProp ? 'hidden' : undefined,
                    ...growStyles[state],
                    ...style,
                    ...children.props.style,
                },
                ref: handleRef,
                ...childProps,
            })}
        </TransitionComponent>
    );
});
Grow.muiSupportAuto = true;

// ---------------------------------------------------------------- Collapse

export function getCollapseUtilityClass(slot: string) {
    return generateUtilityClass('MuiCollapse', slot);
}

export const collapseClasses = generateUtilityClasses('MuiCollapse', ['root', 'horizontal', 'vertical', 'entered', 'hidden', 'wrapper', 'wrapperInner']);

const CollapseRoot = styled('div', {
    name: 'MuiCollapse',
    slot: 'Root',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [
            styles.root,
            styles[ownerState.orientation],
            ownerState.state === 'entered' && styles.entered,
            ownerState.state === 'exited' && !ownerState.in && ownerState.collapsedSize === '0px' && styles.hidden,
        ];
    },
})(({ theme, ownerState }: any) => ({
    height: 0,
    overflow: 'hidden',
    transition: theme.transitions.create('height'),
    ...(ownerState.orientation === 'horizontal' && { height: 'auto', width: 0, transition: theme.transitions.create('width') }),
    ...(ownerState.state === 'entered' && { height: 'auto', overflow: 'visible', ...(ownerState.orientation === 'horizontal' && { width: 'auto' }) }),
    ...(ownerState.state === 'exited' && !ownerState.in && ownerState.collapsedSize === '0px' && { visibility: 'hidden' }),
}));

const CollapseWrapper = styled('div', { name: 'MuiCollapse', slot: 'Wrapper', overridesResolver: (_props, styles) => styles.wrapper })(({ ownerState }: any) => ({
    display: 'flex',
    width: '100%',
    ...(ownerState.orientation === 'horizontal' && { width: 'auto', height: '100%' }),
}));

const CollapseWrapperInner = styled('div', { name: 'MuiCollapse', slot: 'WrapperInner', overridesResolver: (_props, styles) => styles.wrapperInner })(({ ownerState }: any) => ({
    width: '100%',
    ...(ownerState.orientation === 'horizontal' && { width: 'auto', height: '100%' }),
}));

export const Collapse: React.ForwardRefExoticComponent<TransitionComponentProps & React.RefAttributes<any>> & { muiSupportAuto?: boolean } = React.forwardRef<any, TransitionComponentProps>(function Collapse(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiCollapse' });
    const {
        addEndListener, children, className, collapsedSize: collapsedSizeProp = '0px', component, easing, in: inProp, onEnter, onEntered, onEntering,
        onExit, onExited, onExiting, orientation = 'vertical', style, timeout = duration.standard, TransitionComponent = Transition, ...other
    } = props;
    const ownerState = { ...props, orientation, collapsedSize: collapsedSizeProp };
    const classes = composeClasses(
        { root: ['root', `${orientation}`], entered: ['entered'], hidden: ['hidden'], wrapper: ['wrapper', `${orientation}`], wrapperInner: ['wrapperInner', `${orientation}`] },
        getCollapseUtilityClass,
        props.classes,
    );
    const theme = useTheme<any>();
    const timer = useTimeout();
    const wrapperRef = React.useRef<HTMLElement | null>(null);
    const autoTransitionDuration = React.useRef<number | undefined>(undefined);
    const collapsedSize = typeof collapsedSizeProp === 'number' ? `${collapsedSizeProp}px` : collapsedSizeProp;
    const isHorizontal = orientation === 'horizontal';
    const size = isHorizontal ? 'width' : 'height';
    const nodeRef = React.useRef<HTMLElement | null>(null);
    const handleRef = useForkRef(ref, nodeRef);
    const normalized = useNormalizedCallback(nodeRef);
    const getWrapperSize = () => (wrapperRef.current ? wrapperRef.current[isHorizontal ? 'clientWidth' : 'clientHeight'] : 0);

    const handleEnter = normalized((node, isAppearing) => {
        if (wrapperRef.current && isHorizontal) wrapperRef.current.style.position = 'absolute';
        node.style[size] = collapsedSize;
        if (onEnter) onEnter(node, isAppearing);
    });
    const handleEntering = normalized((node, isAppearing) => {
        const wrapperSize = getWrapperSize();
        if (wrapperRef.current && isHorizontal) wrapperRef.current.style.position = '';
        const { duration: transitionDuration, easing: transitionTimingFunction } = getTransitionProps({ style, timeout, easing }, { mode: 'enter' });
        if (timeout === 'auto') {
            const duration2 = theme.transitions.getAutoHeightDuration(wrapperSize);
            node.style.transitionDuration = `${duration2}ms`;
            autoTransitionDuration.current = duration2;
        } else {
            node.style.transitionDuration = typeof transitionDuration === 'string' ? transitionDuration : `${transitionDuration}ms`;
        }
        node.style[size] = `${wrapperSize}px`;
        node.style.transitionTimingFunction = transitionTimingFunction;
        if (onEntering) onEntering(node, isAppearing);
    });
    const handleEntered = normalized((node, isAppearing) => {
        node.style[size] = 'auto';
        if (onEntered) onEntered(node, isAppearing);
    });
    const handleExit = normalized((node) => {
        node.style[size] = `${getWrapperSize()}px`;
        if (onExit) onExit(node);
    });
    const handleExiting = normalized((node) => {
        const wrapperSize = getWrapperSize();
        const { duration: transitionDuration, easing: transitionTimingFunction } = getTransitionProps({ style, timeout, easing }, { mode: 'exit' });
        if (timeout === 'auto') {
            const duration2 = theme.transitions.getAutoHeightDuration(wrapperSize);
            node.style.transitionDuration = `${duration2}ms`;
            autoTransitionDuration.current = duration2;
        } else {
            node.style.transitionDuration = typeof transitionDuration === 'string' ? transitionDuration : `${transitionDuration}ms`;
        }
        node.style[size] = collapsedSize;
        node.style.transitionTimingFunction = transitionTimingFunction;
        if (onExiting) onExiting(node);
    });
    const handleAddEndListener = (next: () => void) => {
        if (timeout === 'auto') timer.start(autoTransitionDuration.current || 0, next);
        if (addEndListener) addEndListener(nodeRef.current as HTMLElement, next);
    };

    return (
        <TransitionComponent
            in={inProp}
            onEnter={handleEnter}
            onEntered={handleEntered}
            onEntering={handleEntering}
            onExit={handleExit}
            onExited={normalized(onExited)}
            onExiting={handleExiting}
            addEndListener={handleAddEndListener}
            nodeRef={nodeRef}
            timeout={timeout === 'auto' ? null : timeout}
            {...other}
        >
            {(state: string, childProps: Record<string, any>) => (
                <CollapseRoot
                    as={component}
                    className={clsx(classes.root, className, ({ entered: classes.entered, exited: !inProp && collapsedSize === '0px' && classes.hidden } as Record<string, any>)[state])}
                    style={{ [isHorizontal ? 'minWidth' : 'minHeight']: collapsedSize, ...style }}
                    ref={handleRef}
                    {...childProps}
                    ownerState={{ ...ownerState, state }}
                >
                    <CollapseWrapper ownerState={{ ...ownerState, state }} className={classes.wrapper} ref={wrapperRef}>
                        <CollapseWrapperInner ownerState={{ ...ownerState, state }} className={classes.wrapperInner}>
                            {children}
                        </CollapseWrapperInner>
                    </CollapseWrapper>
                </CollapseRoot>
            )}
        </TransitionComponent>
    );
});
Collapse.muiSupportAuto = true;

// ---------------------------------------------------------------- Slide

function getTranslateValue(direction: string, node: any, resolvedContainer: any) {
    const rect = node.getBoundingClientRect();
    const containerRect = resolvedContainer && resolvedContainer.getBoundingClientRect();
    const containerWindow = ownerWindow(node);
    let transform;
    if (node.fakeTransform) {
        transform = node.fakeTransform;
    } else {
        const computedStyle = containerWindow.getComputedStyle(node);
        transform = computedStyle.getPropertyValue('-webkit-transform') || computedStyle.getPropertyValue('transform');
    }
    let offsetX = 0;
    let offsetY = 0;
    if (transform && transform !== 'none' && typeof transform === 'string') {
        const transformValues = transform.split('(')[1].split(')')[0].split(',');
        offsetX = parseInt(transformValues[4], 10);
        offsetY = parseInt(transformValues[5], 10);
    }
    if (direction === 'left') {
        if (containerRect) return `translateX(${containerRect.right + offsetX - rect.left}px)`;
        return `translateX(${containerWindow.innerWidth + offsetX - rect.left}px)`;
    }
    if (direction === 'right') {
        if (containerRect) return `translateX(-${rect.right - containerRect.left - offsetX}px)`;
        return `translateX(-${rect.left + rect.width - offsetX}px)`;
    }
    if (direction === 'up') {
        if (containerRect) return `translateY(${containerRect.bottom + offsetY - rect.top}px)`;
        return `translateY(${containerWindow.innerHeight + offsetY - rect.top}px)`;
    }
    if (containerRect) return `translateY(-${rect.top - containerRect.top + rect.height - offsetY}px)`;
    return `translateY(-${rect.top + rect.height - offsetY}px)`;
}

function resolveContainer(containerPropProp: any) {
    return typeof containerPropProp === 'function' ? containerPropProp() : containerPropProp;
}

export function setTranslateValue(direction: string, node: HTMLElement, containerProp: any) {
    const resolvedContainer = resolveContainer(containerProp);
    const transform = getTranslateValue(direction, node, resolvedContainer);
    if (transform) {
        (node.style as any).webkitTransform = transform;
        node.style.transform = transform;
    }
}

export const Slide = React.forwardRef<any, TransitionComponentProps>(function Slide(props, ref) {
    const theme = useTheme<any>();
    const defaultEasing = { enter: theme.transitions.easing.easeOut, exit: theme.transitions.easing.sharp };
    const defaultTimeout = { enter: theme.transitions.duration.enteringScreen, exit: theme.transitions.duration.leavingScreen };
    const {
        addEndListener, appear = true, children, container: containerProp, direction = 'down', easing: easingProp = defaultEasing, in: inProp,
        onEnter, onEntered, onEntering, onExit, onExited, onExiting, style, timeout = defaultTimeout, TransitionComponent = Transition, ...other
    } = props;
    const childrenRef = React.useRef<HTMLElement | null>(null);
    const handleRef = useForkRef(getReactElementRef(children), childrenRef, ref);
    const normalized = useNormalizedCallback(childrenRef);

    const handleEnter = normalized((node, isAppearing) => {
        setTranslateValue(direction, node, containerProp);
        reflow(node);
        if (onEnter) onEnter(node, isAppearing);
    });
    const handleEntering = normalized((node, isAppearing) => {
        const transitionProps = getTransitionProps({ timeout, style, easing: easingProp }, { mode: 'enter' });
        (node.style as any).webkitTransition = theme.transitions.create('-webkit-transform', { ...transitionProps });
        node.style.transition = theme.transitions.create('transform', { ...transitionProps });
        (node.style as any).webkitTransform = 'none';
        node.style.transform = 'none';
        if (onEntering) onEntering(node, isAppearing);
    });
    const handleExit = normalized((node) => {
        const transitionProps = getTransitionProps({ timeout, style, easing: easingProp }, { mode: 'exit' });
        (node.style as any).webkitTransition = theme.transitions.create('-webkit-transform', transitionProps);
        node.style.transition = theme.transitions.create('transform', transitionProps);
        setTranslateValue(direction, node, containerProp);
        if (onExit) onExit(node);
    });
    const handleExited = normalized((node) => {
        (node.style as any).webkitTransition = '';
        node.style.transition = '';
        if (onExited) onExited(node);
    });
    const handleAddEndListener = (next: () => void) => {
        if (addEndListener) addEndListener(childrenRef.current as HTMLElement, next);
    };
    const updatePosition = React.useCallback(() => {
        if (childrenRef.current) setTranslateValue(direction, childrenRef.current, containerProp);
    }, [direction, containerProp]);

    React.useEffect(() => {
        if (inProp || direction === 'down' || direction === 'right') return undefined;
        const handleResize = debounce(() => {
            if (childrenRef.current) setTranslateValue(direction, childrenRef.current, containerProp);
        });
        const containerWindow = ownerWindow(childrenRef.current);
        containerWindow.addEventListener('resize', handleResize);
        return () => {
            handleResize.clear();
            containerWindow.removeEventListener('resize', handleResize);
        };
    }, [direction, inProp, containerProp]);

    React.useEffect(() => {
        if (!inProp) updatePosition();
    }, [inProp, updatePosition]);

    return (
        <TransitionComponent
            nodeRef={childrenRef}
            onEnter={handleEnter}
            onEntered={normalized(onEntered)}
            onEntering={handleEntering}
            onExit={handleExit}
            onExited={handleExited}
            onExiting={normalized(onExiting)}
            addEndListener={handleAddEndListener}
            appear={appear}
            in={inProp}
            timeout={timeout}
            {...other}
        >
            {(state: string, childProps: Record<string, any>) => React.cloneElement(children, {
                ref: handleRef,
                style: { visibility: state === 'exited' && !inProp ? 'hidden' : undefined, ...style, ...children.props.style },
                ...childProps,
            })}
        </TransitionComponent>
    );
});
