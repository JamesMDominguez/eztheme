'use client';
/**
 * FormLabel. Ported from @mui/material 5.18 FormLabel (MIT, MUI team): the
 * label InputLabel builds on, coloured by the FormControl's focus, error and
 * disabled state, with the required asterisk. Nothing in the app renders it
 * directly; InputLabel does. Not ported: `component`. The CSS is MUI's in full.
 */
import * as React from 'react';
import { formControlState, useFormControl } from './FormControlContext';
import { styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { capitalize, clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import type { SxProps } from './types';

export function getFormLabelUtilityClasses(slot: string) {
    return generateUtilityClass('MuiFormLabel', slot);
}

export const formLabelClasses = generateUtilityClasses('MuiFormLabel', ['root', 'colorSecondary', 'focused', 'disabled', 'error', 'filled', 'required', 'asterisk']);

export interface FormLabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
    color?: 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';
    disabled?: boolean;
    error?: boolean;
    filled?: boolean;
    focused?: boolean;
    required?: boolean;
    classes?: Record<string, string>;
    sx?: SxProps;
}

const useUtilityClasses = (ownerState: any) => {
    const { classes, color, focused, disabled, error, filled, required } = ownerState;
    const slots = {
        root: ['root', `color${capitalize(color)}`, disabled && 'disabled', error && 'error', filled && 'filled', focused && 'focused', required && 'required'],
        asterisk: ['asterisk', error && 'error'],
    };
    return composeClasses(slots, getFormLabelUtilityClasses, classes);
};

export const FormLabelRoot = styled('label', {
    name: 'MuiFormLabel',
    slot: 'Root',
    overridesResolver: ({ ownerState }: any, styles: any) => ({
        ...styles.root,
        ...(ownerState.color === 'secondary' && styles.colorSecondary),
        ...(ownerState.filled && styles.filled),
    }),
})(({ theme, ownerState }: any) => ({
    color: (theme.vars || theme).palette.text.secondary,
    ...theme.typography.body1,
    lineHeight: '1.4375em',
    padding: 0,
    position: 'relative',
    [`&.${formLabelClasses.focused}`]: { color: (theme.vars || theme).palette[ownerState.color].main },
    [`&.${formLabelClasses.disabled}`]: { color: (theme.vars || theme).palette.text.disabled },
    [`&.${formLabelClasses.error}`]: { color: (theme.vars || theme).palette.error.main },
}));

const AsteriskComponent = styled('span', {
    name: 'MuiFormLabel',
    slot: 'Asterisk',
    overridesResolver: (_props: any, styles: any) => styles.asterisk,
})(({ theme }: any) => ({
    [`&.${formLabelClasses.error}`]: { color: (theme.vars || theme).palette.error.main },
}));

const FormLabel = React.forwardRef<HTMLLabelElement, FormLabelProps>(function FormLabel(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiFormLabel' });
    const { children, className, color: _color, disabled: _disabled, error: _error, filled: _filled, focused: _focused, required: _required, ...other } = props;
    const component = 'label';
    const muiFormControl = useFormControl();
    const fcs = formControlState({ props, muiFormControl, states: ['color', 'required', 'focused', 'disabled', 'error', 'filled'] });
    const ownerState = {
        ...props,
        color: fcs.color || 'primary',
        component,
        disabled: fcs.disabled,
        error: fcs.error,
        filled: fcs.filled,
        focused: fcs.focused,
        required: fcs.required,
    };
    const classes = useUtilityClasses(ownerState);
    return (
        <FormLabelRoot as={component} ownerState={ownerState} className={clsx(classes.root, className)} ref={ref} {...other}>
            {children}
            {fcs.required && (
                <AsteriskComponent ownerState={ownerState} aria-hidden className={classes.asterisk}>
                    {' '}{'*'}
                </AsteriskComponent>
            )}
        </FormLabelRoot>
    );
});

export default FormLabel;
