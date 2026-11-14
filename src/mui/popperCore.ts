/**
 * The positioning engine behind Popper and Tooltip. Ported from
 * @popperjs/core 2.11.8 (MIT, Federico Zivolo and contributors), the
 * `createPopper` MUI 5.18 calls, with its default modifiers: popperOffsets,
 * offset, flip, preventOverflow, arrow, hide, computeStyles, applyStyles and
 * eventListeners. The same reads of the layout, the same maths and the same
 * inline styles and `data-popper-*` attributes, so a popper lands where it
 * did. Left out because nothing passes them: `auto` placements, the `fixed`
 * strategy, `onFirstUpdate`, `setOptions` after creation, IE's quirks.
 */

export type BasePlacement = 'top' | 'bottom' | 'right' | 'left';
export type Placement = BasePlacement | `${BasePlacement}-start` | `${BasePlacement}-end`;

interface Rect { width: number; height: number; x: number; y: number }
interface ClientRect extends Rect { top: number; right: number; bottom: number; left: number }
type SideObject = { top: number; right: number; bottom: number; left: number };

export interface VirtualElement { getBoundingClientRect: () => any; contextElement?: Element }

export interface Modifier {
    name: string;
    enabled?: boolean;
    phase?: string;
    requires?: string[];
    requiresIfExists?: string[];
    fn?: (args: { state: State; options: any; name: string; instance: Instance }) => State | void;
    effect?: (args: { state: State; options: any; name: string; instance: Instance }) => (() => void) | void;
    options?: Record<string, any>;
    data?: Record<string, any>;
}

export interface State {
    placement: Placement;
    orderedModifiers: Modifier[];
    options: { placement: Placement; modifiers: Modifier[]; strategy: 'absolute' };
    modifiersData: Record<string, any>;
    elements: { reference: Element | VirtualElement; popper: HTMLElement; arrow?: HTMLElement };
    attributes: Record<string, Record<string, string | boolean>>;
    styles: Record<string, Record<string, string>>;
    rects: { reference: Rect; popper: Rect };
    scrollParents: { reference: Array<Element | Window | VisualViewport>; popper: Array<Element | Window | VisualViewport> };
    reset: boolean;
}

export interface Instance {
    state: State;
    forceUpdate: () => void;
    update: () => Promise<State>;
    destroy: () => void;
}

// ---------------------------------------------------------------- dom-utils

function getWindow(node: any): Window {
    if (node == null) return window;
    if (node.toString() !== '[object Window]') {
        const ownerDocument = node.ownerDocument;
        return ownerDocument ? ownerDocument.defaultView || window : window;
    }
    return node;
}

function isElement(node: any): node is Element {
    const OwnElement = (getWindow(node) as any).Element;
    return node instanceof OwnElement || node instanceof Element;
}

function isHTMLElement(node: any): node is HTMLElement {
    const OwnElement = (getWindow(node) as any).HTMLElement;
    return node instanceof OwnElement || node instanceof HTMLElement;
}

function isShadowRoot(node: any): node is ShadowRoot {
    if (typeof ShadowRoot === 'undefined') return false;
    const OwnElement = (getWindow(node) as any).ShadowRoot;
    return node instanceof OwnElement || node instanceof ShadowRoot;
}

const { max, min, round } = Math;

function getUAString(): string {
    const uaData = (navigator as any).userAgentData;
    if (uaData != null && uaData.brands && Array.isArray(uaData.brands)) return uaData.brands.map((item: any) => `${item.brand}/${item.version}`).join(' ');
    return navigator.userAgent;
}

function isLayoutViewport() {
    return !/^((?!chrome|android).)*safari/i.test(getUAString());
}

function getBoundingClientRect(element: Element | VirtualElement, includeScale = false): ClientRect {
    const clientRect = element.getBoundingClientRect();
    let scaleX = 1;
    let scaleY = 1;
    if (includeScale && isHTMLElement(element)) {
        scaleX = element.offsetWidth > 0 ? round(clientRect.width) / element.offsetWidth || 1 : 1;
        scaleY = element.offsetHeight > 0 ? round(clientRect.height) / element.offsetHeight || 1 : 1;
    }
    // The visual viewport's offsets apply only to a fixed strategy, which nothing uses.
    const x = clientRect.left / scaleX;
    const y = clientRect.top / scaleY;
    const width = clientRect.width / scaleX;
    const height = clientRect.height / scaleY;
    return { width, height, top: y, right: x + width, bottom: y + height, left: x, x, y };
}

function getWindowScroll(node: any) {
    const win = getWindow(node);
    return { scrollLeft: win.pageXOffset, scrollTop: win.pageYOffset };
}

function getNodeScroll(node: any) {
    if (node === getWindow(node) || !isHTMLElement(node)) return getWindowScroll(node);
    return { scrollLeft: node.scrollLeft, scrollTop: node.scrollTop };
}

function getNodeName(element: any): string | null {
    return element ? (element.nodeName || '').toLowerCase() : null;
}

function getDocumentElement(element: any): HTMLElement {
    return ((isElement(element) ? element.ownerDocument : element.document) || window.document).documentElement;
}

function getWindowScrollBarX(element: any): number {
    return getBoundingClientRect(getDocumentElement(element)).left + getWindowScroll(element).scrollLeft;
}

function getComputedStyle(element: Element): CSSStyleDeclaration {
    return getWindow(element).getComputedStyle(element);
}

function isScrollParent(element: Element): boolean {
    const { overflow, overflowX, overflowY } = getComputedStyle(element);
    return /auto|scroll|overlay|hidden/.test(overflow + overflowY + overflowX);
}

function isElementScaled(element: HTMLElement) {
    const rect = element.getBoundingClientRect();
    const scaleX = round(rect.width) / element.offsetWidth || 1;
    const scaleY = round(rect.height) / element.offsetHeight || 1;
    return scaleX !== 1 || scaleY !== 1;
}

