'use client';
/**
 * FormControlLabel. Ported from @mui/material 5.18 FormControlLabel (MIT, MUI
 * team): a label wrapping a Checkbox, Radio or Switch, handing it `checked`,
 * `onChange`, `value`, `name`, `inputRef`, `disabled` and `required` when the
 * control doesn't set them. A label that isn't Typography is wrapped in one.
 * Lean: `control`, `label`, `checked`, `onChange`, `value`, `disabled`,
 * `required`, `sx`. Not ported: `labelPlacement` (always `end`),
 * `disableTypography`, `slotProps`/`componentsProps`. The CSS is MUI's in
 * full, every placement included.
 */
import * as React from 'react';
import { formControlState, useFormControl } from './FormControlContext';
import Stack from './Stack';
import { styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { capitalize, clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import Typography from './Typography';
import type { SxProps } from './types';

export function getFormControlLabelUtilityClasses(slot: string) {
    return generateUtilityClass('MuiFormControlLabel', slot);
}

export const formControlLabelClasses = generateUtilityClasses('MuiFormControlLabel', [
    'root', 'labelPlacementStart', 'labelPlacementTop', 'labelPlacementBottom', 'disabled', 'label', 'error', 'required', 'asterisk',
]);

export interface FormControlLabelProps extends Omit<React.LabelHTMLAttributes<HTMLLabelElement>, 'onChange'> {
    control: React.ReactElement<any>;
    label: React.ReactNode;
    checked?: boolean;
    onChange?: (event: React.ChangeEvent<HTMLInputElement>, checked: boolean) => void;
    value?: unknown;
    name?: string;
    inputRef?: React.Ref<any>;
    disabled?: boolean;
    required?: boolean;
    classes?: Record<string, string>;
    sx?: SxProps;
}

const useUtilityClasses = (ownerState: any) => {
    const { classes, disabled, labelPlacement, error, required } = ownerState;
    const slots = {
        root: ['root', disabled && 'disabled', `labelPlacement${capitalize(labelPlacement)}`, error && 'error', required && 'required'],
        label: ['label', disabled && 'disabled'],
        asterisk: ['asterisk', error && 'error'],
    };
    return composeClasses(slots, getFormControlLabelUtilityClasses, classes);
};

export const FormControlLabelRoot = styled('label', {
    name: 'MuiFormControlLabel',
    slot: 'Root',
    overridesResolver: (props: any, styles: any) => [
        { [`& .${formControlLabelClasses.label}`]: styles.label },
        styles.root,
        styles[`labelPlacement${capitalize(props.ownerState.labelPlacement)}`],
    ],
})(({ theme, ownerState }: any) => ({
    display: 'inline-flex',
    alignItems: 'center',
    cursor: 'pointer',
    // For correct alignment with the text.
    verticalAlign: 'middle',
    WebkitTapHighlightColor: 'transparent',
    marginLeft: -11,
    marginRight: 16, // used for row presentation of radio/checkbox
    [`&.${formControlLabelClasses.disabled}`]: { cursor: 'default' },
    ...(ownerState.labelPlacement === 'start' && {
        flexDirection: 'row-reverse',
        marginLeft: 16, // used for row presentation of radio/checkbox
        marginRight: -11,
    }),
    ...(ownerState.labelPlacement === 'top' && { flexDirection: 'column-reverse', marginLeft: 16 }),
    ...(ownerState.labelPlacement === 'bottom' && { flexDirection: 'column', marginLeft: 16 }),
    [`& .${formControlLabelClasses.label}`]: {
        [`&.${formControlLabelClasses.disabled}`]: { color: (theme.vars || theme).palette.text.disabled },
    },
}));

const AsteriskComponent = styled('span', {
    name: 'MuiFormControlLabel',
    slot: 'Asterisk',
    overridesResolver: (_props: any, styles: any) => styles.asterisk,
})(({ theme }: any) => ({
    [`&.${formControlLabelClasses.error}`]: { color: (theme.vars || theme).palette.error.main },
}));

const FormControlLabel = React.forwardRef<HTMLLabelElement, FormControlLabelProps>(function FormControlLabel(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiFormControlLabel' });
    const {
        checked: _checked,
        className,
        control,
        disabled: disabledProp,
        inputRef: _inputRef,
        label: labelProp,
        name: _name,
        onChange: _onChange,
        required: requiredProp,
        value: _value,
        ...other
    } = props;
    const labelPlacement = 'end';
    const muiFormControl = useFormControl();
    const disabled = disabledProp ?? control.props.disabled ?? muiFormControl?.disabled;
    const required = requiredProp ?? control.props.required;
    const controlProps: Record<string, any> = { disabled, required };
    (['checked', 'name', 'onChange', 'value', 'inputRef'] as const).forEach((key) => {
        if (typeof control.props[key] === 'undefined' && typeof props[key] !== 'undefined') controlProps[key] = props[key];
    });
    const fcs = formControlState({ props, muiFormControl, states: ['error'] });
    const ownerState = { ...props, disabled, labelPlacement, required, error: fcs.error };
    const classes = useUtilityClasses(ownerState);

    let label: React.ReactNode = labelProp;
    if (label != null && (label as React.ReactElement).type !== Typography) {
        label = (
            <Typography component="span" className={clsx(classes.label)}>
                {label}
            </Typography>
        );
    }

    return (
        <FormControlLabelRoot className={clsx(classes.root, className)} ownerState={ownerState} ref={ref} {...other}>
            {React.cloneElement(control, controlProps)}
            {required ? (
                <Stack display="block">
                    {label}
                    <AsteriskComponent ownerState={ownerState} aria-hidden className={classes.asterisk}>
                        {' '}{'*'}
                    </AsteriskComponent>
                </Stack>
            ) : (
                label
            )}
        </FormControlLabelRoot>
    );
});

export default FormControlLabel;
