'use client';
/**
 * Tooltip: a short label beside its child on hover, keyboard focus or a long
 * press, as MUI's Tooltip drew and timed it (100ms enter delay, Grow,
 * placement with flip and edge-shift, the optional arrow, 14px off the
 * anchor). The child gets the title as its accessible name when the title is
 * a string, as MUI's did; Escape closes it.
 *
 * The child must be one element that takes a ref and passes its props to the
 * DOM (any kit control, a native element); anything else is wrapped in a span.
 *
 * Classes: `ez-tooltip-popper`, `ez-tooltip`, `ez-tooltip-arrow`.
 * MUI → kit: same props; `componentsProps.tooltip.sx` → `tooltipClassName`.
 */
import * as React from 'react';
import { createPortal } from 'react-dom';
import { cx } from './cx';
import { useMounted, usePresence } from './overlay';
import { useScopeStyle } from './TokenScope';
import styles from './Tooltip.module.css';

export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

export interface TooltipProps {
    title: React.ReactNode;
    children: React.ReactElement<any>;
    placement?: TooltipPlacement;
    arrow?: boolean;
    /** ms before it opens on hover or focus. Default 100. */
    enterDelay?: number;
    disableHoverListener?: boolean;
    tooltipClassName?: string;
    id?: string;
}

const OPPOSITE: Record<TooltipPlacement, TooltipPlacement> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };
const ENTER_TOUCH_DELAY = 700;
const LEAVE_TOUCH_DELAY = 1500;
const ARROW_PADDING = 4;

/** popper.js's size for an element: its offset size, or the fractional box when within a pixel of it. */
function layoutSize(el: HTMLElement) {
    const r = el.getBoundingClientRect();
    return { width: Math.abs(r.width - el.offsetWidth) <= 1 ? r.width : el.offsetWidth, height: Math.abs(r.height - el.offsetHeight) <= 1 ? r.height : el.offsetHeight };
}

/** popper.js's result for one placement (flip, preventOverflow, arrow), by the same arithmetic. */
function place(anchor: DOMRect, popper: { width: number; height: number }, wanted: TooltipPlacement, arrow: { len: number; client: number } | null, view: { width: number; height: number; x: number; y: number }) {
    const fits = (p: TooltipPlacement) => (p === 'top' ? anchor.top - popper.height >= 0
        : p === 'bottom' ? anchor.bottom + popper.height <= view.height
            : p === 'left' ? anchor.left - popper.width >= 0
                : anchor.right + popper.width <= view.width);
    const placement = !fits(wanted) && fits(OPPOSITE[wanted]) ? OPPOSITE[wanted] : wanted;
    const vertical = placement === 'top' || placement === 'bottom';
    let x: number;
    let y: number;
    if (vertical) {
        x = anchor.left + anchor.width / 2 - popper.width / 2;
        y = placement === 'top' ? anchor.top - popper.height : anchor.bottom;
        x = Math.min(Math.max(x, 0), Math.max(0, view.width - popper.width));
    } else {
        y = anchor.top + anchor.height / 2 - popper.height / 2;
        x = placement === 'left' ? anchor.left - popper.width : anchor.right;
        y = Math.min(Math.max(y, 0), Math.max(0, view.height - popper.height));
    }
    let arrowOffset: number | undefined;
    if (arrow) {
        const len = vertical ? popper.width : popper.height;
        const refLen = vertical ? anchor.width : anchor.height;
        const refPos = vertical ? anchor.left : anchor.top;
        const pos = vertical ? x : y;
        const endDiff = refLen + refPos - pos - len;
        const startDiff = pos - refPos;
        const center = arrow.client / 2 - arrow.len / 2 + (endDiff / 2 - startDiff / 2);
        arrowOffset = Math.min(Math.max(center, ARROW_PADDING), arrow.client - arrow.len - ARROW_PADDING);
    }
    // To the device pixel, as popper.js's computeStyles rounds.
    const dpr = window.devicePixelRatio || 1;
    const round = (v: number) => Math.round(v * dpr) / dpr || 0;
    return { placement, x: round(x + view.x), y: round(y + view.y), arrow: arrowOffset === undefined ? undefined : round(arrowOffset) };
}