/** The composite rect of an element relative to its offsetParent. */
function getCompositeRect(elementOrVirtualElement: Element | VirtualElement, offsetParent: any): Rect {
    const isOffsetParentAnElement = isHTMLElement(offsetParent);
    const offsetParentIsScaled = isHTMLElement(offsetParent) && isElementScaled(offsetParent);
    const documentElement = getDocumentElement(offsetParent);
    const rect = getBoundingClientRect(elementOrVirtualElement, offsetParentIsScaled);
    let scroll = { scrollLeft: 0, scrollTop: 0 };
    let offsets = { x: 0, y: 0 };
    if (isOffsetParentAnElement || !isOffsetParentAnElement) {
        if (getNodeName(offsetParent) !== 'body' || isScrollParent(documentElement)) scroll = getNodeScroll(offsetParent);
        if (isHTMLElement(offsetParent)) {
            offsets = getBoundingClientRect(offsetParent, true);
            offsets.x += offsetParent.clientLeft;
            offsets.y += offsetParent.clientTop;
        } else if (documentElement) {
            offsets.x = getWindowScrollBarX(documentElement);
        }
    }
    return { x: rect.left + scroll.scrollLeft - offsets.x, y: rect.top + scroll.scrollTop - offsets.y, width: rect.width, height: rect.height };
}

/** The layout rect: offsetWidth/Height unless the client rect is within a pixel. */
function getLayoutRect(element: HTMLElement): Rect {
    const clientRect = getBoundingClientRect(element);
    let width = element.offsetWidth;
    let height = element.offsetHeight;
    if (Math.abs(clientRect.width - width) <= 1) width = clientRect.width;
    if (Math.abs(clientRect.height - height) <= 1) height = clientRect.height;
    return { x: element.offsetLeft, y: element.offsetTop, width, height };
}

function getParentNode(element: any): any {
    if (getNodeName(element) === 'html') return element;
    return element.assignedSlot || element.parentNode || (isShadowRoot(element) ? element.host : null) || getDocumentElement(element);
}

function getScrollParent(node: any): HTMLElement {
    if (['html', 'body', '#document'].indexOf(getNodeName(node) as string) >= 0) return node.ownerDocument.body;
    if (isHTMLElement(node) && isScrollParent(node)) return node;
    return getScrollParent(getParentNode(node));
}

/** Every scroll parent up to the window: what scroll listeners attach to. */
function listScrollParents(element: any, list: any[] = []): any[] {
    const scrollParent = getScrollParent(element);
    const isBody = scrollParent === element.ownerDocument?.body;
    const win = getWindow(scrollParent);
    const target = isBody ? ([win] as any[]).concat(win.visualViewport || [], isScrollParent(scrollParent) ? scrollParent : []) : scrollParent;
    const updatedList = list.concat(target);
    return isBody ? updatedList : updatedList.concat(listScrollParents(getParentNode(target)));
}

function isTableElement(element: any) {
    return ['table', 'td', 'th'].indexOf(getNodeName(element) as string) >= 0;
}

function getTrueOffsetParent(element: any): Element | null {
    if (!isHTMLElement(element) || getComputedStyle(element).position === 'fixed') return null;
    return element.offsetParent;
}

/** The containing block an absolute element falls back to when offsetParent says null. */
function getContainingBlock(element: any) {
    const isFirefox = /firefox/i.test(getUAString());
    let currentNode = getParentNode(element);
    if (isShadowRoot(currentNode)) currentNode = currentNode.host;
    while (isHTMLElement(currentNode) && ['html', 'body'].indexOf(getNodeName(currentNode) as string) < 0) {
        const css = getComputedStyle(currentNode);
        if (
            css.transform !== 'none' || css.perspective !== 'none' || css.contain === 'paint' || ['transform', 'perspective'].indexOf(css.willChange) !== -1
            || (isFirefox && css.willChange === 'filter') || (isFirefox && css.filter && css.filter !== 'none')
        ) return currentNode;
        currentNode = currentNode.parentNode;
    }
    return null;
}

function getOffsetParent(element: any): any {
    const win = getWindow(element);
    let offsetParent = getTrueOffsetParent(element);
    while (offsetParent && isTableElement(offsetParent) && getComputedStyle(offsetParent).position === 'static') offsetParent = getTrueOffsetParent(offsetParent);
    if (offsetParent && (getNodeName(offsetParent) === 'html' || (getNodeName(offsetParent) === 'body' && getComputedStyle(offsetParent).position === 'static'))) return win;
    return offsetParent || getContainingBlock(element) || win;
}

// ---------------------------------------------------------------- enums

const top = 'top';
const bottom = 'bottom';
const right = 'right';
const left = 'left';
const basePlacements: BasePlacement[] = [top, bottom, right, left];
const start = 'start';
const end = 'end';
const placements = basePlacements.concat(['auto' as BasePlacement]).reduce<string[]>((acc, placement) => acc.concat([placement, `${placement}-${start}`, `${placement}-${end}`]), []);
const modifierPhases = ['beforeRead', 'read', 'afterRead', 'beforeMain', 'main', 'afterMain', 'beforeWrite', 'write', 'afterWrite'];

// ---------------------------------------------------------------- utils

function order(modifiers: Modifier[]): Modifier[] {
    const map = new Map<string, Modifier>();
    const visited = new Set<string>();
    const result: Modifier[] = [];
    modifiers.forEach((modifier) => {
        map.set(modifier.name, modifier);
    });
    // Each modifier after the ones it requires.
    function sort(modifier: Modifier) {
        visited.add(modifier.name);
        const requires = ([] as string[]).concat(modifier.requires || [], modifier.requiresIfExists || []);
        requires.forEach((dep) => {
            if (!visited.has(dep)) {
                const depModifier = map.get(dep);
                if (depModifier) sort(depModifier);
            }
        });
        result.push(modifier);
    }
    modifiers.forEach((modifier) => {
        if (!visited.has(modifier.name)) sort(modifier);
    });
    return result;
}

