'use client';
/**
 * Alert. Ported from @mui/material 5.18 Alert (MIT, MUI team), lean: the props
 * ezinputs passes — severity, variant, icon, onClose, sx, children — with
 * MUI's DOM, classes and CSS (every palette colour in its variants list, so
 * the CSS serializes the same). Not ported: `action`, `color`, `closeText`,
 * `iconMapping`, `role`, `slots`/`components`, `slotProps`.
 */
import * as React from 'react';
import { darken, lighten } from '../color';
import IconButton from './IconButton';
import { CloseIcon, ErrorOutlineIcon, InfoOutlinedIcon, ReportProblemOutlinedIcon, SuccessOutlinedIcon } from './internalIcons';
import Paper from './Paper';
import { styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { capitalize, clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import { useSlot } from './utils';
import type { SxProps } from './types';

export function getAlertUtilityClass(slot: string) {
    return generateUtilityClass('MuiAlert', slot);
}

export const alertClasses = generateUtilityClasses('MuiAlert', [
    'root', 'action', 'icon', 'message', 'filled', 'colorSuccess', 'colorInfo', 'colorWarning', 'colorError', 'filledSuccess', 'filledInfo', 'filledWarning', 'filledError',
    'outlined', 'outlinedSuccess', 'outlinedInfo', 'outlinedWarning', 'outlinedError', 'standard', 'standardSuccess', 'standardInfo', 'standardWarning', 'standardError',
]);

type Severity = 'success' | 'info' | 'warning' | 'error';

export interface AlertProps {
    severity?: Severity;
    variant?: 'standard' | 'outlined' | 'filled';
    icon?: React.ReactNode | false;
    onClose?: (event: React.SyntheticEvent) => void;
    children?: React.ReactNode;
    className?: string;
    classes?: Record<string, string>;
    sx?: SxProps;
    style?: React.CSSProperties;
    [dataOrAria: `data-${string}` | `aria-${string}`]: any;
}

const AlertRoot = styled(Paper, {
    name: 'MuiAlert',
    slot: 'Root',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [styles.root, styles[ownerState.variant], styles[`${ownerState.variant}${capitalize(ownerState.color || ownerState.severity)}`]];
    },
})(({ theme }: any) => {
    const getColor = theme.palette.mode === 'light' ? darken : lighten;
    const getBackgroundColor = theme.palette.mode === 'light' ? lighten : darken;
    const withLight = Object.entries(theme.palette).filter(([, value]: [string, any]) => value.main && value.light);
    const withDark = Object.entries(theme.palette).filter(([, value]: [string, any]) => value.main && value.dark);
    return {
        ...theme.typography.body2,
        backgroundColor: 'transparent',
        display: 'flex',
        padding: '6px 16px',
        variants: [
            ...withLight.map(([color]) => ({
                props: { colorSeverity: color, variant: 'standard' },
                style: {
                    color: getColor(theme.palette[color].light, 0.6),
                    backgroundColor: getBackgroundColor(theme.palette[color].light, 0.9),
                    [`& .${alertClasses.icon}`]: { color: theme.palette[color].main },
                },
            })),
            ...withLight.map(([color]) => ({
                props: { colorSeverity: color, variant: 'outlined' },
                style: {
                    color: getColor(theme.palette[color].light, 0.6),
                    border: `1px solid ${theme.palette[color].light}`,
                    [`& .${alertClasses.icon}`]: { color: theme.palette[color].main },
                },
            })),
            ...withDark.map(([color]) => ({
                props: { colorSeverity: color, variant: 'filled' },
                style: {
                    fontWeight: theme.typography.fontWeightMedium,
                    backgroundColor: theme.palette.mode === 'dark' ? theme.palette[color].dark : theme.palette[color].main,
                    color: theme.palette.getContrastText(theme.palette[color].main),
                },
            })),
        ],
    };
});

const AlertIcon = styled('div', { name: 'MuiAlert', slot: 'Icon', overridesResolver: (_props, styles) => styles.icon })({
    marginRight: 12,
    padding: '7px 0',
    display: 'flex',
    fontSize: 22,
    opacity: 0.9,
});

const AlertMessage = styled('div', { name: 'MuiAlert', slot: 'Message', overridesResolver: (_props, styles) => styles.message })({
    padding: '8px 0',
    minWidth: 0,
    overflow: 'auto',
});

const AlertAction = styled('div', { name: 'MuiAlert', slot: 'Action', overridesResolver: (_props, styles) => styles.action })({
    display: 'flex',
    alignItems: 'flex-start',
    padding: '4px 0 0 16px',
    marginLeft: 'auto',
    marginRight: -8,
});

const defaultIconMapping: Record<Severity, React.ReactNode> = {
    success: <SuccessOutlinedIcon fontSize="inherit" />,
    warning: <ReportProblemOutlinedIcon fontSize="inherit" />,
    error: <ErrorOutlineIcon fontSize="inherit" />,
    info: <InfoOutlinedIcon fontSize="inherit" />,
};

const externalForwardedProps = { slots: { closeButton: undefined, closeIcon: undefined }, slotProps: {} };

const Alert = React.forwardRef<HTMLDivElement, AlertProps>(function Alert(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiAlert' });
    const { children, className, icon, onClose, severity = 'success', variant = 'standard', ...other } = props;
    const ownerState = { ...props, color: undefined, severity, variant, colorSeverity: severity };
    const classes = composeClasses(
        { root: ['root', `color${capitalize(severity)}`, `${variant}${capitalize(severity)}`, `${variant}`], icon: ['icon'], message: ['message'], action: ['action'] },
        getAlertUtilityClass,
        props.classes,
    );
    const [CloseButtonSlot, closeButtonProps] = useSlot('closeButton', { elementType: IconButton, externalForwardedProps, ownerState });
    const [CloseIconSlot, closeIconProps] = useSlot('closeIcon', { elementType: CloseIcon, externalForwardedProps, ownerState });

    return (
        <AlertRoot role="alert" elevation={0} ownerState={ownerState} className={clsx(classes.root, className)} ref={ref} {...other}>
            {icon !== false ? (
                <AlertIcon ownerState={ownerState} className={classes.icon}>
                    {icon || defaultIconMapping[severity]}
                </AlertIcon>
            ) : null}
            <AlertMessage ownerState={ownerState} className={classes.message}>
                {children}
            </AlertMessage>
            {onClose ? (
                <AlertAction ownerState={ownerState} className={classes.action}>
                    <CloseButtonSlot size="small" aria-label="Close" title="Close" color="inherit" onClick={onClose} {...closeButtonProps}>
                        <CloseIconSlot fontSize="small" {...closeIconProps} />
                    </CloseButtonSlot>
                </AlertAction>
            ) : null}
        </AlertRoot>
    );
});

export default Alert;
