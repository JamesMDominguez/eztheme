'use client';
/**
 * InputBase. Ported from @mui/material 5.18 InputBase (MIT, MUI team): the
 * unstyled input the TextField variants (Input, OutlinedInput, FilledInput)
 * build on, with its focus and filled bookkeeping, the FormControl context,
 * autofill detection and TextareaAutosize for `multiline`.
 *
 * Lean: the public props are the ones ezinputs passes (directly, through
 * TextField, or through Autocomplete's input props). `slots`, `slotProps`,
 * `renderSuffix` and `inputComponent` remain as internal props, because
 * Input, OutlinedInput and FilledInput draw their own root and input through
 * them (and Select will pass its own input component). Not ported:
 * `components`/`componentsProps`, `disableInjectingGlobalStyles`, `margin`,
 * the CSS-variables branches and the dev warnings. The CSS is MUI's in full.
 */
import * as React from 'react';
import FormControlContext, { formControlState, isFilled, useFormControl } from './FormControlContext';
import { GlobalStyles, styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { capitalize, clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import TextareaAutosize from './TextareaAutosize';
import { isHostComponent, useEnhancedEffect, useForkRef } from './utils';
import type { SxProps } from './types';

export function getInputBaseUtilityClass(slot: string) {
    return generateUtilityClass('MuiInputBase', slot);
}

export const inputBaseClasses = generateUtilityClasses('MuiInputBase', [
    'root', 'formControl', 'focused', 'disabled', 'adornedStart', 'adornedEnd', 'error', 'sizeSmall', 'multiline', 'colorSecondary', 'fullWidth', 'hiddenLabel', 'readOnly',
    'input', 'inputSizeSmall', 'inputMultiline', 'inputTypeSearch', 'inputAdornedStart', 'inputAdornedEnd', 'inputHiddenLabel',
]);

/** The props ezinputs passes to an input, shared by InputBase and the three variants. */
export interface InputBaseProps {
    value?: unknown;
    defaultValue?: unknown;
    onChange?: React.ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement>;
    onFocus?: React.FocusEventHandler<HTMLInputElement | HTMLTextAreaElement>;
    onBlur?: React.FocusEventHandler<HTMLInputElement | HTMLTextAreaElement>;
    onKeyDown?: React.KeyboardEventHandler<HTMLInputElement | HTMLTextAreaElement>;
    onKeyUp?: React.KeyboardEventHandler<HTMLInputElement | HTMLTextAreaElement>;
    onClick?: React.MouseEventHandler<HTMLDivElement>;
    onMouseDown?: React.MouseEventHandler<HTMLDivElement>;
    placeholder?: string;
    type?: string;
    name?: string;
    id?: string;
    autoComplete?: string;
    autoFocus?: boolean;
    disabled?: boolean;
    error?: boolean;
    required?: boolean;
    readOnly?: boolean;
    fullWidth?: boolean;
    multiline?: boolean;
    rows?: number | string;
    minRows?: number | string;
    maxRows?: number | string;
    size?: 'small' | 'medium';
    color?: 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';
    startAdornment?: React.ReactNode;
    endAdornment?: React.ReactNode;
    inputProps?: Record<string, any>;
    inputRef?: React.Ref<any>;
    className?: string;
    classes?: Record<string, any>;
    sx?: SxProps;
    style?: React.CSSProperties;
    title?: string;
    'aria-describedby'?: string;
    [dataOrAria: `data-${string}` | `aria-${string}`]: any;
}

/** Internal: how the variants and (later) Select drive InputBase. */
export interface InputBaseInternalProps extends InputBaseProps {
    hiddenLabel?: boolean;
    inputComponent?: React.ElementType;
    renderSuffix?: (state: Record<string, any>) => React.ReactNode;
    slots?: { root?: React.ElementType; input?: React.ElementType };
    slotProps?: { root?: Record<string, any>; input?: Record<string, any> };
    [prop: string]: any;
}

export const rootOverridesResolver = (props: any, styles: any) => {
    const { ownerState } = props;
    return [
        styles.root,
        ownerState.formControl && styles.formControl,
        ownerState.startAdornment && styles.adornedStart,
        ownerState.endAdornment && styles.adornedEnd,
        ownerState.error && styles.error,
        ownerState.size === 'small' && styles.sizeSmall,
        ownerState.multiline && styles.multiline,
        ownerState.color && styles[`color${capitalize(ownerState.color)}`],
        ownerState.fullWidth && styles.fullWidth,
        ownerState.hiddenLabel && styles.hiddenLabel,
    ];
};

export const inputOverridesResolver = (props: any, styles: any) => {
    const { ownerState } = props;
    return [
        styles.input,
        ownerState.size === 'small' && styles.inputSizeSmall,
        ownerState.multiline && styles.inputMultiline,
        ownerState.type === 'search' && styles.inputTypeSearch,
        ownerState.startAdornment && styles.inputAdornedStart,
        ownerState.endAdornment && styles.inputAdornedEnd,
        ownerState.hiddenLabel && styles.inputHiddenLabel,
    ];
};

const useUtilityClasses = (ownerState: any) => {
    const { classes, color, disabled, error, endAdornment, focused, formControl, fullWidth, hiddenLabel, multiline, readOnly, size, startAdornment, type } = ownerState;
    const slots = {
        root: [
            'root', `color${capitalize(color)}`, disabled && 'disabled', error && 'error', fullWidth && 'fullWidth', focused && 'focused', formControl && 'formControl',
            size && size !== 'medium' && `size${capitalize(size)}`, multiline && 'multiline', startAdornment && 'adornedStart', endAdornment && 'adornedEnd',
            hiddenLabel && 'hiddenLabel', readOnly && 'readOnly',
        ],
        input: [
            'input', disabled && 'disabled', type === 'search' && 'inputTypeSearch', multiline && 'inputMultiline', size === 'small' && 'inputSizeSmall',
            hiddenLabel && 'inputHiddenLabel', startAdornment && 'inputAdornedStart', endAdornment && 'inputAdornedEnd', readOnly && 'readOnly',
        ],
    };
    return composeClasses(slots, getInputBaseUtilityClass, classes);
};

export const InputBaseRoot = styled('div', {
    name: 'MuiInputBase',
    slot: 'Root',
    overridesResolver: rootOverridesResolver,
})(({ theme, ownerState }: any) => ({
    ...theme.typography.body1,
    color: (theme.vars || theme).palette.text.primary,
    lineHeight: '1.4375em', // 23px
    boxSizing: 'border-box', // Prevent padding issue with fullWidth.
    position: 'relative',
    cursor: 'text',
    display: 'inline-flex',
    alignItems: 'center',
    [`&.${inputBaseClasses.disabled}`]: {
        color: (theme.vars || theme).palette.text.disabled,
        cursor: 'default',
    },
    ...(ownerState.multiline && {
        padding: '4px 0 5px',
        ...(ownerState.size === 'small' && { paddingTop: 1 }),
    }),
    ...(ownerState.fullWidth && { width: '100%' }),
}));

export const InputBaseComponent = styled('input', {
    name: 'MuiInputBase',
    slot: 'Input',
    overridesResolver: inputOverridesResolver,
})(({ theme, ownerState }: any) => {
    const light = theme.palette.mode === 'light';
    const placeholder = {
        color: 'currentColor',
        ...(theme.vars ? { opacity: theme.vars.opacity.inputPlaceholder } : { opacity: light ? 0.42 : 0.5 }),
        transition: theme.transitions.create('opacity', { duration: theme.transitions.duration.shorter }),
    };
    const placeholderHidden = { opacity: '0 !important' };
    const placeholderVisible = theme.vars ? { opacity: theme.vars.opacity.inputPlaceholder } : { opacity: light ? 0.42 : 0.5 };
    return {
        font: 'inherit',
        letterSpacing: 'inherit',
        color: 'currentColor',
        padding: '4px 0 5px',
        border: 0,
        boxSizing: 'content-box',
        background: 'none',
        height: '1.4375em', // Reset 23pxthe native input line-height
        margin: 0, // Reset for Safari
        WebkitTapHighlightColor: 'transparent',
        display: 'block',
        minWidth: 0, // Make the flex item shrink with Firefox
        width: '100%',
        animationName: 'mui-auto-fill-cancel',
        animationDuration: '10ms',
        '&::-webkit-input-placeholder': placeholder,
        '&::-moz-placeholder': placeholder,
        '&:-ms-input-placeholder': placeholder,
        '&::-ms-input-placeholder': placeholder,
        '&:focus': { outline: 0 },
        '&:invalid': { boxShadow: 'none' },
        '&::-webkit-search-decoration': { WebkitAppearance: 'none' },
        // Show and hide the placeholder logic
        [`label[data-shrink=false] + .${inputBaseClasses.formControl} &`]: {
            '&::-webkit-input-placeholder': placeholderHidden,
            '&::-moz-placeholder': placeholderHidden,
            '&:-ms-input-placeholder': placeholderHidden,
            '&::-ms-input-placeholder': placeholderHidden,
            '&:focus::-webkit-input-placeholder': placeholderVisible,
            '&:focus::-moz-placeholder': placeholderVisible,
            '&:focus:-ms-input-placeholder': placeholderVisible,
            '&:focus::-ms-input-placeholder': placeholderVisible,
        },
        [`&.${inputBaseClasses.disabled}`]: {
            opacity: 1, // Reset iOS opacity
            WebkitTextFillColor: (theme.vars || theme).palette.text.disabled, // Fix opacity Safari bug
        },
        '&:-webkit-autofill': {
            animationDuration: '5000s',
            animationName: 'mui-auto-fill',
        },
        ...(ownerState.size === 'small' && { paddingTop: 1 }),
        ...(ownerState.multiline && { height: 'auto', resize: 'none', padding: 0, paddingTop: 0 }),
        ...(ownerState.type === 'search' && { MozAppearance: 'textfield' }),
    };
});

const inputGlobalStyles = (
    <GlobalStyles
        styles={{
            '@keyframes mui-auto-fill': { from: { display: 'block' } },
            '@keyframes mui-auto-fill-cancel': { from: { display: 'block' } },
        }}
    />
);

const InputBase = React.forwardRef<HTMLDivElement, InputBaseInternalProps>(function InputBase(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiInputBase' });
    const {
        'aria-describedby': ariaDescribedby,
        autoComplete,
        autoFocus,
        className,
        color: _color,
        defaultValue,
        disabled,
        endAdornment,
        error: _error,
        fullWidth = false,
        id,
        inputComponent = 'input',
        inputProps: inputPropsProp = {},
        inputRef: inputRefProp,
        maxRows,
        minRows,
        multiline = false,
        name,
        onBlur,
        onChange,
        onClick,
        onFocus,
        onKeyDown,
        onKeyUp,
        placeholder,
        readOnly,
        renderSuffix,
        rows,
        size: _size,
        slotProps = {},
        slots = {},
        startAdornment,
        type = 'text',
        value: valueProp,
        ...other
    } = props;
    const value = inputPropsProp.value != null ? inputPropsProp.value : valueProp;
    const { current: isControlled } = React.useRef(value != null);
    const inputRef = React.useRef<any>(null);
    const handleInputRef = useForkRef(inputRef, inputRefProp, inputPropsProp.ref);
    const [focused, setFocused] = React.useState(false);
    const muiFormControl = useFormControl();

    const fcs = formControlState({ props, muiFormControl, states: ['color', 'disabled', 'error', 'hiddenLabel', 'size', 'required', 'filled'] });
    fcs.focused = muiFormControl ? muiFormControl.focused : focused;

    // The blur won't fire when the disabled state is set on a focused input.
    React.useEffect(() => {
        if (!muiFormControl && disabled && focused) {
            setFocused(false);
            if (onBlur) (onBlur as any)();
        }
    }, [muiFormControl, disabled, focused, onBlur]);

    const onFilled = muiFormControl && muiFormControl.onFilled;
    const onEmpty = muiFormControl && muiFormControl.onEmpty;
    const checkDirty = React.useCallback((obj: any) => {
        if (isFilled(obj)) {
            if (onFilled) onFilled();
        } else if (onEmpty) {
            onEmpty();
        }
    }, [onFilled, onEmpty]);

    useEnhancedEffect(() => {
        if (isControlled) checkDirty({ value });
    }, [value, checkDirty, isControlled]);

    const handleFocus = (event: React.FocusEvent<any>) => {
        if (fcs.disabled) {
            event.stopPropagation();
            return;
        }
        if (onFocus) onFocus(event);
        if (inputPropsProp.onFocus) inputPropsProp.onFocus(event);
        if (muiFormControl && muiFormControl.onFocus) muiFormControl.onFocus();
        else setFocused(true);
    };

    const handleBlur = (event: React.FocusEvent<any>) => {
        if (onBlur) onBlur(event);
        if (inputPropsProp.onBlur) inputPropsProp.onBlur(event);
        if (muiFormControl && muiFormControl.onBlur) muiFormControl.onBlur();
        else setFocused(false);
    };

    const handleChange = (event: React.ChangeEvent<any>, ...args: any[]) => {
        if (!isControlled) {
            const element = event.target || inputRef.current;
            if (element == null) throw new Error('MUI: Expected valid input target.');
            checkDirty({ value: element.value });
        }
        if (inputPropsProp.onChange) inputPropsProp.onChange(event, ...args);
        if (onChange) (onChange as any)(event, ...args);
    };

    // Check the input on mount, in case the browser filled it before hydration.
    React.useEffect(() => {
        checkDirty(inputRef.current);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
        if (inputRef.current && event.currentTarget === event.target) inputRef.current.focus();
        if (onClick) onClick(event);
    };

    let InputComponent: React.ElementType = inputComponent;
    let inputProps: Record<string, any> = inputPropsProp;
    if (multiline && InputComponent === 'input') {
        if (rows) inputProps = { type: undefined, minRows: rows, maxRows: rows, ...inputProps };
        else inputProps = { type: undefined, maxRows, minRows, ...inputProps };
        InputComponent = TextareaAutosize;
    }

    const handleAutoFill = (event: React.AnimationEvent) => {
        // Chrome may not reveal an autofilled value, so a stand-in says it's filled.
        checkDirty(event.animationName === 'mui-auto-fill-cancel' ? inputRef.current : { value: 'x' });
    };

    React.useEffect(() => {
        if (muiFormControl) muiFormControl.setAdornedStart(Boolean(startAdornment));
    }, [muiFormControl, startAdornment]);

    const ownerState = {
        ...props,
        color: fcs.color || 'primary',
        disabled: fcs.disabled,
        endAdornment,
        error: fcs.error,
        focused: fcs.focused,
        formControl: muiFormControl,
        fullWidth,
        hiddenLabel: fcs.hiddenLabel,
        multiline,
        size: fcs.size,
        startAdornment,
        type,
    };
    const classes = useUtilityClasses(ownerState);
    const Root: React.ElementType = slots.root || InputBaseRoot;
    const rootProps = slotProps.root || {};
    const Input: React.ElementType = slots.input || InputBaseComponent;
    inputProps = { ...inputProps, ...slotProps.input };

    return (
        <React.Fragment>
            {inputGlobalStyles}
            <Root
                {...rootProps}
                {...(!isHostComponent(Root) && { ownerState: { ...ownerState, ...rootProps.ownerState } })}
                ref={ref}
                onClick={handleClick}
                {...other}
                className={clsx(classes.root, rootProps.className, className, readOnly && 'MuiInputBase-readOnly')}
            >
                {startAdornment}
                <FormControlContext.Provider value={null}>
                    <Input
                        ownerState={ownerState}
                        aria-invalid={fcs.error}
                        aria-describedby={ariaDescribedby}
                        autoComplete={autoComplete}
                        autoFocus={autoFocus}
                        defaultValue={defaultValue}
                        disabled={fcs.disabled}
                        id={id}
                        onAnimationStart={handleAutoFill}
                        name={name}
                        placeholder={placeholder}
                        readOnly={readOnly}
                        required={fcs.required}
                        rows={rows}
                        value={value}
                        onKeyDown={onKeyDown}
                        onKeyUp={onKeyUp}
                        type={type}
                        {...inputProps}
                        {...(!isHostComponent(Input) && { as: InputComponent, ownerState: { ...ownerState, ...inputProps.ownerState } })}
                        ref={handleInputRef}
                        className={clsx(classes.input, inputProps.className, readOnly && 'MuiInputBase-readOnly')}
                        onBlur={handleBlur}
                        onChange={handleChange}
                        onFocus={handleFocus}
                    />
                </FormControlContext.Provider>
                {endAdornment}
                {renderSuffix ? renderSuffix({ ...fcs, startAdornment }) : null}
            </Root>
        </React.Fragment>
    );
}) as React.ForwardRefExoticComponent<InputBaseInternalProps & React.RefAttributes<HTMLDivElement>> & { muiName?: string };

export default InputBase;