function orderModifiers(modifiers: Modifier[]): Modifier[] {
    const orderedModifiers = order(modifiers);
    return modifierPhases.reduce<Modifier[]>((acc, phase) => acc.concat(orderedModifiers.filter((modifier) => modifier.phase === phase)), []);
}

function debounce<T>(fn: () => T): () => Promise<T> {
    let pending: Promise<T> | undefined;
    return () => {
        if (!pending) {
            pending = new Promise((resolve) => {
                Promise.resolve().then(() => {
                    pending = undefined;
                    resolve(fn());
                });
            });
        }
        return pending;
    };
}

function mergeByName(modifiers: Modifier[]): Modifier[] {
    const merged = modifiers.reduce<Record<string, Modifier>>((acc, current) => {
        const existing = acc[current.name];
        acc[current.name] = existing
            ? { ...existing, ...current, options: { ...existing.options, ...current.options }, data: { ...existing.data, ...current.data } }
            : current;
        return acc;
    }, {});
    return Object.keys(merged).map((key) => merged[key]);
}

function getViewportRect(element: any): Rect {
    const win = getWindow(element);
    const html = getDocumentElement(element);
    const visualViewport = win.visualViewport;
    let width = html.clientWidth;
    let height = html.clientHeight;
    let x = 0;
    let y = 0;
    if (visualViewport) {
        width = visualViewport.width;
        height = visualViewport.height;
        if (isLayoutViewport()) {
            x = visualViewport.offsetLeft;
            y = visualViewport.offsetTop;
        }
    }
    return { width, height, x: x + getWindowScrollBarX(element), y };
}

function getDocumentRect(element: HTMLElement): Rect {
    const html = getDocumentElement(element);
    const winScroll = getWindowScroll(element);
    const body = element.ownerDocument?.body;
    const width = max(html.scrollWidth, html.clientWidth, body ? body.scrollWidth : 0, body ? body.clientWidth : 0);
    const height = max(html.scrollHeight, html.clientHeight, body ? body.scrollHeight : 0, body ? body.clientHeight : 0);
    let x = -winScroll.scrollLeft + getWindowScrollBarX(element);
    const y = -winScroll.scrollTop;
    if (getComputedStyle(body || html).direction === 'rtl') x += max(html.clientWidth, body ? body.clientWidth : 0) - width;
    return { width, height, x, y };
}

function contains(parent: Element, child: any): boolean {
    const rootNode = child.getRootNode && child.getRootNode();
    if (parent.contains(child)) return true;
    if (rootNode && isShadowRoot(rootNode)) {
        let next = child;
        do {
            if (next && parent.isSameNode(next)) return true;
            next = next.parentNode || next.host;
        } while (next);
    }
    return false;
}

function rectToClientRect(rect: Rect): ClientRect {
    return { ...rect, left: rect.x, top: rect.y, right: rect.x + rect.width, bottom: rect.y + rect.height };
}

function getInnerBoundingClientRect(element: Element): ClientRect {
    const rect = getBoundingClientRect(element, false);
    rect.top += element.clientTop;
    rect.left += element.clientLeft;
    rect.bottom = rect.top + element.clientHeight;
    rect.right = rect.left + element.clientWidth;
    rect.width = element.clientWidth;
    rect.height = element.clientHeight;
    rect.x = rect.left;
    rect.y = rect.top;
    return rect;
}

function getClientRectFromMixedType(element: Element, clippingParent: any): ClientRect {
    if (clippingParent === 'viewport') return rectToClientRect(getViewportRect(element));
    if (isElement(clippingParent)) return getInnerBoundingClientRect(clippingParent);
    return rectToClientRect(getDocumentRect(getDocumentElement(element)));
}

/** The scroll parents that clip the element (an absolute one escapes those below its offset parent). */
function getClippingParents(element: Element): Element[] {
    const clippingParents = listScrollParents(getParentNode(element));
    const canEscapeClipping = ['absolute', 'fixed'].indexOf(getComputedStyle(element).position) >= 0;
    const clipperElement = canEscapeClipping && isHTMLElement(element) ? getOffsetParent(element) : element;
    if (!isElement(clipperElement)) return [];
    return clippingParents.filter((clippingParent) => isElement(clippingParent) && contains(clippingParent, clipperElement) && getNodeName(clippingParent) !== 'body');
}

function getClippingRect(element: Element, boundary: any, rootBoundary: any): ClientRect {
    const mainClippingParents = boundary === 'clippingParents' ? getClippingParents(element) : [].concat(boundary);
    const clippingParents = [...mainClippingParents, rootBoundary];
    const firstClippingParent = clippingParents[0];
    const clippingRect = clippingParents.reduce((accRect: ClientRect, clippingParent: any) => {
        const rect = getClientRectFromMixedType(element, clippingParent);
        accRect.top = max(rect.top, accRect.top);
        accRect.right = min(rect.right, accRect.right);
        accRect.bottom = min(rect.bottom, accRect.bottom);
        accRect.left = max(rect.left, accRect.left);
        return accRect;
    }, getClientRectFromMixedType(element, firstClippingParent));
    clippingRect.width = clippingRect.right - clippingRect.left;
    clippingRect.height = clippingRect.bottom - clippingRect.top;
    clippingRect.x = clippingRect.left;
    clippingRect.y = clippingRect.top;
    return clippingRect;
}

function getBasePlacement(placement: string): BasePlacement {
    return placement.split('-')[0] as BasePlacement;
}

function getVariation(placement: string): string | undefined {
    return placement.split('-')[1];
}

function getMainAxisFromPlacement(placement: string): 'x' | 'y' {
    return ['top', 'bottom'].indexOf(placement) >= 0 ? 'x' : 'y';
}

