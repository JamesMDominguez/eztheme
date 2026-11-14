'use client';
/**
 * The enter/exit state machine MUI's transitions and ripples run on. A port of
 * react-transition-group 4.4 (BSD-3-Clause, React Community) — Transition,
 * TransitionGroup and its child mapping — which leaves with MUI. MUI always
 * passes `nodeRef`, so the findDOMNode fallback (gone in React 19) is not
 * carried over: without a nodeRef, callbacks get no node.
 */
import * as React from 'react';

export const UNMOUNTED = 'unmounted';
export const EXITED = 'exited';
export const ENTERING = 'entering';
export const ENTERED = 'entered';
export const EXITING = 'exiting';

export type TransitionStatus = typeof UNMOUNTED | typeof EXITED | typeof ENTERING | typeof ENTERED | typeof EXITING;

/** Set `disabled` to skip every transition (as react-transition-group's config allowed). */
export const config = { disabled: false };

export const TransitionGroupContext = React.createContext<{ isMounting: boolean } | null>(null);

export const forceReflow = (node: HTMLElement) => node.scrollTop;

type Timeout = number | { appear?: number; enter?: number; exit?: number } | undefined;

export interface TransitionProps {
    in?: boolean;
    mountOnEnter?: boolean;
    unmountOnExit?: boolean;
    appear?: boolean;
    enter?: boolean;
    exit?: boolean;
    timeout?: Timeout;
    addEndListener?: (...args: any[]) => void;
    onEnter?: (...args: any[]) => void;
    onEntering?: (...args: any[]) => void;
    onEntered?: (...args: any[]) => void;
    onExit?: (...args: any[]) => void;
    onExiting?: (...args: any[]) => void;
    onExited?: (...args: any[]) => void;
    nodeRef?: React.RefObject<any>;
    children?: React.ReactNode | ((status: TransitionStatus, childProps: Record<string, any>) => React.ReactNode);
    [key: string]: any;
}

type NextCallback = ((event?: any) => void) & { cancel: () => void };

const noop = () => {};

export class Transition extends React.Component<TransitionProps, { status: TransitionStatus }> {
    static contextType = TransitionGroupContext;
    static defaultProps = {
        in: false,
        mountOnEnter: false,
        unmountOnExit: false,
        appear: false,
        enter: true,
        exit: true,
        onEnter: noop,
        onEntering: noop,
        onEntered: noop,
        onExit: noop,
        onExiting: noop,
        onExited: noop,
    };

    declare context: React.ContextType<typeof TransitionGroupContext>;
    appearStatus: TransitionStatus | null = null;
    nextCallback: NextCallback | null = null;

    constructor(props: TransitionProps, context: any) {
        super(props, context);
        const parentGroup = context;
        // In a TransitionGroup every enter after the first render is an appear.
        const appear = parentGroup && !parentGroup.isMounting ? props.enter : props.appear;
        let initialStatus: TransitionStatus;
        if (props.in) {
            if (appear) {
                initialStatus = EXITED;
                this.appearStatus = ENTERING;
            } else {
                initialStatus = ENTERED;
            }
        } else if (props.unmountOnExit || props.mountOnEnter) {
            initialStatus = UNMOUNTED;
        } else {
            initialStatus = EXITED;
        }
        this.state = { status: initialStatus };
    }

    static getDerivedStateFromProps({ in: nextIn }: TransitionProps, prevState: { status: TransitionStatus }) {
        if (nextIn && prevState.status === UNMOUNTED) return { status: EXITED };
        return null;
    }

    componentDidMount() {
        this.updateStatus(true, this.appearStatus);
    }

    componentDidUpdate(prevProps: TransitionProps) {
        let nextStatus: TransitionStatus | null = null;
        if (prevProps !== this.props) {
            const { status } = this.state;
            if (this.props.in) {
                if (status !== ENTERING && status !== ENTERED) nextStatus = ENTERING;
            } else if (status === ENTERING || status === ENTERED) {
                nextStatus = EXITING;
            }
        }
        this.updateStatus(false, nextStatus);
    }

    componentWillUnmount() {
        this.cancelNextCallback();
    }

    getTimeouts() {
        const { timeout } = this.props;
        let exit: number | undefined;
        let enter: number | undefined;
        let appear: number | undefined;
        exit = enter = appear = timeout as number | undefined;
        if (timeout != null && typeof timeout !== 'number') {
            exit = timeout.exit;
            enter = timeout.enter;
            appear = timeout.appear !== undefined ? timeout.appear : enter;
        }
        return { exit, enter, appear };
    }

    updateStatus(mounting = false, nextStatus: TransitionStatus | null) {
        if (nextStatus !== null) {
            this.cancelNextCallback();
            if (nextStatus === ENTERING) {
                if (this.props.unmountOnExit || this.props.mountOnEnter) {
                    const node = this.props.nodeRef?.current;
                    if (node) forceReflow(node);
                }
                this.performEnter(mounting);
            } else {
                this.performExit();
            }
        } else if (this.props.unmountOnExit && this.state.status === EXITED) {
            this.setState({ status: UNMOUNTED });
        }
    }

