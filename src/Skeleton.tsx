/**
 * Skeleton: a placeholder block while content loads, as MUI's drew it
 * (@mui/material 5.18, MIT). `variant` text (default) / circular /
 * rectangular / rounded, `animation` pulse (default) / wave / false,
 * `width`, `height`. No children.
 *
 * Classes: `ez-skeleton`. The fill is --ez-skeleton-bg (text.primary at 11%,
 * 13% in dark mode), the wave --ez-action-hover. MUI → kit: same props;
 * `sx` → className.
 */
import * as React from 'react';
import { cx } from './cx';
import styles from './Skeleton.module.css';

export interface SkeletonProps extends React.HTMLAttributes<HTMLSpanElement> {
    variant?: 'text' | 'circular' | 'rectangular' | 'rounded';
    animation?: 'pulse' | 'wave' | false;
    width?: number | string;
    height?: number | string;
}

export const Skeleton = React.forwardRef<HTMLSpanElement, SkeletonProps>(function Skeleton(
    { variant = 'text', animation = 'pulse', width, height, className, style, ...other },
    ref,
) {
    return (
        <span
            ref={ref}
            className={cx('ez-skeleton', styles.root, styles[variant], animation && styles[animation], className)}
            style={{ width, height, ...style }}
            {...other}
        />
    );
});

export default Skeleton;
