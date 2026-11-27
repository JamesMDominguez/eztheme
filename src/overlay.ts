'use client';
/**
 * What the kit's overlays share (Dialog, Menu, Select's list): a stack of the
 * open ones, so Escape closes only the top; the page's scroll lock; focus held
 * inside the top one; and focus handed back when it closes. Each does what
 * MUI's Modal did (ModalManager, FocusTrap; @mui/material 5.18, MIT), so an
 * overlay of ours and one from the compatibility layer behave alike side by
 * side:
 *
 * - They stack by z-index (1300, as MUI's), not in the browser's top layer: a
 *   modal <dialog> would cover the compatibility layer's menus, tooltips and
 *   snackbars opened while it is up. Our <dialog> is shown non-modally and
 *   this module supplies the modality.
 * - Focus a React child of the overlay moves into (a menu it opens, portalled
 *   elsewhere) counts as inside, as MUI's FocusTrap counts it: the overlay
 *   passes `onFocusCapture={trap.noteReactFocus}` on its root.
 */
import * as React from 'react';

/** A ref that always holds the latest value, updated after render (for handlers read in effects). */
export function useLatest<T>(value: T): React.RefObject<T> {
    const ref = React.useRef(value);
    React.useLayoutEffect(() => { ref.current = value; });
    return ref;
}

// ── The stack ───────────────────────────────────────────────────────────────

const stack: object[] = [];
export function isTopOverlay(token: object): boolean {
    return stack.length > 0 && stack[stack.length - 1] === token;
}

// ── Scroll lock ─────────────────────────────────────────────────────────────

let locks = 0;
let restore: Array<() => void> = [];

function scrollbarSize(doc: Document): number {
    return Math.abs((doc.defaultView || window).innerWidth - doc.documentElement.clientWidth);
}

function lockScroll(doc: Document) {
    locks += 1;
    if (locks > 1) return;
    const body = doc.body;
    const win = doc.defaultView || window;
    // Already locked by the compatibility layer's Modal: leave it to that.
    if (win.getComputedStyle(body).overflow === 'hidden' && body.style.overflow === 'hidden') return;
    const overflowing = win.innerWidth > doc.documentElement.clientWidth;
    if (overflowing) {
        const size = scrollbarSize(doc);
        const prev = body.style.paddingRight;
        const current = parseInt(win.getComputedStyle(body).paddingRight, 10) || 0;
        body.style.paddingRight = `${current + size}px`;
        restore.push(() => { body.style.paddingRight = prev; });
        doc.querySelectorAll<HTMLElement>('.mui-fixed').forEach((el) => {
            const before = el.style.paddingRight;
            const pad = parseInt(win.getComputedStyle(el).paddingRight, 10) || 0;
            el.style.paddingRight = `${pad + size}px`;
            restore.push(() => { el.style.paddingRight = before; });
        });
    }
    const parent = body.parentElement;
    const scroller = parent?.nodeName === 'HTML' && win.getComputedStyle(parent).overflowY === 'scroll' ? parent : body;
    const saved = { overflow: scroller.style.overflow, x: scroller.style.overflowX, y: scroller.style.overflowY };
    scroller.style.overflow = 'hidden';
    restore.push(() => {
        scroller.style.overflow = saved.overflow;
        scroller.style.overflowX = saved.x;
        scroller.style.overflowY = saved.y;
    });
}

function unlockScroll() {
    locks = Math.max(0, locks - 1);
    if (locks > 0) return;
    for (const r of restore.reverse()) r();
    restore = [];
}

// ── Focus ───────────────────────────────────────────────────────────────────

const TABBABLE = 'input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], button:not([disabled]), [tabindex], audio[controls], video[controls], [contenteditable]:not([contenteditable="false"])';

export function tabbables(root: HTMLElement): HTMLElement[] {
    return Array.from(root.querySelectorAll<HTMLElement>(TABBABLE)).filter((el) => {
        if (el.tabIndex < 0 || el.hasAttribute('data-ez-sentinel')) return false;
        if ((el as HTMLInputElement).type === 'radio') return true;
        return !el.closest('[inert]');
    });
}