    performEnter(mounting: boolean) {
        const { enter } = this.props;
        const appearing = this.context ? this.context.isMounting : mounting;
        const [maybeNode, maybeAppearing] = this.props.nodeRef ? [appearing] : [undefined, appearing];
        const timeouts = this.getTimeouts();
        const enterTimeout = appearing ? timeouts.appear : timeouts.enter;
        if ((!mounting && !enter) || config.disabled) {
            this.safeSetState({ status: ENTERED }, () => {
                this.props.onEntered!(maybeNode);
            });
            return;
        }
        this.props.onEnter!(maybeNode, maybeAppearing);
        this.safeSetState({ status: ENTERING }, () => {
            this.props.onEntering!(maybeNode, maybeAppearing);
            this.onTransitionEnd(enterTimeout, () => {
                this.safeSetState({ status: ENTERED }, () => {
                    this.props.onEntered!(maybeNode, maybeAppearing);
                });
            });
        });
    }

    performExit() {
        const { exit } = this.props;
        const timeouts = this.getTimeouts();
        const maybeNode = undefined;
        if (!exit || config.disabled) {
            this.safeSetState({ status: EXITED }, () => {
                this.props.onExited!(maybeNode);
            });
            return;
        }
        this.props.onExit!(maybeNode);
        this.safeSetState({ status: EXITING }, () => {
            this.props.onExiting!(maybeNode);
            this.onTransitionEnd(timeouts.exit, () => {
                this.safeSetState({ status: EXITED }, () => {
                    this.props.onExited!(maybeNode);
                });
            });
        });
    }

    cancelNextCallback() {
        if (this.nextCallback !== null) {
            this.nextCallback.cancel();
            this.nextCallback = null;
        }
    }

    safeSetState(nextState: { status: TransitionStatus }, callback: () => void) {
        const next = this.setNextCallback(callback);
        this.setState(nextState, next);
    }

    setNextCallback(callback: (event?: any) => void): NextCallback {
        let active = true;
        const next = ((event?: any) => {
            if (active) {
                active = false;
                this.nextCallback = null;
                callback(event);
            }
        }) as NextCallback;
        next.cancel = () => {
            active = false;
        };
        this.nextCallback = next;
        return next;
    }

    onTransitionEnd(timeout: number | undefined, handler: () => void) {
        this.setNextCallback(handler);
        const node = this.props.nodeRef?.current;
        const doesNotHaveTimeoutOrListener = timeout == null && !this.props.addEndListener;
        if (!node || doesNotHaveTimeoutOrListener) {
            setTimeout(this.nextCallback!, 0);
            return;
        }
        if (this.props.addEndListener) {
            const args = this.props.nodeRef ? [this.nextCallback] : [node, this.nextCallback];
            this.props.addEndListener(...args);
        }
        if (timeout != null) setTimeout(this.nextCallback!, timeout);
    }

    render() {
        const { status } = this.state;
        if (status === UNMOUNTED) return null;
        const {
            children,
            in: _in,
            mountOnEnter: _mountOnEnter,
            unmountOnExit: _unmountOnExit,
            appear: _appear,
            enter: _enter,
            exit: _exit,
            timeout: _timeout,
            addEndListener: _addEndListener,
            onEnter: _onEnter,
            onEntering: _onEntering,
            onEntered: _onEntered,
            onExit: _onExit,
            onExiting: _onExiting,
            onExited: _onExited,
            nodeRef: _nodeRef,
            ...childProps
        } = this.props;
        return (
            <TransitionGroupContext.Provider value={null}>
                {typeof children === 'function'
                    ? (children as any)(status, childProps)
                    : React.cloneElement(React.Children.only(children) as React.ReactElement<any>, childProps)}
            </TransitionGroupContext.Provider>
        );
    }
}

// ---------------------------------------------------------------- TransitionGroup

type ChildMapping = Record<string, any>;

export function getChildMapping(children: React.ReactNode, mapFn?: (child: React.ReactElement<any>) => any): ChildMapping {
    const mapper = (child: any) => (mapFn && React.isValidElement(child) ? mapFn(child as React.ReactElement<any>) : child);
    const result: ChildMapping = Object.create(null);
    if (children) {
        React.Children.map(children, (c) => c)!.forEach((child: any) => {
            result[child.key] = mapper(child);
        });
    }
    return result;
}

