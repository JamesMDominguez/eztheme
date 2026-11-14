'use client';
/**
 * FormHelperText. Ported from @mui/material 5.18 FormHelperText (MIT, MUI
 * team): the caption under a TextField, coloured by the FormControl's error
 * and disabled state. Lean: what TextField passes (`id`, `children`). A
 * single space draws a zero-width space, as in MUI, so a field can reserve
 * the line (`helperText={error || ' '}`). Not ported: `component`, `margin`,
 * the explicit state props. The CSS is MUI's in full.
 */
import * as React from 'react';
import { formControlState, useFormControl } from './FormControlContext';
import { styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { capitalize, clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import type { SxProps } from './types';

export function getFormHelperTextUtilityClasses(slot: string) {
    return generateUtilityClass('MuiFormHelperText', slot);
}

export const formHelperTextClasses = generateUtilityClasses('MuiFormHelperText', ['root', 'error', 'disabled', 'sizeSmall', 'sizeMedium', 'contained', 'focused', 'filled', 'required']);

export interface FormHelperTextProps extends React.HTMLAttributes<HTMLParagraphElement> {
    classes?: Record<string, string>;
    sx?: SxProps;
}

const useUtilityClasses = (ownerState: any) => {
    const { classes, contained, size, disabled, error, filled, focused, required } = ownerState;
    const slots = {
        root: ['root', disabled && 'disabled', error && 'error', size && `size${capitalize(size)}`, contained && 'contained', focused && 'focused', filled && 'filled', required && 'required'],
    };
    return composeClasses(slots, getFormHelperTextUtilityClasses, classes);
};

const FormHelperTextRoot = styled('p', {
    name: 'MuiFormHelperText',
    slot: 'Root',
    overridesResolver: (props: any, styles: any) => {
        const { ownerState } = props;
        return [styles.root, ownerState.size && styles[`size${capitalize(ownerState.size)}`], ownerState.contained && styles.contained, ownerState.filled && styles.filled];
    },
})(({ theme, ownerState }: any) => ({
    color: (theme.vars || theme).palette.text.secondary,
    ...theme.typography.caption,
    textAlign: 'left',
    marginTop: 3,
    marginRight: 0,
    marginBottom: 0,
    marginLeft: 0,
    [`&.${formHelperTextClasses.disabled}`]: { color: (theme.vars || theme).palette.text.disabled },
    [`&.${formHelperTextClasses.error}`]: { color: (theme.vars || theme).palette.error.main },
    ...(ownerState.size === 'small' && { marginTop: 4 }),
    ...(ownerState.contained && { marginLeft: 14, marginRight: 14 }),
}));

const FormHelperText = React.forwardRef<HTMLParagraphElement, FormHelperTextProps>(function FormHelperText(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiFormHelperText' });
    const { children, className, ...other } = props;
    const component = 'p';
    const muiFormControl = useFormControl();
    const fcs = formControlState({ props, muiFormControl, states: ['variant', 'size', 'disabled', 'error', 'filled', 'focused', 'required'] });
    const ownerState = {
        ...props,
        component,
        contained: fcs.variant === 'filled' || fcs.variant === 'outlined',
        variant: fcs.variant,
        size: fcs.size,
        disabled: fcs.disabled,
        error: fcs.error,
        filled: fcs.filled,
        focused: fcs.focused,
        required: fcs.required,
    };
    const classes = useUtilityClasses(ownerState);
    return (
        <FormHelperTextRoot as={component} ownerState={ownerState} className={clsx(classes.root, className)} ref={ref} {...other}>
            {children === ' ' ? (
                // notranslate: Google Translate mishandles the zero-width space.
                <span className="notranslate">{'​'}</span>
            ) : (
                children
            )}
        </FormHelperTextRoot>
    );
});

export default FormHelperText;
