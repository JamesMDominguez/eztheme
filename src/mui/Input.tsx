'use client';
/**
 * Input, the standard (underlined) variant. Ported from @mui/material 5.18
 * Input (MIT, MUI team). Lean: InputBase's props plus `disableUnderline`,
 * which the app passes through TextField's InputProps. Not ported:
 * `components`/`componentsProps`, `slots`/`slotProps`, `inputComponent`.
 * The CSS is MUI's in full.
 */
import * as React from 'react';
import InputBase, { inputBaseClasses, InputBaseComponent, inputOverridesResolver, InputBaseRoot, rootOverridesResolver, type InputBaseProps } from './InputBase';
import { rootShouldForwardProp, styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';

export function getInputUtilityClass(slot: string) {
    return generateUtilityClass('MuiInput', slot);
}

export const inputClasses = { ...inputBaseClasses, ...generateUtilityClasses('MuiInput', ['root', 'underline', 'input']) };

export interface InputProps extends InputBaseProps {
    disableUnderline?: boolean;
}

const useUtilityClasses = (ownerState: any) => {
    const { classes, disableUnderline } = ownerState;
    const slots = { root: ['root', !disableUnderline && 'underline'], input: ['input'] };
    const composedClasses = composeClasses(slots, getInputUtilityClass, classes);
    return { ...classes, ...composedClasses };
};

const InputRoot = styled(InputBaseRoot, {
    shouldForwardProp: (prop: string) => rootShouldForwardProp(prop) || prop === 'classes',
    name: 'MuiInput',
    slot: 'Root',
    overridesResolver: (props: any, styles: any) => [...rootOverridesResolver(props, styles), !props.ownerState.disableUnderline && styles.underline],
})(({ theme, ownerState }: any) => {
    const light = theme.palette.mode === 'light';
    let bottomLineColor = light ? 'rgba(0, 0, 0, 0.42)' : 'rgba(255, 255, 255, 0.7)';
    if (theme.vars) bottomLineColor = `rgba(${theme.vars.palette.common.onBackgroundChannel} / ${theme.vars.opacity.inputUnderline})`;
    return {
        position: 'relative',
        ...(ownerState.formControl && { 'label + &': { marginTop: 16 } }),
        ...(!ownerState.disableUnderline && {
            '&::after': {
                borderBottom: `2px solid ${(theme.vars || theme).palette[ownerState.color].main}`,
                left: 0,
                bottom: 0,
                content: '""',
                position: 'absolute',
                right: 0,
                transform: 'scaleX(0)',
                transition: theme.transitions.create('transform', { duration: theme.transitions.duration.shorter, easing: theme.transitions.easing.easeOut }),
                pointerEvents: 'none', // Transparent to the hover style.
            },
            [`&.${inputClasses.focused}:after`]: {
                // translateX(0) works around a Safari transform scale bug.
                transform: 'scaleX(1) translateX(0)',
            },
            [`&.${inputClasses.error}`]: {
                '&::before, &::after': { borderBottomColor: (theme.vars || theme).palette.error.main },
            },
            '&::before': {
                borderBottom: `1px solid ${bottomLineColor}`,
                left: 0,
                bottom: 0,
                content: '"\\00a0"',
                position: 'absolute',
                right: 0,
                transition: theme.transitions.create('border-bottom-color', { duration: theme.transitions.duration.shorter }),
                pointerEvents: 'none', // Transparent to the hover style.
            },
            [`&:hover:not(.${inputClasses.disabled}, .${inputClasses.error}):before`]: {
                borderBottom: `2px solid ${(theme.vars || theme).palette.text.primary}`,
                // Reset on touch devices, it doesn't add specificity
                '@media (hover: none)': { borderBottom: `1px solid ${bottomLineColor}` },
            },
            [`&.${inputClasses.disabled}:before`]: { borderBottomStyle: 'dotted' },
        }),
    };
});

const InputInput = styled(InputBaseComponent, {
    name: 'MuiInput',
    slot: 'Input',
    overridesResolver: inputOverridesResolver,
})({});

const Input = React.forwardRef<HTMLDivElement, InputProps>(function Input(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiInput' });
    const { disableUnderline, fullWidth = false, multiline = false, type = 'text', ...other } = props;
    const classes = useUtilityClasses(props);
    const ownerState = { disableUnderline };
    return (
        <InputBase
            slots={{ root: InputRoot, input: InputInput }}
            slotProps={{ root: { ownerState } }}
            fullWidth={fullWidth}
            inputComponent="input"
            multiline={multiline}
            ref={ref}
            type={type}
            {...other}
            classes={classes}
        />
    );
}) as React.ForwardRefExoticComponent<InputProps & React.RefAttributes<HTMLDivElement>> & { muiName: string };

Input.muiName = 'Input';

export default Input;
