/**
 * CircularProgress: the indeterminate spinner, as MUI's drew it
 * (@mui/material 5.18, MIT): the same SVG geometry, keyframes and timing.
 * `size` (40), `color` primary (default) or inherit, `thickness` (3.6).
 *
 * Classes: `ez-circular-progress` (globals.css lists it beside
 * `.MuiCircularProgress-root`). MUI → kit: same props; `sx` → className.
 */
import * as React from 'react';
import { cx } from './cx';
import styles from './CircularProgress.module.css';

const SIZE = 44;

export interface CircularProgressProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'color'> {
    size?: number | string;
    color?: 'primary' | 'inherit';
    thickness?: number;
}

export const CircularProgress = React.forwardRef<HTMLSpanElement, CircularProgressProps>(function CircularProgress(
    { size = 40, color = 'primary', thickness = 3.6, className, style, ...other },
    ref,
) {
    return (
        <span
            ref={ref}
            className={cx('ez-circular-progress', styles.root, color === 'primary' && styles.primary, className)}
            style={{ width: size, height: size, ...style }}
            role="progressbar"
            {...other}
        >
            <svg className={styles.svg} viewBox={`${SIZE / 2} ${SIZE / 2} ${SIZE} ${SIZE}`}>
                <circle className={styles.circle} cx={SIZE} cy={SIZE} r={(SIZE - thickness) / 2} fill="none" strokeWidth={thickness} />
            </svg>
        </span>
    );
});

export default CircularProgress;
