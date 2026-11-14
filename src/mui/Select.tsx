'use client';
/**
 * Select. Ported from @mui/material 5.18 Select (MIT, MUI team): the
 * variant's input (OutlinedInput, Input or FilledInput) cloned with
 * SelectInput as its input component, so the display, the hidden input, the
 * icon and the Menu of options sit inside the same root, classes and CSS.
 *
 * Lean: the props ezinputs passes — value, onChange, displayEmpty,
 * renderValue, multiple, size, fullWidth, variant, disableUnderline,
 * MenuProps, inputProps, aria-label, sx, children — plus `input`, which
 * TextField's `select` mode uses. Not ported: `native` (and NativeSelect,
 * which nothing imports), `autoWidth`, `defaultOpen`, `open`/`onOpen`/
 * `onClose`, `label`/`labelId`, `IconComponent`, `SelectDisplayProps`.
 */
import * as React from 'react';
import { formControlState, useFormControl } from './FormControlContext';
import FilledInput from './FilledInput';
import Input from './Input';
import { ArrowDropDownIcon } from './internalIcons';
import OutlinedInput from './OutlinedInput';
import SelectInput from './SelectInput';
import { styled, rootShouldForwardProp } from './styles/material';
import { useDefaultProps } from './system/theming';
import { clsx, deepmerge } from './system/utils';
import { getReactElementRef, useForkRef } from './utils';
import type { SxProps } from './types';

export { selectClasses, getSelectUtilityClasses } from './SelectInput';

/** The event Select's onChange receives: `target.value` is the chosen value. */
export type SelectChangeEvent<T = string> = (Event & { target: { value: T; name: string } }) | React.ChangeEvent<HTMLInputElement>;

export interface SelectProps<T = unknown> {
    value?: T;
    onChange?: (event: SelectChangeEvent<T>, child: React.ReactNode) => void;
    children?: React.ReactNode;
    displayEmpty?: boolean;
    renderValue?: (value: T) => React.ReactNode;
    multiple?: boolean;
    size?: 'small' | 'medium';
    fullWidth?: boolean;
    variant?: 'standard' | 'outlined' | 'filled';
    disableUnderline?: boolean;
    MenuProps?: Record<string, any>;
    inputProps?: Record<string, any>;
    input?: React.ReactElement<any>;
    className?: string;
    sx?: SxProps;
    'aria-label'?: string;
}

const styledRootConfig = {
    name: 'MuiSelect',
    overridesResolver: (_props: any, styles: any) => styles.root,
    shouldForwardProp: (prop: string) => rootShouldForwardProp(prop) && prop !== 'variant',
    slot: 'Root',
};

const StyledInput = styled(Input, styledRootConfig)('');
const StyledOutlinedInput = styled(OutlinedInput, styledRootConfig)('');
const StyledFilledInput = styled(FilledInput, styledRootConfig)('');

const Select = React.forwardRef<HTMLDivElement, SelectProps<any>>(function Select(inProps, ref) {
    const props = useDefaultProps({ name: 'MuiSelect', props: inProps as SelectProps<any> & Record<string, any> });
    const {
        autoWidth = false,
        children,
        classes: classesProp = {},
        className,
        defaultOpen = false,
        displayEmpty = false,
        IconComponent = ArrowDropDownIcon,
        id,
        input,
        inputProps,
        label,
        labelId,
        MenuProps,
        multiple = false,
        native: _native,
        onClose,
        onOpen,
        open,
        renderValue,
        SelectDisplayProps,
        variant: variantProp = 'outlined',
        ...other
    } = props;

    const muiFormControl = useFormControl();
    const fcs = formControlState({ props, muiFormControl, states: ['variant', 'error'] });
    const variant = fcs.variant || variantProp;
    const ownerState = { ...props, variant, classes: classesProp };
    const classes: Record<string, any> = ownerState.classes;
    const { root: _root, ...restOfClasses } = classes;

    const InputComponent: React.ReactElement<any> = input || {
        standard: <StyledInput ownerState={ownerState} />,
        outlined: <StyledOutlinedInput label={label} ownerState={ownerState} />,
        filled: <StyledFilledInput ownerState={ownerState} />,
    }[variant as 'standard' | 'outlined' | 'filled'];

    const inputComponentRef = useForkRef(ref, getReactElementRef(InputComponent));

    return (
        <React.Fragment>
            {React.cloneElement(InputComponent, {
                // Most of the logic is implemented in `SelectInput`.
                // The `Select` component is a simple API wrapper to expose something better to play with.
                inputComponent: SelectInput,
                inputProps: {
                    children,
                    error: fcs.error,
                    IconComponent,
                    variant,
                    type: undefined, // We render a select. We can ignore the type provided by the `Input`.
                    multiple,
                    autoWidth,
                    defaultOpen,
                    displayEmpty,
                    labelId,
                    MenuProps,
                    onClose,
                    onOpen,
                    open,
                    renderValue,
                    SelectDisplayProps: { id, ...SelectDisplayProps },
                    ...inputProps,
                    classes: inputProps ? deepmerge(restOfClasses, inputProps.classes) : restOfClasses,
                    ...(input ? input.props.inputProps : {}),
                },
                ...(displayEmpty && variant === 'outlined' ? { notched: true } : {}),
                ref: inputComponentRef,
                className: clsx(InputComponent.props.className, className, classes.root),
                // If a custom input is provided via 'input' prop, do not allow 'variant' to be propagated to it's root element. See https://github.com/mui/material-ui/issues/33894.
                ...(!input && { variant }),
                ...other,
            })}
        </React.Fragment>
    );
}) as React.ForwardRefExoticComponent<SelectProps<any> & React.RefAttributes<HTMLDivElement>> & { muiName: string };

Select.muiName = 'Select';

export default Select;
