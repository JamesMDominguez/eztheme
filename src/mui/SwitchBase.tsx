'use client';
/**
 * SwitchBase, the shared core of Checkbox, Radio and Switch. Ported from
 * @mui/material 5.18 internal/SwitchBase (MIT, MUI team): a round ButtonBase
 * span holding a transparent native input over the icon, with controlled or
 * uncontrolled `checked` and the FormControl's focus and disabled state.
 * Internal in MUI too; the props are what the three controls pass. Not
 * ported: `readOnly`, `autoFocus`, `id`.
 */
import * as React from 'react';
import ButtonBase from './ButtonBase';
import { useFormControl } from './FormControlContext';
import { rootShouldForwardProp, styled } from './styles/material';
import { capitalize, clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import { useControlled } from './utils';
import type { SxProps } from './types';

export function getSwitchBaseUtilityClass(slot: string) {
    return generateUtilityClass('PrivateSwitchBase', slot);
}

export const switchBaseClasses = generateUtilityClasses('PrivateSwitchBase', ['root', 'checked', 'disabled', 'input', 'edgeStart', 'edgeEnd']);

/** The props a Checkbox, Radio or Switch takes and hands to SwitchBase. */
export interface SwitchBaseProps {
    checked?: boolean;
    defaultChecked?: boolean;
    onChange?: (event: React.ChangeEvent<HTMLInputElement>, checked: boolean) => void;
    disabled?: boolean;
    required?: boolean;
    name?: string;
    value?: unknown;
    icon?: React.ReactNode;
    checkedIcon?: React.ReactNode;
    inputProps?: Record<string, any>;
    inputRef?: React.Ref<any>;
    tabIndex?: number;
    disableRipple?: boolean;
    onClick?: React.MouseEventHandler<any>;
    onFocus?: React.FocusEventHandler<any>;
    onBlur?: React.FocusEventHandler<any>;
    className?: string;
    classes?: Record<string, string>;
    sx?: SxProps;
    style?: React.CSSProperties;
    title?: string;
    [dataOrAria: `data-${string}` | `aria-${string}`]: any;
}

const useUtilityClasses = (ownerState: any) => {
    const { classes, checked, disabled, edge } = ownerState;
    const slots = {
        root: ['root', checked && 'checked', disabled && 'disabled', edge && `edge${capitalize(edge)}`],
        input: ['input'],
    };
    return composeClasses(slots, getSwitchBaseUtilityClass, classes);
};

const SwitchBaseRoot = styled(ButtonBase, { name: 'MuiSwitchBase' })(({ ownerState }: any) => ({
    padding: 9,
    borderRadius: '50%',
    ...(ownerState.edge === 'start' && { marginLeft: ownerState.size === 'small' ? -3 : -12 }),
    ...(ownerState.edge === 'end' && { marginRight: ownerState.size === 'small' ? -3 : -12 }),
}));

const SwitchBaseInput = styled('input', { name: 'MuiSwitchBase', shouldForwardProp: rootShouldForwardProp })({
    cursor: 'inherit',
    position: 'absolute',
    opacity: 0,
    width: '100%',
    height: '100%',
    top: 0,
    left: 0,
    margin: 0,
    padding: 0,
    zIndex: 1,
});

const SwitchBase = React.forwardRef<any, SwitchBaseProps & { type: 'checkbox' | 'radio'; [prop: string]: any }>(function SwitchBase(props, ref) {
    const {
        checked: checkedProp,
        checkedIcon,
        className,
        defaultChecked,
        disabled: disabledProp,
        disableFocusRipple = false,
        edge = false,
        icon,
        inputProps,
        inputRef,
        name,
        onBlur,
        onChange,
        onFocus,
        required = false,
        tabIndex,
        type,
        value,
        ...other
    } = props;
    const [checked, setCheckedState] = useControlled({ controlled: checkedProp, default: Boolean(defaultChecked), name: 'SwitchBase', state: 'checked' });
    const muiFormControl = useFormControl();

    const handleFocus = (event: React.FocusEvent<any>) => {
        if (onFocus) onFocus(event);
        if (muiFormControl && muiFormControl.onFocus) muiFormControl.onFocus();
    };
    const handleBlur = (event: React.FocusEvent<any>) => {
        if (onBlur) onBlur(event);
        if (muiFormControl && muiFormControl.onBlur) muiFormControl.onBlur();
    };
    const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        // Workaround for https://github.com/facebook/react/issues/9023
        if (event.nativeEvent.defaultPrevented) return;
        const newChecked = event.target.checked;
        setCheckedState(newChecked);
        if (onChange) onChange(event, newChecked);
    };

    let disabled = disabledProp;
    if (muiFormControl && typeof disabled === 'undefined') disabled = muiFormControl.disabled;

    const ownerState = { ...props, checked, disabled, disableFocusRipple, edge };
    const classes = useUtilityClasses(ownerState);
    return (
        <SwitchBaseRoot
            component="span"
            className={clsx(classes.root, className)}
            centerRipple
            focusRipple={!disableFocusRipple}
            disabled={disabled}
            tabIndex={null}
            role={undefined}
            onFocus={handleFocus}
            onBlur={handleBlur}
            ownerState={ownerState}
            ref={ref}
            {...other}
        >
            <SwitchBaseInput
                checked={checkedProp}
                defaultChecked={defaultChecked}
                className={classes.input}
                disabled={disabled}
                name={name}
                onChange={handleInputChange}
                ref={inputRef}
                required={required}
                ownerState={ownerState}
                tabIndex={tabIndex}
                type={type}
                {...(type === 'checkbox' && value === undefined ? {} : { value })}
                {...inputProps}
            />
            {checked ? checkedIcon : icon}
        </SwitchBaseRoot>
    );
});

export default SwitchBase;
