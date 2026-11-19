'use client';
/**
 * ControlLabel: MUI's FormControlLabel (@mui/material 5.18, MIT) with its
 * RadioGroup, FormGroup and fieldset FormControl, for the call sites that
 * label a Radio, Checkbox or Switch.
 *
 * ControlLabel: `control`, `label`, `value`, `checked`, `onChange`, `name`,
 * `inputRef`, `disabled`, `className`, `style`. Like MUI's it hands the
 * control what the control doesn't set itself, and sets a label that isn't
 * already a Text in one (a span). Always label placement `end`; no `required`.
 * RadioGroup: `value` / `defaultValue`, `onChange(event, value)`, `name`,
 * `row`; the Radios inside read it (radioGroupContext). FormGroup: the flex
 * column (wrapping) that holds a set of controls. Fieldset: the unstyled
 * `fieldset` a FormControl `component="fieldset"` drew.
 *
 * Classes: `ez-control-label` (+ `ez-disabled`), `ez-control-label-text`,
 * `ez-form-group`, `ez-radio-group`, `ez-fieldset`.
 * MUI → kit: `sx` → className; `FormControl component="fieldset"` → Fieldset;
 * `<FormGroup>` / `<RadioGroup>` the same names.
 */
import * as React from 'react';
import { cx } from './cx';
import { Text } from './Text';
import { RadioGroupContext, type RadioGroupContextValue } from './radioGroupContext';
import styles from './ControlLabel.module.css';

export interface ControlLabelProps extends Omit<React.LabelHTMLAttributes<HTMLLabelElement>, 'onChange'> {
    control: React.ReactElement<any>;
    label: React.ReactNode;
    checked?: boolean;
    onChange?: (event: React.ChangeEvent<HTMLInputElement>, checked: boolean) => void;
    value?: unknown;
    name?: string;
    inputRef?: React.Ref<any>;
    disabled?: boolean;
}

export const ControlLabel = React.forwardRef<HTMLLabelElement, ControlLabelProps>(function ControlLabel(props, ref) {
    const { checked, className, control, disabled: disabledProp, inputRef, label: labelProp, name, onChange, value, ...other } = props;
    const disabled = disabledProp ?? control.props.disabled;
    const forwarded: Record<string, unknown> = { checked, name, onChange, value, inputRef };
    const controlProps: Record<string, unknown> = { disabled };
    (Object.keys(forwarded) as Array<keyof typeof forwarded>).forEach((key) => {
        if (typeof control.props[key] === 'undefined' && typeof forwarded[key] !== 'undefined') controlProps[key] = forwarded[key];
    });
    let label = labelProp;
    if (label != null && (label as React.ReactElement).type !== Text) {
        label = <Text as="span" className={cx('ez-control-label-text', styles.text, disabled && styles.textDisabled)}>{label}</Text>;
    }
    return (
        <label ref={ref} className={cx('ez-control-label', styles.root, disabled && cx('ez-disabled', styles.disabled), className)} {...other}>
            {React.cloneElement(control, controlProps)}
            {label}
        </label>
    );
});

export interface FormGroupProps extends React.HTMLAttributes<HTMLDivElement> {
    row?: boolean;
}

export const FormGroup = React.forwardRef<HTMLDivElement, FormGroupProps>(function FormGroup({ row = false, className, ...other }, ref) {
    return <div ref={ref} className={cx('ez-form-group', styles.group, row && styles.row, className)} {...other} />;
});

export interface RadioGroupProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
    value?: unknown;
    defaultValue?: unknown;
    onChange?: (event: React.ChangeEvent<HTMLInputElement>, value: string) => void;
    name?: string;
    row?: boolean;
}

export const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(function RadioGroup(props, ref) {
    const { children, className, defaultValue, name: nameProp, onChange, value: valueProp, row = false, ...other } = props;
    const [inner, setInner] = React.useState<unknown>(defaultValue);
    const controlled = valueProp !== undefined;
    const value = controlled ? valueProp : inner;
    const autoName = React.useId();
    const name = nameProp ?? autoName;
    const context = React.useMemo<RadioGroupContextValue>(() => ({
        name,
        value,
        onChange(event) {
            if (!controlled) setInner(event.target.value);
            onChange?.(event, event.target.value);
        },
    }), [name, value, controlled, onChange]);
    return (
        <RadioGroupContext.Provider value={context}>
            <div ref={ref} role="radiogroup" className={cx('ez-form-group', 'ez-radio-group', styles.group, row && styles.row, className)} {...other}>
                {children}
            </div>
        </RadioGroupContext.Provider>
    );
});

/** The `fieldset` a FormControl `component="fieldset"` drew: inline column, no border or padding. */
export const Fieldset = React.forwardRef<HTMLFieldSetElement, React.FieldsetHTMLAttributes<HTMLFieldSetElement>>(function Fieldset({ className, ...other }, ref) {
    return <fieldset ref={ref} className={cx('ez-fieldset', styles.fieldset, className)} {...other} />;
});
