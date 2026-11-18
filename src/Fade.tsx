'use client';
/**
 * Fade: an opacity transition on one child, as MUI's Fade ran it
 * (@mui/material 5.18, MIT): 225ms in, 195ms out, in the standard easing,
 * written on the child's style, and `visibility: hidden` once it has faded
 * out. Like MUI's it plays on mount (`appear`, default true).
 *
 * The child is one element that takes `style` and a ref. Nothing is
 * unmounted: a faded-out child stays in the DOM, hidden, as MUI's did.
 * MUI → kit: the same props (`in`, `timeout`, `appear`).
 */
import * as React from 'react';

type Status = 'exited' | 'entering' | 'entered' | 'exiting';

export interface FadeProps {
    in?: boolean;
    children: React.ReactElement<any>;
    /** Milliseconds, or one for each direction. Default { enter: 225, exit: 195 }. */
    timeout?: number | { enter?: number; exit?: number };
    /** Fade in on mount when `in` starts true. Default true. */
    appear?: boolean;
}

const EASING = 'cubic-bezier(0.4, 0, 0.2, 1)';
const forceReflow = (node: HTMLElement) => node.scrollTop;

export function Fade({ in: inProp = false, children, timeout = { enter: 225, exit: 195 }, appear = true }: FadeProps) {
    const [status, setStatus] = React.useState<Status>(inProp && !appear ? 'entered' : 'exited');
    const nodeRef = React.useRef<HTMLElement | null>(null);
    const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const ms = (mode: 'enter' | 'exit') => (typeof timeout === 'number' ? timeout : timeout[mode] ?? 0);

    React.useLayoutEffect(() => {
        const node = nodeRef.current;
        clearTimeout(timer.current);
        if (inProp && status !== 'entered' && status !== 'entering') {
            if (node) {
                forceReflow(node);
                node.style.transition = `opacity ${ms('enter')}ms ${EASING} 0ms`;
            }
            setStatus('entering');
            timer.current = setTimeout(() => setStatus('entered'), ms('enter'));
        } else if (!inProp && (status === 'entered' || status === 'entering')) {
            if (node) node.style.transition = `opacity ${ms('exit')}ms ${EASING} 0ms`;
            setStatus('exiting');
            timer.current = setTimeout(() => setStatus('exited'), ms('exit'));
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

    const shown = status === 'entering' || status === 'entered';
    return React.cloneElement(children, {
        ref: setRef,
        style: {
            opacity: shown ? 1 : 0,
            visibility: status === 'exited' && !inProp ? 'hidden' : undefined,
            ...children.props.style,
        },
    });
}

export default Fade;
