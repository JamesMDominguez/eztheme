/**
 * Paper: a surface at an elevation, as MUI's Paper drew it (the theme's
 * paper colour, its corner, the elevation's shadow and dark-mode wash, and
 * the theme's MuiPaper overrides — glass, borders — over them). Dialog, Menu
 * and Popover draw their papers with the same classes.
 *
 * Classes: `ez-paper`. MUI → kit: `elevation`, `square` stay; `sx` →
 * className; `component` → `as`.
 */
import * as React from 'react';
import { cx } from './cx';
import styles from './Paper.module.css';

type Elevation = 0 | 1 | 2 | 3 | 4 | 6 | 8 | 12 | 16 | 24;

export interface PaperProps extends React.HTMLAttributes<HTMLDivElement> {
    /** 0 is flat; default 1, as MUI's. */
    elevation?: Elevation;
    /** No corner. */
    square?: boolean;
    as?: 'div' | 'section' | 'article' | 'li';
    [data: `data-${string}`]: any;
}

export const Paper = React.forwardRef<HTMLDivElement, PaperProps>(function Paper({ elevation = 1, square = false, as = 'div', className, ...other }, ref) {
    const Element = as as React.ElementType;
    return <Element ref={ref} className={cx('ez-paper', styles.paper, styles[`e${elevation}`], square && styles.square, className)} {...other} />;
});

export default Paper;
