'use client';
/**
 * Alert: MUI's message strip (@mui/material 5.18, MIT) — a flat Paper in
 * body2 with the severity's icon, the message and, given `onClose`, a small
 * close button. `severity` error / warning / info / success (default, as
 * MUI's), `variant` standard (a tinted fill) or outlined (a 1px edge). The
 * inks MUI computed from the palette's light shade are kit tokens
 * (`--ez-alert-<colour>-ink / -bg / -edge`); the icon is the main colour.
 *
 * Classes: `ez-alert` (globals.css lists it beside `.MuiAlert-root`),
 * `ez-alert-icon`, `ez-alert-message`, `ez-alert-action`; it is an
 * `ez-paper` too, as MUI's was a Paper.
 * MUI → kit: `sx` → `className`.
 */
import * as React from 'react';
import { cx } from './cx';
import { Paper } from './Paper';
import { IconButton } from './IconButton';
import { createIcon } from './icons/createIcon';
import CloseIcon from './icons/Close';
import styles from './Alert.module.css';

export type AlertSeverity = 'error' | 'warning' | 'info' | 'success';

// MUI's own Alert glyphs (internal icons, not the icons-material set).
const SuccessOutlinedIcon = createIcon('SuccessOutlined', undefined, <path d="M20,12A8,8 0 0,1 12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4C12.76,4 13.5,4.11 14.2, 4.31L15.77,2.74C14.61,2.26 13.34,2 12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0, 0 22,12M7.91,10.08L6.5,11.5L11,16L21,6L19.59,4.58L11,13.17L7.91,10.08Z" />);
const ReportProblemOutlinedIcon = createIcon('ReportProblemOutlined', undefined, <path d="M12 5.99L19.53 19H4.47L12 5.99M12 2L1 21h22L12 2zm1 14h-2v2h2v-2zm0-6h-2v4h2v-4z" />);
const ErrorOutlineIcon = createIcon('ErrorOutline', undefined, <path d="M11 15h2v2h-2zm0-8h2v6h-2zm.99-5C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z" />);
const InfoOutlinedIcon = createIcon('InfoOutlined', undefined, <path d="M11,9H13V7H11M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20, 12C20,16.41 16.41,20 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10, 10 0 0,0 12,2M11,17H13V11H11V17Z" />);

const ICONS: Record<AlertSeverity, React.ReactNode> = {
    success: <SuccessOutlinedIcon fontSize="inherit" />,
    warning: <ReportProblemOutlinedIcon fontSize="inherit" />,
    error: <ErrorOutlineIcon fontSize="inherit" />,
    info: <InfoOutlinedIcon fontSize="inherit" />,
};

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
    severity?: AlertSeverity;
    variant?: 'standard' | 'outlined';
    /** Replaces the severity's icon; false drops it. */
    icon?: React.ReactNode | false;
    /** Shows the close button. */
    onClose?: (event: React.MouseEvent<HTMLElement>) => void;
}

export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(function Alert(props, ref) {
    const { severity = 'success', variant = 'standard', icon, onClose, className, children, ...other } = props;
    return (
        <Paper ref={ref} role="alert" elevation={0} className={cx('ez-alert', styles.root, styles[variant], styles[severity], className)} {...other}>
            {icon !== false ? <div className={cx('ez-alert-icon', styles.icon)}>{icon || ICONS[severity]}</div> : null}
            <div className={cx('ez-alert-message', styles.message)}>{children}</div>
            {onClose ? (
                <div className={cx('ez-alert-action', styles.action)}>
                    <IconButton size="small" aria-label="Close" title="Close" color="inherit" onClick={onClose}>
                        <CloseIcon fontSize="small" />
                    </IconButton>
                </div>
            ) : null}
        </Paper>
    );
});

export default Alert;
