'use client';
/**
 * Modal and Backdrop: MUI's Modal (@mui/material 5.18, MIT) with its
 * Backdrop slot. It's a fixed layer over the page at the modal z-index (1300),
 * with a fading scrim under one child that the caller places and styles itself
 * (a sheet, a centred panel). Unlike Dialog it draws no paper.
 *
 * Modality comes from overlay.ts, as Dialog's does: focus is moved into the
 * child and held there, Tab wraps, Escape closes, the page scroll is locked,
 * and focus returns on close. A click on the scrim closes it. The layer stays
 * mounted through the exit (MUI's `closeAfterTransition`) for `exitMs`, and
 * `useModalState()` tells the child which phase it is in, so its own fade can
 * follow.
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
import styles from './Modal.module.css';

export type ModalCloseReason = 'backdropClick' | 'escapeKeyDown';
export type ModalState = 'entering' | 'entered' | 'exiting';

const ModalStateContext = React.createContext<ModalState>('entered');

/** The phase of the Modal around this component, for a child's own transition. */
export function useModalState(): ModalState {
    return React.useContext(ModalStateContext);
}

export interface BackdropProps {
    /** Shown or fading out. */
    open: boolean;
    /** The fade, in ms (MUI's Backdrop `timeout`). */
    transitionMs?: number;
    className?: string;
    style?: React.CSSProperties;
    onClick?: React.MouseEventHandler<HTMLDivElement>;
}

/** The scrim: a fixed full-window layer, black at 50% unless a class says otherwise. */
export function Backdrop({ open, transitionMs = 225, className, style, onClick }: BackdropProps) {
    const { state } = usePresence(open, transitionMs);
    return (
        <div
            aria-hidden
            className={cx('ez-backdrop', styles.backdrop, state === 'entered' && styles.shown, className)}
            style={{ transitionDuration: `${transitionMs}ms`, ...style }}
            onClick={onClick}
        />
    );
}

export interface ModalProps {
    open: boolean;
    onClose?: (event: React.SyntheticEvent | Event, reason: ModalCloseReason) => void;
    /** One element: what the modal shows over the scrim. It takes focus on open. */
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
    const { open, onClose, children, exitMs = 225, backdropMs = 225, backdropClassName, className, disableScrollLock = false } = props;
    const mounted = useMounted();
    const { present, state } = usePresence(open, exitMs);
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
    // The child holds focus, as MUI's FocusTrap made it: it gets the ref and,
    // unless it has one, tabIndex -1. It must be an element or forward its ref.
    const child = React.Children.only(children);
    const held = React.cloneElement(child, { ref: root, tabIndex: child.props.tabIndex ?? -1 });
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
            <ModalStateContext.Provider value={state}>{held}</ModalStateContext.Provider>
        </div>,
        document.body,
    );
}

export default Modal;
