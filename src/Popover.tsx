'use client';
/**
 * Popover: a paper of anything beside an anchor element or at a point, as
 * MUI's Popover drew it (Modal's invisible backdrop, the elevation-8 paper,
 * Grow, kept 16px inside the window).
 *
 * Focus moves to the paper on open and stays inside it (Tab wraps); Escape
 * and a click outside call `onClose(event, reason)`; focus returns to what
 * had it.
 *
 * Classes: `ez-popover`, `ez-popover-paper`, `ez-paper`.
 * MUI → kit: `anchorReference="anchorPosition"` + `anchorPosition` →
 * `anchorPosition`; `slotProps.paper` / `PaperProps` `{ sx, style, elevation,
 * onClick… }` → `paperClassName`, `paperStyle`, `elevation`, `paperProps`;
 * `sx` on the root (a z-index) → `className`; `container` stays.
 */
import * as React from 'react';
import { createPortal } from 'react-dom';
import { cx } from './cx';
import { anchorPaper, autoHeightDuration, type Origin, useLatest, useMounted, useOverlay, usePresence } from './overlay';
import { useScopeStyle } from './TokenScope';
import paperStyles from './Paper.module.css';
import styles from './Popover.module.css';

export type PopoverCloseReason = 'backdropClick' | 'escapeKeyDown';
type Elevation = 0 | 1 | 2 | 3 | 4 | 6 | 8 | 12 | 16 | 24;

export interface PopoverProps {
    open: boolean;
    onClose?: (event: React.SyntheticEvent | Event, reason: PopoverCloseReason) => void;
    children?: React.ReactNode;
    /** The element the paper sits beside. */
    anchorEl?: Element | null;
    /** A point in the window instead (MUI's anchorReference="anchorPosition"). */
    anchorPosition?: { top: number; left: number };
    /** Where on the anchor the paper attaches. Default top-left, as MUI's. */
    anchorOrigin?: Origin;
    /** Which point of the paper attaches there. Default top-left. */
    transformOrigin?: Origin;
    elevation?: Elevation;
    /** On the root layer (MUI's root `sx`, a z-index). */
    className?: string;
    paperClassName?: string;
    paperStyle?: React.CSSProperties;
    /** Props for the paper element (handlers, data-*). */
    paperProps?: React.HTMLAttributes<HTMLDivElement> & Record<`data-${string}`, any>;
    /** Leave the page scrollable behind it. */
    disableScrollLock?: boolean;
    /** Leave focus where it was on open (MUI's disableAutoFocus). Default false. */
    disableAutoFocus?: boolean;
    /** Do not pull focus back in or wrap Tab (MUI's disableEnforceFocus). Default false. */
    disableEnforceFocus?: boolean;
    /** Do not put focus back where it was on close (MUI's disableRestoreFocus). Default false. */
    disableRestoreFocus?: boolean;
    /** Where the layer is portalled (default document.body). */
    container?: Element | null;
    'aria-label'?: string;
    id?: string;
}

const TOP_LEFT: Origin = { vertical: 'top', horizontal: 'left' };

export function Popover(props: PopoverProps) {
    const {
        open, onClose, children, anchorEl, anchorPosition, anchorOrigin = TOP_LEFT, transformOrigin = TOP_LEFT, elevation = 8,
        className, paperClassName, paperStyle, paperProps, disableScrollLock = false, disableAutoFocus = false, disableEnforceFocus = false, disableRestoreFocus = false, container, 'aria-label': ariaLabel, id,
    } = props;
    const mounted = useMounted();
    const [growMs, setGrowMs] = React.useState(0);
    const { present, state } = usePresence(open, growMs);
    const paper = React.useRef<HTMLDivElement | null>(null);
    const [placed, setPlaced] = React.useState(false);
    const close = useLatest(onClose);
    const scope = useScopeStyle();

    const { noteReactFocus } = useOverlay({
        open: open && mounted,
        root: paper,
        disableScrollLock,
        autoFocus: !disableAutoFocus,
        enforceFocus: !disableEnforceFocus,
        restoreFocus: !disableRestoreFocus,
        onEscape: (event) => close.current?.(event, 'escapeKeyDown'),
    });

    const place = React.useCallback(() => {
        const el = paper.current;
        if (!el) return;
        if (anchorPosition) {
            // A point: an empty rect there, so anchorPaper's maths serve both.
            const point = { nodeType: 1, getBoundingClientRect: () => ({ top: anchorPosition.top, left: anchorPosition.left, width: 0, height: 0 }) } as unknown as Element;
            anchorPaper(el, point, TOP_LEFT, transformOrigin);
        } else {
            anchorPaper(el, anchorEl ?? null, anchorOrigin, transformOrigin);
        }
        setPlaced(true);
    }, [anchorEl, anchorPosition, anchorOrigin, transformOrigin]);

    // eslint-disable-next-line react-hooks/exhaustive-deps -- placed after every render while open, as Popover does
    React.useLayoutEffect(() => {
        if (!present || !mounted) { setPlaced(false); return; }
        if (open) {
            place();
            if (paper.current) setGrowMs(autoHeightDuration(paper.current.clientHeight));
        }
    });

    React.useEffect(() => {
        if (!open) return undefined;
        let t: ReturnType<typeof setTimeout> | undefined;
        const onResize = () => { clearTimeout(t); t = setTimeout(place, 166); };
        window.addEventListener('resize', onResize);
        return () => {
            clearTimeout(t);
            window.removeEventListener('resize', onResize);
        };
    }, [open, place]);

    if (!mounted || !present) return null;
    const { className: paperPropsClass, style: paperPropsStyle, ...paperRest } = paperProps || {};
    return createPortal(
        <div
            className={cx('ez-popover', styles.root, className)}
            role="presentation"
            data-ez-overlay=""
            aria-label={ariaLabel}
            id={id}
            style={scope}
            onFocusCapture={noteReactFocus}
        >
            <div className={styles.backdrop} aria-hidden onClick={(e) => close.current?.(e, 'backdropClick')} />
            <div
                {...paperRest}
                ref={paper}
                tabIndex={-1}
                className={cx(
                    'ez-paper',
                    'ez-popover-paper',
                    paperStyles.paper,
                    paperStyles[`e${elevation}`],
                    styles.paper,
                    state === 'entered' && placed && styles.entered,
                    state === 'exiting' && styles.exiting,
                    !placed && styles.unplaced,
                    paperPropsClass,
                    paperClassName,
                )}
                style={{ ['--_g-ms' as string]: growMs, ...paperPropsStyle, ...paperStyle }}
            >
                {children}
            </div>
        </div>,
        container || document.body,
    );
}

export default Popover;
