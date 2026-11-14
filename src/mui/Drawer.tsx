'use client';
/**
 * Drawer. Ported from @mui/material 5.18 Drawer (MIT, MUI team), lean: the
 * props ezinputs passes — anchor, open, onClose, variant ('temporary' |
 * 'permanent'), PaperProps, slotProps.backdrop, sx, onMouseEnter/onMouseLeave
 * — with MUI's DOM, classes and CSS. Temporary is a Modal whose paper slides
 * in with Slide; permanent is the docked paper. Not ported: the `persistent`
 * variant, `elevation`, `hideBackdrop`, `ModalProps`, `SlideProps`,
 * `BackdropProps`, `TransitionComponent`, `transitionDuration`.
 */
import * as React from 'react';
import { ModalBase } from './Modal';
import Paper from './Paper';
import { styled, rootShouldForwardProp, useTheme } from './styles/material';
import { useDefaultProps } from './system/theming';
import { capitalize, clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import { Slide } from './transitions';
import { useRtl } from './utils';
import type { SxProps } from './types';

export function getDrawerUtilityClass(slot: string) {
    return generateUtilityClass('MuiDrawer', slot);
}

export const drawerClasses = generateUtilityClasses('MuiDrawer', [
    'root', 'docked', 'paper', 'paperAnchorLeft', 'paperAnchorRight', 'paperAnchorTop', 'paperAnchorBottom', 'paperAnchorDockedLeft',
    'paperAnchorDockedRight', 'paperAnchorDockedTop', 'paperAnchorDockedBottom', 'modal',
]);

type Anchor = 'left' | 'top' | 'right' | 'bottom';

export interface DrawerProps {
    anchor?: Anchor;
    open?: boolean;
    onClose?: (event: React.SyntheticEvent, reason: 'backdropClick' | 'escapeKeyDown') => void;
    variant?: 'temporary' | 'permanent';
    PaperProps?: Record<string, any>;
    slotProps?: { backdrop?: Record<string, any> };
    children?: React.ReactNode;
    className?: string;
    sx?: SxProps;
    onMouseEnter?: React.MouseEventHandler<HTMLDivElement>;
    onMouseLeave?: React.MouseEventHandler<HTMLDivElement>;
}

const overridesResolver = (props: any, styles: any) => {
    const { ownerState } = props;
    return [styles.root, (ownerState.variant === 'permanent' || ownerState.variant === 'persistent') && styles.docked, styles.modal];
};

const DrawerRoot = styled(ModalBase, {
    name: 'MuiDrawer',
    slot: 'Root',
    overridesResolver,
})(({ theme }: any) => ({
    zIndex: (theme.vars || theme).zIndex.drawer,
}));

const DrawerDockedRoot = styled('div', {
    shouldForwardProp: rootShouldForwardProp,
    name: 'MuiDrawer',
    slot: 'Docked',
    skipVariantsResolver: false,
    overridesResolver,
})({
    flex: '0 0 auto',
});

const DrawerPaper = styled(Paper, {
    name: 'MuiDrawer',
    slot: 'Paper',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [styles.paper, styles[`paperAnchor${capitalize(ownerState.anchor)}`], ownerState.variant !== 'temporary' && styles[`paperAnchorDocked${capitalize(ownerState.anchor)}`]];
    },
})(({ theme, ownerState }: any) => ({
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    flex: '1 0 auto',
    zIndex: (theme.vars || theme).zIndex.drawer,
    // Add iOS momentum scrolling for iOS < 13.0
    WebkitOverflowScrolling: 'touch',
    // temporary style
    position: 'fixed',
    top: 0,
    // We disable the focus ring for mouse, touch and keyboard users.
    // At some point, it would be better to keep it for keyboard users.
    // :focus-ring CSS pseudo-class will help.
    outline: 0,
    ...(ownerState.anchor === 'left' && { left: 0 }),
    ...(ownerState.anchor === 'top' && { top: 0, left: 0, right: 0, height: 'auto', maxHeight: '100%' }),
    ...(ownerState.anchor === 'right' && { right: 0 }),
    ...(ownerState.anchor === 'bottom' && { top: 'auto', left: 0, bottom: 0, right: 0, height: 'auto', maxHeight: '100%' }),
    ...(ownerState.anchor === 'left' && ownerState.variant !== 'temporary' && { borderRight: `1px solid ${(theme.vars || theme).palette.divider}` }),
    ...(ownerState.anchor === 'top' && ownerState.variant !== 'temporary' && { borderBottom: `1px solid ${(theme.vars || theme).palette.divider}` }),
    ...(ownerState.anchor === 'right' && ownerState.variant !== 'temporary' && { borderLeft: `1px solid ${(theme.vars || theme).palette.divider}` }),
    ...(ownerState.anchor === 'bottom' && ownerState.variant !== 'temporary' && { borderTop: `1px solid ${(theme.vars || theme).palette.divider}` }),
}));

