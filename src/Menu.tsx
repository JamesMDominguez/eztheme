'use client';
/**
 * Menu: a list of actions in a paper beside its anchor, as MUI's Menu drew
 * it (Popover's placement and Grow, the 8px-padded list, MenuItem's rows).
 *
 * Keyboard, as MUI's MenuList: focus goes to the selected item (or the first)
 * on open; ArrowDown / ArrowUp move and wrap, Home / End jump, typing jumps to
 * the item starting with what was typed; Escape, Tab and a click outside call
 * `onClose(event, reason)`, and focus returns to the trigger.
 *
 * Pieces: MenuItem (`icon` gives the icon and text slots of ListItemIcon +
 * ListItemText; `dense` the 32px row), MenuSubheader, MenuDivider, and
 * MenuList: the same list and keyboard standing on its own, in a Popover or
 * a panel, as MUI's MenuList (`dense` makes its items dense).
 *
 * Classes: `ez-menu`, `ez-menu-paper`, `ez-paper`, `ez-menu-list`,
 * `ez-menu-item`, `ez-menu-divider`; a dense item adds `ez-menu-item-dense`.
 * MUI → kit: `slotProps.paper` / `PaperProps` `{ sx, style, elevation }` →
 * `paperClassName`, `paperStyle`, `elevation`; `MenuListProps` → `listProps`.
 */
import * as React from 'react';
import { createPortal } from 'react-dom';
import { ButtonBase } from './ButtonBase';
import { cx } from './cx';
import { anchorPaper, autoHeightDuration, type Origin, useLatest, useListKeys, useMounted, useOverlay, usePresence } from './overlay';
import { useScopeStyle } from './TokenScope';
import paperStyles from './Paper.module.css';
import styles from './Menu.module.css';

export type MenuCloseReason = 'backdropClick' | 'escapeKeyDown' | 'tabKeyDown';
type Elevation = 0 | 1 | 2 | 3 | 4 | 6 | 8 | 12 | 16 | 24;

/** What a list of items tells its MenuItems: their role, and for a Select, which is chosen. */
interface ListContextValue {
    itemRole: 'menuitem' | 'option';
    isSelected?: (value: unknown) => boolean;
    choose?: (value: unknown, event: React.SyntheticEvent) => void;
    /** A dense list's items are dense (MUI's ListContext). */
    dense?: boolean;
}
export const MenuListContext = React.createContext<ListContextValue>({ itemRole: 'menuitem' });

export interface MenuSurfaceProps {
    open: boolean;
    anchorEl: Element | null | undefined;
    onClose?: (event: React.SyntheticEvent | Event, reason: MenuCloseReason) => void;
    children?: React.ReactNode;
    anchorOrigin?: Origin;
    transformOrigin?: Origin;
    elevation?: Elevation;
    className?: string;
    paperClassName?: string;
    paperStyle?: React.CSSProperties;
    listClassName?: string;
    listProps?: React.HTMLAttributes<HTMLUListElement> & Record<`data-${string}`, any>;
    /** On the root, as Menu's onClick (a click anywhere in it, the backdrop included). */
    onClick?: React.MouseEventHandler<HTMLDivElement>;
    disableScrollLock?: boolean;
    /** Where the layer is portalled (default document.body), as MUI's `container`. */
    container?: Element | null;
    /** Move focus to the selected (or first) item on open. Default true. */
    autoFocus?: boolean;
    /** Arrow keys wrap past the ends (a Menu does; a Select's list doesn't). */
    wrap?: boolean;
    listRole?: 'menu' | 'listbox';
    context?: ListContextValue;
    /** On open, focus the selected item rather than the first (MUI's 'selectedMenu'). Default true. */
    focusSelected?: boolean;
    id?: string;
}

const TOP_LEFT: Origin = { vertical: 'top', horizontal: 'left' };

