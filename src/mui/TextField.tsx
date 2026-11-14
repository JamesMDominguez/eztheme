'use client';
/**
 * TextField. Ported from @mui/material 5.18 TextField (MIT, MUI team): a
 * FormControl with an InputLabel, the variant's input (Input, FilledInput or
 * OutlinedInput) and a FormHelperText, wired together by ids.
 *
 * Lean: the props ezinputs passes, directly and through Autocomplete's
 * `renderInput` params (`id`, `disabled`, `fullWidth`, `size`,
 * `InputLabelProps`, `InputProps`, `inputProps`), and the `select` mode
 * (`select`, `SelectProps` with `renderValue` and `MenuProps`, `children`),
 * which renders a Select around the input element. Not ported:
 * `FormHelperTextProps`, `color`, `margin`, `focused`, `SelectProps.native`.
 */
import * as React from 'react';
import FilledInput from './FilledInput';
import FormControl from './FormControl';
import FormHelperText from './FormHelperText';
import Input from './Input';
import InputLabel, { type InputLabelProps } from './InputLabel';
import OutlinedInput from './OutlinedInput';
import Select, { type SelectProps } from './Select';
import { styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import { useId } from './utils';
import type { SxProps } from './types';

export function getTextFieldUtilityClass(slot: string) {
    return generateUtilityClass('MuiTextField', slot);
}

export const textFieldClasses = generateUtilityClasses('MuiTextField', ['root']);

export interface TextFieldProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'onFocus' | 'onBlur' | 'defaultValue' | 'color'> {
    value?: unknown;
    defaultValue?: unknown;
    onChange?: React.ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement>;
    onFocus?: React.FocusEventHandler<HTMLInputElement | HTMLTextAreaElement>;
    onBlur?: React.FocusEventHandler<HTMLInputElement | HTMLTextAreaElement>;
    variant?: 'standard' | 'outlined' | 'filled';
    size?: 'small' | 'medium';
    label?: React.ReactNode;
    helperText?: React.ReactNode;
    placeholder?: string;
    type?: string;
    name?: string;
    autoComplete?: string;
    autoFocus?: boolean;
    disabled?: boolean;
    error?: boolean;
    required?: boolean;
    fullWidth?: boolean;
    hiddenLabel?: boolean;
    multiline?: boolean;
    rows?: number | string;
    minRows?: number | string;
    maxRows?: number | string;
    InputProps?: Record<string, any>;
    inputProps?: Record<string, any>;
    InputLabelProps?: Partial<InputLabelProps> & Record<string, any>;
    inputRef?: React.Ref<any>;
    classes?: Record<string, string>;
    sx?: SxProps;
    select?: boolean;
    SelectProps?: Pick<SelectProps, 'renderValue' | 'MenuProps'>;
    children?: React.ReactNode;
}

const variantComponent: Record<string, React.ElementType> = {
    standard: Input,
    filled: FilledInput,
    outlined: OutlinedInput,
};

const useUtilityClasses = (ownerState: any) => composeClasses({ root: ['root'] }, getTextFieldUtilityClass, ownerState.classes);

const TextFieldRoot = styled(FormControl, {
    name: 'MuiTextField',
    slot: 'Root',
    overridesResolver: (_props: any, styles: any) => styles.root,
})({});

const TextField = React.forwardRef<HTMLDivElement, TextFieldProps>(function TextField(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiTextField' });
    const {
        autoComplete,
        autoFocus = false,
        children,
        className,
        defaultValue,
        disabled = false,
        error = false,
        fullWidth = false,
        helperText,
        id: idOverride,
        InputLabelProps,
        inputProps,
        InputProps,
        inputRef,
        label,
        maxRows,
        minRows,
        multiline = false,
        name,
        onBlur,
        onChange,
        onFocus,
        placeholder,
        required = false,
        rows,
        select = false,
        SelectProps,
        type,
        value,
        variant = 'outlined',
        ...other
    } = props;
    const color = 'primary';
    const ownerState = { ...props, autoFocus, color, disabled, error, fullWidth, multiline, required, select, variant };
    const classes = useUtilityClasses(ownerState);

    const InputMore: Record<string, any> = {};
    if (variant === 'outlined') {
        if (InputLabelProps && typeof InputLabelProps.shrink !== 'undefined') InputMore.notched = InputLabelProps.shrink;
        InputMore.label = label;
    }
    if (select) {
        // unset defaults from textbox inputs
        InputMore.id = undefined;
        InputMore['aria-describedby'] = undefined;
    }

    const id = useId(idOverride);
    const helperTextId = helperText && id ? `${id}-helper-text` : undefined;
    const inputLabelId = label && id ? `${id}-label` : undefined;
    const InputComponent = variantComponent[variant];
    const InputElement = (
        <InputComponent
            aria-describedby={helperTextId}
            autoComplete={autoComplete}
            autoFocus={autoFocus}
            defaultValue={defaultValue}
            fullWidth={fullWidth}
            multiline={multiline}
            name={name}
            rows={rows}
            maxRows={maxRows}
            minRows={minRows}
            type={type}
            value={value}
            id={id}
            inputRef={inputRef}
            onBlur={onBlur}
            onChange={onChange}
            onFocus={onFocus}
            placeholder={placeholder}
            inputProps={inputProps}
            {...InputMore}
            {...InputProps}
        />
    );

    return (
        <TextFieldRoot
            className={clsx(classes.root, className)}
            disabled={disabled}
            error={error}
            fullWidth={fullWidth}
            ref={ref}
            required={required}
            color={color}
            variant={variant}
            ownerState={ownerState}
            {...other}
        >
            {label != null && label !== '' && (
                <InputLabel htmlFor={id} id={inputLabelId} {...InputLabelProps}>
                    {label}
                </InputLabel>
            )}
            {select ? (
                <Select {...({ 'aria-describedby': helperTextId, id, labelId: inputLabelId } as Record<string, unknown>)} value={value} input={InputElement} {...SelectProps}>
                    {children}
                </Select>
            ) : (
                InputElement
            )}
            {helperText && <FormHelperText id={helperTextId}>{helperText}</FormHelperText>}
        </TextFieldRoot>
    );
});

export default TextField;
