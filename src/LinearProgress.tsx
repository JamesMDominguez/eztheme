'use client';
/**
 * LinearProgress: MUI's 4px bar (@mui/material 5.18, MIT), primary colour.
 * `variant` indeterminate (default; the two sliding bars) or determinate with
 * `value` 0-100 (one bar, translated). The track is the accent lightened (or
 * darkened in dark mode) as MUI computed it: `--ez-progress-track`.
 *
 * Classes: `ez-linear-progress` (role="progressbar"), `ez-linear-progress-bar`.
 * MUI → kit: `sx` → `className`; `'& .MuiLinearProgress-bar'` →
 * `.x :global(.ez-linear-progress-bar)`.
 */
import * as React from 'react';
import { cx } from './cx';
import styles from './LinearProgress.module.css';

export interface LinearProgressProps extends React.HTMLAttributes<HTMLSpanElement> {
    variant?: 'indeterminate' | 'determinate';
    /** 0-100, for determinate. */
    value?: number;
}

export const LinearProgress = React.forwardRef<HTMLSpanElement, LinearProgressProps>(function LinearProgress(props, ref) {
    const { variant = 'indeterminate', value, className, ...other } = props;
    const determinate = variant === 'determinate';
    const aria = determinate && value !== undefined ? { 'aria-valuenow': Math.round(value), 'aria-valuemin': 0, 'aria-valuemax': 100 } : {};
    return (
        <span ref={ref} role="progressbar" className={cx('ez-linear-progress', styles.root, className)} {...aria} {...other}>
            <span
                className={cx('ez-linear-progress-bar', styles.bar, determinate ? styles.bar1Determinate : styles.bar1Indeterminate)}
                style={determinate && value !== undefined ? { transform: `translateX(${value - 100}%)` } : {}}
            />
            {determinate ? null : <span className={cx('ez-linear-progress-bar', styles.bar, styles.bar2Indeterminate)} />}
        </span>
    );
});

export default LinearProgress;
