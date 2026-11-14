'use client';
/**
 * FormControl. Ported from @mui/material 5.18 FormControl (MIT, MUI team):
 * the wrapper that shares focused, filled, error, disabled, size and variant
 * with the input, label and helper text inside it. TextField draws one; the
 * app also wraps its Selects in one. Lean: `size`, `fullWidth`, `disabled`,
 * `variant`, `component`, `sx`, and what TextField passes (`color`, `error`,
 * `required`, `hiddenLabel`). Not ported: `margin`, `focused`. MUI's
 * dev-only check for two inputs in one control is left out. The CSS is
 * MUI's in full.
 */
import * as React from 'react';
import FormControlContext, { isAdornedStart, isFilled } from './FormControlContext';
import { styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { capitalize, clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import { isMuiElement } from './utils';
import type { SxProps } from './types';

export { useFormControl, formControlState } from './FormControlContext';
export { default as FormControlContext } from './FormControlContext';

export function getFormControlUtilityClasses(slot: string) {
    return generateUtilityClass('MuiFormControl', slot);
}

export const formControlClasses = generateUtilityClasses('MuiFormControl', ['root', 'marginNone', 'marginNormal', 'marginDense', 'fullWidth', 'disabled']);

export interface FormControlProps extends React.HTMLAttributes<HTMLDivElement> {
    size?: 'small' | 'medium';
    fullWidth?: boolean;
    disabled?: boolean;
    error?: boolean;
    required?: boolean;
    hiddenLabel?: boolean;
    color?: 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';
    variant?: 'standard' | 'outlined' | 'filled';
    component?: React.ElementType;
    classes?: Record<string, string>;
    sx?: SxProps;
}

const useUtilityClasses = (ownerState: any) => {
    const { classes, margin, fullWidth } = ownerState;
    const slots = { root: ['root', margin !== 'none' && `margin${capitalize(margin)}`, fullWidth && 'fullWidth'] };
    return composeClasses(slots, getFormControlUtilityClasses, classes);
};

const FormControlRoot = styled('div', {
    name: 'MuiFormControl',
    slot: 'Root',
    overridesResolver: ({ ownerState }: any, styles: any) => ({
        ...styles.root,
        ...styles[`margin${capitalize(ownerState.margin)}`],
        ...(ownerState.fullWidth && styles.fullWidth),
    }),
})(({ ownerState }: any) => ({
    display: 'inline-flex',
    flexDirection: 'column',
    position: 'relative',
    // Reset fieldset default style.
    minWidth: 0,
    padding: 0,
    margin: 0,
    border: 0,
    verticalAlign: 'top',
    ...(ownerState.margin === 'normal' && { marginTop: 16, marginBottom: 8 }),
    ...(ownerState.margin === 'dense' && { marginTop: 8, marginBottom: 4 }),
    ...(ownerState.fullWidth && { width: '100%' }),
}));

const FormControl = React.forwardRef<HTMLDivElement, FormControlProps>(function FormControl(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiFormControl' });
    const {
        children,
        className,
        color = 'primary',
        component = 'div',
        disabled = false,
        error = false,
        fullWidth = false,
        hiddenLabel = false,
        required = false,
        size = 'medium',
        variant = 'outlined',
        ...other
    } = props;
    const margin = 'none';
    const ownerState = { ...props, color, component, disabled, error, fullWidth, hiddenLabel, margin, required, size, variant };
    const classes = useUtilityClasses(ownerState);

    // Look through the children for the input, so server rendering starts in the right state.
    const [adornedStart, setAdornedStart] = React.useState(() => {
        let initialAdornedStart = false;
        if (children) {
            React.Children.forEach(children, (child: any) => {
                if (!isMuiElement(child, ['Input', 'Select'])) return;
                const input = isMuiElement(child, ['Select']) ? child.props.input : child;
                if (input && isAdornedStart(input.props)) initialAdornedStart = true;
            });
        }
        return initialAdornedStart;
    });
    const [filled, setFilled] = React.useState(() => {
        let initialFilled = false;
        if (children) {
            React.Children.forEach(children, (child: any) => {
                if (!isMuiElement(child, ['Input', 'Select'])) return;
                if (isFilled(child.props, true) || isFilled(child.props.inputProps, true)) initialFilled = true;
            });
        }
        return initialFilled;
    });
    const [focusedState, setFocused] = React.useState(false);
    if (disabled && focusedState) setFocused(false);
    const focused = focusedState;

    const childContext = React.useMemo(() => ({
        adornedStart,
        setAdornedStart,
        color,
        disabled,
        error,
        filled,
        focused,
        fullWidth,
        hiddenLabel,
        size,
        onBlur: () => {
            setFocused(false);
        },
        onEmpty: () => {
            setFilled(false);
        },
        onFilled: () => {
            setFilled(true);
        },
        onFocus: () => {
            setFocused(true);
        },
        required,
        variant,
    }), [adornedStart, color, disabled, error, filled, focused, fullWidth, hiddenLabel, required, size, variant]);

    return (
        <FormControlContext.Provider value={childContext}>
            <FormControlRoot as={component} ownerState={ownerState} className={clsx(classes.root, className)} ref={ref} {...other}>
                {children}
            </FormControlRoot>
        </FormControlContext.Provider>
    );
});

export default FormControl;
