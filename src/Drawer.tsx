'use client';
/**
 * Drawer: MUI's temporary Drawer (@mui/material 5.18, MIT). A sheet on the
 * kit Modal (scrim, focus held, Escape and a scrim click close it, scroll
 * locked) whose paper slides in from its anchor edge, as MUI's Slide moved
 * it: from just past the window's edge, 225ms in the deceleration curve, back
 * out in 195ms on the sharp one. The paper is a Paper at elevation 16, square,
 * fixed to the anchor edge at full height, scrolling inside itself.
 *
 * Only `variant="temporary"` and `anchor="right"` exist so far. The nav's
 * docked Drawer (pageTemplate) is to be added as another `variant`: the paper
 * keeps `ez-drawer-paper` and its anchor class, and the theme rules written
 * for a docked nav stay on `.MuiDrawer-docked` until then.
 *
 * Classes: `ez-drawer` (+ `ez-modal`) on the layer, `ez-drawer-paper` and
 * `ez-drawer-paper-anchor-right` on the paper (globals.css lists
 * `.ez-drawer-paper` beside `.MuiDrawer-paper` in the rules that reach a
 * temporary sheet). MUI → kit: `open`, `onClose`, `anchor` stay; root `sx`
 * (a z-index) → `className`; `PaperProps.sx` → `paperClassName` /
 * `paperStyle`; other `PaperProps` → `paperProps`;
 * `slotProps.backdrop.sx` → `backdropClassName`.
 */
import * as React from 'react';
import { cx } from './cx';
import { Modal, type ModalCloseReason } from './Modal';
import { usePresence } from './overlay';
import { Paper } from './Paper';
import styles from './Drawer.module.css';

export type DrawerAnchor = 'right';

export interface DrawerProps {
    open: boolean;
    onClose?: (event: React.SyntheticEvent | Event, reason: ModalCloseReason) => void;
    /** The edge the sheet comes from. */
    anchor?: DrawerAnchor;
    /** Only the temporary (modal) sheet so far. */
    variant?: 'temporary';
    children?: React.ReactNode;
    /** On the layer (MUI's root `sx`: a z-index). */
    className?: string;
    paperClassName?: string;
    paperStyle?: React.CSSProperties;
    /** Other attributes on the paper (role, aria-*, data-*). */
    paperProps?: React.HTMLAttributes<HTMLDivElement> & Record<`data-${string}`, any>;
    backdropClassName?: string;
}

// theme.transitions: enteringScreen / leavingScreen, easeOut / sharp.
const ENTER_MS = 225;
const EXIT_MS = 195;
const ENTER_EASE = 'cubic-bezier(0.0, 0, 0.2, 1)';
const EXIT_EASE = 'cubic-bezier(0.4, 0, 0.6, 1)';

/** MUI Slide's getTranslateValue for direction "left": just past the window's right edge. */
function offscreen(node: HTMLElement): string {
    const win = node.ownerDocument.defaultView || window;
    const rect = node.getBoundingClientRect();
    const computed = win.getComputedStyle(node).getPropertyValue('transform');
    let offsetX = 0;
    if (computed && computed !== 'none') {
        const values = computed.split('(')[1].split(')')[0].split(',');
        offsetX = parseInt(values[4], 10) || 0;
    }
    return `translateX(${win.innerWidth + offsetX - rect.left}px)`;
}

interface SheetProps {
    anchor: DrawerAnchor;
    /** Open at the first render: no slide, as MUI's Drawer skips its appear. */
    appear: boolean;
    open: boolean;
    className?: string;
    style?: React.CSSProperties;
    paperProps?: DrawerProps['paperProps'];
    tabIndex?: number;
    children?: React.ReactNode;
}

/** The paper and its slide, following the Modal's phase. It takes the Modal's ref. */
const Sheet = React.forwardRef<HTMLDivElement, SheetProps>(function Sheet({ anchor, appear, open, className, style, paperProps, tabIndex, children }, ref) {
    // The Modal keeps this mounted through the exit; its phase is the slide's.
    const { state } = usePresence(open, EXIT_MS);
    const node = React.useRef<HTMLDivElement | null>(null);
    const setRef = React.useCallback((el: HTMLDivElement | null) => {
        node.current = el;
        if (typeof ref === 'function') ref(el);
        else if (ref) ref.current = el;
    }, [ref]);

    React.useLayoutEffect(() => {
        const el = node.current;
        if (!el) return;
        if (state === 'entering') {
            if (!appear) return;
            el.style.transition = '';
            el.style.webkitTransform = offscreen(el);
            el.style.transform = offscreen(el);
            el.style.visibility = '';
        } else if (state === 'entered') {
            if (appear) el.style.transition = `transform ${ENTER_MS}ms ${ENTER_EASE} 0ms`;
            el.style.webkitTransform = 'none';
            el.style.transform = 'none';
        } else {
            el.style.transition = `transform ${EXIT_MS}ms ${EXIT_EASE} 0ms`;
            el.style.webkitTransform = offscreen(el);
            el.style.transform = offscreen(el);
        }
    }, [state, appear]);

    return (
        <Paper
            elevation={16}
            square
            {...paperProps}
            ref={setRef}
            tabIndex={tabIndex}
            className={cx('ez-drawer-paper', `ez-drawer-paper-anchor-${anchor}`, styles.paper, styles[`anchor-${anchor}`], className)}
            style={style}
        >
            {children}
        </Paper>
    );
});

export function Drawer({
    open, onClose, anchor = 'right', children, className, paperClassName, paperStyle, paperProps, backdropClassName,
}: DrawerProps) {
    // MUI's Drawer slides only once it has mounted: a sheet open on the first
    // render is simply there.
    const mounted = React.useRef(false);
    React.useEffect(() => { mounted.current = true; }, []);
    // eslint-disable-next-line react-hooks/refs -- read on purpose, as MUI's Drawer does
    const appear = mounted.current;
    return (
        <Modal
            open={open}
            onClose={onClose}
            exitMs={EXIT_MS}
            backdropMs={ENTER_MS}
            backdropClassName={backdropClassName}
            className={cx('ez-drawer', styles.root, className)}
        >
            <Sheet anchor={anchor} appear={appear} open={open} className={paperClassName} style={paperStyle} paperProps={paperProps}>
                {children}
            </Sheet>
        </Modal>
    );
}

export default Drawer;