const oppositeDirection: Record<Anchor, 'left' | 'right' | 'up' | 'down'> = { left: 'right', right: 'left', top: 'down', bottom: 'up' };

export function isHorizontal(anchor: string) {
    return ['left', 'right'].indexOf(anchor) !== -1;
}

export function getAnchor({ direction }: { direction: string }, anchor: Anchor): Anchor {
    return direction === 'rtl' && isHorizontal(anchor) ? (oppositeDirection[anchor] as Anchor) : anchor;
}

const Drawer = React.forwardRef<HTMLDivElement, DrawerProps>(function Drawer(inProps, ref) {
    const props = useDefaultProps({ props: inProps as DrawerProps & Record<string, any>, name: 'MuiDrawer' });
    const theme = useTheme<any>();
    const isRtl = useRtl();
    const defaultTransitionDuration = { enter: theme.transitions.duration.enteringScreen, exit: theme.transitions.duration.leavingScreen };
    const { anchor: anchorProp = 'left', children, className, onClose, open = false, PaperProps = {}, variant = 'temporary', ...other } = props;
    const elevation = 16;
    const hideBackdrop = false;
    const transitionDuration = defaultTransitionDuration;
    // Let's assume that the Drawer will always be rendered on user space.
    // We use this state is order to skip the appear transition during the
    // initial mount of the component.
    const mounted = React.useRef(false);
    React.useEffect(() => {
        mounted.current = true;
    }, []);
    const anchorInvariant = getAnchor({ direction: isRtl ? 'rtl' : 'ltr' }, anchorProp);
    const anchor = anchorProp;
    const ownerState = { ...props, anchor, elevation, open, variant, ...other };
    const classes = composeClasses(
        {
            root: ['root'],
            docked: [variant === 'permanent' && 'docked'],
            modal: ['modal'],
            paper: ['paper', `paperAnchor${capitalize(anchor)}`, variant !== 'temporary' && `paperAnchorDocked${capitalize(anchor)}`],
        },
        getDrawerUtilityClass,
        props.classes,
    );
    const drawer = (
        <DrawerPaper elevation={variant === 'temporary' ? elevation : 0} square {...PaperProps} className={clsx(classes.paper, PaperProps.className)} ownerState={ownerState}>
            {children}
        </DrawerPaper>
    );
    if (variant === 'permanent') {
        return (
            <DrawerDockedRoot className={clsx(classes.root, classes.docked, className)} ownerState={ownerState} ref={ref} {...other}>
                {drawer}
            </DrawerDockedRoot>
        );
    }
    // The mounted ref is read on purpose: the paper doesn't slide in on the first render.
    // eslint-disable-next-line react-hooks/refs
    const appear = mounted.current;
    const slidingDrawer = (
        <Slide in={open} direction={oppositeDirection[anchorInvariant]} timeout={transitionDuration} appear={appear}>
            {drawer}
        </Slide>
    );
    return (
        <DrawerRoot
            BackdropProps={{ transitionDuration }}
            className={clsx(classes.root, classes.modal, className)}
            open={open}
            ownerState={ownerState}
            onClose={onClose}
            hideBackdrop={hideBackdrop}
            ref={ref}
            {...other}
        >
            {slidingDrawer}
        </DrawerRoot>
    );
});

export default Drawer;
