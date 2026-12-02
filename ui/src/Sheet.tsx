/**
 * Sheet: the Studio layout's page surface. A rounded panel beside the rail
 * and under the bar, in the surface colour, with the layout's page padding.
 * In a fixed Shell it is the one thing that scrolls: scroll it, not the
 * window, when the page changes (`ref.current.scrollTo(0, 0)`).
 *
 * Corner `--ez-corner-extra-large` (28px), gap to the window's edge
 * `--ez-sheet-inset` (18px), padding `--ez-page-pad-y` / `--ez-page-pad-x`
 * (34px / 40px), colour `--ez-sheet-bg` (the Shell sets it to the surface).
 *
 * Classes: `ez-sheet`.
 */
import * as React from 'react';
import { cx } from './cx';
import styles from './Sheet.module.css';

export interface SheetProps extends React.HTMLAttributes<HTMLElement> {
    /** The element: main (default) for the page, or a div / section where a page has its own main. */
    as?: 'main' | 'div' | 'section';
    /** The layout's page padding (default). False: none, for a page that lays out its own edges. */
    padded?: boolean;
    [data: `data-${string}`]: any;
}

export const Sheet = React.forwardRef<HTMLElement, SheetProps>(function Sheet({ as = 'main', padded = true, className, ...other }, ref) {
    const Element = as as React.ElementType;
    return <Element ref={ref} className={cx('ez-sheet', styles.sheet, padded && styles.padded, className)} {...other} />;
});

export default Sheet;