function computeOffsets({ reference, element, placement }: { reference: Rect; element: Rect; placement?: string }): { x: number; y: number } {
    const basePlacement = placement ? getBasePlacement(placement) : null;
    const variation = placement ? getVariation(placement) : null;
    const commonX = reference.x + reference.width / 2 - element.width / 2;
    const commonY = reference.y + reference.height / 2 - element.height / 2;
    let offsets: { x: number; y: number };
    switch (basePlacement) {
    case top:
        offsets = { x: commonX, y: reference.y - element.height };
        break;
    case bottom:
        offsets = { x: commonX, y: reference.y + reference.height };
        break;
    case right:
        offsets = { x: reference.x + reference.width, y: commonY };
        break;
    case left:
        offsets = { x: reference.x - element.width, y: commonY };
        break;
    default:
        offsets = { x: reference.x, y: reference.y };
    }
    const mainAxis = basePlacement ? getMainAxisFromPlacement(basePlacement) : null;
    if (mainAxis != null) {
        const len = mainAxis === 'y' ? 'height' : 'width';
        if (variation === start) offsets[mainAxis] -= reference[len] / 2 - element[len] / 2;
        else if (variation === end) offsets[mainAxis] += reference[len] / 2 - element[len] / 2;
    }
    return offsets;
}

function getFreshSideObject(): SideObject {
    return { top: 0, right: 0, bottom: 0, left: 0 };
}

function mergePaddingObject(paddingObject: Partial<SideObject>): SideObject {
    return { ...getFreshSideObject(), ...paddingObject };
}

function expandToHashMap(value: number, keys: string[]): Record<string, number> {
    return keys.reduce<Record<string, number>>((hashMap, key) => {
        hashMap[key] = value;
        return hashMap;
    }, {});
}

/** How far each side of the popper (or reference) overflows its clipping rect; positive overflows. */
function detectOverflow(state: State, options: { placement?: Placement; boundary?: any; rootBoundary?: any; elementContext?: 'popper' | 'reference'; altBoundary?: boolean; padding?: any } = {}): SideObject {
    const {
        placement = state.placement, boundary = 'clippingParents', rootBoundary = 'viewport', elementContext = 'popper', altBoundary = false, padding = 0,
    } = options;
    const paddingObject = mergePaddingObject(typeof padding !== 'number' ? padding : expandToHashMap(padding, basePlacements));
    const altContext = elementContext === 'popper' ? 'reference' : 'popper';
    const popperRect = state.rects.popper;
    const element: any = state.elements[altBoundary ? altContext : elementContext];
    const clippingClientRect = getClippingRect(isElement(element) ? element : element.contextElement || getDocumentElement(state.elements.popper), boundary, rootBoundary);
    const referenceClientRect = getBoundingClientRect(state.elements.reference);
    const popperOffsets = computeOffsets({ reference: referenceClientRect, element: popperRect, placement });
    const popperClientRect = rectToClientRect({ ...popperRect, ...popperOffsets });
    const elementClientRect = elementContext === 'popper' ? popperClientRect : referenceClientRect;
    const overflowOffsets: SideObject = {
        top: clippingClientRect.top - elementClientRect.top + paddingObject.top,
        bottom: elementClientRect.bottom - clippingClientRect.bottom + paddingObject.bottom,
        left: clippingClientRect.left - elementClientRect.left + paddingObject.left,
        right: elementClientRect.right - clippingClientRect.right + paddingObject.right,
    };
    const offsetData = state.modifiersData.offset;
    // Offsets apply only to the popper element.
    if (elementContext === 'popper' && offsetData) {
        const offset = offsetData[placement];
        (Object.keys(overflowOffsets) as Array<keyof SideObject>).forEach((key) => {
            const multiply = [right, bottom].indexOf(key as BasePlacement) >= 0 ? 1 : -1;
            const axis = [top, bottom].indexOf(key as BasePlacement) >= 0 ? 'y' : 'x';
            overflowOffsets[key] += offset[axis] * multiply;
        });
    }
    return overflowOffsets;
}

// ---------------------------------------------------------------- modifiers

const passive = { passive: true };

const eventListeners: Modifier = {
    name: 'eventListeners',
    enabled: true,
    phase: 'write',
    fn: () => {},
    effect: ({ state, instance, options }) => {
        const { scroll = true, resize = true } = options;
        const win = getWindow(state.elements.popper);
        const scrollParents = [...state.scrollParents.reference, ...state.scrollParents.popper];
        if (scroll) scrollParents.forEach((scrollParent) => scrollParent.addEventListener('scroll', instance.update, passive));
        if (resize) win.addEventListener('resize', instance.update, passive);
        return () => {
            if (scroll) scrollParents.forEach((scrollParent) => scrollParent.removeEventListener('scroll', instance.update, passive as any));
            if (resize) win.removeEventListener('resize', instance.update, passive as any);
        };
    },
    data: {},
};

const popperOffsets: Modifier = {
    name: 'popperOffsets',
    enabled: true,
    phase: 'read',
    fn: ({ state, name }) => {
        state.modifiersData[name] = computeOffsets({ reference: state.rects.reference, element: state.rects.popper, placement: state.placement });
    },
    data: {},
};

const unsetSides = { top: 'auto', right: 'auto', bottom: 'auto', left: 'auto' };

/** Rounded to the nearest device pixel. */
function roundOffsetsByDPR({ x, y }: { x: number; y: number }, win: Window) {
    const dpr = win.devicePixelRatio || 1;
    return { x: round(x * dpr) / dpr || 0, y: round(y * dpr) / dpr || 0 };
}

