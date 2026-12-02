/**
 * Shell: an app's frame in eztheme's Studio layout, as Photo Studio draws it.
 * A top bar across the window, a navigation rail down the left, and the page
 * on a Sheet beside the rail. The bar and the rail sit on the page colour;
 * only the Sheet scrolls.
 *
 * The sizes are eztheme's layout tokens (`applyLayout('studio')`):
 * `--ez-bar-height` (72px) and `--ez-rail-column` (104px), with those values
 * as the fallbacks. Below 900px the rail becomes a row under the bar.
 *
 *   <Shell bar={<Brand />} nav={<NavRail>…</NavRail>}>
 *       <Sheet>…</Sheet>
 *   </Shell>
 *
 * Classes: `ez-shell`, `ez-shell-bar`, `ez-shell-nav`.
 */
import * as React from 'react';
import { cx } from './cx';
import styles from './Shell.module.css';

export interface ShellProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
    /** The top bar's content: a brand, a search field, actions. Laid out in a row. */
    bar?: React.ReactNode;
    /** The rail: a NavRail. */
    nav?: React.ReactNode;
    /** The page: a Sheet. */
    children?: React.ReactNode;
    /** Fill the window and let only the Sheet scroll (default). False: grow with the content and let the page scroll. */
    fixed?: boolean;
    [data: `data-${string}`]: any;
}

export const Shell = React.forwardRef<HTMLDivElement, ShellProps>(function Shell({ bar, nav, children, fixed = true, className, ...other }, ref) {
    return (
        <div ref={ref} className={cx('ez-shell', styles.shell, fixed && styles.fixed, !nav && styles.noNav, className)} {...other}>
            {bar != null && <header className={cx('ez-shell-bar', styles.bar)}>{bar}</header>}
            {nav != null && <div className={cx('ez-shell-nav', styles.nav)}>{nav}</div>}
            {children}
        </div>
    );
});

export default Shell;
