/**
 * ModalManager. Ported from @mui/material 5.18 Modal/ModalManager (MIT, MUI
 * team): the stack of open modals per container, `aria-hidden` on the
 * container's other children while one is open, and the scroll lock on the
 * container (overflow hidden, padding for the scrollbar it took away, the
 * same on `.mui-fixed` elements), restored when the last one closes.
 */
import { getScrollbarSize, ownerDocument, ownerWindow } from './utils';

export interface ManagedModalProps {
    disableScrollLock?: boolean;
}

export interface ManagedModal {
    mount?: Element | null;
    modalRef?: Element | null;
}

interface ContainerInfo {
    modals: ManagedModal[];
    container: HTMLElement;
    restore: null | (() => void);
    hiddenSiblings: Element[];
}

function isOverflowing(container: Element): boolean {
    const doc = ownerDocument(container);
    if (doc.body === container) return ownerWindow(container).innerWidth > doc.documentElement.clientWidth;
    return container.scrollHeight > container.clientHeight;
}

export function ariaHidden(element: Element, show: boolean): void {
    if (show) element.setAttribute('aria-hidden', 'true');
    else element.removeAttribute('aria-hidden');
}

function getPaddingRight(element: Element): number {
    return parseInt(ownerWindow(element).getComputedStyle(element).paddingRight, 10) || 0;
}

function isAriaHiddenForbiddenOnElement(element: Element): boolean {
    // The ARIA spec's tags that can be children of body but can't carry aria-hidden.
    const forbiddenTagNames = ['TEMPLATE', 'SCRIPT', 'STYLE', 'LINK', 'MAP', 'META', 'NOSCRIPT', 'PICTURE', 'COL', 'COLGROUP', 'PARAM', 'SLOT', 'SOURCE', 'TRACK'];
    const isForbiddenTagName = forbiddenTagNames.indexOf(element.tagName) !== -1;
    const isInputHidden = element.tagName === 'INPUT' && element.getAttribute('type') === 'hidden';
    return isForbiddenTagName || isInputHidden;
}

function ariaHiddenSiblings(container: Element, mountElement: Element | null | undefined, currentElement: Element | null | undefined, elementsToExclude: Element[], show: boolean) {
    const blacklist = [mountElement, currentElement, ...elementsToExclude];
    Array.prototype.forEach.call(container.children, (element: Element) => {
        const isNotExcludedElement = blacklist.indexOf(element) === -1;
        const isNotForbiddenElement = !isAriaHiddenForbiddenOnElement(element);
        if (isNotExcludedElement && isNotForbiddenElement) ariaHidden(element, show);
    });
}

function findIndexOf<T>(items: T[], callback: (item: T) => boolean): number {
    let idx = -1;
    items.some((item, index) => {
        if (callback(item)) {
            idx = index;
            return true;
        }
        return false;
    });
    return idx;
}

function handleContainer(containerInfo: ContainerInfo, props: ManagedModalProps) {
    const restoreStyle: Array<{ value: string; property: string; el: HTMLElement }> = [];
    const container = containerInfo.container;
    if (!props.disableScrollLock) {
        if (isOverflowing(container)) {
            // The size is taken before overflow is hidden, so nothing jumps.
            const scrollbarSize = getScrollbarSize(ownerDocument(container));
            restoreStyle.push({ value: container.style.paddingRight, property: 'padding-right', el: container });
            container.style.paddingRight = `${getPaddingRight(container) + scrollbarSize}px`;
            // .mui-fixed is a global helper.
            const fixedElements = ownerDocument(container).querySelectorAll<HTMLElement>('.mui-fixed');
            Array.prototype.forEach.call(fixedElements, (element: HTMLElement) => {
                restoreStyle.push({ value: element.style.paddingRight, property: 'padding-right', el: element });
                element.style.paddingRight = `${getPaddingRight(element) + scrollbarSize}px`;
            });
        }
        let scrollContainer: HTMLElement;
        if (container.parentNode instanceof DocumentFragment) {
            scrollContainer = ownerDocument(container).body;
        } else {
            // An html with overflow-y: scroll is the one that scrolls.
            const parent = container.parentElement;
            const containerWindow = ownerWindow(container);
            scrollContainer = parent?.nodeName === 'HTML' && containerWindow.getComputedStyle(parent).overflowY === 'scroll' ? parent : container;
        }
        // Locked even without a visible scrollbar, for a mobile keyboard shrinking the screen.
        restoreStyle.push(
            { value: scrollContainer.style.overflow, property: 'overflow', el: scrollContainer },
            { value: scrollContainer.style.overflowX, property: 'overflow-x', el: scrollContainer },
            { value: scrollContainer.style.overflowY, property: 'overflow-y', el: scrollContainer },
        );
        scrollContainer.style.overflow = 'hidden';
    }
    return () => {
        restoreStyle.forEach(({ value, el, property }) => {
            if (value) el.style.setProperty(property, value);
            else el.style.removeProperty(property);
        });
    };
}

