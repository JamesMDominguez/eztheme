'use client';
/**
 * SelectInput, Select's internal input. Ported from @mui/material 5.18
 * Select/SelectInput and the shared styles of NativeSelect/NativeSelectInput
 * (MIT, MUI team): the `role="combobox"` display, the hidden native input
 * that carries the value, the arrow icon, and the Menu of options
 * (`role="listbox"`), opened by a mouse down or by Space, Enter and the
 * arrow keys, and sized to at least the input's width.
 *
 * Lean: the paths Select drives for the props ezinputs passes (`value`,
 * `onChange`, `displayEmpty`, `renderValue`, `multiple`, `MenuProps`,
 * `inputProps`, `variant`). Not ported: `autoWidth`, `defaultOpen`, `open`/
 * `onOpen`/`onClose`, `labelId`, `SelectDisplayProps`, `readOnly`,
 * `autoFocus`, `tabIndex` and the dev warnings. The CSS is MUI's in full.
 */
import * as React from 'react';
import { isFilled } from './FormControlContext';
import { ArrowDropDownIcon } from './internalIcons';
import Menu from './Menu';
import { styled, slotShouldForwardProp } from './styles/material';
import { capitalize, clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import { useControlled, useForkRef, useId } from './utils';

export function getSelectUtilityClasses(slot: string) {
    return generateUtilityClass('MuiSelect', slot);
}

export const selectClasses = generateUtilityClasses('MuiSelect', [
    'root', 'select', 'multiple', 'filled', 'outlined', 'standard', 'disabled', 'focused', 'icon', 'iconOpen', 'iconFilled', 'iconOutlined', 'iconStandard', 'nativeInput', 'error',
]);

// NativeSelect's classes, as NativeSelectInput's shared styles reference them.
const nativeSelectClasses = generateUtilityClasses('MuiNativeSelect', ['disabled']);

/** NativeSelectInput's `nativeSelectSelectStyles`, which the Select display reuses. */
export const nativeSelectSelectStyles = ({ ownerState, theme }: { ownerState: any; theme: any }) => ({
    MozAppearance: 'none', // Reset
    WebkitAppearance: 'none', // Reset
    // When interacting quickly, the text can end up selected.
    // Native select can't be selected either.
    userSelect: 'none',
    borderRadius: 0, // Reset
    cursor: 'pointer',
    '&:focus': {
        backgroundColor: theme.palette.mode === 'light' ? 'rgba(0, 0, 0, 0.05)' : 'rgba(255, 255, 255, 0.05)',
        borderRadius: 0, // Reset Chrome style
    },
    // Remove IE11 arrow
    '&::-ms-expand': {
        display: 'none',
    },
    [`&.${nativeSelectClasses.disabled}`]: {
        cursor: 'default',
    },
    '&[multiple]': {
        height: 'auto',
    },
    '&:not([multiple]) option, &:not([multiple]) optgroup': {
        backgroundColor: theme.palette.background.paper,
    },
    // Bump specificity to allow extending custom inputs
    '&&&': {
        paddingRight: 24,
        minWidth: 16, // So it doesn't collapse.
    },
    ...(ownerState.variant === 'filled' && {
        '&&&': {
            paddingRight: 32,
        },
    }),
    ...(ownerState.variant === 'outlined' && {
        borderRadius: theme.shape.borderRadius,
        '&:focus': {
            borderRadius: theme.shape.borderRadius, // Reset the reset for Chrome style
        },
        '&&&': {
            paddingRight: 32,
        },
    }),
});

/** NativeSelectInput's `nativeSelectIconStyles`, which the Select icon reuses. */
export const nativeSelectIconStyles = ({ ownerState, theme }: { ownerState: any; theme: any }) => ({
    // We use a position absolute over a flexbox in order to forward the pointer events
    // to the input and to support wrapping tags..
    position: 'absolute',
    right: 0,
    top: 'calc(50% - .5em)', // Center vertically, height is 1em
    pointerEvents: 'none', // Don't block pointer events on the select under the icon.
    color: theme.palette.action.active,
    [`&.${nativeSelectClasses.disabled}`]: {
        color: theme.palette.action.disabled,
    },
    ...(ownerState.open && {
        transform: 'rotate(180deg)',
    }),
    ...(ownerState.variant === 'filled' && {
        right: 7,
    }),
    ...(ownerState.variant === 'outlined' && {
        right: 7,
    }),
});

const SelectSelect = styled('div', {
    name: 'MuiSelect',
    slot: 'Select',
    overridesResolver: (props: any, styles: any) => {
        const { ownerState } = props;
        return [
            // Win specificity over the input base
            { [`&.${selectClasses.select}`]: styles.select },
            { [`&.${selectClasses.select}`]: styles[ownerState.variant] },
            { [`&.${selectClasses.error}`]: styles.error },
            { [`&.${selectClasses.multiple}`]: styles.multiple },
        ];
    },
})(nativeSelectSelectStyles as any, {
    // Win specificity over the input base
    [`&.${selectClasses.select}`]: {
        height: 'auto', // Resets for multiple select with chips
        minHeight: '1.4375em', // Required for select\text-field height consistency
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
    },
});

const SelectIcon = styled('svg', {
    name: 'MuiSelect',
    slot: 'Icon',
    overridesResolver: (props: any, styles: any) => {
        const { ownerState } = props;
        return [styles.icon, ownerState.variant && styles[`icon${capitalize(ownerState.variant)}`], ownerState.open && styles.iconOpen];
    },
})(nativeSelectIconStyles as any);

const SelectNativeInput = styled('input', {
    shouldForwardProp: (prop: string) => slotShouldForwardProp(prop) && prop !== 'classes',
    name: 'MuiSelect',
    slot: 'NativeInput',
    overridesResolver: (_props: any, styles: any) => styles.nativeInput,
})({
    bottom: 0,
    left: 0,
    position: 'absolute',
    opacity: 0,
    pointerEvents: 'none',
    width: '100%',
    boxSizing: 'border-box',
});

function areEqualValues(a: unknown, b: unknown) {
    if (typeof b === 'object' && b !== null) return a === b;
    // The value could be a number, the DOM will stringify it anyway.
    return String(a) === String(b);
}

function isEmpty(display: unknown) {
    return display == null || (typeof display === 'string' && !display.trim());
}

const useUtilityClasses = (ownerState: any) => {
    const { classes, variant, disabled, multiple, open, error } = ownerState;
    const slots = {
        select: ['select', variant, disabled && 'disabled', multiple && 'multiple', error && 'error'],
        icon: ['icon', `icon${capitalize(variant)}`, open && 'iconOpen', disabled && 'disabled'],
        nativeInput: ['nativeInput'],
    };
    return composeClasses(slots, getSelectUtilityClasses, classes);
};

/** What Select (through InputBase) hands its input. Internal. */
export interface SelectInputProps {
    'aria-describedby'?: string;
    'aria-label'?: string;
    children?: React.ReactNode;
    className?: string;
    classes?: Record<string, string>;
    defaultValue?: unknown;
    disabled?: boolean;
    displayEmpty?: boolean;
    error?: boolean;
    IconComponent?: React.ElementType;
    inputRef?: React.Ref<any>;
    MenuProps?: Record<string, any>;
    multiple?: boolean;
    name?: string;
    onBlur?: (event: any) => void;
    onChange?: (event: any, child: React.ReactNode) => void;
    onFocus?: React.FocusEventHandler;
    renderValue?: (value: any) => React.ReactNode;
    type?: string;
    value?: unknown;
    variant?: 'standard' | 'outlined' | 'filled';
    [prop: string]: any;
}

const SelectInput = React.forwardRef<any, SelectInputProps>(function SelectInput(props, ref) {
    const {
        'aria-describedby': ariaDescribedby,
        'aria-label': ariaLabel,
        children,
        className,
        defaultValue,
        disabled,
        displayEmpty,
        error = false,
        IconComponent = ArrowDropDownIcon,
        inputRef: inputRefProp,
        MenuProps = {},
        multiple,
        name,
        onBlur,
        onChange,
        onFocus,
        renderValue,
        type: _type,
        value: valueProp,
        variant = 'standard',
        ...other
    } = props;
    // Taken off `other` as MUI does; ezinputs passes none of them.
    const { autoFocus: _autoFocus, autoWidth: _autoWidth, defaultOpen: _defaultOpen, labelId, onClose: _onClose, onOpen: _onOpen, open: _open, readOnly: _readOnly, SelectDisplayProps: _sdp, tabIndex: _tabIndex, ...rest } = other;
    const SelectDisplayProps: Record<string, any> = _sdp || {};

    const [value, setValueState] = useControlled<any>({ controlled: valueProp, default: defaultValue, name: 'Select' });
    const [openState, setOpenState] = useControlled<boolean>({ controlled: undefined, default: false, name: 'Select' });

    const inputRef = React.useRef<HTMLInputElement | null>(null);
    const displayRef = React.useRef<HTMLDivElement | null>(null);
    const [displayNode, setDisplayNode] = React.useState<HTMLDivElement | null>(null);
    const [menuMinWidthState, setMenuMinWidthState] = React.useState<number>();
    const handleRef = useForkRef(ref, inputRefProp);

    const handleDisplayRef = React.useCallback((node: HTMLDivElement | null) => {
        displayRef.current = node;
        if (node) setDisplayNode(node);
    }, []);

    const anchorElement = displayNode?.parentNode as HTMLElement | undefined;

    React.useImperativeHandle(handleRef, () => ({
        focus: () => {
            (displayRef.current as HTMLDivElement).focus();
        },
        node: inputRef.current,
        value,
    }), [value]);

    const update = (open: boolean) => {
        setMenuMinWidthState((anchorElement as HTMLElement).clientWidth);
        setOpenState(open);
    };

    const handleMouseDown = (event: React.MouseEvent) => {
        // Ignore everything but left-click
        if (event.button !== 0) return;
        // Hijack the default focus behavior.
        event.preventDefault();
        (displayRef.current as HTMLDivElement).focus();
        update(true);
    };

    const handleClose = () => {
        update(false);
    };

    const childrenArray = React.Children.toArray(children) as React.ReactElement<any>[];

    // Support autofill.
    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const child = childrenArray.find((childItem) => childItem.props.value === event.target.value);
        if (child === undefined) return;
        setValueState(child.props.value);
        if (onChange) onChange(event, child);
    };

    const handleItemClick = (child: React.ReactElement<any>) => (event: any) => {
        let newValue;
        // We use the tabindex attribute to signal the available options.
        if (!event.currentTarget.hasAttribute('tabindex')) return;
        if (multiple) {
            newValue = Array.isArray(value) ? value.slice() : [];
            const itemIndex = value.indexOf(child.props.value);
            if (itemIndex === -1) newValue.push(child.props.value);
            else newValue.splice(itemIndex, 1);
        } else {
            newValue = child.props.value;
        }
        if (child.props.onClick) child.props.onClick(event);
        if (value !== newValue) {
            setValueState(newValue);
            if (onChange) {
                // Redefine target to allow name and value to be read.
                // This allows seamless integration with the most popular form libraries.
                // https://github.com/mui/material-ui/issues/13485#issuecomment-676048492
                // Clone the event to not override `target` of the original event.
                const nativeEvent = event.nativeEvent || event;
                const clonedEvent = new nativeEvent.constructor(nativeEvent.type, nativeEvent);
                Object.defineProperty(clonedEvent, 'target', { writable: true, value: { value: newValue, name } });
                onChange(clonedEvent, child);
            }
        }
        if (!multiple) update(false);
    };

    const handleKeyDown = (event: React.KeyboardEvent) => {
        const validKeys = [
            ' ',
            'ArrowUp',
            'ArrowDown',
            // The native select doesn't respond to enter on macOS, but it's recommended by
            // https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-select-only/
            'Enter',
        ];
        if (validKeys.indexOf(event.key) !== -1) {
            event.preventDefault();
            update(true);
        }
    };

    const open = displayNode !== null && openState;

    const handleBlur = (event: any) => {
        // if open event.stopImmediatePropagation
        if (!open && onBlur) {
            // Preact support, target is read only property on a native event.
            Object.defineProperty(event, 'target', { writable: true, value: { value, name } });
            onBlur(event);
        }
    };

    delete rest['aria-invalid'];

    let display: React.ReactNode;
    let displaySingle: React.ReactNode;
    const displayMultiple: React.ReactNode[] = [];
    let computeDisplay = false;

    // No need to display any value if the field is empty.
    if (isFilled({ value }) || displayEmpty) {
        if (renderValue) display = renderValue(value);
        else computeDisplay = true;
    }

    const items = childrenArray.map((child: any) => {
        if (!React.isValidElement<any>(child)) return null;
        let selected;
        if (multiple) {
            if (!Array.isArray(value)) {
                throw new Error('MUI: The `value` prop must be an array when using the `Select` component with `multiple`.');
            }
            selected = value.some((v) => areEqualValues(v, child.props.value));
            if (selected && computeDisplay) displayMultiple.push(child.props.children);
        } else {
            selected = areEqualValues(value, child.props.value);
            if (selected && computeDisplay) displaySingle = child.props.children;
        }
        return React.cloneElement(child, {
            'aria-selected': selected ? 'true' : 'false',
            onClick: handleItemClick(child),
            onKeyUp: (event: React.KeyboardEvent) => {
                if (event.key === ' ') {
                    // otherwise our MenuItems dispatches a click event
                    // it's not behavior of the native <option> and causes
                    // the select to close immediately since we open on space keydown
                    event.preventDefault();
                }
                if (child.props.onKeyUp) child.props.onKeyUp(event);
            },
            role: 'option',
            selected,
            value: undefined, // The value is most likely not a valid HTML attribute.
            'data-value': child.props.value, // Instead, we provide it as a data attribute.
        });
    });

    if (computeDisplay) {
        if (multiple) {
            if (displayMultiple.length === 0) {
                display = null;
            } else {
                display = displayMultiple.reduce((output: React.ReactNode[], child, index) => {
                    output.push(child);
                    if (index < displayMultiple.length - 1) output.push(', ');
                    return output;
                }, []);
            }
        } else {
            display = displaySingle;
        }
    }

    const menuMinWidth = menuMinWidthState;
    const tabIndex = disabled ? null : 0;
    const buttonId = SelectDisplayProps.id || (name ? `mui-component-select-${name}` : undefined);
    const ownerState = { ...props, variant, value, open, error };
    const classes = useUtilityClasses(ownerState);
    const paperProps = { ...MenuProps.PaperProps, ...MenuProps.slotProps?.paper };
    const listboxId = useId();

    return (
        <React.Fragment>
            <SelectSelect
                ref={handleDisplayRef}
                tabIndex={tabIndex}
                role="combobox"
                aria-controls={listboxId}
                aria-disabled={disabled ? 'true' : undefined}
                aria-expanded={open ? 'true' : 'false'}
                aria-haspopup="listbox"
                aria-label={ariaLabel}
                aria-labelledby={[labelId, buttonId].filter(Boolean).join(' ') || undefined}
                aria-describedby={ariaDescribedby}
                onKeyDown={handleKeyDown}
                onMouseDown={disabled ? null : handleMouseDown}
                onBlur={handleBlur}
                onFocus={onFocus}
                {...SelectDisplayProps}
                ownerState={ownerState}
                className={clsx(SelectDisplayProps.className, classes.select, className)}
                // The id is required for proper a11y
                id={buttonId}
            >
                {/* So the vertical align positioning algorithm kicks in. */}
                {isEmpty(display) ? (
                    // notranslate needed while Google Translate will not fix zero-width space issue
                    <span className="notranslate">&#8203;</span>
                ) : (
                    display
                )}
            </SelectSelect>
            <SelectNativeInput
                aria-invalid={error}
                value={Array.isArray(value) ? value.join(',') : value}
                name={name}
                ref={inputRef}
                aria-hidden
                onChange={handleChange}
                tabIndex={-1}
                disabled={disabled}
                className={classes.nativeInput}
                ownerState={ownerState}
                {...rest}
            />
            <SelectIcon as={IconComponent} className={classes.icon} ownerState={ownerState} />
            <Menu
                {...({
                    id: `menu-${name || ''}`,
                    anchorEl: anchorElement,
                    open,
                    onClose: handleClose,
                    anchorOrigin: { vertical: 'bottom', horizontal: 'center' },
                    transformOrigin: { vertical: 'top', horizontal: 'center' },
                    ...MenuProps,
                    MenuListProps: {
                        'aria-labelledby': labelId,
                        role: 'listbox',
                        'aria-multiselectable': multiple ? 'true' : undefined,
                        disableListWrap: true,
                        id: listboxId,
                        ...MenuProps.MenuListProps,
                    },
                    slotProps: {
                        ...MenuProps.slotProps,
                        paper: {
                            ...paperProps,
                            style: { minWidth: menuMinWidth, ...(paperProps != null ? paperProps.style : null) },
                        },
                    },
                } as any)}
            >
                {items}
            </Menu>
        </React.Fragment>
    );
});

export default SelectInput;
