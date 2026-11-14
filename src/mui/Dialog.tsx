'use client';
/**
 * Dialog, DialogTitle, DialogContent, DialogContentText and DialogActions.
 * Ported from @mui/material 5.18 (MIT, MUI team), lean: the props ezinputs
 * passes — Dialog's open, onClose, maxWidth, fullWidth, fullScreen, scroll,
 * PaperProps, slotProps, sx, aria-labelledby and the theme's
 * transitionDuration and TransitionProps (getAppTheme's MuiDialog defaults);
 * DialogContent's dividers; sx and ref on all of them — with MUI's DOM,
 * classes and CSS. The paper fades in with Fade inside a Modal.
 *
 * As in MUI 5.18, Dialog's `slotProps` go to its Modal, which reads only
 * `backdrop`; a `slotProps.paper` (ShiftEditorDialog passes one) does nothing.
 * Not ported: `BackdropComponent`, `BackdropProps`, `onBackdropClick`,
 * `PaperComponent`, `TransitionComponent`, `disableEscapeKeyDown`,
 * `aria-describedby`, DialogActions' `disableSpacing`.
 */
import * as React from 'react';
import Backdrop from './Backdrop';
import { ModalBase } from './Modal';
import Paper from './Paper';
import { styled, rootShouldForwardProp, useTheme } from './styles/material';
import { useDefaultProps } from './system/theming';
import { capitalize, clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import { Fade } from './transitions';
import Typography from './Typography';
import { useId } from './utils';
import type { SxProps } from './types';

type Timeout = number | { appear?: number; enter?: number; exit?: number };

// ---------------------------------------------------------------- Dialog

export function getDialogUtilityClass(slot: string) {
    return generateUtilityClass('MuiDialog', slot);
}

export const dialogClasses = generateUtilityClasses('MuiDialog', [
    'root', 'scrollPaper', 'scrollBody', 'container', 'paper', 'paperScrollPaper', 'paperScrollBody', 'paperWidthFalse', 'paperWidthXs', 'paperWidthSm',
    'paperWidthMd', 'paperWidthLg', 'paperWidthXl', 'paperFullWidth', 'paperFullScreen',
]);

export const DialogContext = React.createContext<{ titleId?: string }>({});

export type DialogCloseReason = 'backdropClick' | 'escapeKeyDown';

export interface DialogProps {
    open: boolean;
    onClose?: (event: React.SyntheticEvent, reason: DialogCloseReason) => void;
    children?: React.ReactNode;
    maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | false;
    fullWidth?: boolean;
    fullScreen?: boolean;
    scroll?: 'paper' | 'body';
    PaperProps?: Record<string, any>;
    slotProps?: { backdrop?: Record<string, any>; paper?: Record<string, any> };
    transitionDuration?: Timeout;
    TransitionProps?: Record<string, any>;
    'aria-labelledby'?: string;
    className?: string;
    sx?: SxProps;
}

const DialogBackdrop = styled(Backdrop, { name: 'MuiDialog', slot: 'Backdrop' })({
    // Improve scrollable dialog support.
    zIndex: -1,
});

const DialogRoot = styled(ModalBase, {
    name: 'MuiDialog',
    slot: 'Root',
    overridesResolver: (_props, styles) => styles.root,
})({
    '@media print': {
        // Use !important to override the Modal inline-style.
        position: 'absolute !important',
    },
});

const DialogContainer = styled('div', {
    name: 'MuiDialog',
    slot: 'Container',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [styles.container, styles[`scroll${capitalize(ownerState.scroll)}`]];
    },
})(({ ownerState }: any) => ({
    height: '100%',
    '@media print': {
        height: 'auto',
    },
    // We disable the focus ring for mouse, touch and keyboard users.
    outline: 0,
    ...(ownerState.scroll === 'paper' && {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
    }),
    ...(ownerState.scroll === 'body' && {
        overflowY: 'auto',
        overflowX: 'hidden',
        textAlign: 'center',
        '&::after': {
            content: '""',
            display: 'inline-block',
            verticalAlign: 'middle',
            height: '100%',
            width: '0',
        },
    }),
}));

