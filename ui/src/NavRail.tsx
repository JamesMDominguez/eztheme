/**
 * NavRail: the Studio layout's navigation rail. Each item is an icon over a
 * short label. The open item is drawn as a tab in the Sheet's colour that
 * joins the Sheet beside it, with an inside curve above and below, as Photo
 * Studio's rail does. Other items show a pill behind the icon on hover and
 * keyboard focus.
 *
 * Put it in a Shell's `nav`. Items are links (`href`) or buttons
 * (`onClick`); the open one is `selected` and gets `aria-current="page"`.
 * Keep labels short: about 11 characters fit.
 *
 * Classes: `ez-nav-rail`, `ez-nav-rail-item` (+ `ez-selected`),
 * `ez-nav-rail-icon`, `ez-nav-rail-label`.
 */
import * as React from 'react';
import { cx } from './cx';
import styles from './NavRail.module.css';

export interface NavRailProps extends React.HTMLAttributes<HTMLElement> {
    /** Where the items sit down the rail: centred in the window (default), or from the top. */
    align?: 'center' | 'start';
    /** Names the navigation for screen readers. */
    'aria-label'?: string;
    [data: `data-${string}`]: any;
}

export const NavRail = React.forwardRef<HTMLElement, NavRailProps>(function NavRail({ align = 'center', className, ...other }, ref) {
    return <nav ref={ref} className={cx('ez-nav-rail', styles.rail, align === 'start' && styles.start, className)} {...other} />;
});

export interface NavRailItemProps extends Omit<React.HTMLAttributes<HTMLElement>, 'onClick'> {
    icon: React.ReactNode;
    label: React.ReactNode;
    /** The open destination. */
    selected?: boolean;
    /** A link; without it the item is a button. */
    href?: string;
    target?: string;
    rel?: string;
    onClick?: React.MouseEventHandler<HTMLElement>;
    disabled?: boolean;
    [data: `data-${string}`]: any;
}

export const NavRailItem = React.forwardRef<HTMLElement, NavRailItemProps>(function NavRailItem(props, ref) {
    const { icon, label, selected = false, href, target, rel, onClick, disabled = false, className, ...other } = props;
    const classes = cx('ez-nav-rail-item', styles.item, selected && cx('ez-selected', styles.selected), disabled && cx('ez-disabled', styles.disabled), className);
    const content = (
        <>
            <span className={cx('ez-nav-rail-icon', styles.icon)} aria-hidden="true">{icon}</span>
            <span className={cx('ez-nav-rail-label', styles.label)}>{label}</span>
        </>
    );
    const current = selected ? ('page' as const) : undefined;
    if (href !== undefined && !disabled) {
        return (
            <a ref={ref as React.Ref<HTMLAnchorElement>} className={classes} href={href} target={target} rel={rel} onClick={onClick} aria-current={current} {...other}>
                {content}
            </a>
        );
    }
    return (
        <button ref={ref as React.Ref<HTMLButtonElement>} type="button" className={classes} onClick={onClick} disabled={disabled} aria-current={current} {...other}>
            {content}
        </button>
    );
});

export default NavRail;
