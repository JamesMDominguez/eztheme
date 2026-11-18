'use client';
/**
 * Card and CardContent: MUI's (@mui/material 5.18, MIT). A Card is a Paper
 * that clips its content (`overflow: hidden`), `variant` elevation (default,
 * elevation 1) or outlined (flat, a divider edge); CardContent pads it 16px,
 * 24px under the last one.
 *
 * Classes: `ez-card` (globals.css lists it beside `.MuiCard-root`; it is an
 * `ez-paper` too), `ez-card-content`.
 * MUI → kit: `sx` → `className`.
 */
import * as React from 'react';
import { cx } from './cx';
import { Paper } from './Paper';
import styles from './Card.module.css';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    variant?: 'elevation' | 'outlined';
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(function Card({ variant = 'elevation', className, ...other }, ref) {
    return <Paper ref={ref} elevation={variant === 'outlined' ? 0 : 1} className={cx('ez-card', styles.card, variant === 'outlined' && styles.outlined, className)} {...other} />;
});

export const CardContent = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(function CardContent({ className, ...other }, ref) {
    return <div ref={ref} className={cx('ez-card-content', styles.content, className)} {...other} />;
});

export default Card;
