'use client';
/**
 * The press ripple: a circle of the control's text colour that grows from
 * where it was pressed, as MUI's TouchRipple (@mui/material 5.18, MIT) draws
 * it, in the same span, with the same sizes and timings. Internal: ButtonBase
 * mounts it and drives it through the handle.
 */
import * as React from 'react';
import styles from './Ripple.module.css';

const DURATION = 550;

interface RippleState {
    key: number;
    x: number;
    y: number;
    size: number;
    pulsate: boolean;
    leaving: boolean;
}

export interface RippleHandle {
    /** Start a ripple at the event's point, or centred. */
    start: (event?: { clientX?: number; clientY?: number; touches?: ArrayLike<{ clientX: number; clientY: number }> } | null, options?: { center?: boolean; pulsate?: boolean }) => void;
    /** Let the running ripples fade out. */
    stop: () => void;
    /** The slow breathing ripple of a keyboard-focused control. */
    pulsate: () => void;
}

export const Ripple = React.forwardRef<RippleHandle, { center?: boolean }>(function Ripple({ center: centerProp = false }, ref) {
    const [ripples, setRipples] = React.useState<RippleState[]>([]);
    const container = React.useRef<HTMLSpanElement | null>(null);
    const nextKey = React.useRef(0);
    const timers = React.useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

    React.useEffect(() => () => {
        for (const t of timers.current) clearTimeout(t);
    }, []);

    const start = React.useCallback<RippleHandle['start']>((event, options = {}) => {
        const el = container.current;
        if (!el) return;
        const { pulsate = false } = options;
        const center = options.center ?? (centerProp || pulsate);
        const rect = el.getBoundingClientRect();
        let x: number;
        let y: number;
        const point = event?.touches && event.touches.length ? event.touches[0] : event;
        if (center || !point || (point.clientX === 0 && point.clientY === 0) || point.clientX === undefined) {
            x = Math.round(rect.width / 2);
            y = Math.round(rect.height / 2);
        } else {
            x = Math.round((point.clientX as number) - rect.left);
            y = Math.round((point.clientY as number) - rect.top);
        }
        let size: number;
        if (center) {
            size = Math.sqrt((2 * rect.width ** 2 + rect.height ** 2) / 3);
            if (size % 2 === 0) size += 1;
        } else {
            const sizeX = Math.max(Math.abs((el.clientWidth || 0) - x), x) * 2 + 2;
            const sizeY = Math.max(Math.abs((el.clientHeight || 0) - y), y) * 2 + 2;
            size = Math.sqrt(sizeX ** 2 + sizeY ** 2);
        }
        const key = nextKey.current++;
        setRipples((all) => [...all, { key, x, y, size, pulsate, leaving: false }]);
    }, [centerProp]);

    const stop = React.useCallback(() => {
        setRipples((all) => {
            const live = all.filter((r) => !r.leaving);
            if (!live.length) return all;
            const leavingKeys = new Set(live.map((r) => r.key));
            const t = setTimeout(() => {
                timers.current.delete(t);
                setRipples((now) => now.filter((r) => !leavingKeys.has(r.key)));
            }, DURATION);
            timers.current.add(t);
            return all.map((r) => (leavingKeys.has(r.key) ? { ...r, leaving: true } : r));
        });
    }, []);

    const pulsate = React.useCallback(() => start(null, { pulsate: true }), [start]);
    React.useImperativeHandle(ref, () => ({ start, stop, pulsate }), [start, stop, pulsate]);

    return (
        <span ref={container} className={styles.root}>
            {ripples.map((r) => (
                <span
                    key={r.key}
                    className={[styles.ripple, styles.visible, r.pulsate && styles.pulsate].filter(Boolean).join(' ')}
                    style={{ width: r.size, height: r.size, top: -(r.size / 2) + r.y, left: -(r.size / 2) + r.x }}
                >
                    <span className={[styles.child, r.leaving && styles.childLeaving, r.pulsate && styles.childPulsate].filter(Boolean).join(' ')} />
                </span>
            ))}
        </span>
    );
});