export interface OverlayOptions {
    open: boolean;
    /** The element focus is held in. */
    root: React.RefObject<HTMLElement | null>;
    /** Where focus goes on open (default: the root itself). */
    initialFocus?: () => HTMLElement | null | undefined;
    disableScrollLock?: boolean;
    /** Called for Escape when this is the top overlay. */
    onEscape?: (event: KeyboardEvent) => void;
    /** Hold Tab inside (a dialog). A menu closes on Tab instead, so it passes false. */
    trapTab?: boolean;
    /** Move focus in on open (default true). False leaves it where it was (MUI's disableAutoFocus). */
    autoFocus?: boolean;
    /** Pull focus back in when it leaves, and wrap Tab (default true). False does neither (MUI's disableEnforceFocus). */
    enforceFocus?: boolean;
    /** Return focus to what had it on close (default true). False does not (MUI's disableRestoreFocus). */
    restoreFocus?: boolean;
}

/**
 * Register an open overlay: on the stack, the scroll locked, focus moved in
 * and held there, Escape answered, and on close focus returned to what had it.
 */
export function useOverlay({ open, root, initialFocus, disableScrollLock = false, onEscape, trapTab = true, autoFocus = true, enforceFocus = true, restoreFocus = true }: OverlayOptions) {
    const token = React.useRef<object>({});
    const reactFocus = React.useRef<EventTarget | null>(null);
    const escape = useLatest(onEscape);
    const initial = useLatest(initialFocus);
    // Read as the overlay opens, as MUI's FocusTrap kept it: a caller often
    // derives it from the state that closing clears.
    const restore = useLatest(restoreFocus);
    // What had focus when `open` turned true, read in render: a child with
    // `autoFocus` takes focus during the commit, before the effect below can see
    // what to hand it back to (MUI's FocusTrap kept the opener from the focus
    // event itself).
    const opener = React.useRef<Element | null | undefined>(undefined);
    if (!open) opener.current = undefined;
    else if (opener.current === undefined && typeof document !== 'undefined') opener.current = document.activeElement;

    React.useEffect(() => {
        if (!open) return undefined;
        const doc = root.current?.ownerDocument || document;
        const focused = doc.activeElement;
        const restoreTo = (focused && root.current?.contains(focused) ? opener.current : focused) as HTMLElement | null | undefined;
        const restoreOnClose = restore.current;
        stack.push(token.current);
        if (!disableScrollLock) lockScroll(doc);

        const el = root.current;
        if (autoFocus && el && !el.contains(doc.activeElement)) {
            const target = initial.current?.() || el;
            if (!target.hasAttribute('tabindex') && target === el) el.setAttribute('tabindex', '-1');
            target.focus({ preventScroll: true });
        }

        const contain = () => {
            const node = root.current;
            if (!enforceFocus || !node || !isTopOverlay(token.current) || !doc.hasFocus()) return;
            const active = doc.activeElement;
            if (!active || node.contains(active)) return;
            // React saw the focus land in a portal of this overlay's tree.
            if (active === reactFocus.current) return;
            reactFocus.current = null;
            node.focus({ preventScroll: true });
        };
        // Escape on the way up, so an overlay of the compatibility layer opened
        // inside this one (its handler stops the event) closes first.
        const escapeKey = (event: KeyboardEvent) => {
            if (!isTopOverlay(token.current)) return;
            if (event.key === 'Escape' && !event.isComposing && escape.current) escape.current(event);
        };
        const keydown = (event: KeyboardEvent) => {
            if (!isTopOverlay(token.current)) return;
            const node = root.current;
            if (event.key !== 'Tab' || !node || !trapTab || !enforceFocus) return;
            // Tab wraps inside the overlay, as MUI's sentinels made it.
            const list = tabbables(node);
            if (!list.length) { event.preventDefault(); node.focus(); return; }
            const first = list[0];
            const last = list[list.length - 1];
            if (event.shiftKey && (doc.activeElement === first || doc.activeElement === node)) { event.preventDefault(); last.focus(); }
            else if (!event.shiftKey && doc.activeElement === last) { event.preventDefault(); first.focus(); }
        };
        doc.addEventListener('focusin', contain);
        doc.addEventListener('keydown', keydown, true);
        doc.addEventListener('keydown', escapeKey);
        const t = token.current;
        return () => {
            doc.removeEventListener('focusin', contain);
            doc.removeEventListener('keydown', keydown, true);
            doc.removeEventListener('keydown', escapeKey);
            const i = stack.lastIndexOf(t);
            if (i >= 0) stack.splice(i, 1);
            if (!disableScrollLock) unlockScroll();
            // Back to whatever had focus before, as MUI's restoreFocus does.
            if (restoreOnClose && restoreTo && typeof restoreTo.focus === 'function' && restoreTo.isConnected) restoreTo.focus({ preventScroll: true });
        };
    }, [open, root, disableScrollLock, trapTab, autoFocus, enforceFocus, escape, initial, restore]);

    /** Pass as the root's onFocusCapture: a focus React routes here from a portal counts as inside. */
    const noteReactFocus = React.useCallback((event: React.FocusEvent) => {
        reactFocus.current = event.target;
    }, []);
    return { noteReactFocus };
}

