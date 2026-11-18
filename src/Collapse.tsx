'use client';
/**
 * Collapse: a vertical height transition, as MUI's Collapse drew it (the
 * root, the flex wrapper and the inner wrapper; 0px collapsed, height: auto
 * once open). Ported from @mui/material 5.18 Collapse (MIT).
 *
 * The height is driven on the element's style, exactly as MUI's Transition
 * callbacks drove it, so the inline transition-duration / -timing-function it
 * leaves behind are the same too. A Collapse mounted open starts entered (no
 * animation), as MUI's did with `appear` off. As a child of
 * react-transition-group's TransitionGroup it takes the `in` and `onExited`
 * the group hands it, so a removed row plays out before it goes; the group's
 * `enter` / `exit` / `appear` are accepted and ignored.
 *
 * Classes: `ez-collapse` (+ `ez-collapse-entered`), `ez-collapse-wrapper`,
 * `ez-collapse-wrapper-inner`.
 * MUI → kit: the same props (`in`, `timeout` a number or 'auto', `easing`,
 * `unmountOnExit`, `onExited`); `sx` → `className`.
 */
import * as React from 'react';
import { cx } from './cx';
import { autoHeightDuration } from './overlay';
import styles from './Collapse.module.css';

type Status = 'unmounted' | 'exited' | 'entering' | 'entered' | 'exiting';

export interface CollapseProps {
    in?: boolean;
    children?: React.ReactNode;
    /** Milliseconds (default 300, MUI's duration.standard), or 'auto' for a duration from the height. */
    timeout?: number | 'auto';
    /** The timing function, or one for each direction. */
    easing?: string | { enter?: string; exit?: string };
    unmountOnExit?: boolean;
    onExited?: () => void;
    className?: string;
    style?: React.CSSProperties;
    /** Passed by TransitionGroup; not used. */
    enter?: boolean;
    exit?: boolean;
    appear?: boolean;
}

const forceReflow = (node: HTMLElement) => node.scrollTop;

export function Collapse(props: CollapseProps) {
    const { in: inProp = false, children, timeout = 300, easing, unmountOnExit = false, onExited, className, style } = props;
    const [status, setStatus] = React.useState<Status>(inProp ? 'entered' : unmountOnExit ? 'unmounted' : 'exited');
    const nodeRef = React.useRef<HTMLDivElement | null>(null);
    const wrapperRef = React.useRef<HTMLDivElement | null>(null);
    const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const onExitedRef = React.useRef(onExited);
    onExitedRef.current = onExited;

    const wrapperHeight = () => wrapperRef.current?.clientHeight ?? 0;
    const timing = (mode: 'enter' | 'exit') => (typeof easing === 'object' ? easing[mode] : easing);
    const run = (node: HTMLElement, mode: 'enter' | 'exit', target: string) => {
        const height = wrapperHeight();
        const ms = timeout === 'auto' ? autoHeightDuration(height) : timeout;
        node.style.transitionDuration = `${ms}ms`;
        node.style.height = target === 'wrapper' ? `${height}px` : target;
        const fn = timing(mode);
        if (fn !== undefined) node.style.transitionTimingFunction = fn;
        return ms;
    };

    // `in` turned on while unmounted: mount collapsed first, enter after.
    React.useEffect(() => {
        if (inProp && status === 'unmounted') setStatus('exited');
    }, [inProp, status]);

    React.useLayoutEffect(() => {
        const node = nodeRef.current;
        if (!node) return;
        clearTimeout(timer.current);
        if (inProp && (status === 'exited' || status === 'exiting')) {
            node.style.height = '0px';
            forceReflow(node);
            setStatus('entering');
            const ms = run(node, 'enter', 'wrapper');
            timer.current = setTimeout(() => {
                node.style.height = 'auto';
                setStatus('entered');
            }, ms);
        } else if (!inProp && (status === 'entered' || status === 'entering')) {
            node.style.height = `${wrapperHeight()}px`;
            forceReflow(node);
            setStatus('exiting');
            const ms = run(node, 'exit', '0px');
            timer.current = setTimeout(() => {
                setStatus(unmountOnExit ? 'unmounted' : 'exited');
                onExitedRef.current?.();
            }, ms);
        }
        // Only a change of `in` (or the mount that follows it) starts a transition.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [inProp, status === 'unmounted']);

    React.useEffect(() => () => clearTimeout(timer.current), []);

    if (status === 'unmounted') return null;
    return (
        <div
            ref={nodeRef}
            className={cx('ez-collapse', styles.root, status === 'entered' && cx('ez-collapse-entered', styles.entered), status === 'exited' && !inProp && styles.hidden, className)}
            style={{ minHeight: '0px', ...style }}
        >
            <div ref={wrapperRef} className={cx('ez-collapse-wrapper', styles.wrapper)}>
                <div className={cx('ez-collapse-wrapper-inner', styles.wrapperInner)}>{children}</div>
            </div>
        </div>
    );
}

export default Collapse;
