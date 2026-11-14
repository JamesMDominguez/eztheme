'use client';
/**
 * MenuList. Ported from @mui/material 5.18 MenuList (MIT, MUI team), lean:
 * the props ezinputs passes — dense, subheader, sx, aria-label, role — and
 * what Menu passes it (actions, autoFocus, autoFocusItem, variant, onKeyDown;
 * Select's disableListWrap).
 * A List with role="menu" and MUI's keyboard handling: arrows, Home/End and
 * type-to-jump move focus between items, skipping disabled ones; the first
 * (or first selected) item takes tabIndex 0. Not ported: `disabledItemsFocusable`.
 */
import * as React from 'react';
import { List, type ListProps } from './List';
import { getScrollbarSize, ownerDocument, useEnhancedEffect, useForkRef } from './utils';

export interface MenuListProps extends ListProps {
    role?: string;
}

/** What Menu passes a MenuList on top of the public props. */
export interface MenuListInternalProps extends MenuListProps {
    actions?: React.Ref<{ adjustStyleForScrollbar: (containerElement: HTMLElement, options: { direction: 'ltr' | 'rtl' }) => HTMLElement | null }>;
    autoFocus?: boolean;
    autoFocusItem?: boolean;
    disableListWrap?: boolean;
    variant?: 'menu' | 'selectedMenu';
}

function nextItem(list: HTMLElement, item: Element | null, disableListWrap: boolean): Element | null {
    if (list === item) return list.firstChild as Element;
    if (item && item.nextElementSibling) return item.nextElementSibling;
    return disableListWrap ? null : (list.firstChild as Element);
}

function previousItem(list: HTMLElement, item: Element | null, disableListWrap: boolean): Element | null {
    if (list === item) return (disableListWrap ? list.firstChild : list.lastChild) as Element;
    if (item && item.previousElementSibling) return item.previousElementSibling;
    return disableListWrap ? null : (list.lastChild as Element);
}

interface TextCriteria { keys: string[]; repeating: boolean; previousKeyMatched: boolean; lastTime: number | null }

function textCriteriaMatches(nextFocus: any, textCriteria?: TextCriteria): boolean {
    if (textCriteria === undefined) return true;
    let text = nextFocus.innerText;
    // jsdom doesn't support innerText.
    if (text === undefined) text = nextFocus.textContent;
    text = text.trim().toLowerCase();
    if (text.length === 0) return false;
    if (textCriteria.repeating) return text[0] === textCriteria.keys[0];
    return text.indexOf(textCriteria.keys.join('')) === 0;
}

function moveFocus(list: HTMLElement, currentFocus: Element | null, disableListWrap: boolean, disabledItemsFocusable: boolean, traversalFunction: typeof nextItem, textCriteria?: TextCriteria) {
    let wrappedOnce = false;
    let nextFocus: any = traversalFunction(list, currentFocus, currentFocus ? disableListWrap : false);
    while (nextFocus) {
        // Prevent infinite loop.
        if (nextFocus === list.firstChild) {
            if (wrappedOnce) return false;
            wrappedOnce = true;
        }
        // Same logic as useAutocomplete.js
        const nextFocusDisabled = disabledItemsFocusable ? false : nextFocus.disabled || nextFocus.getAttribute('aria-disabled') === 'true';
        if (!nextFocus.hasAttribute('tabindex') || !textCriteriaMatches(nextFocus, textCriteria) || nextFocusDisabled) {
            // Move to the next element.
            nextFocus = traversalFunction(list, nextFocus, disableListWrap);
        } else {
            nextFocus.focus();
            return true;
        }
    }
    return false;
}