// ── Mounting ────────────────────────────────────────────────────────────────

/** True once mounted on the client (portals need document.body). */
export function useMounted(): boolean {
    const [mounted, setMounted] = React.useState(false);
    React.useEffect(() => setMounted(true), []);
    return mounted;
}

/**
 * Keep an overlay mounted through its exit: `present` stays true for `exitMs`
 * after `open` goes false, and `state` says which phase it is in, so the CSS
 * can play the enter and exit transitions.
 */
export function usePresence(open: boolean, exitMs: number): { present: boolean; state: 'entering' | 'entered' | 'exiting' } {
    const [present, setPresent] = React.useState(open);
    const [state, setState] = React.useState<'entering' | 'entered' | 'exiting'>(open ? 'entering' : 'exiting');
    React.useEffect(() => {
        if (open) {
            setPresent(true);
            setState('entering');
            // Two frames: the entering style must be painted before entered applies.
            let raf2 = 0;
            const raf1 = requestAnimationFrame(() => { raf2 = requestAnimationFrame(() => setState('entered')); });
            return () => { cancelAnimationFrame(raf1); cancelAnimationFrame(raf2); };
        }
        setState('exiting');
        const t = setTimeout(() => setPresent(false), exitMs);
        return () => clearTimeout(t);
    }, [open, exitMs]);
    return { present: present || open, state: open ? (state === 'exiting' ? 'entering' : state) : 'exiting' };
}

// ── Anchoring (Popover's placement) ─────────────────────────────────────────

export type Vertical = 'top' | 'center' | 'bottom' | number;
export type Horizontal = 'left' | 'center' | 'right' | number;
export interface Origin { vertical: Vertical; horizontal: Horizontal }

const offsetTop = (h: number, v: Vertical) => (typeof v === 'number' ? v : v === 'center' ? h / 2 : v === 'bottom' ? h : 0);
const offsetLeft = (w: number, x: Horizontal) => (typeof x === 'number' ? x : x === 'center' ? w / 2 : x === 'right' ? w : 0);

/**
 * Where a paper goes next to its anchor, kept 16px inside the window, with
 * the transform origin that follows it: MUI Popover's getPositioningStyle.
 */
export function anchorPaper(paper: HTMLElement, anchor: Element | null, anchorOrigin: Origin, transformOrigin: Origin, marginThreshold = 16) {
    const win = paper.ownerDocument.defaultView || window;
    const rect = { width: paper.offsetWidth, height: paper.offsetHeight };
    const origin = { vertical: offsetTop(rect.height, transformOrigin.vertical), horizontal: offsetLeft(rect.width, transformOrigin.horizontal) };
    const a = (anchor && anchor.nodeType === 1 ? anchor : paper.ownerDocument.body).getBoundingClientRect();
    let top = a.top + offsetTop(a.height, anchorOrigin.vertical) - origin.vertical;
    let left = a.left + offsetLeft(a.width, anchorOrigin.horizontal) - origin.horizontal;
    const bottom = top + rect.height;
    const right = left + rect.width;
    const heightThreshold = win.innerHeight - marginThreshold;
    const widthThreshold = win.innerWidth - marginThreshold;
    if (top < marginThreshold) { const d = top - marginThreshold; top -= d; origin.vertical += d; }
    else if (bottom > heightThreshold) { const d = bottom - heightThreshold; top -= d; origin.vertical += d; }
    if (left < marginThreshold) { const d = left - marginThreshold; left -= d; origin.horizontal += d; }
    else if (right > widthThreshold) { const d = right - widthThreshold; left -= d; origin.horizontal += d; }
    paper.style.top = `${Math.round(top)}px`;
    paper.style.left = `${Math.round(left)}px`;
    paper.style.transformOrigin = `${origin.horizontal}px ${origin.vertical}px`;
}

