'use client';
/**
 * Dialog: a modal panel over the page, as MUI's Dialog drew it (the backdrop,
 * the centred paper at elevation 24, the breakpoint widths, the app's 320ms
 * entrance and 200ms exit), on a <dialog> element.
 *
 * Modal the way MUI's was: Escape and a click outside the paper call
 * `onClose(event, reason)`, focus moves into the dialog and is held there,
 * Tab wraps, the page doesn't scroll behind it, and focus returns to what had
 * it on close. It stacks by z-index beside the compatibility layer's overlays
 * (see overlay.ts for why it is not the browser's modal top layer).
 *
 * Pieces: DialogTitle (labels the dialog), or DialogHead (an icon tile, the
 * title, a line under it and a round close, as ezInputs' dialogs open);
 * DialogContent (scrolls), DialogContentText, DialogActions.
 *
 * Inside [data-ez-look="m3"] the dialog takes ezInputs' Material 3 shape:
 * 28px corners and one soft shadow, 28px insets, the actions 24px in. The
 * dialog is portalled to <body>, so the attribute belongs on <html> or <body>.
 *
 * Classes: `ez-dialog`, `ez-dialog-paper` (+ `ez-dialog-paper-fullscreen`),
 * `ez-paper`, `ez-dialog-title`, `ez-dialog-content`, `ez-dialog-actions`,
 * `ez-dialog-head` (+ `ez-dialog-head-tile`, `ez-dialog-head-close`).
 * MUI → kit: `PaperProps={{ sx }}` → `paperClassName`; `PaperProps.style` →
 * `paperStyle`; other props the same. `sx` on the pieces → className.
 */
import * as React from 'react';
import { createPortal } from 'react-dom';
import { cx } from './cx';
import { useLatest, useMounted, useOverlay, usePresence } from './overlay';
import { useScopeStyle } from './TokenScope';
import paperStyles from './Paper.module.css';
import styles from './Dialog.module.css';
import stack from './layout.module.css';
import CloseRounded from './icons/CloseRounded';

export type DialogCloseReason = 'backdropClick' | 'escapeKeyDown';

export interface DialogProps {
    open: boolean;
    onClose?: (event: React.SyntheticEvent | Event, reason: DialogCloseReason) => void;
    children?: React.ReactNode;
    /** The paper's widest, at MUI's breakpoints (xs 444px, sm 600, md 900, lg 1200, xl 1536); false for none. Default sm. */
    maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | false;
    /** Stretch the paper to maxWidth. */
    fullWidth?: boolean;
    fullScreen?: boolean;
    className?: string;
    paperClassName?: string;
    paperStyle?: React.CSSProperties;
    /** Props for the paper element (ref, data-*, handlers). */
    paperProps?: React.HTMLAttributes<HTMLDivElement> & { ref?: React.Ref<HTMLDivElement> } & Record<`data-${string}`, any>;
    'aria-labelledby'?: string;
    'aria-describedby'?: string;
    'aria-label'?: string;
    /** Leave the page scrollable behind it. */
    disableScrollLock?: boolean;
}

const DialogContext = React.createContext<{ titleId?: string }>({});

const EXIT_MS = 200;

export function Dialog(props: DialogProps) {
    const {
        open,
        onClose,
        children,
        maxWidth = 'sm',
        fullWidth = false,
        fullScreen = false,
        className,
        paperClassName,
        paperStyle,
        paperProps,
        'aria-labelledby': labelledByProp,
        'aria-describedby': describedBy,
        'aria-label': ariaLabel,
        disableScrollLock = false,
    } = props;
    const mounted = useMounted();
    const { present, state } = usePresence(open, EXIT_MS);
    const container = React.useRef<HTMLDivElement | null>(null);
    const autoId = React.useId();
    const titleId = labelledByProp ?? `ez-dialog-title-${autoId.replace(/:/g, '')}`;
    const close = useLatest(onClose);
    // A themed subtree's tokens (TokenScope), on the portal root outside it.
    const scope = useScopeStyle();

    const { noteReactFocus } = useOverlay({
        open: open && mounted,
        root: container,
        disableScrollLock,
        onEscape: (event) => close.current?.(event, 'escapeKeyDown'),
    });

    // A press that starts and ends on the container, outside the paper, is a backdrop click.
    const pressedBackdrop = React.useRef(false);
    const handleMouseDown = (event: React.MouseEvent) => {
        pressedBackdrop.current = event.target === event.currentTarget;
    };
    const handleClick = (event: React.MouseEvent) => {
        if (!pressedBackdrop.current || event.target !== event.currentTarget) return;
        pressedBackdrop.current = false;
        close.current?.(event, 'backdropClick');
    };

    const context = React.useMemo(() => ({ titleId }), [titleId]);
    if (!mounted || !present) return null;
    const { className: paperPropsClass, style: paperPropsStyle, ...paperRest } = paperProps || {};
    return createPortal(
        <dialog
            open
            className={cx('ez-dialog', styles.root, state === 'entered' && styles.entered, state === 'exiting' && styles.exiting, className)}
            aria-labelledby={ariaLabel ? undefined : titleId}
            aria-describedby={describedBy}
            aria-label={ariaLabel}
            aria-modal="true"
            data-ez-overlay=""
            style={scope}
            onFocusCapture={noteReactFocus}
        >
            <div className={styles.backdrop} aria-hidden />
            <div
                ref={container}
                className={styles.container}
                role="presentation"
                tabIndex={-1}
                onMouseDown={handleMouseDown}
                onClick={handleClick}
            >
                <div
                    {...paperRest}
                    className={cx(
                        'ez-paper',
                        'ez-dialog-paper',
                        fullScreen && 'ez-dialog-paper-fullscreen',
                        paperStyles.paper,
                        paperStyles.e24,
                        styles.paper,
                        maxWidth ? styles[maxWidth] : styles.none,
                        fullWidth && styles.fullWidth,
                        fullScreen && styles.fullScreen,
                        paperPropsClass,
                        paperClassName,
                    )}
                    style={{ ...paperPropsStyle, ...paperStyle }}
                >
                    <DialogContext.Provider value={context}>{children}</DialogContext.Provider>
                </div>
            </div>
        </dialog>,
        document.body,
    );
}

