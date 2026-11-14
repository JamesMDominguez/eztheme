'use client';
/**
 * The form-control state shared by FormControl and the inputs, labels and
 * helper texts inside it. Ported from @mui/material 5.18 FormControl/
 * FormControlContext, useFormControl, formControlState and InputBase/utils
 * (MIT, MUI team). One file so FormControl and InputBase can both read it
 * without importing each other. MUI's dev-only `registerEffect` (a warning
 * for two inputs in one control) is left out.
 */
import * as React from 'react';

export interface FormControlState {
    adornedStart: boolean;
    setAdornedStart: (adornedStart: boolean) => void;
    color: string;
    disabled: boolean;
    error: boolean;
    filled: boolean;
    focused: boolean;
    fullWidth: boolean;
    hiddenLabel: boolean;
    size: string;
    onBlur: () => void;
    onEmpty: () => void;
    onFilled: () => void;
    onFocus: () => void;
    required: boolean;
    variant: string;
}

const FormControlContext = React.createContext<FormControlState | undefined | null>(undefined);
if (process.env.NODE_ENV !== 'production') FormControlContext.displayName = 'FormControlContext';

export default FormControlContext;

export function useFormControl(): FormControlState | undefined {
    return React.useContext(FormControlContext) ?? undefined;
}

/** A prop when it is given, else the enclosing FormControl's value for it. */
export function formControlState({ props, states, muiFormControl }: { props: Record<string, any>; states: string[]; muiFormControl?: FormControlState | null }) {
    return states.reduce<Record<string, any>>((acc, state) => {
        acc[state] = props[state];
        if (muiFormControl) {
            if (typeof props[state] === 'undefined') acc[state] = (muiFormControl as any)[state];
        }
        return acc;
    }, {});
}

/** True for a string (including '') or number (including zero): a controlled value. */
export function hasValue(value: unknown) {
    return value != null && !(Array.isArray(value) && value.length === 0);
}

/** Whether a field is filled, which decides whether its label floats. */
export function isFilled(obj: any, SSR = false) {
    return obj && ((hasValue(obj.value) && obj.value !== '') || (SSR && hasValue(obj.defaultValue) && obj.defaultValue !== ''));
}

export function isAdornedStart(obj: any) {
    return obj.startAdornment;
}
