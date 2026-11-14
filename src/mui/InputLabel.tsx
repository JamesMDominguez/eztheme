'use client';
/**
 * InputLabel. Ported from @mui/material 5.18 InputLabel (MIT, MUI team): the
 * floating label of a TextField, which shrinks when the field is focused,
 * filled or adorned at the start. Lean: what TextField passes (`htmlFor`,
 * `id`, `children`) and InputLabelProps' `shrink`. Not ported:
 * `disableAnimation`, `margin`, an explicit `variant`/`size`. The CSS is
 * MUI's in full, every variant's included.
 */
import * as React from 'react';
import { formControlState, useFormControl } from './FormControlContext';
import FormLabel, { formLabelClasses } from './FormLabel';
import { rootShouldForwardProp, styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { capitalize, clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import type { SxProps } from './types';

export function getInputLabelUtilityClasses(slot: string) {
    return generateUtilityClass('MuiInputLabel', slot);
}

export const inputLabelClasses = generateUtilityClasses('MuiInputLabel', [
    'root', 'focused', 'disabled', 'error', 'required', 'asterisk', 'formControl', 'sizeSmall', 'shrink', 'animated', 'standard', 'filled', 'outlined',
]);

export interface InputLabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
    shrink?: boolean;
    classes?: Record<string, string>;
    sx?: SxProps;
}

const useUtilityClasses = (ownerState: any) => {
    const { classes, formControl, size, shrink, disableAnimation, variant, required } = ownerState;
    const slots = {
        root: ['root', formControl && 'formControl', !disableAnimation && 'animated', shrink && 'shrink', size && size !== 'normal' && `size${capitalize(size)}`, variant],
        asterisk: [required && 'asterisk'],
    };
    const composedClasses = composeClasses(slots, getInputLabelUtilityClasses, classes);
    return { ...classes, ...composedClasses };
};

const InputLabelRoot = styled(FormLabel, {
    shouldForwardProp: (prop: string) => rootShouldForwardProp(prop) || prop === 'classes',
    name: 'MuiInputLabel',
    slot: 'Root',
    overridesResolver: (props: any, styles: any) => {
        const { ownerState } = props;
        return [
            { [`& .${formLabelClasses.asterisk}`]: styles.asterisk },
            styles.root,
            ownerState.formControl && styles.formControl,
            ownerState.size === 'small' && styles.sizeSmall,
            ownerState.shrink && styles.shrink,
            !ownerState.disableAnimation && styles.animated,
            ownerState.focused && styles.focused,
            styles[ownerState.variant],
        ];
    },
})(({ theme, ownerState }: any) => ({
    display: 'block',
    transformOrigin: 'top left',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    maxWidth: '100%',
    ...(ownerState.formControl && {
        position: 'absolute',
        left: 0,
        top: 0,
        // slight alteration to spec spacing to match visual spec result
        transform: 'translate(0, 20px) scale(1)',
    }),
    ...(ownerState.size === 'small' && {
        // Compensation for the `Input.inputSizeSmall` style.
        transform: 'translate(0, 17px) scale(1)',
    }),
    ...(ownerState.shrink && {
        transform: 'translate(0, -1.5px) scale(0.75)',
        transformOrigin: 'top left',
        maxWidth: '133%',
    }),
    ...(!ownerState.disableAnimation && {
        transition: theme.transitions.create(['color', 'transform', 'max-width'], {
            duration: theme.transitions.duration.shorter,
            easing: theme.transitions.easing.easeOut,
        }),
    }),
    ...(ownerState.variant === 'filled' && {
        // zIndex 1 keeps the label above an autofilled input's opaque background.
        zIndex: 1,
        pointerEvents: 'none',
        transform: 'translate(12px, 16px) scale(1)',
        maxWidth: 'calc(100% - 24px)',
        ...(ownerState.size === 'small' && { transform: 'translate(12px, 13px) scale(1)' }),
        ...(ownerState.shrink && {
            userSelect: 'none',
            pointerEvents: 'auto',
            transform: 'translate(12px, 7px) scale(0.75)',
            maxWidth: 'calc(133% - 24px)',
            ...(ownerState.size === 'small' && { transform: 'translate(12px, 4px) scale(0.75)' }),
        }),
    }),
    ...(ownerState.variant === 'outlined' && {
        // see comment above on filled.zIndex
        zIndex: 1,
        pointerEvents: 'none',
        transform: 'translate(14px, 16px) scale(1)',
        maxWidth: 'calc(100% - 24px)',
        ...(ownerState.size === 'small' && { transform: 'translate(14px, 9px) scale(1)' }),
        ...(ownerState.shrink && {
            userSelect: 'none',
            pointerEvents: 'auto',
            // (8+5)*2/0.75 = 34px in theory; 32px bleeds a little to the left, which looks better.
            maxWidth: 'calc(133% - 32px)',
            transform: 'translate(14px, -9px) scale(0.75)',
        }),
    }),
}));

const InputLabel = React.forwardRef<HTMLLabelElement, InputLabelProps>(function InputLabel(inProps, ref) {
    const props = useDefaultProps({ name: 'MuiInputLabel', props: inProps });
    const { shrink: shrinkProp, className, ...other } = props;
    const disableAnimation = false;
    const muiFormControl = useFormControl();
    let shrink = shrinkProp;
    if (typeof shrink === 'undefined' && muiFormControl) shrink = muiFormControl.filled || muiFormControl.focused || muiFormControl.adornedStart;
    const fcs = formControlState({ props, muiFormControl, states: ['size', 'variant', 'required', 'focused'] });
    const ownerState = {
        ...props,
        disableAnimation,
        formControl: muiFormControl,
        shrink,
        size: fcs.size,
        variant: fcs.variant,
        required: fcs.required,
        focused: fcs.focused,
    };
    const classes = useUtilityClasses(ownerState);
    return <InputLabelRoot data-shrink={shrink} ownerState={ownerState} ref={ref} className={clsx(classes.root, className)} {...other} classes={classes} />;
});

export default InputLabel;