/** The overlay, paper and list a Menu and a Select's options share. */
export function MenuSurface(props: MenuSurfaceProps) {
    const {
        open, anchorEl, onClose, children, anchorOrigin = TOP_LEFT, transformOrigin = TOP_LEFT, elevation = 8,
        className, paperClassName, paperStyle, listClassName, listProps, onClick, disableScrollLock = false,
        autoFocus = true, wrap = true, listRole = 'menu', context, focusSelected = true, id, container,
    } = props;
    const mounted = useMounted();
    const [growMs, setGrowMs] = React.useState(0);
    const { present, state } = usePresence(open, growMs);
    const paper = React.useRef<HTMLDivElement | null>(null);
    const list = React.useRef<HTMLUListElement | null>(null);
    const [placed, setPlaced] = React.useState(false);
    const close = useLatest(onClose);
    // A themed subtree's tokens (TokenScope), on the portal root outside it.
    const scope = useScopeStyle();

    const items = React.useCallback(() => Array.from(list.current?.querySelectorAll<HTMLElement>(':scope > [data-ez-menu-item]') || []), []);
    const listKeys = useListKeys({ items, wrap });

    const { noteReactFocus } = useOverlay({
        open: open && mounted,
        root: paper,
        disableScrollLock,
        trapTab: false,
        onEscape: (event) => close.current?.(event, 'escapeKeyDown'),
        initialFocus: () => {
            if (!autoFocus) return list.current;
            const all = items();
            return (focusSelected ? all.find((el) => el.hasAttribute('data-selected') && el.getAttribute('aria-disabled') !== 'true') : undefined)
                || all.find((el) => el.getAttribute('aria-disabled') !== 'true')
                || list.current;
        },
    });

    const place = React.useCallback(() => {
        const el = paper.current;
        if (!el) return;
        anchorPaper(el, anchorEl ?? null, anchorOrigin, transformOrigin);
        setPlaced(true);
    }, [anchorEl, anchorOrigin, transformOrigin]);

    // eslint-disable-next-line react-hooks/exhaustive-deps -- placed after every render while open, as Popover does
    React.useLayoutEffect(() => {
        if (!present || !mounted) { setPlaced(false); return; }
        if (open) {
            place();
            if (paper.current) setGrowMs(autoHeightDuration(paper.current.clientHeight));
        }
    });

    React.useEffect(() => {
        if (!open) return undefined;
        let t: ReturnType<typeof setTimeout> | undefined;
        const onResize = () => { clearTimeout(t); t = setTimeout(place, 166); };
        window.addEventListener('resize', onResize);
        if (disableScrollLock) window.addEventListener('scroll', place);
        return () => {
            clearTimeout(t);
            window.removeEventListener('resize', onResize);
            window.removeEventListener('scroll', place);
        };
    }, [open, place, disableScrollLock]);

    const handleListKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
        if (event.key === 'Tab') {
            event.preventDefault();
            close.current?.(event, 'tabKeyDown');
            return;
        }
        listKeys(event);
        listProps?.onKeyDown?.(event);
    };

    if (!mounted || !present) return null;
    const ctx = context || { itemRole: 'menuitem' as const };
    return createPortal(
        <div className={cx('ez-menu', styles.root, className)} role="presentation" data-ez-overlay="" style={scope} onClick={onClick} onFocusCapture={noteReactFocus}>
            <div className={styles.backdrop} aria-hidden onClick={(e) => close.current?.(e, 'backdropClick')} />
            <div
                ref={paper}
                tabIndex={-1}
                className={cx(
                    'ez-paper',
                    'ez-menu-paper',
                    paperStyles.paper,
                    paperStyles[`e${elevation}`],
                    styles.paper,
                    state === 'entered' && placed && styles.entered,
                    state === 'exiting' && styles.exiting,
                    !placed && styles.unplaced,
                    paperClassName,
                )}
                style={{ ['--_g-ms' as string]: growMs, ...paperStyle }}
            >
                <MenuListContext.Provider value={ctx}>
                    {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- the list is role="menu" / "listbox" and owns its arrow keys */}
                    <ul
                        role={listRole}
                        id={id}
                        tabIndex={-1}
                        {...listProps}
                        ref={list}
                        className={cx('ez-menu-list', styles.list, listClassName, listProps?.className)}
                        onKeyDown={handleListKeyDown}
                    >
                        {children}
                    </ul>
                </MenuListContext.Provider>
            </div>
        </div>,
        container || document.body,
    );
}

export interface MenuProps extends Omit<MenuSurfaceProps, 'wrap' | 'listRole' | 'context' | 'focusSelected'> {
    /** As MUI's `variant`: 'selectedMenu' focuses the selected item on open, 'menu' the first. */
    variant?: 'selectedMenu' | 'menu';
}

const BOTTOM_LEFT: Origin = { vertical: 'bottom', horizontal: 'left' };

export function Menu({ variant = 'selectedMenu', anchorOrigin = BOTTOM_LEFT, ...props }: MenuProps) {
    const ctx = React.useMemo<ListContextValue>(() => ({ itemRole: 'menuitem' }), []);
    return <MenuSurface {...props} anchorOrigin={anchorOrigin} wrap listRole="menu" context={ctx} focusSelected={variant === 'selectedMenu'} />;
}

export interface MenuItemProps extends Omit<React.LiHTMLAttributes<HTMLLIElement>, 'value'> {
    /** For a Select's option: the value choosing it sets. */
    value?: unknown;
    selected?: boolean;
    disabled?: boolean;
    /** An icon before the text; with it, the children sit in ListItemText's slot. */
    icon?: React.ReactNode;
    /** Classes for that text slot's span (ListItemText's primaryTypographyProps). */
    textClassName?: string;
    /** MUI's dense row: 32px, body2, 4px above and below. Default: the list's. */
    dense?: boolean;
    [dataOrAria: `data-${string}` | `aria-${string}`]: any;
}

