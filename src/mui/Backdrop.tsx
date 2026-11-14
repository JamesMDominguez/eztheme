'use client';
/**
 * Backdrop. Ported from @mui/material 5.18 Backdrop (MIT, MUI team), lean:
 * the props ezinputs passes — as a Modal's `slots.backdrop` with `timeout` and
 * `sx` — and what Modal, Dialog, Drawer and Popover pass it (`open`,
 * `invisible`, `transitionDuration`), with MUI's DOM, classes and CSS, faded
 * by Fade. Not ported: `component`, `components`/`slots`, `componentsProps`/
 * `slotProps`, `TransitionComponent`.
 */
import * as React from 'react';
import { styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import { Fade } from './transitions';
import type { SxProps } from './types';

export function getBackdropUtilityClass(slot: string) {
    return generateUtilityClass('MuiBackdrop', slot);
}

export const backdropClasses = generateUtilityClasses('MuiBackdrop', ['root', 'invisible']);

export interface BackdropProps {
    open: boolean;
    invisible?: boolean;
    transitionDuration?: number | { appear?: number; enter?: number; exit?: number };
    /** Fade's timeout, which wins over transitionDuration (SuperAdminProjectsClient passes it). */
    timeout?: number | { appear?: number; enter?: number; exit?: number };
    children?: React.ReactNode;
    className?: string;
    onClick?: React.MouseEventHandler<HTMLDivElement>;
    sx?: SxProps;
    style?: React.CSSProperties;
}

const BackdropRoot = styled('div', {
    name: 'MuiBackdrop',
    slot: 'Root',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [styles.root, ownerState.invisible && styles.invisible];
    },
})(({ ownerState }: any) => ({
    position: 'fixed',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    right: 0,
    bottom: 0,
    top: 0,
    left: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    WebkitTapHighlightColor: 'transparent',
    ...(ownerState.invisible && { backgroundColor: 'transparent' }),
}));

const Backdrop = React.forwardRef<HTMLDivElement, BackdropProps>(function Backdrop(inProps, ref) {
    const props = useDefaultProps({ props: inProps as BackdropProps & Record<string, any>, name: 'MuiBackdrop' });
    const { children, className, invisible = false, open, transitionDuration, ...other } = props;
    const ownerState = { ...props, component: 'div', invisible };
    const classes = composeClasses({ root: ['root', invisible && 'invisible'] }, getBackdropUtilityClass, props.classes);
    return (
        <Fade in={open} timeout={transitionDuration} {...other}>
            <BackdropRoot aria-hidden as="div" className={clsx(classes.root, className)} ownerState={ownerState} classes={classes} ref={ref}>
                {children}
            </BackdropRoot>
        </Fade>
    );
});

export default Backdrop;