const DialogPaper = styled(Paper, {
    name: 'MuiDialog',
    slot: 'Paper',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [
            styles.paper, styles[`scrollPaper${capitalize(ownerState.scroll)}`], styles[`paperWidth${capitalize(String(ownerState.maxWidth))}`],
            ownerState.fullWidth && styles.paperFullWidth, ownerState.fullScreen && styles.paperFullScreen,
        ];
    },
})(({ theme, ownerState }: any) => ({
    margin: 32,
    position: 'relative',
    overflowY: 'auto',
    '@media print': {
        overflowY: 'visible',
        boxShadow: 'none',
    },
    ...(ownerState.scroll === 'paper' && {
        display: 'flex',
        flexDirection: 'column',
        maxHeight: 'calc(100% - 64px)',
    }),
    ...(ownerState.scroll === 'body' && {
        display: 'inline-block',
        verticalAlign: 'middle',
        textAlign: 'left',
    }),
    ...(!ownerState.maxWidth && {
        maxWidth: 'calc(100% - 64px)',
    }),
    ...(ownerState.maxWidth === 'xs' && {
        maxWidth: theme.breakpoints.unit === 'px' ? Math.max(theme.breakpoints.values.xs, 444) : `max(${theme.breakpoints.values.xs}${theme.breakpoints.unit}, 444px)`,
        [`&.${dialogClasses.paperScrollBody}`]: {
            [theme.breakpoints.down(Math.max(theme.breakpoints.values.xs, 444) + 32 * 2)]: {
                maxWidth: 'calc(100% - 64px)',
            },
        },
    }),
    ...(ownerState.maxWidth && ownerState.maxWidth !== 'xs' && {
        maxWidth: `${theme.breakpoints.values[ownerState.maxWidth]}${theme.breakpoints.unit}`,
        [`&.${dialogClasses.paperScrollBody}`]: {
            [theme.breakpoints.down(theme.breakpoints.values[ownerState.maxWidth] + 32 * 2)]: {
                maxWidth: 'calc(100% - 64px)',
            },
        },
    }),
    ...(ownerState.fullWidth && {
        width: 'calc(100% - 64px)',
    }),
    ...(ownerState.fullScreen && {
        margin: 0,
        width: '100%',
        maxWidth: '100%',
        height: '100%',
        maxHeight: 'none',
        borderRadius: 0,
        [`&.${dialogClasses.paperScrollBody}`]: {
            margin: 0,
            maxWidth: '100%',
        },
    }),
}));