export function Tooltip(props: TooltipProps) {
    const { title, children: childProp, placement = 'bottom', arrow = false, enterDelay = 100, disableHoverListener = false, tooltipClassName, id: idProp } = props;
    const mounted = useMounted();
    const autoId = React.useId();
    const id = idProp ?? `ez-tooltip-${autoId.replace(/:/g, '')}`;
    const [openState, setOpenState] = React.useState(false);
    const [touch, setTouch] = React.useState(false);
    const hasTitle = Boolean(title) || title === 0;
    const open = openState && hasTitle;
    const { present, state } = usePresence(open, 200);
    const anchor = React.useRef<HTMLElement | null>(null);
    const popper = React.useRef<HTMLDivElement | null>(null);
    const arrowRef = React.useRef<HTMLSpanElement | null>(null);
    const [pos, setPos] = React.useState<{ placement: TooltipPlacement; x: number; y: number; arrow?: number } | null>(null);
    const enterTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const leaveTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const touchTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const ignoreMouse = React.useRef(false);

    React.useEffect(() => () => { clearTimeout(enterTimer.current); clearTimeout(leaveTimer.current); clearTimeout(touchTimer.current); }, []);

    const children = React.isValidElement(childProp) ? childProp : <span>{childProp}</span>;
    const childProps = children.props as Record<string, any>;

    const show = () => { clearTimeout(leaveTimer.current); setOpenState(true); };
    const hide = () => {
        clearTimeout(enterTimer.current);
        setOpenState(false);
        setTimeout(() => { ignoreMouse.current = false; }, 150);
    };
    const handleEnter = (event: React.SyntheticEvent) => {
        if (ignoreMouse.current && event.type !== 'touchstart') return;
        anchor.current?.removeAttribute('title');
        clearTimeout(enterTimer.current);
        clearTimeout(leaveTimer.current);
        if (enterDelay) enterTimer.current = setTimeout(show, enterDelay);
        else show();
    };
    const handleLeave = () => {
        clearTimeout(enterTimer.current);
        leaveTimer.current = setTimeout(hide, 0);
    };
    const focusVisible = (el: Element) => { try { return el.matches(':focus-visible'); } catch { return false; } };

    React.useEffect(() => {
        if (!open) return undefined;
        const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') hide(); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open]);

    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-placed after every render while shown, as Popper does; setPos bails out when nothing moved
    React.useLayoutEffect(() => {
        if (!present || !popper.current || !anchor.current) return;
        const view = { width: document.documentElement.clientWidth, height: window.innerHeight, x: window.scrollX, y: window.scrollY };
        const vertical = (pos?.placement ?? placement) === 'top' || (pos?.placement ?? placement) === 'bottom';
        const tip = arrowRef.current?.parentElement;
        const arrowInfo = arrow && arrowRef.current && tip ? { len: layoutSize(arrowRef.current)[vertical ? 'width' : 'height'], client: vertical ? tip.clientWidth : tip.clientHeight } : null;
        const next = place(anchor.current.getBoundingClientRect(), layoutSize(popper.current), placement, arrowInfo, view);
        setPos((prev) => (prev && prev.x === next.x && prev.y === next.y && prev.placement === next.placement && prev.arrow === next.arrow ? prev : next));
    });

    const setAnchor = (el: HTMLElement | null) => {
        anchor.current = el;
        // React 19 carries a child's ref in its props.
        const childRef = childProps.ref;
        if (typeof childRef === 'function') childRef(el);
        else if (childRef && typeof childRef === 'object') childRef.current = el;
    };

    const compose = (ours: (e: any) => void, theirs?: (e: any) => void) => (e: any) => { theirs?.(e); ours(e); };
    const cloneProps: Record<string, any> = {
        'aria-label': typeof title === 'string' ? title : childProps['aria-label'],
        'aria-labelledby': open && typeof title !== 'string' ? id : childProps['aria-labelledby'],
        ref: setAnchor,
        onFocus: compose((e) => { if (focusVisible(e.currentTarget)) handleEnter(e); }, childProps.onFocus),
        onBlur: compose(() => handleLeave(), childProps.onBlur),
        onTouchStart: compose((e) => {
            ignoreMouse.current = true;
            clearTimeout(leaveTimer.current);
            clearTimeout(touchTimer.current);
            touchTimer.current = setTimeout(() => { setTouch(true); handleEnter(e); }, ENTER_TOUCH_DELAY);
        }, childProps.onTouchStart),
        onTouchEnd: compose(() => {
            clearTimeout(touchTimer.current);
            leaveTimer.current = setTimeout(hide, LEAVE_TOUCH_DELAY);
        }, childProps.onTouchEnd),
    };
    // A child's own aria-label wins over a string title, as in MUI (children.props spread last).
    if (childProps['aria-label'] !== undefined) cloneProps['aria-label'] = childProps['aria-label'];
    if (!disableHoverListener) {
        cloneProps.onMouseOver = compose((e) => { if (!ignoreMouse.current) setTouch(false); handleEnter(e); }, childProps.onMouseOver);
        cloneProps.onMouseLeave = compose(() => handleLeave(), childProps.onMouseLeave);
    }

    const placementNow = pos?.placement ?? placement;
    const scope = useScopeStyle();
    const popperEl = mounted && present ? createPortal(
        <div
            ref={popper}
            id={id}
            role="tooltip"
            data-popper-placement={placementNow}
            className={cx('ez-tooltip-popper', styles.popper, styles[placementNow], state === 'entered' && pos && styles.entered, state === 'exiting' && styles.exiting, !open && styles.closing)}
            style={{ ...scope, transform: pos ? `translate(${pos.x}px, ${pos.y}px)` : undefined, visibility: pos ? undefined : 'hidden' }}
            onMouseOver={disableHoverListener ? undefined : handleEnter}
            onMouseLeave={disableHoverListener ? undefined : handleLeave}
        >
            <div className={cx('ez-tooltip', styles.tooltip, arrow && styles.withArrow, touch && styles.touch, tooltipClassName)}>
                {title}
                {arrow ? (
                    <span
                        ref={arrowRef}
                        className={cx('ez-tooltip-arrow', styles.arrow)}
                        style={pos?.arrow !== undefined ? ((placementNow === 'top' || placementNow === 'bottom') ? { left: 0, transform: `translate(${pos.arrow}px, 0px)` } : { top: 0, transform: `translate(0px, ${pos.arrow}px)` }) : undefined}
                    />
                ) : null}
            </div>
        </div>,
        document.body,
    ) : null;

    return (
        <>
            {React.cloneElement(children, cloneProps)}
            {popperEl}
        </>
    );
}

export default Tooltip;