export const MenuItem = React.forwardRef<HTMLLIElement, MenuItemProps>(function MenuItem(props, ref) {
    const { value, selected: selectedProp, disabled = false, icon, textClassName, dense: denseProp, className, children, onClick, role, ...other } = props;
    const ctx = React.useContext(MenuListContext);
    const dense = denseProp ?? ctx.dense ?? false;
    const selected = selectedProp ?? (ctx.isSelected ? ctx.isSelected(value) : false);
    const handleClick = (event: React.MouseEvent<HTMLLIElement>) => {
        if (ctx.choose) ctx.choose(value, event);
        onClick?.(event);
    };
    const option = ctx.itemRole === 'option';
    return (
        <ButtonBase
            ref={ref as React.Ref<HTMLElement>}
            as="li"
            role={role ?? ctx.itemRole}
            tabIndex={-1}
            disabled={disabled}
            data-ez-menu-item=""
            data-value={option && value !== undefined ? String(value) : undefined}
            aria-selected={option ? selected : undefined}
            data-selected={selected ? '' : undefined}
            className={cx('ez-menu-item', styles.item, selected && styles.selected, dense && cx('ez-menu-item-dense', styles.dense), className)}
            onClick={handleClick as React.MouseEventHandler<HTMLElement>}
            {...(other as Record<string, unknown>)}
        >
            {icon !== undefined ? (
                <>
                    <div className={cx('ez-menu-item-icon', styles.icon)}>{icon}</div>
                    <div className={cx('ez-menu-item-text', styles.text)}>
                        <span className={cx(styles.primary, textClassName)}>{children}</span>
                    </div>
                </>
            ) : children}
        </ButtonBase>
    );
});

/**
 * A group heading among the items (MUI's ListSubheader in a Menu or a
 * Select's list): sticky at the top while its group scrolls, never focused
 * or chosen. Class `ez-menu-subheader`.
 */
export function MenuSubheader({ className, ...other }: React.LiHTMLAttributes<HTMLLIElement>) {
    return <li className={cx('ez-menu-subheader', styles.subheader, className)} {...other} />;
}

/** A rule between groups of items. */
export function MenuDivider({ className, ...other }: React.HTMLAttributes<HTMLHRElement>) {
    return <hr className={cx('ez-menu-divider', styles.divider, className)} {...other} />;
}

export interface MenuListProps extends React.HTMLAttributes<HTMLUListElement> {
    /** Its items are dense. */
    dense?: boolean;
    /** Drawn first, inside the list; the list then has no top padding (MUI's List). */
    subheader?: React.ReactNode;
    /** As MUI's: 'selectedMenu' makes the selected item the tab stop, 'menu' the first. */
    variant?: 'selectedMenu' | 'menu';
    /** Stop the arrow keys at the ends instead of wrapping. */
    disableListWrap?: boolean;
    [data: `data-${string}`]: any;
}

/**
 * MUI's MenuList on its own: a role="menu" list of MenuItems that owns its
 * arrow keys (ArrowDown / ArrowUp wrap, Home / End, type-to-jump, disabled
 * items skipped). One item is the tab stop, as MUI's: the selected one, or
 * the first that isn't disabled. Unlike Menu it opens nothing and closes
 * nothing; the caller places it (in a Popover, a panel).
 */
export const MenuList = React.forwardRef<HTMLUListElement, MenuListProps>(function MenuList(props, ref) {
    const { dense = false, subheader, variant = 'selectedMenu', disableListWrap = false, className, children, onKeyDown, ...other } = props;
    const list = React.useRef<HTMLUListElement | null>(null);
    const setRef = React.useCallback((el: HTMLUListElement | null) => {
        list.current = el;
        if (typeof ref === 'function') ref(el);
        else if (ref) ref.current = el;
    }, [ref]);
    const items = React.useCallback(() => Array.from(list.current?.querySelectorAll<HTMLElement>(':scope > [data-ez-menu-item]') || []), []);
    const listKeys = useListKeys({ items, wrap: !disableListWrap });
    const ctx = React.useMemo<ListContextValue>(() => ({ itemRole: 'menuitem', dense }), [dense]);

    // The tab stop, chosen as MUI's MenuList chooses it.
    const kids = React.Children.toArray(children);
    let active = -1;
    kids.forEach((child, index) => {
        if (!React.isValidElement(child)) return;
        const p = child.props as { disabled?: boolean; selected?: boolean };
        if (p.disabled) return;
        if (variant === 'selectedMenu' && p.selected) active = index;
        else if (active === -1 && child.type === MenuItem) active = index;
    });
    const rows = kids.map((child, index) => (
        index === active && React.isValidElement(child) && (child.props as { tabIndex?: number }).tabIndex === undefined
            ? React.cloneElement(child as React.ReactElement<{ tabIndex?: number }>, { tabIndex: 0 })
            : child
    ));

    return (
        <MenuListContext.Provider value={ctx}>
            {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- the list is role="menu" and owns its arrow keys */}
            <ul
                role="menu"
                tabIndex={-1}
                {...other}
                ref={setRef}
                className={cx('ez-menu-list', styles.list, subheader != null && styles.withSubheader, className)}
                onKeyDown={(event) => { listKeys(event); onKeyDown?.(event); }}
            >
                {subheader}
                {rows}
            </ul>
        </MenuListContext.Provider>
    );
});

export default Menu;
