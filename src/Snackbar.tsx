'use client';
/**
 * Snackbar: one toast on screen. It slides in, times itself out, slides out,
 * then closes up the space it held.
 *
 *   - the timer starts when the toast mounts; the pointer over it, or the
 *     window losing focus, stops it, and leaving or coming back restarts it at
 *     half the duration;
 *   - once it has slid out it waits 125ms, collapses for 175ms, and only then
 *     reports `onExited`, so the next toast never overlaps it.
 *
 * `children` is the toast itself and must forward its ref to its root element:
 * the slide moves that element. The queue is in toast.tsx.
 */
import * as React from 'react';
import { Collapse } from './Collapse';
import { Slide } from './Slide';
import { cx } from './cx';
import styles from './Snackbar.module.css';

export type SlideDirection = 'left' | 'right' | 'up' | 'down';

export interface SnackbarProps {
    open: boolean;
    /** Milliseconds until `onTimeout`; null or undefined waits to be closed. */
    autoHideDuration?: number | null;
    direction: SlideDirection;
    transitionDuration: { enter: number; exit: number };
    onTimeout: () => void;
    /** The slide in has finished. */
    onEntered: () => void;
    /** The toast has gone and its space has closed. */
    onExited: () => void;
    children: React.ReactElement<any>;
}

export function Snackbar({
    open, autoHideDuration, direction, transitionDuration, onTimeout, onEntered, onExited, children,
}: SnackbarProps) {
    const [expanded, setExpanded] = React.useState(true);
    const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const collapseTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const timeoutRef = React.useRef(onTimeout);
    timeoutRef.current = onTimeout;

    const pause = React.useCallback(() => clearTimeout(timer.current), []);
    const start = React.useCallback((ms: number) => {
        clearTimeout(timer.current);
        timer.current = setTimeout(() => timeoutRef.current(), ms);
    }, []);
    const resume = React.useCallback(() => {
        if (open && autoHideDuration != null) start(autoHideDuration * 0.5);
    }, [open, autoHideDuration, start]);

    React.useEffect(() => {
        if (open && autoHideDuration != null) start(autoHideDuration);
        return pause;
    }, [open, autoHideDuration, start, pause]);

    React.useEffect(() => {
        if (!open) return undefined;
        window.addEventListener('focus', resume);
        window.addEventListener('blur', pause);
        return () => {
            window.removeEventListener('focus', resume);
            window.removeEventListener('blur', pause);
        };
    }, [open, resume, pause]);

    React.useEffect(() => () => clearTimeout(collapseTimer.current), []);

    return (
        <Collapse in={expanded} timeout={175} onExited={onExited} className={styles.slot}>
            <div className={cx('ez-snackbar', styles.item)} onMouseEnter={pause} onMouseLeave={resume}>
                <Slide
                    in={open}
                    direction={direction}
                    timeout={transitionDuration}
                    onEntered={onEntered}
                    onExited={() => { collapseTimer.current = setTimeout(() => setExpanded(false), 125); }}
                >
                    {children}
                </Slide>
            </div>
        </Collapse>
    );
}

export interface SnackbarAnchorOrigin {
    vertical: 'top' | 'bottom';
    horizontal: 'left' | 'center' | 'right';
}

/**
 * The corner the toasts stand in. It is on the page before any toast is, which
 * is what lets a screen reader announce one as it arrives.
 */
export function SnackbarStack({ anchorOrigin, children }: { anchorOrigin: SnackbarAnchorOrigin; children?: React.ReactNode }) {
    return (
        <div
            role="status"
            aria-live="polite"
            // role="status" is atomic by default, which would re-read the
            // toasts already standing each time another joined them.
            aria-atomic="false"
            className={cx('ez-snackbar-stack', styles.stack, styles[anchorOrigin.vertical], styles[anchorOrigin.horizontal])}
        >
            {children}
        </div>
    );
}

export interface SnackbarContentProps {
    message?: React.ReactNode;
    action?: React.ReactNode;
}

/** The plain toast, for a provider with no `Components` of its own. */
export const SnackbarContent = React.forwardRef<HTMLDivElement, SnackbarContentProps>(function SnackbarContent({ message, action }, ref) {
    return (
        <div ref={ref} className={cx('ez-snackbar-content', styles.content)}>
            <div className={styles.message}>{message}</div>
            {action ? <div className={styles.action}>{action}</div> : null}
        </div>
    );
});

export default Snackbar;