function mapToStyles({ popper, popperRect, placement, variation, offsets, position, gpuAcceleration, adaptive, roundOffsets }: {
    popper: HTMLElement; popperRect: Rect; placement: BasePlacement; variation?: string; offsets: Record<string, number>; position: string;
    gpuAcceleration: boolean; adaptive: boolean; roundOffsets: boolean | ((xy: { x: number; y: number }) => { x: number; y: number });
}): Record<string, string> {
    let { x = 0, y = 0 } = offsets;
    ({ x, y } = typeof roundOffsets === 'function' ? roundOffsets({ x, y }) : { x, y });
    const hasX = Object.prototype.hasOwnProperty.call(offsets, 'x');
    const hasY = Object.prototype.hasOwnProperty.call(offsets, 'y');
    let sideX: string = left;
    let sideY: string = top;
    const win = window;
    if (adaptive) {
        let offsetParent = getOffsetParent(popper);
        let heightProp = 'clientHeight';
        let widthProp = 'clientWidth';
        if (offsetParent === getWindow(popper)) {
            offsetParent = getDocumentElement(popper);
            if (getComputedStyle(offsetParent).position !== 'static' && position === 'absolute') {
                heightProp = 'scrollHeight';
                widthProp = 'scrollWidth';
            }
        }
        if (placement === top || ((placement === left || placement === right) && variation === end)) {
            sideY = bottom;
            const offsetY = offsetParent[heightProp];
            y -= offsetY - popperRect.height;
            y *= gpuAcceleration ? 1 : -1;
        }
        if (placement === left || ((placement === top || placement === bottom) && variation === end)) {
            sideX = right;
            const offsetX = offsetParent[widthProp];
            x -= offsetX - popperRect.width;
            x *= gpuAcceleration ? 1 : -1;
        }
    }
    const commonStyles = { position, ...(adaptive && unsetSides) };
    ({ x, y } = roundOffsets === true ? roundOffsetsByDPR({ x, y }, getWindow(popper)) : { x, y });
    if (gpuAcceleration) {
        return {
            ...commonStyles,
            [sideY]: hasY ? '0' : '',
            [sideX]: hasX ? '0' : '',
            // Layer acceleration can disable subpixel rendering, so translate3d only on a high-DPR screen.
            transform: (win.devicePixelRatio || 1) <= 1 ? `translate(${x}px, ${y}px)` : `translate3d(${x}px, ${y}px, 0)`,
        };
    }
    return { ...commonStyles, [sideY]: hasY ? `${y}px` : '', [sideX]: hasX ? `${x}px` : '', transform: '' };
}

const computeStyles: Modifier = {
    name: 'computeStyles',
    enabled: true,
    phase: 'beforeWrite',
    fn: ({ state, options }) => {
        const { gpuAcceleration = true, adaptive = true, roundOffsets = true } = options;
        const commonStyles = {
            placement: getBasePlacement(state.placement),
            variation: getVariation(state.placement),
            popper: state.elements.popper,
            popperRect: state.rects.popper,
            gpuAcceleration,
        };
        if (state.modifiersData.popperOffsets != null) {
            state.styles.popper = {
                ...state.styles.popper,
                ...mapToStyles({ ...commonStyles, offsets: state.modifiersData.popperOffsets, position: state.options.strategy, adaptive, roundOffsets }),
            };
        }
        if (state.modifiersData.arrow != null) {
            state.styles.arrow = {
                ...state.styles.arrow,
                ...mapToStyles({ ...commonStyles, offsets: state.modifiersData.arrow, position: 'absolute', adaptive: false, roundOffsets }),
            };
        }
        state.attributes.popper = { ...state.attributes.popper, 'data-popper-placement': state.placement };
    },
    data: {},
};

const applyStyles: Modifier = {
    name: 'applyStyles',
    enabled: true,
    phase: 'write',
    fn: ({ state }) => {
        Object.keys(state.elements).forEach((name) => {
            const style = state.styles[name] || {};
            const attributes = state.attributes[name] || {};
            const element = (state.elements as any)[name];
            // The arrow is optional, and a reference may be virtual.
            if (!isHTMLElement(element) || !getNodeName(element)) return;
            Object.assign(element.style, style);
            Object.keys(attributes).forEach((attr) => {
                const value = attributes[attr];
                if (value === false) element.removeAttribute(attr);
                else element.setAttribute(attr, value === true ? '' : value);
            });
        });
    },
    effect: ({ state }) => {
        const initialStyles: Record<string, Record<string, string>> = {
            popper: { position: state.options.strategy, left: '0', top: '0', margin: '0' },
            arrow: { position: 'absolute' },
            reference: {},
        };
        Object.assign(state.elements.popper.style, initialStyles.popper);
        state.styles = initialStyles;
        if (state.elements.arrow) Object.assign(state.elements.arrow.style, initialStyles.arrow);
        return () => {
            Object.keys(state.elements).forEach((name) => {
                const element = (state.elements as any)[name];
                const attributes = state.attributes[name] || {};
                const styleProperties = Object.keys(Object.prototype.hasOwnProperty.call(state.styles, name) ? state.styles[name] : initialStyles[name]);
                // Set all values to an empty string to unset them.
                const style = styleProperties.reduce<Record<string, string>>((acc, property) => {
                    acc[property] = '';
                    return acc;
                }, {});
                if (!isHTMLElement(element) || !getNodeName(element)) return;
                Object.assign(element.style, style);
                Object.keys(attributes).forEach((attribute) => {
                    element.removeAttribute(attribute);
                });
            });
        };
    },
    requires: ['computeStyles'],
};

function distanceAndSkiddingToXY(placement: string, rects: State['rects'], offset: any) {
    const basePlacement = getBasePlacement(placement);
    const invertDistance = [left, top].indexOf(basePlacement) >= 0 ? -1 : 1;
    let [skidding, distance] = typeof offset === 'function' ? offset({ ...rects, placement }) : offset;
    skidding = skidding || 0;
    distance = (distance || 0) * invertDistance;
    return [left, right].indexOf(basePlacement) >= 0 ? { x: distance, y: skidding } : { x: skidding, y: distance };
}

