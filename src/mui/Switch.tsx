'use client';
/**
 * Switch. Ported from @mui/material 5.18 Switch (MIT, MUI team): a track and
 * a thumb on a SwitchBase that slides when checked. Lean: the props ezinputs
 * passes — checked, onChange, size, disabled, inputProps, sx, className and,
 * from M3Switch, icon, checkedIcon and disableRipple. Not ported: `edge`,
 * `color` (always primary). The CSS is MUI's in full, every palette colour's
 * variant included, so it serializes the same.
 */
import * as React from 'react';
import { alpha, darken, lighten } from '../color';
import { styled } from './styles/material';
import SwitchBase, { type SwitchBaseProps } from './SwitchBase';
import { useDefaultProps } from './system/theming';
import { capitalize, clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';

export function getSwitchUtilityClass(slot: string) {
    return generateUtilityClass('MuiSwitch', slot);
}

export const switchClasses = generateUtilityClasses('MuiSwitch', [
    'root', 'edgeStart', 'edgeEnd', 'switchBase', 'colorPrimary', 'colorSecondary', 'sizeSmall', 'sizeMedium', 'checked', 'disabled', 'input', 'thumb', 'track',
]);

export interface SwitchProps extends SwitchBaseProps {
    size?: 'small' | 'medium';
}

const useUtilityClasses = (ownerState: any) => {
    const { classes, edge, size, color, checked, disabled } = ownerState;
    const slots = {
        root: ['root', edge && `edge${capitalize(edge)}`, `size${capitalize(size)}`],
        switchBase: ['switchBase', `color${capitalize(color)}`, checked && 'checked', disabled && 'disabled'],
        thumb: ['thumb'],
        track: ['track'],
        input: ['input'],
    };
    const composedClasses = composeClasses(slots, getSwitchUtilityClass, classes);
    return { ...classes, ...composedClasses };
};

const SwitchRoot = styled('span', {
    name: 'MuiSwitch',
    slot: 'Root',
    overridesResolver: (props: any, styles: any) => {
        const { ownerState } = props;
        return [styles.root, ownerState.edge && styles[`edge${capitalize(ownerState.edge)}`], styles[`size${capitalize(ownerState.size)}`]];
    },
})({
    display: 'inline-flex',
    width: 34 + 12 * 2,
    height: 14 + 12 * 2,
    overflow: 'hidden',
    padding: 12,
    boxSizing: 'border-box',
    position: 'relative',
    flexShrink: 0,
    zIndex: 0, // Reset the stacking context.
    verticalAlign: 'middle', // For correct alignment with the text.
    '@media print': { colorAdjust: 'exact' },
    variants: [
        { props: { edge: 'start' }, style: { marginLeft: -8 } },
        { props: { edge: 'end' }, style: { marginRight: -8 } },
        {
            props: { size: 'small' },
            style: {
                width: 40,
                height: 24,
                padding: 7,
                [`& .${switchClasses.thumb}`]: { width: 16, height: 16 },
                [`& .${switchClasses.switchBase}`]: {
                    padding: 4,
                    [`&.${switchClasses.checked}`]: { transform: 'translateX(16px)' },
                },
            },
        },
    ],
});

const SwitchSwitchBase = styled(SwitchBase, {
    name: 'MuiSwitch',
    slot: 'SwitchBase',
    overridesResolver: (props: any, styles: any) => {
        const { ownerState } = props;
        return [styles.switchBase, { [`& .${switchClasses.input}`]: styles.input }, ownerState.color !== 'default' && styles[`color${capitalize(ownerState.color)}`]];
    },
})(
    ({ theme }: any) => ({
        position: 'absolute',
        top: 0,
        left: 0,
        zIndex: 1, // Render above the focus ripple.
        color: theme.vars ? theme.vars.palette.Switch.defaultColor : `${theme.palette.mode === 'light' ? theme.palette.common.white : theme.palette.grey[300]}`,
        transition: theme.transitions.create(['left', 'transform'], { duration: theme.transitions.duration.shortest }),
        [`&.${switchClasses.checked}`]: { transform: 'translateX(20px)' },
        [`&.${switchClasses.disabled}`]: {
            color: theme.vars ? theme.vars.palette.Switch.defaultDisabledColor : `${theme.palette.mode === 'light' ? theme.palette.grey[100] : theme.palette.grey[600]}`,
        },
        [`&.${switchClasses.checked} + .${switchClasses.track}`]: { opacity: 0.5 },
        [`&.${switchClasses.disabled} + .${switchClasses.track}`]: {
            opacity: theme.vars ? theme.vars.opacity.switchTrackDisabled : `${theme.palette.mode === 'light' ? 0.12 : 0.2}`,
        },
        [`& .${switchClasses.input}`]: { left: '-100%', width: '300%' },
    }),
    ({ theme }: any) => ({
        '&:hover': {
            backgroundColor: theme.vars
                ? `rgba(${theme.vars.palette.action.activeChannel} / ${theme.vars.palette.action.hoverOpacity})`
                : alpha(theme.palette.action.active, theme.palette.action.hoverOpacity),
            // Reset on touch devices, it doesn't add specificity
            '@media (hover: none)': { backgroundColor: 'transparent' },
        },
        variants: [
            ...Object.entries(theme.palette)
                .filter(([, value]: [string, any]) => value.main && value.light) // check all the used fields in the style below
                .map(([color]) => ({
                    props: { color },
                    style: {
                        [`&.${switchClasses.checked}`]: {
                            color: (theme.vars || theme).palette[color].main,
                            '&:hover': {
                                backgroundColor: theme.vars
                                    ? `rgba(${theme.vars.palette[color].mainChannel} / ${theme.vars.palette.action.hoverOpacity})`
                                    : alpha(theme.palette[color].main, theme.palette.action.hoverOpacity),
                                '@media (hover: none)': { backgroundColor: 'transparent' },
                            },
                            [`&.${switchClasses.disabled}`]: {
                                color: theme.vars
                                    ? theme.vars.palette.Switch[`${color}DisabledColor`]
                                    : `${theme.palette.mode === 'light' ? lighten(theme.palette[color].main, 0.62) : darken(theme.palette[color].main, 0.55)}`,
                            },
                        },
                        [`&.${switchClasses.checked} + .${switchClasses.track}`]: { backgroundColor: (theme.vars || theme).palette[color].main },
                    },
                })),
        ],
    }),
);

const SwitchTrack = styled('span', {
    name: 'MuiSwitch',
    slot: 'Track',
    overridesResolver: (_props: any, styles: any) => styles.track,
})(({ theme }: any) => ({
    height: '100%',
    width: '100%',
    borderRadius: 14 / 2,
    zIndex: -1,
    transition: theme.transitions.create(['opacity', 'background-color'], { duration: theme.transitions.duration.shortest }),
    backgroundColor: theme.vars ? theme.vars.palette.common.onBackground : `${theme.palette.mode === 'light' ? theme.palette.common.black : theme.palette.common.white}`,
    opacity: theme.vars ? theme.vars.opacity.switchTrack : `${theme.palette.mode === 'light' ? 0.38 : 0.3}`,
}));

const SwitchThumb = styled('span', {
    name: 'MuiSwitch',
    slot: 'Thumb',
    overridesResolver: (_props: any, styles: any) => styles.thumb,
})(({ theme }: any) => ({
    boxShadow: (theme.vars || theme).shadows[1],
    backgroundColor: 'currentColor',
    width: 20,
    height: 20,
    borderRadius: '50%',
}));

const Switch = React.forwardRef<HTMLSpanElement, SwitchProps>(function Switch(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiSwitch' });
    const { className, size = 'medium', sx, ...other } = props;
    const color = 'primary';
    const edge = false;
    const ownerState = { ...props, color, edge, size };
    const classes = useUtilityClasses(ownerState);
    const icon = <SwitchThumb className={classes.thumb} ownerState={ownerState} />;
    return (
        <SwitchRoot className={clsx(classes.root, className)} sx={sx} ownerState={ownerState}>
            <SwitchSwitchBase type="checkbox" icon={icon} checkedIcon={icon} ref={ref} ownerState={ownerState} {...other} classes={{ ...classes, root: classes.switchBase }} />
            <SwitchTrack className={classes.track} ownerState={ownerState} />
        </SwitchRoot>
    );
});

export default Switch;
