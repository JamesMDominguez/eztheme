'use client';
/**
 * Portal. Ported from @mui/material 5.18 Portal (MIT, MUI team): its children
 * rendered into `container` (default `document.body`) once mounted, or in
 * place with `disablePortal`. Modal and Popper render through it.
 */
import * as React from 'react';
import * as ReactDOM from 'react-dom';
import { getReactElementRef, setRef, useEnhancedEffect, useForkRef } from './utils';

export type PortalContainer = Element | (() => Element | null) | null | undefined;

export interface PortalProps {
    children?: React.ReactNode;
    container?: PortalContainer;
    disablePortal?: boolean;
}

function getContainer(container: PortalContainer): Element | null | undefined {
    return typeof container === 'function' ? container() : container;
}

const Portal = React.forwardRef<Element, PortalProps>(function Portal(props, forwardedRef) {
    const { children, container, disablePortal = false } = props;
    const [mountNode, setMountNode] = React.useState<Element | null>(null);
    const handleRef = useForkRef(React.isValidElement(children) ? getReactElementRef(children) : null, forwardedRef);

    useEnhancedEffect(() => {
        // The mount node is only known in the browser, after the first render, as in MUI.
        if (!disablePortal) setMountNode(getContainer(container) || document.body);
    }, [container, disablePortal]);

    useEnhancedEffect(() => {
        if (mountNode && !disablePortal) {
            setRef(forwardedRef, mountNode);
            return () => {
                setRef(forwardedRef, null);
            };
        }
        return undefined;
    }, [forwardedRef, mountNode, disablePortal]);

    if (disablePortal) {
        if (React.isValidElement(children)) return React.cloneElement(children as React.ReactElement<any>, { ref: handleRef });
        return <>{children}</>;
    }
    return <>{mountNode ? ReactDOM.createPortal(children, mountNode) : mountNode}</>;
});

export default Portal;