export const Dialog = React.forwardRef<HTMLDivElement, DialogProps>(function Dialog(inProps, ref) {
    const props = useDefaultProps({ props: inProps as DialogProps & Record<string, any>, name: 'MuiDialog' });
    const theme = useTheme<any>();
    const defaultTransitionDuration = { enter: theme.transitions.duration.enteringScreen, exit: theme.transitions.duration.leavingScreen };
    const {
        'aria-describedby': ariaDescribedby, 'aria-labelledby': ariaLabelledbyProp, children, className, fullScreen = false, fullWidth = false, maxWidth = 'sm',
        onClick, onClose, open, PaperProps = {}, scroll = 'paper', transitionDuration = defaultTransitionDuration, TransitionProps, ...other
    } = props;
    const disableEscapeKeyDown = false;
    const ownerState = { ...props, disableEscapeKeyDown, fullScreen, fullWidth, maxWidth, scroll };
    const classes = composeClasses(
        {
            root: ['root'],
            container: ['container', `scroll${capitalize(scroll)}`],
            paper: ['paper', `paperScroll${capitalize(scroll)}`, `paperWidth${capitalize(String(maxWidth))}`, fullWidth && 'paperFullWidth', fullScreen && 'paperFullScreen'],
        },
        getDialogUtilityClass,
        props.classes,
    );

    // A click that starts on the container and ends on it is a backdrop click.
    const backdropClick = React.useRef<boolean | null>(undefined as unknown as null);
    const handleMouseDown = (event: React.MouseEvent) => {
        backdropClick.current = event.target === event.currentTarget;
    };
    const handleBackdropClick = (event: React.MouseEvent) => {
        if (onClick) onClick(event);
        // Ignore the events not coming from the "backdrop".
        if (!backdropClick.current) return;
        backdropClick.current = null;
        if (onClose) onClose(event, 'backdropClick');
    };

    const ariaLabelledby = useId(ariaLabelledbyProp);
    const dialogContextValue = React.useMemo(() => ({ titleId: ariaLabelledby }), [ariaLabelledby]);

    return (
        <DialogRoot
            className={clsx(classes.root, className)}
            closeAfterTransition
            components={{ Backdrop: DialogBackdrop }}
            componentsProps={{ backdrop: { transitionDuration, as: undefined } }}
            disableEscapeKeyDown={disableEscapeKeyDown}
            onClose={onClose}
            open={open}
            ref={ref}
            onClick={handleBackdropClick}
            ownerState={ownerState}
            {...other}
        >
            <Fade appear in={open} timeout={transitionDuration} role="presentation" {...TransitionProps}>
                <DialogContainer className={clsx(classes.container)} onMouseDown={handleMouseDown} ownerState={ownerState}>
                    <DialogPaper
                        as={Paper}
                        elevation={24}
                        role="dialog"
                        aria-describedby={ariaDescribedby}
                        aria-labelledby={ariaLabelledby}
                        {...PaperProps}
                        className={clsx(classes.paper, PaperProps.className)}
                        ownerState={ownerState}
                    >
                        <DialogContext.Provider value={dialogContextValue}>{children}</DialogContext.Provider>
                    </DialogPaper>
                </DialogContainer>
            </Fade>
        </DialogRoot>
    );
});

// ---------------------------------------------------------------- DialogTitle

export function getDialogTitleUtilityClass(slot: string) {
    return generateUtilityClass('MuiDialogTitle', slot);
}

export const dialogTitleClasses = generateUtilityClasses('MuiDialogTitle', ['root']);

export interface DialogTitleProps {
    children?: React.ReactNode;
    id?: string;
    className?: string;
    sx?: SxProps;
}

const DialogTitleRoot = styled(Typography, {
    name: 'MuiDialogTitle',
    slot: 'Root',
    overridesResolver: (_props, styles) => styles.root,
})({
    padding: '16px 24px',
    flex: '0 0 auto',
});

export const DialogTitle = React.forwardRef<HTMLHeadingElement, DialogTitleProps>(function DialogTitle(inProps, ref) {
    const props = useDefaultProps({ props: inProps as DialogTitleProps & Record<string, any>, name: 'MuiDialogTitle' });
    const { className, id: idProp, ...other } = props;
    const ownerState = props;
    const classes = composeClasses({ root: ['root'] }, getDialogTitleUtilityClass, props.classes);
    const { titleId = idProp } = React.useContext(DialogContext);
    return <DialogTitleRoot component="h2" className={clsx(classes.root, className)} ownerState={ownerState} ref={ref} variant="h6" id={idProp ?? titleId} {...other} />;
});

// ---------------------------------------------------------------- DialogContent

export function getDialogContentUtilityClass(slot: string) {
    return generateUtilityClass('MuiDialogContent', slot);
}

export const dialogContentClasses = generateUtilityClasses('MuiDialogContent', ['root', 'dividers']);

export interface DialogContentProps {
    children?: React.ReactNode;
    dividers?: boolean;
    className?: string;
    sx?: SxProps;
}

