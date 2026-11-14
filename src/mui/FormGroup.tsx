'use client';
/**
 * FormGroup. Ported from @mui/material 5.18 FormGroup (MIT, MUI team): a flex
 * column (or `row`) of controls. RadioGroup draws one. Lean: `row`, `sx`,
 * `className` and the div's attributes. The CSS is MUI's in full.
 */
import * as React from 'react';
import { formControlState, useFormControl } from './FormControlContext';
import { styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import type { SxProps } from './types';

export function getFormGroupUtilityClass(slot: string) {
    return generateUtilityClass('MuiFormGroup', slot);
}

export const formGroupClasses = generateUtilityClasses('MuiFormGroup', ['root', 'row', 'error']);

export interface FormGroupProps extends React.HTMLAttributes<HTMLDivElement> {
    row?: boolean;
    classes?: Record<string, string>;
    sx?: SxProps;
}

const useUtilityClasses = (ownerState: any) => {
    const { classes, row, error } = ownerState;
    return composeClasses({ root: ['root', row && 'row', error && 'error'] }, getFormGroupUtilityClass, classes);
};

const FormGroupRoot = styled('div', {
    name: 'MuiFormGroup',
    slot: 'Root',
    overridesResolver: (props: any, styles: any) => [styles.root, props.ownerState.row && styles.row],
})(({ ownerState }: any) => ({
    display: 'flex',
    flexDirection: 'column',
    flexWrap: 'wrap',
    ...(ownerState.row && { flexDirection: 'row' }),
}));

const FormGroup = React.forwardRef<HTMLDivElement, FormGroupProps>(function FormGroup(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiFormGroup' });
    const { className, row = false, ...other } = props;
    const muiFormControl = useFormControl();
    const fcs = formControlState({ props, muiFormControl, states: ['error'] });
    const ownerState = { ...props, row, error: fcs.error };
    const classes = useUtilityClasses(ownerState);
    return <FormGroupRoot className={clsx(classes.root, className)} ownerState={ownerState} ref={ref} {...other} />;
});

export default FormGroup;