function getHiddenSiblings(container: Element): Element[] {
    const hiddenSiblings: Element[] = [];
    Array.prototype.forEach.call(container.children, (element: Element) => {
        if (element.getAttribute('aria-hidden') === 'true') hiddenSiblings.push(element);
    });
    return hiddenSiblings;
}

export class ModalManager {
    containers: ContainerInfo[] = [];

    modals: ManagedModal[] = [];

    add(modal: ManagedModal, container: HTMLElement): number {
        let modalIndex = this.modals.indexOf(modal);
        if (modalIndex !== -1) return modalIndex;
        modalIndex = this.modals.length;
        this.modals.push(modal);
        // The modal may already be in the DOM.
        if (modal.modalRef) ariaHidden(modal.modalRef, false);
        const hiddenSiblings = getHiddenSiblings(container);
        ariaHiddenSiblings(container, modal.mount, modal.modalRef, hiddenSiblings, true);
        const containerIndex = findIndexOf(this.containers, (item) => item.container === container);
        if (containerIndex !== -1) {
            this.containers[containerIndex].modals.push(modal);
            return modalIndex;
        }
        this.containers.push({ modals: [modal], container, restore: null, hiddenSiblings });
        return modalIndex;
    }

    mount(modal: ManagedModal, props: ManagedModalProps): void {
        const containerIndex = findIndexOf(this.containers, (item) => item.modals.indexOf(modal) !== -1);
        const containerInfo = this.containers[containerIndex];
        if (!containerInfo.restore) containerInfo.restore = handleContainer(containerInfo, props);
    }

    remove(modal: ManagedModal, ariaHiddenState = true): number {
        const modalIndex = this.modals.indexOf(modal);
        if (modalIndex === -1) return modalIndex;
        const containerIndex = findIndexOf(this.containers, (item) => item.modals.indexOf(modal) !== -1);
        const containerInfo = this.containers[containerIndex];
        containerInfo.modals.splice(containerInfo.modals.indexOf(modal), 1);
        this.modals.splice(modalIndex, 1);
        if (containerInfo.modals.length === 0) {
            // The last modal of the container: undo what it did (it may have closed before mounting).
            if (containerInfo.restore) containerInfo.restore();
            if (modal.modalRef) ariaHidden(modal.modalRef, ariaHiddenState);
            ariaHiddenSiblings(containerInfo.container, modal.mount, modal.modalRef, containerInfo.hiddenSiblings, false);
            this.containers.splice(containerIndex, 1);
        } else {
            // The next modal on top is visible to a screen reader again.
            const nextTop = containerInfo.modals[containerInfo.modals.length - 1];
            if (nextTop.modalRef) ariaHidden(nextTop.modalRef, false);
        }
        return modalIndex;
    }

    isTopModal(modal: ManagedModal): boolean {
        return this.modals.length > 0 && this.modals[this.modals.length - 1] === modal;
    }
}
