'use client';
/* eslint-disable react-hooks/refs -- the refs are read in the handlers and effects, never during render; the lint can't see through the cloned child's props. */
/**
 * ClickAwayListener. Ported from @mui/material 5.18 ClickAwayListener (MIT,
 * MUI team), lean: `onClickAway` and its child, which is all ezinputs passes.
 * A click or touch end anywhere outside the child (in the DOM and in the
 * React tree) calls it, from the tick after mounting. Not ported:
 * `disableReactTree`, `mouseEvent`, `touchEvent`.
 */
import * as React from 'react';
import { getReactElementRef, ownerDocument, useEventCallback, useForkRef } from './utils';

export interface ClickAwayListenerProps {
    children: React.ReactElement<any>;
    onClickAway: (event: MouseEvent | TouchEvent) => void;
}

function mapEventPropToEvent(eventProp: string) {
    return eventProp.substring(2).toLowerCase();
}

function clickedRootScrollbar(event: MouseEvent, doc: Document) {
    return doc.documentElement.clientWidth < event.clientX || doc.documentElement.clientHeight < event.clientY;
}

function ClickAwayListener(props: ClickAwayListenerProps): React.JSX.Element {
    const { children, onClickAway } = props;
    const disableReactTree = false;
    const mouseEvent = 'onClick';
    const touchEvent = 'onTouchEnd';
    const movedRef = React.useRef(false);
    const nodeRef = React.useRef<Element | null>(null);
    const activatedRef = React.useRef(false);
    const syntheticEventRef = React.useRef(false);

    React.useEffect(() => {
        // Ensure that this component is not "activated" synchronously.
        // https://github.com/facebook/react/issues/20074
        setTimeout(() => {
            activatedRef.current = true;
        }, 0);
        return () => {
            activatedRef.current = false;
        };
    }, []);

    const handleRef = useForkRef(getReactElementRef(children), nodeRef);

    // The handler doesn't take event.defaultPrevented into account:
    // event.preventDefault() is meant to stop default behaviors like
    // clicking a checkbox to check it, hitting a button to submit a form,
    // and hitting left arrow to move the cursor in a text input etc.
    // Only special HTML elements have these default behaviors.
    const handleClickAway = useEventCallback((event: any) => {
        // Given developers can stop the propagation of the synthetic event,
        // we can only be confident with a positive value.
        const insideReactTree = syntheticEventRef.current;
        syntheticEventRef.current = false;
        const doc = ownerDocument(nodeRef.current);
        // 1. IE11 support, which trigger the handleClickAway even after the unbind
        // 2. The child might render null.
        // 3. Behave like a blur listener.
        if (!activatedRef.current || !nodeRef.current || ('clientX' in event && clickedRootScrollbar(event, doc))) return;
        // Do not act if user performed touchmove
        if (movedRef.current) {
            movedRef.current = false;
            return;
        }
        let insideDOM;
        // If not enough, can use https://github.com/DieterHolvoet/event-propagation-path/blob/master/propagationPath.js
        if (event.composedPath) insideDOM = event.composedPath().indexOf(nodeRef.current) > -1;
        else insideDOM = !doc.documentElement.contains(event.target) || nodeRef.current.contains(event.target);
        if (!insideDOM && (disableReactTree || !insideReactTree)) onClickAway(event);
    });

    // Keep track of mouse/touch events that bubbled up through the portal.
    const createHandleSynthetic = (handlerName: string) => (event: any) => {
        syntheticEventRef.current = true;
        const childrenPropsHandler = children.props[handlerName];
        if (childrenPropsHandler) childrenPropsHandler(event);
    };

    const childrenProps: Record<string, any> = { ref: handleRef };
    childrenProps[touchEvent] = createHandleSynthetic(touchEvent);

    React.useEffect(() => {
        const mappedTouchEvent = mapEventPropToEvent(touchEvent);
        const doc = ownerDocument(nodeRef.current);
        const handleTouchMove = () => {
            movedRef.current = true;
        };
        doc.addEventListener(mappedTouchEvent, handleClickAway);
        doc.addEventListener('touchmove', handleTouchMove);
        return () => {
            doc.removeEventListener(mappedTouchEvent, handleClickAway);
            doc.removeEventListener('touchmove', handleTouchMove);
        };
    }, [handleClickAway, touchEvent]);

    childrenProps[mouseEvent] = createHandleSynthetic(mouseEvent);

    React.useEffect(() => {
        const mappedMouseEvent = mapEventPropToEvent(mouseEvent);
        const doc = ownerDocument(nodeRef.current);
        doc.addEventListener(mappedMouseEvent, handleClickAway);
        return () => {
            doc.removeEventListener(mappedMouseEvent, handleClickAway);
        };
    }, [handleClickAway, mouseEvent]);

    return <React.Fragment>{React.cloneElement(children, childrenProps)}</React.Fragment>;
}

export default ClickAwayListener;
