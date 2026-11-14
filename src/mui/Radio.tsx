'use client';
/**
 * Radio, with its RadioButtonIcon (a ring and a dot that scales in). Ported
 * from @mui/material 5.18 Radio and Radio/RadioButtonIcon (MIT, MUI team),
 * lean: the props ezinputs passes — checked, onChange, size, value, name,
 * tabIndex, disableRipple, component, sx — and what RadioGroup and
 * FormControlLabel hand it. Not ported: `icon`, `checkedIcon`. The CSS is
 * MUI's in full.
 */
import * as React from 'react';
import { alpha } from '../color';
import { RadioButtonCheckedIcon, RadioButtonUncheckedIcon } from './internalIcons';
import { useRadioGroup } from './RadioGroup';
import { rootShouldForwardProp, styled } from './styles/material';
import SwitchBase, { type SwitchBaseProps } from './SwitchBase';
import { useDefaultProps } from './system/theming';
import { capitalize, clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import { createChainedFunction } from './utils';

export function getRadioUtilityClass(slot: string) {
    return generateUtilityClass('MuiRadio', slot);
}

export const radioClasses = generateUtilityClasses('MuiRadio', ['root', 'checked', 'disabled', 'colorPrimary', 'colorSecondary', 'sizeSmall']);

export interface RadioProps extends Omit<SwitchBaseProps, 'icon' | 'checkedIcon'> {
    color?: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';
    size?: 'small' | 'medium';
    component?: React.ElementType;
}

// RadioButtonIcon (internal in MUI too)

const RadioButtonIconRoot = styled('span', { name: 'MuiRadioButtonIcon', shouldForwardProp: rootShouldForwardProp })({
    position: 'relative',
    display: 'flex',
});

const RadioButtonIconBackground = styled(RadioButtonUncheckedIcon, { name: 'MuiRadioButtonIcon' })({
    // Scale applied to prevent dot misalignment in Safari
    transform: 'scale(1)',
});

const RadioButtonIconDot = styled(RadioButtonCheckedIcon, { name: 'MuiRadioButtonIcon' })(({ theme, ownerState }: any) => ({
    left: 0,
    position: 'absolute',
    transform: 'scale(0)',
    transition: theme.transitions.create('transform', { easing: theme.transitions.easing.easeIn, duration: theme.transitions.duration.shortest }),
    ...(ownerState.checked && {
        transform: 'scale(1)',
        transition: theme.transitions.create('transform', { easing: theme.transitions.easing.easeOut, duration: theme.transitions.duration.shortest }),
    }),
}));

function RadioButtonIcon(props: { checked?: boolean; classes?: Record<string, string>; fontSize?: string }) {
    const { checked = false, classes = {}, fontSize } = props;
    const ownerState = { ...props, checked };
    return (
        <RadioButtonIconRoot className={classes.root} ownerState={ownerState}>
            <RadioButtonIconBackground fontSize={fontSize} className={classes.background} ownerState={ownerState} />
            <RadioButtonIconDot fontSize={fontSize} className={classes.dot} ownerState={ownerState} />
        </RadioButtonIconRoot>
    );
}

// Radio

const useUtilityClasses = (ownerState: any) => {
    const { classes, color, size } = ownerState;
    const slots = { root: ['root', `color${capitalize(color)}`, size !== 'medium' && `size${capitalize(size)}`] };
    return { ...classes, ...composeClasses(slots, getRadioUtilityClass, classes) };
};

const RadioRoot = styled(SwitchBase, {
    shouldForwardProp: (prop: string) => rootShouldForwardProp(prop) || prop === 'classes',
    name: 'MuiRadio',
    slot: 'Root',
    overridesResolver: (props: any, styles: any) => {
        const { ownerState } = props;
        return [styles.root, ownerState.size !== 'medium' && styles[`size${capitalize(ownerState.size)}`], styles[`color${capitalize(ownerState.color)}`]];
    },
})(({ theme, ownerState }: any) => ({
    color: (theme.vars || theme).palette.text.secondary,
    ...(!ownerState.disableRipple && {
        '&:hover': {
            backgroundColor: theme.vars
                ? `rgba(${ownerState.color === 'default' ? theme.vars.palette.action.activeChannel : theme.vars.palette[ownerState.color].mainChannel} / ${theme.vars.palette.action.hoverOpacity})`
                : alpha(ownerState.color === 'default' ? theme.palette.action.active : theme.palette[ownerState.color].main, theme.palette.action.hoverOpacity),
            // Reset on touch devices, it doesn't add specificity
            '@media (hover: none)': { backgroundColor: 'transparent' },
        },
    }),
    ...(ownerState.color !== 'default' && {
        [`&.${radioClasses.checked}`]: { color: (theme.vars || theme).palette[ownerState.color].main },
    }),
    [`&.${radioClasses.disabled}`]: { color: (theme.vars || theme).palette.action.disabled },
}));

function areEqualValues(a: unknown, b: unknown) {
    if (typeof b === 'object' && b !== null) return a === b;
    // The value could be a number, the DOM will stringify it anyway.
    return String(a) === String(b);
}

const defaultCheckedIcon = <RadioButtonIcon checked />;
const defaultIcon = <RadioButtonIcon />;

const Radio = React.forwardRef<HTMLSpanElement, RadioProps>(function Radio(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiRadio' });
    const { checked: checkedProp, color = 'primary', name: nameProp, onChange: onChangeProp, size = 'medium', className, ...other } = props;
    const ownerState = { ...props, color, size };
    const classes = useUtilityClasses(ownerState);
    const radioGroup = useRadioGroup();
    let checked = checkedProp;
    const onChange = createChainedFunction(onChangeProp, radioGroup && radioGroup.onChange);
    let name = nameProp;
    if (radioGroup) {
        if (typeof checked === 'undefined') checked = areEqualValues(radioGroup.value, props.value);
        if (typeof name === 'undefined') name = radioGroup.name;
    }
    // As in MUI, the size comes from the default icons' (unset) fontSize, so always from `size`.
    return (
        <RadioRoot
            type="radio"
            icon={React.cloneElement(defaultIcon, { fontSize: size })}
            checkedIcon={React.cloneElement(defaultCheckedIcon, { fontSize: size })}
            ownerState={ownerState}
            classes={classes}
            name={name}
            checked={checked}
            onChange={onChange}
            ref={ref}
            className={clsx(classes.root, className)}
            {...other}
        />
    );
});

export default Radio;