/** MUI's Grow duration for a paper of this height ('auto' timing). */
export function autoHeightDuration(height: number): number {
    if (!height) return 0;
    const constant = height / 36;
    return Math.round((4 + 15 * constant ** 0.25 + constant / 5) * 10);
}

// ── Type-to-jump and roving focus in a list of items ────────────────────────

export interface ListKeys {
    /** The items, in order (focusable, not disabled ones are chosen). */
    items: () => HTMLElement[];
    /** Wrap from last to first and back (Menu yes, Select no). */
    wrap: boolean;
}

const isDisabled = (el: HTMLElement) => el.getAttribute('aria-disabled') === 'true' || (el as HTMLButtonElement).disabled;
const textOf = (el: HTMLElement) => (el.innerText ?? el.textContent ?? '').trim().toLowerCase();

/**
 * MenuList's keyboard: ArrowUp / ArrowDown (wrapping or not), Home / End, and
 * type-to-jump (letters typed within half a second build a prefix; the same
 * letter again moves to the next item starting with it).
 */
export function useListKeys({ items, wrap }: ListKeys) {
    const typed = React.useRef({ keys: [] as string[], repeating: true, previousTime: 0, lastTime: 0 });
    return React.useCallback((event: React.KeyboardEvent<HTMLElement>) => {
        const list = items();
        if (!list.length) return;
        const doc = event.currentTarget.ownerDocument;
        const current = list.indexOf(doc.activeElement as HTMLElement);
        const step = (from: number, dir: 1 | -1): HTMLElement | null => {
            let i = from;
            for (let n = 0; n < list.length; n++) {
                i += dir;
                if (i >= list.length) { if (!wrap) return null; i = 0; }
                if (i < 0) { if (!wrap) return null; i = list.length - 1; }
                if (!isDisabled(list[i])) return list[i];
            }
            return null;
        };
        const focus = (el: HTMLElement | null) => { if (el) el.focus(); };
        if (event.key === 'ArrowDown') { event.preventDefault(); focus(step(current < 0 ? -1 : current, 1)); return; }
        if (event.key === 'ArrowUp') { event.preventDefault(); focus(step(current < 0 ? list.length : current, -1)); return; }
        if (event.key === 'Home') { event.preventDefault(); focus(step(-1, 1)); return; }
        if (event.key === 'End') { event.preventDefault(); focus(step(list.length, -1)); return; }
        if (event.key.length !== 1 || event.ctrlKey || event.metaKey || event.altKey) return;
        const t = typed.current;
        const key = event.key.toLowerCase();
        const now = performance.now();
        if (t.keys.length > 0) {
            if (now - t.lastTime > 500) { t.keys = []; t.repeating = true; t.previousTime = now; }
            else if (t.repeating && key !== t.keys[0]) t.repeating = false;
        }
        t.lastTime = now;
        t.keys.push(key);
        const keepFocus = current >= 0 && !t.repeating && textOf(list[current]).startsWith(t.keys.join(''));
        if (keepFocus) { event.preventDefault(); return; }
        // Search from the next item (or the current, building a longer prefix).
        const start = current < 0 ? 0 : (t.repeating ? current + 1 : current);
        for (let n = 0; n < list.length; n++) {
            const el = list[(start + n) % list.length];
            if (isDisabled(el)) continue;
            const txt = textOf(el);
            const match = t.repeating ? txt.startsWith(t.keys[0]) : txt.startsWith(t.keys.join(''));
            if (match) { event.preventDefault(); el.focus(); return; }
        }
    }, [items, wrap]);
}
