'use client';
/**
 * The focus trap Modal wraps its content in. Ported from @mui/material 5.18
 * Unstable_TrapFocus/FocusTrap (MIT, MUI team): the two tab sentinels, focus
 * moved into the content on open (given tabIndex -1 if it takes none), kept
 * inside while open, and returned to where it came from on close.
 */
import * as React from 'react';
import { getReactElementRef, ownerDocument, useForkRef } from './utils';

const candidatesSelector = [
    'input', 'select', 'textarea', 'a[href]', 'button', '[tabindex]', 'audio[controls]', 'video[controls]', '[contenteditable]:not([contenteditable="false"])',
].join(',');

function getTabIndex(node: HTMLElement): number {
    const tabindexAttr = parseInt(node.getAttribute('tabindex') || '', 10);
    if (!Number.isNaN(tabindexAttr)) return tabindexAttr;
    // Browsers give these tabIndex -1 while they are tabbable.
    if (node.contentEditable === 'true' || ((node.nodeName === 'AUDIO' || node.nodeName === 'VIDEO' || node.nodeName === 'DETAILS') && node.getAttribute('tabindex') === null)) return 0;
    return node.tabIndex;
}

function isNonTabbableRadio(node: HTMLInputElement): boolean {
    if (node.tagName !== 'INPUT' || node.type !== 'radio') return false;
    if (!node.name) return false;
    const getRadio = (selector: string) => node.ownerDocument.querySelector(`input[type="radio"]${selector}`);
    let roving = getRadio(`[name="${node.name}"]:checked`);
    if (!roving) roving = getRadio(`[name="${node.name}"]`);
    return roving !== node;
}

function isNodeMatchingSelectorFocusable(node: any): boolean {
    if (node.disabled || (node.tagName === 'INPUT' && node.type === 'hidden') || isNonTabbableRadio(node)) return false;
    return true;
}

function getTabbable(root: HTMLElement): HTMLElement[] {
    const regularTabNodes: HTMLElement[] = [];
    const orderedTabNodes: Array<{ documentOrder: number; tabIndex: number; node: HTMLElement }> = [];
    Array.from(root.querySelectorAll<HTMLElement>(candidatesSelector)).forEach((node, i) => {
        const nodeTabIndex = getTabIndex(node);
        if (nodeTabIndex === -1 || !isNodeMatchingSelectorFocusable(node)) return;
        if (nodeTabIndex === 0) regularTabNodes.push(node);
        else orderedTabNodes.push({ documentOrder: i, tabIndex: nodeTabIndex, node });
    });
    return orderedTabNodes
        .sort((a, b) => (a.tabIndex === b.tabIndex ? a.documentOrder - b.documentOrder : a.tabIndex - b.tabIndex))
        .map((a) => a.node)
        .concat(regularTabNodes);
}

export interface FocusTrapProps {
    children: React.ReactElement<any>;
    disableAutoFocus?: boolean;
    disableEnforceFocus?: boolean;
    disableRestoreFocus?: boolean;
    isEnabled: () => boolean;
    open: boolean;
}