export function mergeChildMappings(prev: ChildMapping = {}, next: ChildMapping = {}): ChildMapping {
    const getValueForKey = (key: string) => (key in next ? next[key] : prev[key]);
    // For each key of `next`, the keys from `prev` to insert before it.
    const nextKeysPending: Record<string, string[]> = Object.create(null);
    let pendingKeys: string[] = [];
    for (const prevKey in prev) {
        if (prevKey in next) {
            if (pendingKeys.length) {
                nextKeysPending[prevKey] = pendingKeys;
                pendingKeys = [];
            }
        } else {
            pendingKeys.push(prevKey);
        }
    }
    const childMapping: ChildMapping = {};
    for (const nextKey in next) {
        if (nextKeysPending[nextKey]) {
            for (let i = 0; i < nextKeysPending[nextKey].length; i++) {
                const pendingNextKey = nextKeysPending[nextKey][i];
                childMapping[nextKeysPending[nextKey][i]] = getValueForKey(pendingNextKey);
            }
        }
        childMapping[nextKey] = getValueForKey(nextKey);
    }
    for (let i = 0; i < pendingKeys.length; i++) childMapping[pendingKeys[i]] = getValueForKey(pendingKeys[i]);
    return childMapping;
}

function getProp(child: React.ReactElement<any>, prop: string, props: any) {
    return props[prop] != null ? props[prop] : child.props[prop];
}

function getInitialChildMapping(props: any, onExited: (child: any, node?: any) => void) {
    return getChildMapping(props.children, (child) => React.cloneElement(child, {
        onExited: onExited.bind(null, child),
        in: true,
        appear: getProp(child, 'appear', props),
        enter: getProp(child, 'enter', props),
        exit: getProp(child, 'exit', props),
    }));
}

function getNextChildMapping(nextProps: any, prevChildMapping: ChildMapping, onExited: (child: any, node?: any) => void) {
    const nextChildMapping = getChildMapping(nextProps.children);
    const children = mergeChildMappings(prevChildMapping, nextChildMapping);
    Object.keys(children).forEach((key) => {
        const child = children[key];
        if (!React.isValidElement(child)) return;
        const hasPrev = key in prevChildMapping;
        const hasNext = key in nextChildMapping;
        const prevChild = prevChildMapping[key];
        const isLeaving = React.isValidElement(prevChild) && !(prevChild.props as any).in;
        if (hasNext && (!hasPrev || isLeaving)) {
            children[key] = React.cloneElement(child as React.ReactElement<any>, {
                onExited: onExited.bind(null, child),
                in: true,
                exit: getProp(child as React.ReactElement<any>, 'exit', nextProps),
                enter: getProp(child as React.ReactElement<any>, 'enter', nextProps),
            });
        } else if (!hasNext && hasPrev && !isLeaving) {
            children[key] = React.cloneElement(child as React.ReactElement<any>, { in: false });
        } else if (hasNext && hasPrev && React.isValidElement(prevChild)) {
            children[key] = React.cloneElement(child as React.ReactElement<any>, {
                onExited: onExited.bind(null, child),
                in: (prevChild.props as any).in,
                exit: getProp(child as React.ReactElement<any>, 'exit', nextProps),
                enter: getProp(child as React.ReactElement<any>, 'enter', nextProps),
            });
        }
    });
    return children;
}

export interface TransitionGroupProps {
    component?: React.ElementType | null;
    childFactory?: (child: React.ReactElement) => React.ReactElement;
    appear?: boolean;
    enter?: boolean;
    exit?: boolean;
    children?: React.ReactNode;
    [key: string]: any;
}

interface TransitionGroupState {
    contextValue: { isMounting: boolean };
    handleExited: (child: any, node?: any) => void;
    firstRender: boolean;
    children?: ChildMapping;
}

export class TransitionGroup extends React.Component<TransitionGroupProps, TransitionGroupState> {
    static defaultProps = { component: 'div', childFactory: (child: React.ReactElement) => child };

    mounted = false;

    constructor(props: TransitionGroupProps) {
        super(props);
        this.state = { contextValue: { isMounting: true }, handleExited: this.handleExited.bind(this), firstRender: true };
    }

    componentDidMount() {
        this.mounted = true;
        this.setState({ contextValue: { isMounting: false } });
    }

    componentWillUnmount() {
        this.mounted = false;
    }

    static getDerivedStateFromProps(nextProps: TransitionGroupProps, { children: prevChildMapping, handleExited, firstRender }: TransitionGroupState) {
        return {
            children: firstRender ? getInitialChildMapping(nextProps, handleExited) : getNextChildMapping(nextProps, prevChildMapping as ChildMapping, handleExited),
            firstRender: false,
        };
    }

    handleExited(child: any, node?: any) {
        const currentChildMapping = getChildMapping(this.props.children);
        if (child.key in currentChildMapping) return;
        if (child.props.onExited) child.props.onExited(node);
        if (this.mounted) {
            this.setState((state) => {
                const children = { ...state.children };
                delete children[child.key];
                return { children } as any;
            });
        }
    }

    render() {
        const { component: Component, childFactory, appear: _appear, enter: _enter, exit: _exit, ...props } = this.props;
        const { contextValue } = this.state;
        const children = Object.values(this.state.children || {}).map(childFactory!);
        if (Component === null) return <TransitionGroupContext.Provider value={contextValue}>{children}</TransitionGroupContext.Provider>;
        const Root = Component as React.ElementType;
        return (
            <TransitionGroupContext.Provider value={contextValue}>
                <Root {...props}>{children}</Root>
            </TransitionGroupContext.Provider>
        );
    }
}
