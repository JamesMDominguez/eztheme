'use client';
/**
 * Badge: MUI's count on a corner (@mui/material 5.18, MIT) — the standard
 * 20px stadium at the top right of its child, `color` primary / secondary /
 * error / warning / info / success or default (no fill), `max` (99, shown as
 * "99+"). A count of 0 or none hides it (scaled to 0), keeping the last
 * number it showed while it goes, as MUI's did.
 *
 * Classes: `ez-badge`, `ez-badge-badge` (+ `ez-badge-invisible`).
 * MUI → kit: `sx={{ '& .MuiBadge-badge': … }}` → `badgeClassName`.
 */
import * as React from 'react';
import { cx } from './cx';
import styles from './Badge.module.css';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
    badgeContent?: React.ReactNode;
    color?: 'default' | 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success';
    max?: number;
    /** On the count itself (MUI's `& .MuiBadge-badge`). */
    badgeClassName?: string;
}

export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(function Badge(props, ref) {
    const { badgeContent, color = 'default', max = 99, badgeClassName, className, children, ...other } = props;
    const last = React.useRef<React.ReactNode>(badgeContent);
    const invisible = badgeContent === 0 || badgeContent == null;
    if (!invisible) last.current = badgeContent;
    const shown = invisible ? last.current : badgeContent;
    const display = shown && Number(shown) > max ? `${max}+` : shown;
    return (
        <span ref={ref} className={cx('ez-badge', styles.root, className)} {...other}>
            {children}
            <span className={cx('ez-badge-badge', styles.badge, color !== 'default' && styles[color], invisible && cx('ez-badge-invisible', styles.invisible), badgeClassName)}>
                {display}
            </span>
        </span>
    );
});

export default Badge;
