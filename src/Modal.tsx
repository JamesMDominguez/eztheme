'use client';
/**
 * Modal and Backdrop: MUI's Modal (@mui/material 5.18, MIT) with its
 * Backdrop slot. It's a fixed layer over the page at the modal z-index (1300),
 * with a fading scrim under one child that the caller places and styles itself
 * (a sheet, a centred panel). Unlike Dialog it draws no paper.
 *
 * Modality comes from overlay.ts, as Dialog's does: focus is moved into the
 * child and held there, Tab wraps, Escape closes, the page scroll is locked,
 * and focus returns on close. A click on the scrim closes it. The scrim fades
 * with the kit's Fade, as MUI's Backdrop did; the content fades if the caller
 * wraps it in Fade (`<Modal><Fade in={open}><div …/></Fade></Modal>`, MUI's
 * shape), and the layer stays mounted through the exit (MUI's
 * `closeAfterTransition`) for `exitMs`.
 *
 * Classes: `ez-modal`, `ez-backdrop`. MUI → kit: `open`, `onClose(event,
 * 'backdropClick' | 'escapeKeyDown')` stay; `slots={{ backdrop: Backdrop }}`
 * is built in; `slotProps.backdrop.sx` → `backdropClassName`,
 * `slotProps.backdrop.timeout` → `backdropMs`.
 */
import * as React from 'react';
import { createPortal } from 'react-dom';
import { cx } from './cx';
import { useLatest, useMounted, useOverlay, usePresence } from './overlay';
import { useScopeStyle } from './TokenScope';
import { Fade } from './Fade';
import styles from './Modal.module.css';

export type ModalCloseReason = 'backdropClick' | 'escapeKeyDown';
export interface BackdropProps {
    /** Shown or fading out. */
    open: boolean;
    /** The fade, in ms (MUI's Backdrop `timeout`); default MUI's 225 in, 195 out. */
    transitionMs?: number;
    className?: string;
    style?: React.CSSProperties;
    onClick?: React.MouseEventHandler<HTMLDivElement>;
}

/** The scrim: a fixed full-window layer, black at 50% unless a class says otherwise. */
export function Backdrop({ open, transitionMs, className, style, onClick }: BackdropProps) {
    return (
        <Fade in={open} timeout={transitionMs ?? { enter: 225, exit: 195 }}>
            <div aria-hidden className={cx('ez-backdrop', styles.backdrop, className)} style={style} onClick={onClick} />
        </Fade>
    );
}

export interface ModalProps {
    open: boolean;
    onClose?: (event: React.SyntheticEvent | Event, reason: ModalCloseReason) => void;
    /** One element (or a Fade around one): what the modal shows over the scrim. It takes focus on open. */
    children: React.ReactElement<any>;
    /** How long the layer stays mounted after `open` goes false (the exit fades). */
    exitMs?: number;
    /** The scrim's fade, in ms. */
    backdropMs?: number;
    backdropClassName?: string;
    className?: string;
    disableScrollLock?: boolean;
    'aria-labelledby'?: string;
    'aria-label'?: string;
}

export function Modal(props: ModalProps) {
    const { open, onClose, children, exitMs = 225, backdropMs, backdropClassName, className, disableScrollLock = false } = props;
    const mounted = useMounted();
    const { present } = usePresence(open, exitMs);
    const root = React.useRef<HTMLDivElement | null>(null);
    const close = useLatest(onClose);
    const scope = useScopeStyle();
    const { noteReactFocus } = useOverlay({
        open: open && mounted,
        root,
        disableScrollLock,
        onEscape: (event) => close.current?.(event, 'escapeKeyDown'),
    });
    if (!mounted || !present) return null;
    // The content holds focus, as MUI's FocusTrap made it: it gets the ref and,
    // unless it has one, tabIndex -1 (through a Fade, on the Fade's child).
    const child = React.Children.only(children);
    const hold = (el: React.ReactElement<any>) => React.cloneElement(el, { ref: root, tabIndex: el.props.tabIndex ?? -1 });
    const held = child.type === Fade ? React.cloneElement(child, { children: hold(React.Children.only(child.props.children)) }) : hold(child);
    return createPortal(
        <div
            className={cx('ez-modal', styles.root, className)}
            role="presentation"
            aria-labelledby={props['aria-labelledby']}
            aria-label={props['aria-label']}
            data-ez-overlay=""
            style={scope}
            onFocusCapture={noteReactFocus}
        >
            <Backdrop open={open} transitionMs={backdropMs} className={backdropClassName} onClick={(event) => close.current?.(event, 'backdropClick')} />
            {held}
        </div>,
        document.body,
    );
}

export default Modal;
