'use client';
/**
 * Slide: a transform transition on one child, which enters from the edge it is
 * `direction`ed toward and leaves back to it, as MUI's Slide ran it
 * (@mui/material 5.18, MIT): 225ms in on ease-out, 195ms out on the sharp
 * curve, the child written `visibility: hidden` once it has left.
 *
 * It is a transition component in the react-transition-group sense so it can
 * be handed to a library that takes one (notistack's `TransitionComponent`):
 * `in`, `appear`, `timeout`, and the `onEnter` / `onEntering` / `onEntered` /
 * `onExit` / `onExiting` / `onExited` callbacks, each given the node. Props it
 * does not know are ignored.
 * MUI → kit: the same props, minus `container` and `easing` (the curves are
 * MUI's defaults).
 */
import * as React from 'react';

type Status = 'exited' | 'entering' | 'entered' | 'exiting';
type Direction = 'left' | 'right' | 'up' | 'down';
type EnterCallback = (node: HTMLElement, isAppearing: boolean) => void;
type ExitCallback = (node: HTMLElement) => void;

export interface SlideProps {
    in?: boolean;
    children: React.ReactElement<any>;
    direction?: Direction;
    /** Milliseconds, or one for each direction. Default { enter: 225, exit: 195 }. */
    timeout?: number | { enter?: number; exit?: number };
    appear?: boolean;
    onEnter?: EnterCallback;
    onEntering?: EnterCallback;
    onEntered?: EnterCallback;
    onExit?: ExitCallback;
    onExiting?: ExitCallback;
    onExited?: ExitCallback;
    [other: string]: any;
}

const EASE_OUT = 'cubic-bezier(0.0, 0, 0.2, 1)';
const SHARP = 'cubic-bezier(0.4, 0, 0.6, 1)';
const reflow = (node: HTMLElement) => node.scrollTop;

/** The transform that puts the node just past the window edge it slides from / to. */
function offscreen(direction: Direction, node: HTMLElement) {
    const rect = node.getBoundingClientRect();
    const win = node.ownerDocument.defaultView || window;
    let offsetX = 0;
    let offsetY = 0;
    const current = win.getComputedStyle(node).getPropertyValue('transform');
    if (current && current !== 'none') {
        const values = current.split('(')[1]?.split(')')[0].split(',') ?? [];
        offsetX = parseInt(values[4], 10) || 0;
        offsetY = parseInt(values[5], 10) || 0;
    }
    if (direction === 'left') return `translateX(${win.innerWidth + offsetX - rect.left}px)`;
    if (direction === 'right') return `translateX(-${rect.left + rect.width - offsetX}px)`;
    if (direction === 'up') return `translateY(${win.innerHeight + offsetY - rect.top}px)`;
    return `translateY(-${rect.top + rect.height - offsetY}px)`;
}

export function Slide({
    in: inProp = false, children, direction = 'down', timeout = { enter: 225, exit: 195 }, appear = true,
    onEnter, onEntering, onEntered, onExit, onExiting, onExited,
}: SlideProps) {
    const [status, setStatus] = React.useState<Status>(inProp && !appear ? 'entered' : 'exited');
    const nodeRef = React.useRef<HTMLElement | null>(null);
    const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const ms = (mode: 'enter' | 'exit') => (typeof timeout === 'number' ? timeout : timeout[mode] ?? 0);
    const first = React.useRef(true);
    // The callbacks as of the latest render: a timer started on one render
    // must call what the parent passes by the time it fires (notistack decides
    // on a request to close in the onEntered it was handed last).
    const cb = React.useRef({ onEnter, onEntering, onEntered, onExit, onExiting, onExited });
    cb.current = { onEnter, onEntering, onEntered, onExit, onExiting, onExited };

    React.useLayoutEffect(() => {
        const node = nodeRef.current;
        const isFirst = first.current;
        first.current = false;
        clearTimeout(timer.current);
        if (inProp) {
            if (status === 'entered' || (status === 'entering' && !isFirst)) return undefined;
            if (node) {
                node.style.transition = '';
                node.style.transform = offscreen(direction, node);
                reflow(node);
                cb.current.onEnter?.(node, isFirst);
                node.style.transition = `transform ${ms('enter')}ms ${EASE_OUT} 0ms`;
                node.style.transform = 'none';
                cb.current.onEntering?.(node, isFirst);
            }
            setStatus('entering');
            timer.current = setTimeout(() => {
                setStatus('entered');
                if (node) cb.current.onEntered?.(node, isFirst);
            }, ms('enter'));
        } else if (status === 'entered' || status === 'entering') {
            if (node) {
                cb.current.onExit?.(node);
                node.style.transition = `transform ${ms('exit')}ms ${SHARP} 0ms`;
                node.style.transform = offscreen(direction, node);
                cb.current.onExiting?.(node);
            }
            setStatus('exiting');
            timer.current = setTimeout(() => {
                setStatus('exited');
                if (node) {
                    node.style.transition = '';
                    cb.current.onExited?.(node);
                }
            }, ms('exit'));
        } else if (node) {
            // Resting out: parked past the edge, so a resize cannot show it.
            node.style.transform = offscreen(direction, node);
        }
        // Only a change of `in` starts a transition.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [inProp]);

    React.useEffect(() => () => clearTimeout(timer.current), []);

    const childRef = (children as any).props?.ref ?? (children as any).ref;
    const setRef = React.useCallback((node: HTMLElement | null) => {
        nodeRef.current = node;
        if (typeof childRef === 'function') childRef(node);
        else if (childRef && typeof childRef === 'object') childRef.current = node;
    }, [childRef]);

    return React.cloneElement(children, {
        ref: setRef,
        style: {
            visibility: status === 'exited' && !inProp ? 'hidden' : undefined,
            ...children.props.style,
        },
    });
}

export default Slide;