export interface DialogTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
    [data: `data-${string}`]: any;
}

/** The dialog's name: an h2 in the h6 type, which labels the dialog. */
export const DialogTitle = React.forwardRef<HTMLHeadingElement, DialogTitleProps>(function DialogTitle({ className, id, ...other }, ref) {
    const { titleId } = React.useContext(DialogContext);
    return <h2 ref={ref} id={id ?? titleId} className={cx('ez-dialog-title', styles.title, className)} {...other} />;
});

export interface DialogHeadProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
    /** The icon in the 44px tile. */
    icon?: React.ReactNode;
    /** Replaces the tile with something of your own: an Avatar, a back button. */
    tile?: React.ReactNode;
    /** The dialog's name; rendered as its h2, which labels the dialog. */
    title: React.ReactNode;
    /** One line under the title. */
    subtitle?: React.ReactNode;
    /** The tile's tint: the accent (default), the danger colour for a destructive confirmation, or a plain neutral. */
    tone?: 'primary' | 'danger' | 'neutral';
    /** One more control between the title and the close button. */
    action?: React.ReactNode;
    /** Shows the round close button. */
    onClose?: () => void;
    /** The close button's accessible name. */
    closeLabel?: string;
    [data: `data-${string}`]: any;
}

/**
 * The head ezInputs' dialogs open with: a 44px tile with the icon, the title
 * with a line under it, and a round close at the right. Use it in place of
 * DialogTitle; it labels the dialog the same way.
 */
export const DialogHead = React.forwardRef<HTMLDivElement, DialogHeadProps>(function DialogHead(props, ref) {
    const { icon, tile, title, subtitle, tone = 'primary', action, onClose, closeLabel = 'Close', className, ...other } = props;
    const { titleId } = React.useContext(DialogContext);
    return (
        <div ref={ref} className={cx('ez-dialog-head', styles.head, className)} {...other}>
            {tile ?? (
                <div className={cx('ez-dialog-head-tile', styles.tile, styles[`tile-${tone}`])} aria-hidden="true">
                    {icon}
                </div>
            )}
            <div className={styles.headText}>
                <h2 id={titleId} className={styles.headTitle}>
                    {title}
                </h2>
                {subtitle != null && <div className={styles.headSubtitle}>{subtitle}</div>}
            </div>
            {action}
            {onClose && (
                <button type="button" className={cx('ez-dialog-head-close', styles.close)} aria-label={closeLabel} onClick={onClose}>
                    <CloseRounded fontSize="inherit" />
                </button>
            )}
        </div>
    );
});

export interface DialogContentProps extends React.HTMLAttributes<HTMLDivElement> {
    /** Rules above and below, for content that scrolls between a title and actions. */
    dividers?: boolean;
    [data: `data-${string}`]: any;
}

/** The dialog's body; it scrolls when the paper runs out of height. */
export const DialogContent = React.forwardRef<HTMLDivElement, DialogContentProps>(function DialogContent({ className, dividers = false, ...other }, ref) {
    return <div ref={ref} className={cx('ez-dialog-content', styles.content, dividers && styles.dividers, className)} {...other} />;
});

/** A paragraph of explanation in the secondary text colour. */
export const DialogContentText = React.forwardRef<HTMLParagraphElement, React.HTMLAttributes<HTMLParagraphElement>>(function DialogContentText({ className, ...other }, ref) {
    return <p ref={ref} className={cx('ez-dialog-content-text', styles.contentText, className)} {...other} />;
});

/** The row of buttons at the foot, to the right, 8px apart. */
export const DialogActions = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(function DialogActions({ className, ...other }, ref) {
    return <div ref={ref} className={cx('ez-dialog-actions', styles.actions, className)} {...other} />;
});

/**
 * The footer band: a row of buttons on a tinted strip with a hairline above
 * it, children spaced 8px apart. Use DialogActions for a plain right-aligned
 * row with no band.
 */
export const DialogFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(function DialogFooter({ className, ...other }, ref) {
    return <div ref={ref} className={cx('ez-dialog-footer', stack.spacedRow, styles.footer, className)} {...other} />;
});

export default Dialog;