const DialogContentRoot = styled('div', {
    name: 'MuiDialogContent',
    slot: 'Root',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [styles.root, ownerState.dividers && styles.dividers];
    },
})(({ theme, ownerState }: any) => ({
    flex: '1 1 auto',
    // Add iOS momentum scrolling for iOS < 13.0
    WebkitOverflowScrolling: 'touch',
    overflowY: 'auto',
    padding: '20px 24px',
    ...((ownerState.dividers
        ? {
            padding: '16px 24px',
            borderTop: `1px solid ${(theme.vars || theme).palette.divider}`,
            borderBottom: `1px solid ${(theme.vars || theme).palette.divider}`,
        }
        : {
            [`.${dialogTitleClasses.root} + &`]: {
                paddingTop: 0,
            },
        }) as Record<string, any>),
}));

export const DialogContent = React.forwardRef<HTMLDivElement, DialogContentProps>(function DialogContent(inProps, ref) {
    const props = useDefaultProps({ props: inProps as DialogContentProps & Record<string, any>, name: 'MuiDialogContent' });
    const { className, dividers = false, ...other } = props;
    const ownerState = { ...props, dividers };
    const classes = composeClasses({ root: ['root', dividers && 'dividers'] }, getDialogContentUtilityClass, props.classes);
    return <DialogContentRoot className={clsx(classes.root, className)} ownerState={ownerState} ref={ref} {...other} />;
});

// ---------------------------------------------------------------- DialogContentText

export function getDialogContentTextUtilityClass(slot: string) {
    return generateUtilityClass('MuiDialogContentText', slot);
}

export const dialogContentTextClasses = generateUtilityClasses('MuiDialogContentText', ['root']);

export interface DialogContentTextProps {
    children?: React.ReactNode;
    className?: string;
    sx?: SxProps;
}

const DialogContentTextRoot = styled(Typography, {
    shouldForwardProp: (prop: string) => rootShouldForwardProp(prop) || prop === 'classes',
    name: 'MuiDialogContentText',
    slot: 'Root',
    overridesResolver: (_props, styles) => styles.root,
})({});

export const DialogContentText = React.forwardRef<HTMLParagraphElement, DialogContentTextProps>(function DialogContentText(inProps, ref) {
    const props = useDefaultProps({ props: inProps as DialogContentTextProps & Record<string, any>, name: 'MuiDialogContentText' });
    const { children: _children, className, ...ownerState } = props;
    const classes = { ...ownerState.classes, ...composeClasses({ root: ['root'] }, getDialogContentTextUtilityClass, ownerState.classes) };
    return (
        <DialogContentTextRoot component="p" variant="body1" color="text.secondary" ref={ref} ownerState={ownerState} className={clsx(classes.root, className)} {...props} classes={classes} />
    );
});

// ---------------------------------------------------------------- DialogActions

export function getDialogActionsUtilityClass(slot: string) {
    return generateUtilityClass('MuiDialogActions', slot);
}

export const dialogActionsClasses = generateUtilityClasses('MuiDialogActions', ['root', 'spacing']);

export interface DialogActionsProps {
    children?: React.ReactNode;
    className?: string;
    sx?: SxProps;
}

const DialogActionsRoot = styled('div', {
    name: 'MuiDialogActions',
    slot: 'Root',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [styles.root, !ownerState.disableSpacing && styles.spacing];
    },
})(({ ownerState }: any) => ({
    display: 'flex',
    alignItems: 'center',
    padding: 8,
    justifyContent: 'flex-end',
    flex: '0 0 auto',
    ...(!ownerState.disableSpacing && {
        '& > :not(style) ~ :not(style)': {
            marginLeft: 8,
        },
    }),
}));

export const DialogActions = React.forwardRef<HTMLDivElement, DialogActionsProps>(function DialogActions(inProps, ref) {
    const props = useDefaultProps({ props: inProps as DialogActionsProps & Record<string, any>, name: 'MuiDialogActions' });
    const { className, ...other } = props;
    const disableSpacing = false;
    const ownerState = { ...props, disableSpacing };
    const classes = composeClasses({ root: ['root', !disableSpacing && 'spacing'] }, getDialogActionsUtilityClass, props.classes);
    return <DialogActionsRoot className={clsx(classes.root, className)} ownerState={ownerState} ref={ref} {...other} />;
});

export default Dialog;