const offsetModifier: Modifier = {
    name: 'offset',
    enabled: true,
    phase: 'main',
    requires: ['popperOffsets'],
    fn: ({ state, options, name }) => {
        const { offset = [0, 0] } = options;
        const data = placements.reduce<Record<string, { x: number; y: number }>>((acc, placement) => {
            acc[placement] = distanceAndSkiddingToXY(placement, state.rects, offset);
            return acc;
        }, {});
        const { x, y } = data[state.placement];
        if (state.modifiersData.popperOffsets != null) {
            state.modifiersData.popperOffsets.x += x;
            state.modifiersData.popperOffsets.y += y;
        }
        state.modifiersData[name] = data;
    },
};

const oppositeSide: Record<string, string> = { left: 'right', right: 'left', bottom: 'top', top: 'bottom' };
function getOppositePlacement<T extends string>(placement: T): T {
    return placement.replace(/left|right|bottom|top/g, (matched) => oppositeSide[matched]) as T;
}

const oppositeVariation: Record<string, string> = { start: 'end', end: 'start' };
function getOppositeVariationPlacement(placement: string): string {
    return placement.replace(/start|end/g, (matched) => oppositeVariation[matched]);
}

function getExpandedFallbackPlacements(placement: string): string[] {
    const oppositePlacement = getOppositePlacement(placement);
    return [getOppositeVariationPlacement(placement), oppositePlacement, getOppositeVariationPlacement(oppositePlacement)];
}

const flip: Modifier = {
    name: 'flip',
    enabled: true,
    phase: 'main',
    fn: ({ state, options, name }) => {
        if (state.modifiersData[name]._skip) return;
        const {
            mainAxis: checkMainAxis = true, altAxis: checkAltAxis = true, fallbackPlacements: specifiedFallbackPlacements, padding, boundary, rootBoundary,
            altBoundary, flipVariations = true,
        } = options;
        const preferredPlacement = state.options.placement;
        const basePlacement = getBasePlacement(preferredPlacement);
        const isBasePlacement = basePlacement === preferredPlacement;
        const fallbackPlacements = specifiedFallbackPlacements
            || (isBasePlacement || !flipVariations ? [getOppositePlacement(preferredPlacement)] : getExpandedFallbackPlacements(preferredPlacement));
        const candidatePlacements: Placement[] = [preferredPlacement, ...fallbackPlacements];
        const referenceRect = state.rects.reference;
        const popperRect = state.rects.popper;
        const checksMap = new Map<string, boolean[]>();
        let makeFallbackChecks = true;
        let firstFittingPlacement = candidatePlacements[0];
        for (let i = 0; i < candidatePlacements.length; i++) {
            const placement = candidatePlacements[i];
            const placementBase = getBasePlacement(placement);
            const isStartVariation = getVariation(placement) === start;
            const isVertical = [top, bottom].indexOf(placementBase) >= 0;
            const len = isVertical ? 'width' : 'height';
            const overflow = detectOverflow(state, { placement, boundary, rootBoundary, altBoundary, padding });
            let mainVariationSide: BasePlacement = isVertical ? (isStartVariation ? right : left) : isStartVariation ? bottom : top;
            if (referenceRect[len] > popperRect[len]) mainVariationSide = getOppositePlacement(mainVariationSide);
            const altVariationSide = getOppositePlacement(mainVariationSide);
            const checks: boolean[] = [];
            if (checkMainAxis) checks.push(overflow[placementBase] <= 0);
            if (checkAltAxis) checks.push(overflow[mainVariationSide] <= 0, overflow[altVariationSide] <= 0);
            if (checks.every((check) => check)) {
                firstFittingPlacement = placement;
                makeFallbackChecks = false;
                break;
            }
            checksMap.set(placement, checks);
        }
        if (makeFallbackChecks) {
            // `2` may be desired in some cases – research later
            const numberOfChecks = flipVariations ? 3 : 1;
            for (let n = numberOfChecks; n > 0; n--) {
                const fittingPlacement = candidatePlacements.find((placement) => {
                    const checks = checksMap.get(placement);
                    if (checks) return checks.slice(0, n).every((check) => check);
                    return false;
                });
                if (fittingPlacement) {
                    firstFittingPlacement = fittingPlacement;
                    break;
                }
            }
        }
        if (state.placement !== firstFittingPlacement) {
            state.modifiersData[name]._skip = true;
            state.placement = firstFittingPlacement;
            state.reset = true;
        }
    },
    requiresIfExists: ['offset'],
    data: { _skip: false },
};

function getAltAxis(axis: 'x' | 'y'): 'x' | 'y' {
    return axis === 'x' ? 'y' : 'x';
}

function within(minValue: number, value: number, maxValue: number) {
    return max(minValue, min(value, maxValue));
}

function withinMaxClamp(minValue: number, value: number, maxValue: number) {
    const v = within(minValue, value, maxValue);
    return v > maxValue ? maxValue : v;
}