export default function FocusTrap(props: FocusTrapProps) {
    const { children, disableAutoFocus = false, disableEnforceFocus = false, disableRestoreFocus = false, isEnabled, open } = props;
    const ignoreNextEnforceFocus = React.useRef(false);
    const sentinelStart = React.useRef<HTMLDivElement>(null);
    const sentinelEnd = React.useRef<HTMLDivElement>(null);
    const nodeToRestore = React.useRef<any>(null);
    const reactFocusEventTarget = React.useRef<EventTarget | null>(null);
    // Focus moves in on open unless disableAutoFocus; a click inside activates it too.
    const activated = React.useRef(false);
    const rootRef = React.useRef<HTMLElement | null>(null);
    const handleRef = useForkRef(getReactElementRef(children), rootRef);
    const lastKeydown = React.useRef<KeyboardEvent | null>(null);

    React.useEffect(() => {
        if (!open || !rootRef.current) return;
        activated.current = !disableAutoFocus;
    }, [disableAutoFocus, open]);

    React.useEffect(() => {
        if (!open || !rootRef.current) return undefined;
        const doc = ownerDocument(rootRef.current);
        if (!rootRef.current.contains(doc.activeElement)) {
            if (!rootRef.current.hasAttribute('tabIndex')) rootRef.current.setAttribute('tabIndex', '-1');
            if (activated.current) rootRef.current.focus();
        }
        return () => {
            if (!disableRestoreFocus) {
                if (nodeToRestore.current && nodeToRestore.current.focus) {
                    ignoreNextEnforceFocus.current = true;
                    nodeToRestore.current.focus();
                }
                nodeToRestore.current = null;
            }
        };
        // Only `open` restarts it, as in MUI.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    React.useEffect(() => {
        if (!open || !rootRef.current) return undefined;
        const doc = ownerDocument(rootRef.current);
        const loopFocus = (nativeEvent: KeyboardEvent) => {
            lastKeydown.current = nativeEvent;
            if (disableEnforceFocus || !isEnabled() || nativeEvent.key !== 'Tab') return;
            // Shift+Tab from the root goes to the end sentinel, which wraps to the last tabbable.
            if (doc.activeElement === rootRef.current && nativeEvent.shiftKey) {
                ignoreNextEnforceFocus.current = true;
                if (sentinelEnd.current) sentinelEnd.current.focus();
            }
        };
        const contain = () => {
            const rootElement = rootRef.current;
            if (rootElement === null) return;
            if (!doc.hasFocus() || !isEnabled() || ignoreNextEnforceFocus.current) {
                ignoreNextEnforceFocus.current = false;
                return;
            }
            if (rootElement.contains(doc.activeElement)) return;
            if (disableEnforceFocus && doc.activeElement !== sentinelStart.current && doc.activeElement !== sentinelEnd.current) return;
            // A focus React saw inside a portal of the trap's tree counts as inside.
            if (doc.activeElement !== reactFocusEventTarget.current) reactFocusEventTarget.current = null;
            else if (reactFocusEventTarget.current !== null) return;
            if (!activated.current) return;
            let tabbable: HTMLElement[] = [];
            if (doc.activeElement === sentinelStart.current || doc.activeElement === sentinelEnd.current) tabbable = getTabbable(rootRef.current as HTMLElement);
            if (tabbable.length > 0) {
                const isShiftTab = Boolean(lastKeydown.current?.shiftKey && lastKeydown.current?.key === 'Tab');
                const focusNext = tabbable[0];
                const focusPrevious = tabbable[tabbable.length - 1];
                if (isShiftTab) focusPrevious.focus();
                else focusNext.focus();
            } else {
                rootElement.focus();
            }
        };
        doc.addEventListener('focusin', contain);
        doc.addEventListener('keydown', loopFocus, true);
        // Focus can land on body without a focusin (an element removed, a click on nothing).
        const interval = setInterval(() => {
            if (doc.activeElement && doc.activeElement.tagName === 'BODY') contain();
        }, 50);
        return () => {
            clearInterval(interval);
            doc.removeEventListener('focusin', contain);
            doc.removeEventListener('keydown', loopFocus, true);
        };
    }, [disableAutoFocus, disableEnforceFocus, disableRestoreFocus, isEnabled, open]);

    const onFocus = (event: React.FocusEvent) => {
        if (nodeToRestore.current === null) nodeToRestore.current = event.relatedTarget;
        activated.current = true;
        reactFocusEventTarget.current = event.target;
        const childrenPropsHandler = children.props.onFocus;
        if (childrenPropsHandler) childrenPropsHandler(event);
    };
    const handleFocusSentinel = (event: React.FocusEvent) => {
        if (nodeToRestore.current === null) nodeToRestore.current = event.relatedTarget;
        activated.current = true;
    };

    return (
        <React.Fragment>
            {/* A focus sentinel, as in MUI: it only receives focus. */}
            {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
            <div tabIndex={open ? 0 : -1} onFocus={handleFocusSentinel} ref={sentinelStart} data-testid="sentinelStart" />
            {React.cloneElement(children, { ref: handleRef, onFocus })}
            {/* A focus sentinel, as in MUI: it only receives focus. */}
            {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
            <div tabIndex={open ? 0 : -1} onFocus={handleFocusSentinel} ref={sentinelEnd} data-testid="sentinelEnd" />
        </React.Fragment>
    );
}