/** The component, typed with the props Menu passes it too. */
export const MenuListBase = React.forwardRef<HTMLUListElement, MenuListInternalProps>(function MenuList(props, ref) {
    const { actions, autoFocus = false, autoFocusItem = false, children, className, disableListWrap = false, onKeyDown, variant = 'selectedMenu', ...other } = props;
    const disabledItemsFocusable = false;
    const listRef = React.useRef<HTMLUListElement | null>(null);
    const textCriteriaRef = React.useRef<TextCriteria>({ keys: [], repeating: true, previousKeyMatched: true, lastTime: null });

    useEnhancedEffect(() => {
        if (autoFocus) listRef.current?.focus();
    }, [autoFocus]);

    React.useImperativeHandle(actions, () => ({
        adjustStyleForScrollbar: (containerElement: HTMLElement, { direction }: { direction: 'ltr' | 'rtl' }) => {
            // Let's ignore that piece of logic if users are already overriding the width of the menu.
            const list = listRef.current as HTMLUListElement;
            const noExplicitWidth = !list.style.width;
            if (containerElement.clientHeight < list.clientHeight && noExplicitWidth) {
                const scrollbarSize = `${getScrollbarSize(ownerDocument(containerElement))}px`;
                list.style[direction === 'rtl' ? 'paddingLeft' : 'paddingRight'] = scrollbarSize;
                list.style.width = `calc(100% + ${scrollbarSize})`;
            }
            return list;
        },
    }), []);

    const handleKeyDown = (event: React.KeyboardEvent<HTMLUListElement>) => {
        const list = listRef.current as HTMLUListElement;
        const key = event.key;
        // The keydown reaches this list only when focus is inside it.
        const currentFocus = ownerDocument(list).activeElement;
        if (key === 'ArrowDown') {
            // Prevent scroll of the page
            event.preventDefault();
            moveFocus(list, currentFocus, disableListWrap, disabledItemsFocusable, nextItem);
        } else if (key === 'ArrowUp') {
            event.preventDefault();
            moveFocus(list, currentFocus, disableListWrap, disabledItemsFocusable, previousItem);
        } else if (key === 'Home') {
            event.preventDefault();
            moveFocus(list, null, disableListWrap, disabledItemsFocusable, nextItem);
        } else if (key === 'End') {
            event.preventDefault();
            moveFocus(list, null, disableListWrap, disabledItemsFocusable, previousItem);
        } else if (key.length === 1) {
            const criteria = textCriteriaRef.current;
            const lowerKey = key.toLowerCase();
            const currTime = performance.now();
            if (criteria.keys.length > 0) {
                // Reset
                if (currTime - (criteria.lastTime as number) > 500) {
                    criteria.keys = [];
                    criteria.repeating = true;
                    criteria.previousKeyMatched = true;
                } else if (criteria.repeating && lowerKey !== criteria.keys[0]) {
                    criteria.repeating = false;
                }
            }
            criteria.lastTime = currTime;
            criteria.keys.push(lowerKey);
            const keepFocusOnCurrent = currentFocus && !criteria.repeating && textCriteriaMatches(currentFocus, criteria);
            if (criteria.previousKeyMatched && (keepFocusOnCurrent || moveFocus(list, currentFocus, false, disabledItemsFocusable, nextItem, criteria))) {
                event.preventDefault();
            } else {
                criteria.previousKeyMatched = false;
            }
        }
        if (onKeyDown) onKeyDown(event);
    };

    const handleRef = useForkRef(listRef, ref);

    // The item that takes focus: the first selected in a selectedMenu, otherwise the first.
    let activeItemIndex = -1;
    // MUI compares with `children.length`, undefined for a single child; kept.
    const childCount = (children as any)?.length;
    React.Children.forEach(children, (child: any, index) => {
        if (!React.isValidElement(child)) {
            if (activeItemIndex === index) {
                activeItemIndex += 1;
                if (activeItemIndex >= childCount) activeItemIndex = -1;
            }
            return;
        }
        const childProps = child.props as any;
        if (!childProps.disabled) {
            if (variant === 'selectedMenu' && childProps.selected) activeItemIndex = index;
            else if (activeItemIndex === -1) activeItemIndex = index;
        }
        if (activeItemIndex === index && (childProps.disabled || childProps.muiSkipListHighlight || (child.type as any).muiSkipListHighlight)) {
            activeItemIndex += 1;
            if (activeItemIndex >= childCount) activeItemIndex = -1;
        }
    });

    const items = React.Children.map(children, (child: any, index) => {
        if (index === activeItemIndex) {
            const newChildProps: Record<string, any> = {};
            if (autoFocusItem) newChildProps.autoFocus = true;
            if (child.props.tabIndex === undefined && variant === 'selectedMenu') newChildProps.tabIndex = 0;
            return React.cloneElement(child, newChildProps);
        }
        return child;
    });

    return (
        <List role="menu" ref={handleRef} className={className} onKeyDown={handleKeyDown} tabIndex={autoFocus ? 0 : -1} {...other}>
            {items}
        </List>
    );
});

const MenuList = MenuListBase as React.ForwardRefExoticComponent<MenuListProps & React.RefAttributes<HTMLUListElement>>;

export default MenuList;