const preventOverflow: Modifier = {
    name: 'preventOverflow',
    enabled: true,
    phase: 'main',
    fn: ({ state, options, name }) => {
        const { mainAxis: checkMainAxis = true, altAxis: checkAltAxis = false, boundary, rootBoundary, altBoundary, padding, tether = true, tetherOffset = 0 } = options;
        const overflow = detectOverflow(state, { boundary, rootBoundary, padding, altBoundary });
        const basePlacement = getBasePlacement(state.placement);
        const variation = getVariation(state.placement);
        const isBasePlacement = !variation;
        const mainAxis = getMainAxisFromPlacement(basePlacement);
        const altAxis = getAltAxis(mainAxis);
        const offsets = state.modifiersData.popperOffsets;
        const referenceRect = state.rects.reference;
        const popperRect = state.rects.popper;
        const tetherOffsetValue = typeof tetherOffset === 'function' ? tetherOffset({ ...state.rects, placement: state.placement }) : tetherOffset;
        const normalizedTetherOffsetValue = typeof tetherOffsetValue === 'number'
            ? { mainAxis: tetherOffsetValue, altAxis: tetherOffsetValue }
            : { mainAxis: 0, altAxis: 0, ...tetherOffsetValue };
        const offsetModifierState = state.modifiersData.offset ? state.modifiersData.offset[state.placement] : null;
        const data = { x: 0, y: 0 };
        if (!offsets) return;
        if (checkMainAxis) {
            const mainSide = mainAxis === 'y' ? top : left;
            const altSide = mainAxis === 'y' ? bottom : right;
            const len = mainAxis === 'y' ? 'height' : 'width';
            const offset = offsets[mainAxis];
            const minValue = offset + overflow[mainSide];
            const maxValue = offset - overflow[altSide];
            const additive = tether ? -popperRect[len] / 2 : 0;
            const minLen = variation === start ? referenceRect[len] : popperRect[len];
            const maxLen = variation === start ? -popperRect[len] : -referenceRect[len];
            // The arrow is included so it doesn't go outside the reference bounds.
            const arrowElement = state.elements.arrow;
            const arrowRect = tether && arrowElement ? getLayoutRect(arrowElement) : { width: 0, height: 0 };
            const arrowPaddingObject = state.modifiersData['arrow#persistent'] ? state.modifiersData['arrow#persistent'].padding : getFreshSideObject();
            const arrowPaddingMin = arrowPaddingObject[mainSide];
            const arrowPaddingMax = arrowPaddingObject[altSide];
            const arrowLen = within(0, referenceRect[len], arrowRect[len]);
            const minOffset = isBasePlacement
                ? referenceRect[len] / 2 - additive - arrowLen - arrowPaddingMin - normalizedTetherOffsetValue.mainAxis
                : minLen - arrowLen - arrowPaddingMin - normalizedTetherOffsetValue.mainAxis;
            const maxOffset = isBasePlacement
                ? -referenceRect[len] / 2 + additive + arrowLen + arrowPaddingMax + normalizedTetherOffsetValue.mainAxis
                : maxLen + arrowLen + arrowPaddingMax + normalizedTetherOffsetValue.mainAxis;
            const arrowOffsetParent = state.elements.arrow && getOffsetParent(state.elements.arrow);
            const clientOffset = arrowOffsetParent ? (mainAxis === 'y' ? arrowOffsetParent.clientTop || 0 : arrowOffsetParent.clientLeft || 0) : 0;
            const offsetModifierValue = offsetModifierState?.[mainAxis] ?? 0;
            const tetherMin = offset + minOffset - offsetModifierValue - clientOffset;
            const tetherMax = offset + maxOffset - offsetModifierValue;
            const preventedOffset = within(tether ? min(minValue, tetherMin) : minValue, offset, tether ? max(maxValue, tetherMax) : maxValue);
            offsets[mainAxis] = preventedOffset;
            data[mainAxis] = preventedOffset - offset;
        }
        if (checkAltAxis) {
            const mainSide = mainAxis === 'x' ? top : left;
            const altSide = mainAxis === 'x' ? bottom : right;
            const offset = offsets[altAxis];
            const len = altAxis === 'y' ? 'height' : 'width';
            const minValue = offset + overflow[mainSide];
            const maxValue = offset - overflow[altSide];
            const isOriginSide = [top, left].indexOf(basePlacement) !== -1;
            const offsetModifierValue = offsetModifierState?.[altAxis] ?? 0;
            const tetherMin = isOriginSide ? minValue : offset - referenceRect[len] - popperRect[len] - offsetModifierValue + normalizedTetherOffsetValue.altAxis;
            const tetherMax = isOriginSide ? offset + referenceRect[len] + popperRect[len] - offsetModifierValue - normalizedTetherOffsetValue.altAxis : maxValue;
            const preventedOffset = tether && isOriginSide
                ? withinMaxClamp(tetherMin, offset, tetherMax)
                : within(tether ? tetherMin : minValue, offset, tether ? tetherMax : maxValue);
            offsets[altAxis] = preventedOffset;
            data[altAxis] = preventedOffset - offset;
        }
        state.modifiersData[name] = data;
    },
    requiresIfExists: ['offset'],
};

function toPaddingObject(padding: any, state: State): SideObject {
    const value = typeof padding === 'function' ? padding({ ...state.rects, placement: state.placement }) : padding;
    return mergePaddingObject(typeof value !== 'number' ? value : expandToHashMap(value, basePlacements));
}

const arrowModifier: Modifier = {
    name: 'arrow',
    enabled: true,
    phase: 'main',
    fn: ({ state, name, options }) => {
        const arrowElement = state.elements.arrow;
        const offsets = state.modifiersData.popperOffsets;
        const basePlacement = getBasePlacement(state.placement);
        const axis = getMainAxisFromPlacement(basePlacement);
        const isVertical = [left, right].indexOf(basePlacement) >= 0;
        const len = isVertical ? 'height' : 'width';
        if (!arrowElement || !offsets) return;
        const paddingObject = toPaddingObject(options.padding, state);
        const arrowRect = getLayoutRect(arrowElement);
        const minProp = axis === 'y' ? top : left;
        const maxProp = axis === 'y' ? bottom : right;
        const endDiff = state.rects.reference[len] + state.rects.reference[axis] - offsets[axis] - state.rects.popper[len];
        const startDiff = offsets[axis] - state.rects.reference[axis];
        const arrowOffsetParent = getOffsetParent(arrowElement);
        const clientSize = arrowOffsetParent ? (axis === 'y' ? arrowOffsetParent.clientHeight || 0 : arrowOffsetParent.clientWidth || 0) : 0;
        const centerToReference = endDiff / 2 - startDiff / 2;
        // The arrow stays inside the popper, its padding included.
        const minValue = paddingObject[minProp];
        const maxValue = clientSize - arrowRect[len] - paddingObject[maxProp];
        const center = clientSize / 2 - arrowRect[len] / 2 + centerToReference;
        const offset = within(minValue, center, maxValue);
        state.modifiersData[name] = { [axis]: offset, centerOffset: offset - center };
    },
    effect: ({ state, options }) => {
        let { element: arrowElement = '[data-popper-arrow]' } = options;
        if (arrowElement == null) return;
        if (typeof arrowElement === 'string') {
            arrowElement = state.elements.popper.querySelector(arrowElement);
            if (!arrowElement) return;
        }
        if (!contains(state.elements.popper, arrowElement)) return;
        state.elements.arrow = arrowElement;
    },
    requires: ['popperOffsets'],
    requiresIfExists: ['preventOverflow'],
};

