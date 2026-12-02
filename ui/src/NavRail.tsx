/**
 * NavRail: the Studio layout's navigation rail. Each item is an icon over a
 * short label. The open item is drawn as a tab in the Sheet's colour that
 * joins the Sheet beside it, with an inside curve above and below, as Photo
 * Studio's rail does. Other items show a pill behind the icon on hover and
 * keyboard focus.
 *
 * Switching destinations, the tab slides to the new item the way ezInputs'
 * Studio tab does: the edge on the side it is heading leads (260ms) and the
 * far edge follows (520ms), so it stretches toward the item and then draws in
 * behind it. It is one element (`ez-nav-rail-tab`), measured from the open
 * item; until it has measured, and on a phone, the open item paints its own
 * tab. Reduced motion moves it without the slide.
 *
 * Put it in a Shell's `nav`. Items are links (`href`) or buttons
 * (`onClick`); the open one is `selected` and gets `aria-current="page"`.
 * Keep labels short: about 11 characters fit.
 *
 * Classes: `ez-nav-rail`, `ez-nav-rail-tab`, `ez-nav-rail-item` (+ `ez-selected`),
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

const useLayoutEffectSafe = typeof window === 'undefined' ? React.useEffect : React.useLayoutEffect;

/** The leading edge's move, and the trailing edge's, which takes longer (ezInputs' StudioNavTab). */
const LEAD_MS = 260;
const TRAIL_MS = 520;

type TabBox = { top: number; bottom: number; left: number };

export const NavRail = React.forwardRef<HTMLElement, NavRailProps>(function NavRail({ align = 'center', className, children, ...other }, ref) {
    const navRef = React.useRef<HTMLElement | null>(null);
    const setRefs = React.useCallback(
        (node: HTMLElement | null) => {
            navRef.current = node;
            if (typeof ref === 'function') ref(node);
            else if (ref) (ref as React.MutableRefObject<HTMLElement | null>).current = node;
        },
        [ref],
    );
    const [box, setBox] = React.useState<TabBox | null>(null);
    const [heading, setHeading] = React.useState<'up' | 'down'>('down');
    const [moving, setMoving] = React.useState(false);
    const last = React.useRef<TabBox | null>(null);

    useLayoutEffectSafe(() => {
        const nav = navRef.current;
        if (!nav) return undefined;
        let settle: ReturnType<typeof setTimeout> | undefined;
        const measure = () => {
            const item = nav.querySelector<HTMLElement>('[aria-current="page"]');
            // No open item, or the rail laid out as a row (a phone): the item paints its own tab.
            if (!item || item.offsetHeight === 0 || getComputedStyle(nav).flexDirection === 'row') {
                last.current = null;
                setBox(null);
                setMoving(false);
                return;
            }
            // Offsets from the nav's padding box, which is what the absolutely
            // placed tab measures from; whole pixels, so its edges stay crisp.
            const top = Math.round(item.offsetTop);
            const next = { top, bottom: Math.round(nav.clientHeight - top - item.offsetHeight), left: Math.round(item.offsetLeft) };
            const prev = last.current;
            if (prev && prev.top === next.top && prev.bottom === next.bottom && prev.left === next.left) return;
            if (prev && next.top !== prev.top) setHeading(next.top > prev.top ? 'down' : 'up');
            last.current = next;
            setBox(next);
            // The first place is taken without a move, so a page opens with
            // the tab already there instead of sliding in from the top.
            if (!prev) settle = setTimeout(() => setMoving(true), 50);
        };
        measure();
        const mutations = new MutationObserver(measure);
        mutations.observe(nav, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-current'] });
        const sizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
        sizes?.observe(nav);
        return () => {
            clearTimeout(settle);
            last.current = null;
            mutations.disconnect();
            sizes?.disconnect();
        };
    }, []);

    const topMs = heading === 'up' ? LEAD_MS : TRAIL_MS;
    const bottomMs = heading === 'down' ? LEAD_MS : TRAIL_MS;
    const tabStyle = box
        ? ({
              top: box.top,
              bottom: box.bottom,
              left: box.left,
              '--_tab-transition': moving ? `top ${topMs}ms var(--_tab-ease), bottom ${bottomMs}ms var(--_tab-ease), left ${LEAD_MS}ms var(--_tab-ease)` : 'none',
          } as React.CSSProperties)
        : undefined;

    return (
        <nav
            ref={setRefs}
            className={cx('ez-nav-rail', styles.rail, align === 'start' && styles.start, className)}
            data-ez-tab={box ? '' : undefined}
            {...other}
        >
            {box && <span aria-hidden="true" className={cx('ez-nav-rail-tab', styles.tab)} style={tabStyle} />}
            {children}
        </nav>
    );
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