function getSideOffsets(overflow: SideObject, rect: Rect, preventedOffsets = { x: 0, y: 0 }): SideObject {
    return {
        top: overflow.top - rect.height - preventedOffsets.y,
        right: overflow.right - rect.width + preventedOffsets.x,
        bottom: overflow.bottom - rect.height + preventedOffsets.y,
        left: overflow.left - rect.width - preventedOffsets.x,
    };
}

function isAnySideFullyClipped(overflow: SideObject) {
    return [top, right, bottom, left].some((side) => overflow[side as BasePlacement] >= 0);
}

const hide: Modifier = {
    name: 'hide',
    enabled: true,
    phase: 'main',
    requiresIfExists: ['preventOverflow'],
    fn: ({ state, name }) => {
        const referenceRect = state.rects.reference;
        const popperRect = state.rects.popper;
        const preventedOffsets = state.modifiersData.preventOverflow;
        const referenceOverflow = detectOverflow(state, { elementContext: 'reference' });
        const popperAltOverflow = detectOverflow(state, { altBoundary: true });
        const referenceClippingOffsets = getSideOffsets(referenceOverflow, referenceRect);
        const popperEscapeOffsets = getSideOffsets(popperAltOverflow, popperRect, preventedOffsets);
        const isReferenceHidden = isAnySideFullyClipped(referenceClippingOffsets);
        const hasPopperEscaped = isAnySideFullyClipped(popperEscapeOffsets);
        state.modifiersData[name] = { referenceClippingOffsets, popperEscapeOffsets, isReferenceHidden, hasPopperEscaped };
        state.attributes.popper = { ...state.attributes.popper, 'data-popper-reference-hidden': isReferenceHidden, 'data-popper-escaped': hasPopperEscaped };
    },
};

const defaultModifiers = [eventListeners, popperOffsets, computeStyles, applyStyles, offsetModifier, flip, preventOverflow, arrowModifier, hide];

function areValidElements(...args: any[]) {
    return !args.some((element) => !(element && typeof element.getBoundingClientRect === 'function'));
}

// ---------------------------------------------------------------- createPopper

export function createPopper(reference: Element | VirtualElement, popper: HTMLElement, options: { placement?: Placement; modifiers?: Modifier[] } = {}): Instance {
    let state = {
        placement: 'bottom',
        orderedModifiers: [],
        options: { placement: 'bottom', modifiers: [], strategy: 'absolute' },
        modifiersData: {},
        elements: { reference, popper },
        attributes: {},
        styles: {},
    } as unknown as State;
    let effectCleanupFns: Array<() => void> = [];
    let isDestroyed = false;

    const instance: Instance = {
        state,
        forceUpdate() {
            if (isDestroyed) return;
            const { reference: ref, popper: pop } = state.elements;
            // Don't proceed if `reference` or `popper` are not valid elements.
            if (!areValidElements(ref, pop)) return;
            // The rects modifiers read.
            state.rects = { reference: getCompositeRect(ref, getOffsetParent(pop)), popper: getLayoutRect(pop) };
            // A modifier can restart the cycle (flip does, on a new placement).
            state.reset = false;
            state.placement = state.options.placement;
            state.orderedModifiers.forEach((modifier) => {
                state.modifiersData[modifier.name] = { ...modifier.data };
            });
            for (let index = 0; index < state.orderedModifiers.length; index++) {
                if (state.reset === true) {
                    state.reset = false;
                    index = -1;
                    continue;
                }
                const { fn, options: modifierOptions = {}, name } = state.orderedModifiers[index];
                if (typeof fn === 'function') state = fn({ state, options: modifierOptions, name, instance }) || state;
            }
        },
        // Async and debounced: a burst of scroll or resize events updates once.
        update: debounce(() => new Promise<State>((resolve) => {
            instance.forceUpdate();
            resolve(state);
        })) as unknown as () => Promise<State>,
        destroy() {
            cleanupModifierEffects();
            isDestroyed = true;
        },
    };

    function runModifierEffects() {
        state.orderedModifiers.forEach(({ name, options: modifierOptions = {}, effect }) => {
            if (typeof effect === 'function') {
                const cleanupFn = effect({ state, name, instance, options: modifierOptions });
                effectCleanupFns.push(cleanupFn || (() => {}));
            }
        });
    }

    function cleanupModifierEffects() {
        effectCleanupFns.forEach((fn) => fn());
        effectCleanupFns = [];
    }

    if (!areValidElements(reference, popper)) return instance;

    // setOptions, once.
    cleanupModifierEffects();
    state.options = { ...state.options, ...options } as State['options'];
    state.scrollParents = {
        reference: isElement(reference) ? listScrollParents(reference) : reference.contextElement ? listScrollParents(reference.contextElement) : [],
        popper: listScrollParents(popper),
    };
    const orderedModifiers = orderModifiers(mergeByName([...defaultModifiers, ...state.options.modifiers]));
    state.orderedModifiers = orderedModifiers.filter((m) => m.enabled);
    runModifierEffects();
    void instance.update();
    return instance;
}
