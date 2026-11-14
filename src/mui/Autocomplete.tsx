'use client';
/**
 * Autocomplete. Ported from @mui/material 5.18 Autocomplete (MIT, MUI team):
 * the root that wraps the app's `renderInput` TextField, the clear and popup
 * indicator buttons, Chip tags for `multiple`, and the Popper > Paper >
 * listbox of options, driven by useAutocomplete.
 *
 * Lean: the props ezinputs passes — options, value, inputValue,
 * onInputChange, onChange, getOptionLabel, isOptionEqualToValue,
 * filterOptions, multiple, freeSolo, forcePopupIcon, fullWidth, size,
 * blurOnSelect, clearOnEscape, noOptionsText, renderInput, renderOption,
 * renderTags, slotProps.paper, className, sx. Not ported: `groupBy` /
 * `renderGroup` (and the group label and list styles), `loading` /
 * `loadingText`, `limitTags`, `ChipProps`, `disablePortal`, `disabled`,
 * `readOnly`, `disableClearable`, the `*Component` / `componentsProps`
 * overrides, the other slotProps and every useAutocomplete option it leaves
 * out. The CSS of every part it draws is MUI's in full.
 */
import * as React from 'react';
import { alpha } from '../color';
import Chip from './Chip';
import { filledInputClasses } from './FilledInput';
import IconButton from './IconButton';
import { inputClasses } from './Input';
import { inputBaseClasses } from './InputBase';
import { ArrowDropDownIcon, CloseIcon } from './internalIcons';
import { outlinedInputClasses } from './OutlinedInput';
import Paper from './Paper';
import { PopperBase } from './Popper';
import { styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { capitalize, clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import useAutocomplete, { createFilterOptions, type AutocompleteChangeReason, type AutocompleteInputChangeReason, type FilterOptionsState } from './useAutocomplete';
import { useForkRef } from './utils';
import type { SxProps } from './types';

export { createFilterOptions };
export type { AutocompleteChangeReason, AutocompleteInputChangeReason, FilterOptionsState };

export function getAutocompleteUtilityClass(slot: string) {
    return generateUtilityClass('MuiAutocomplete', slot);
}

export const autocompleteClasses = generateUtilityClasses('MuiAutocomplete', [
    'root', 'expanded', 'fullWidth', 'focused', 'focusVisible', 'tag', 'tagSizeSmall', 'tagSizeMedium', 'hasPopupIcon', 'hasClearIcon', 'inputRoot', 'input',
    'inputFocused', 'endAdornment', 'clearIndicator', 'popupIndicator', 'popupIndicatorOpen', 'popper', 'popperDisablePortal', 'paper', 'listbox', 'loading',
    'noOptions', 'option', 'groupLabel', 'groupUl',
]);

/** What `renderInput` receives: spread it onto a TextField. */
export interface AutocompleteRenderInputParams {
    id: string;
    disabled: boolean;
    fullWidth: boolean;
    size: 'small' | undefined;
    InputLabelProps: Record<string, any>;
    InputProps: {
        ref: React.Ref<any>;
        className: string;
        startAdornment: React.ReactNode;
        endAdornment?: React.ReactNode;
        onClick: React.MouseEventHandler;
    };
    inputProps: Record<string, any>;
}

export type AutocompleteGetTagProps = (params: { index: number }) => {
    key: number;
    className: string;
    disabled: boolean;
    'data-tag-index': number;
    tabIndex: number;
    onDelete: (event: any) => void;
};

export interface AutocompleteRenderOptionState {
    selected: boolean;
    index: number;
    inputValue: string;
}

export interface AutocompleteProps<T> {
    options: ReadonlyArray<T>;
    value?: any;
    inputValue?: string;
    onInputChange?: (event: React.SyntheticEvent, value: string, reason: AutocompleteInputChangeReason) => void;
    onChange?: (event: React.SyntheticEvent, value: any, reason: AutocompleteChangeReason, details?: { option: T }) => void;
    getOptionLabel?: (option: any) => string;
    isOptionEqualToValue?: (option: T, value: T) => boolean;
    filterOptions?: (options: T[], state: FilterOptionsState<T>) => T[];
    multiple?: boolean;
    freeSolo?: boolean;
    forcePopupIcon?: true | false | 'auto';
    fullWidth?: boolean;
    size?: 'small' | 'medium';
    blurOnSelect?: 'touch' | 'mouse' | true | false;
    clearOnEscape?: boolean;
    noOptionsText?: React.ReactNode;
    renderInput: (params: AutocompleteRenderInputParams) => React.ReactNode;
    renderOption?: (props: React.HTMLAttributes<HTMLLIElement> & { key: any }, option: T, state: AutocompleteRenderOptionState, ownerState: any) => React.ReactNode;
    renderTags?: (value: T[], getTagProps: AutocompleteGetTagProps, ownerState: any) => React.ReactNode;
    slotProps?: { paper?: Record<string, any> };
    className?: string;
    sx?: SxProps;
}

const useUtilityClasses = (ownerState: any) => {
    const { classes, disablePortal, expanded, focused, fullWidth, hasClearIcon, hasPopupIcon, inputFocused, popupOpen, size } = ownerState;
    const slots = {
        root: ['root', expanded && 'expanded', focused && 'focused', fullWidth && 'fullWidth', hasClearIcon && 'hasClearIcon', hasPopupIcon && 'hasPopupIcon'],
        inputRoot: ['inputRoot'],
        input: ['input', inputFocused && 'inputFocused'],
        tag: ['tag', `tagSize${capitalize(size)}`],
        endAdornment: ['endAdornment'],
        clearIndicator: ['clearIndicator'],
        popupIndicator: ['popupIndicator', popupOpen && 'popupIndicatorOpen'],
        popper: ['popper', disablePortal && 'popperDisablePortal'],
        paper: ['paper'],
        listbox: ['listbox'],
        loading: ['loading'],
        noOptions: ['noOptions'],
        option: ['option'],
        groupLabel: ['groupLabel'],
        groupUl: ['groupUl'],
    };
    return composeClasses(slots, getAutocompleteUtilityClass, classes);
};

const AutocompleteRoot = styled('div', {
    name: 'MuiAutocomplete',
    slot: 'Root',
    overridesResolver: (props: any, styles: any) => {
        const { ownerState } = props;
        const { fullWidth, hasClearIcon, hasPopupIcon, inputFocused, size } = ownerState;
        return [
            { [`& .${autocompleteClasses.tag}`]: styles.tag },
            { [`& .${autocompleteClasses.tag}`]: styles[`tagSize${capitalize(size)}`] },
            { [`& .${autocompleteClasses.inputRoot}`]: styles.inputRoot },
            { [`& .${autocompleteClasses.input}`]: styles.input },
            { [`& .${autocompleteClasses.input}`]: inputFocused && styles.inputFocused },
            styles.root,
            fullWidth && styles.fullWidth,
            hasPopupIcon && styles.hasPopupIcon,
            hasClearIcon && styles.hasClearIcon,
        ];
    },
})({
    [`&.${autocompleteClasses.focused} .${autocompleteClasses.clearIndicator}`]: {
        visibility: 'visible',
    },
    /* Avoid double tap issue on iOS */
    '@media (pointer: fine)': {
        [`&:hover .${autocompleteClasses.clearIndicator}`]: {
            visibility: 'visible',
        },
    },
    [`& .${autocompleteClasses.tag}`]: {
        margin: 3,
        maxWidth: 'calc(100% - 6px)',
    },
    [`& .${autocompleteClasses.inputRoot}`]: {
        [`.${autocompleteClasses.hasPopupIcon}&, .${autocompleteClasses.hasClearIcon}&`]: {
            paddingRight: 26 + 4,
        },
        [`.${autocompleteClasses.hasPopupIcon}.${autocompleteClasses.hasClearIcon}&`]: {
            paddingRight: 52 + 4,
        },
        [`& .${autocompleteClasses.input}`]: {
            width: 0,
            minWidth: 30,
        },
    },
    [`& .${inputClasses.root}`]: {
        paddingBottom: 1,
        '& .MuiInput-input': {
            padding: '4px 4px 4px 0px',
        },
    },
    [`& .${inputClasses.root}.${inputBaseClasses.sizeSmall}`]: {
        [`& .${inputClasses.input}`]: {
            padding: '2px 4px 3px 0',
        },
    },
    [`& .${outlinedInputClasses.root}`]: {
        padding: 9,
        [`.${autocompleteClasses.hasPopupIcon}&, .${autocompleteClasses.hasClearIcon}&`]: {
            paddingRight: 26 + 4 + 9,
        },
        [`.${autocompleteClasses.hasPopupIcon}.${autocompleteClasses.hasClearIcon}&`]: {
            paddingRight: 52 + 4 + 9,
        },
        [`& .${autocompleteClasses.input}`]: {
            padding: '7.5px 4px 7.5px 5px',
        },
        [`& .${autocompleteClasses.endAdornment}`]: {
            right: 9,
        },
    },
    [`& .${outlinedInputClasses.root}.${inputBaseClasses.sizeSmall}`]: {
        // Don't specify paddingRight, as it overrides the default value set when there is only
        // one of the popup or clear icon as the specificity is equal so the latter one wins
        paddingTop: 6,
        paddingBottom: 6,
        paddingLeft: 6,
        [`& .${autocompleteClasses.input}`]: {
            padding: '2.5px 4px 2.5px 8px',
        },
    },
    [`& .${filledInputClasses.root}`]: {
        paddingTop: 19,
        paddingLeft: 8,
        [`.${autocompleteClasses.hasPopupIcon}&, .${autocompleteClasses.hasClearIcon}&`]: {
            paddingRight: 26 + 4 + 9,
        },
        [`.${autocompleteClasses.hasPopupIcon}.${autocompleteClasses.hasClearIcon}&`]: {
            paddingRight: 52 + 4 + 9,
        },
        [`& .${filledInputClasses.input}`]: {
            padding: '7px 4px',
        },
        [`& .${autocompleteClasses.endAdornment}`]: {
            right: 9,
        },
    },
    [`& .${filledInputClasses.root}.${inputBaseClasses.sizeSmall}`]: {
        paddingBottom: 1,
        [`& .${filledInputClasses.input}`]: {
            padding: '2.5px 4px',
        },
    },
    [`& .${inputBaseClasses.hiddenLabel}`]: {
        paddingTop: 8,
    },
    [`& .${filledInputClasses.root}.${inputBaseClasses.hiddenLabel}`]: {
        paddingTop: 0,
        paddingBottom: 0,
        [`& .${autocompleteClasses.input}`]: {
            paddingTop: 16,
            paddingBottom: 17,
        },
    },
    [`& .${filledInputClasses.root}.${inputBaseClasses.hiddenLabel}.${inputBaseClasses.sizeSmall}`]: {
        [`& .${autocompleteClasses.input}`]: {
            paddingTop: 8,
            paddingBottom: 9,
        },
    },
    [`& .${autocompleteClasses.input}`]: {
        flexGrow: 1,
        textOverflow: 'ellipsis',
        opacity: 0,
    },
    variants: [
        { props: { fullWidth: true }, style: { width: '100%' } },
        { props: { size: 'small' }, style: { [`& .${autocompleteClasses.tag}`]: { margin: 2, maxWidth: 'calc(100% - 4px)' } } },
        { props: { inputFocused: true }, style: { [`& .${autocompleteClasses.input}`]: { opacity: 1 } } },
        { props: { multiple: true }, style: { [`& .${autocompleteClasses.inputRoot}`]: { flexWrap: 'wrap' } } },
    ],
} as any);

const AutocompleteEndAdornment = styled('div', {
    name: 'MuiAutocomplete',
    slot: 'EndAdornment',
    overridesResolver: (_props: any, styles: any) => styles.endAdornment,
})({
    // We use a position absolute to support wrapping tags.
    position: 'absolute',
    right: 0,
    top: '50%',
    transform: 'translate(0, -50%)',
});

const AutocompleteClearIndicator = styled(IconButton, {
    name: 'MuiAutocomplete',
    slot: 'ClearIndicator',
    overridesResolver: (_props: any, styles: any) => styles.clearIndicator,
})({
    marginRight: -2,
    padding: 4,
    visibility: 'hidden',
});

const AutocompletePopupIndicator = styled(IconButton, {
    name: 'MuiAutocomplete',
    slot: 'PopupIndicator',
    overridesResolver: ({ ownerState }: any, styles: any) => ({ ...styles.popupIndicator, ...(ownerState.popupOpen && styles.popupIndicatorOpen) }),
})({
    padding: 2,
    marginRight: -2,
    variants: [{ props: { popupOpen: true }, style: { transform: 'rotate(180deg)' } }],
} as any);

const AutocompletePopper = styled(PopperBase, {
    name: 'MuiAutocomplete',
    slot: 'Popper',
    overridesResolver: (props: any, styles: any) => {
        const { ownerState } = props;
        return [{ [`& .${autocompleteClasses.option}`]: styles.option }, styles.popper, ownerState.disablePortal && styles.popperDisablePortal];
    },
})(({ theme }: any) => ({
    zIndex: theme.zIndex.modal,
    variants: [{ props: { disablePortal: true }, style: { position: 'absolute' } }],
}));

const AutocompletePaper = styled(Paper, {
    name: 'MuiAutocomplete',
    slot: 'Paper',
    overridesResolver: (_props: any, styles: any) => styles.paper,
})(({ theme }: any) => ({
    ...theme.typography.body1,
    overflow: 'auto',
}));

const AutocompleteNoOptions = styled('div', {
    name: 'MuiAutocomplete',
    slot: 'NoOptions',
    overridesResolver: (_props: any, styles: any) => styles.noOptions,
})(({ theme }: any) => ({
    color: theme.palette.text.secondary,
    padding: '14px 16px',
}));

const AutocompleteListbox = styled('div', {
    name: 'MuiAutocomplete',
    slot: 'Listbox',
    overridesResolver: (_props: any, styles: any) => styles.listbox,
})(({ theme }: any) => ({
    listStyle: 'none',
    margin: 0,
    padding: '8px 0',
    maxHeight: '40vh',
    overflow: 'auto',
    position: 'relative',
    [`& .${autocompleteClasses.option}`]: {
        minHeight: 48,
        display: 'flex',
        overflow: 'hidden',
        justifyContent: 'flex-start',
        alignItems: 'center',
        cursor: 'pointer',
        paddingTop: 6,
        boxSizing: 'border-box',
        outline: '0',
        WebkitTapHighlightColor: 'transparent',
        paddingBottom: 6,
        paddingLeft: 16,
        paddingRight: 16,
        [theme.breakpoints.up('sm')]: {
            minHeight: 'auto',
        },
        [`&.${autocompleteClasses.focused}`]: {
            backgroundColor: theme.palette.action.hover,
            // Reset on touch devices, it doesn't add specificity
            '@media (hover: none)': {
                backgroundColor: 'transparent',
            },
        },
        '&[aria-disabled="true"]': {
            opacity: theme.palette.action.disabledOpacity,
            pointerEvents: 'none',
        },
        [`&.${autocompleteClasses.focusVisible}`]: {
            backgroundColor: theme.palette.action.focus,
        },
        '&[aria-selected="true"]': {
            backgroundColor: alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity),
            [`&.${autocompleteClasses.focused}`]: {
                backgroundColor: alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity + theme.palette.action.hoverOpacity),
                // Reset on touch devices, it doesn't add specificity
                '@media (hover: none)': {
                    backgroundColor: theme.palette.action.selected,
                },
            },
            [`&.${autocompleteClasses.focusVisible}`]: {
                backgroundColor: alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity + theme.palette.action.focusOpacity),
            },
        },
    },
}));

const clearIconElement = <CloseIcon fontSize="small" />;
const popupIconElement = <ArrowDropDownIcon />;

const Autocomplete = React.forwardRef<HTMLDivElement, AutocompleteProps<any>>(function Autocomplete(inProps, ref) {
    const props = useDefaultProps({ props: inProps as AutocompleteProps<any> & Record<string, any>, name: 'MuiAutocomplete' });
    const {
        blurOnSelect: _blurOnSelect,
        className,
        clearOnEscape: _clearOnEscape,
        filterOptions: _filterOptions,
        forcePopupIcon = 'auto',
        freeSolo = false,
        fullWidth = false,
        getOptionLabel: getOptionLabelProp,
        inputValue: _inputValue,
        isOptionEqualToValue: _isOptionEqualToValue,
        multiple = false,
        noOptionsText = 'No options',
        onChange: _onChange,
        onInputChange: _onInputChange,
        options: _options,
        renderInput,
        renderOption: renderOptionProp,
        renderTags,
        size = 'medium',
        slotProps = {},
        value: _value,
        ...other
    } = props;
    // MUI's defaults for what ezinputs never sets.
    const disabled = false;
    const disablePortal = false;
    const readOnly = false;
    const clearText = 'Clear';
    const closeText = 'Close';
    const openText = 'Open';

    const {
        getRootProps, getInputProps, getInputLabelProps, getPopupIndicatorProps, getClearProps, getTagProps, getListboxProps, getOptionProps,
        value, dirty, expanded, id, popupOpen, focused, focusedTag, anchorEl, setAnchorEl, inputValue, groupedOptions,
    } = useAutocomplete({ ...props, componentName: 'Autocomplete' });

    const hasClearIcon = !disabled && dirty && !readOnly;
    const hasPopupIcon = (!freeSolo || forcePopupIcon === true) && forcePopupIcon !== false;

    const { onMouseDown: handleInputMouseDown } = getInputProps();
    const { ref: listboxRef, ...otherListboxProps } = getListboxProps();
    const combinedListboxRef = useForkRef(listboxRef, undefined);

    const defaultGetOptionLabel = (option: any) => option.label ?? option;
    const getOptionLabel = getOptionLabelProp || defaultGetOptionLabel;

    // If you modify this, make sure to keep the `AutocompleteOwnerState` type in sync.
    const ownerState = { ...props, disablePortal, expanded, focused, fullWidth, getOptionLabel, hasClearIcon, hasPopupIcon, inputFocused: focusedTag === -1, popupOpen, size };
    const classes = useUtilityClasses(ownerState);

    let startAdornment: React.ReactNode;
    if (multiple && value.length > 0) {
        const getCustomizedTagProps = (params: { index: number }) => ({ className: classes.tag, disabled, ...getTagProps(params) });
        if (renderTags) {
            startAdornment = renderTags(value, getCustomizedTagProps, ownerState);
        } else {
            startAdornment = value.map((option: any, index: number) => {
                const { key, ...customTagProps } = getCustomizedTagProps({ index });
                return <Chip key={key} label={getOptionLabel(option)} size={size} {...customTagProps} />;
            });
        }
    }

    const defaultRenderOption = (props2: any, option: any) => {
        // Need to clearly apply key because of https://github.com/vercel/next.js/issues/55642
        const { key, ...otherProps } = props2;
        return <li key={key} {...otherProps}>{getOptionLabel(option)}</li>;
    };
    const renderOption = renderOptionProp || defaultRenderOption;

    const renderListOption = (option: any, index: number) => {
        const optionProps = getOptionProps({ option, index });
        return renderOption({ ...optionProps, className: classes.option } as any, option, { selected: optionProps['aria-selected'], index, inputValue }, ownerState);
    };

    const paperSlotProps = slotProps.paper;

    return (
        <React.Fragment>
            <AutocompleteRoot ref={ref} className={clsx(classes.root, className)} ownerState={ownerState} {...getRootProps(other)}>
                {renderInput({
                    id,
                    disabled,
                    fullWidth: true,
                    size: size === 'small' ? 'small' : undefined,
                    InputLabelProps: getInputLabelProps(),
                    InputProps: {
                        ref: setAnchorEl,
                        className: classes.inputRoot,
                        startAdornment,
                        onClick: (event: React.MouseEvent) => {
                            if (event.target === event.currentTarget) (handleInputMouseDown as any)(event);
                        },
                        ...((hasClearIcon || hasPopupIcon) && {
                            endAdornment: (
                                <AutocompleteEndAdornment className={classes.endAdornment} ownerState={ownerState}>
                                    {hasClearIcon ? (
                                        <AutocompleteClearIndicator {...getClearProps()} aria-label={clearText} title={clearText} ownerState={ownerState} className={clsx(classes.clearIndicator, undefined)}>
                                            {clearIconElement}
                                        </AutocompleteClearIndicator>
                                    ) : null}
                                    {hasPopupIcon ? (
                                        <AutocompletePopupIndicator
                                            {...getPopupIndicatorProps()}
                                            disabled={disabled}
                                            aria-label={popupOpen ? closeText : openText}
                                            title={popupOpen ? closeText : openText}
                                            ownerState={ownerState}
                                            className={clsx(classes.popupIndicator, undefined)}
                                        >
                                            {popupIconElement}
                                        </AutocompletePopupIndicator>
                                    ) : null}
                                </AutocompleteEndAdornment>
                            ),
                        }),
                    },
                    inputProps: { className: classes.input, disabled, readOnly, ...(getInputProps() as Record<string, any>) },
                })}
            </AutocompleteRoot>
            {anchorEl ? (
                <AutocompletePopper
                    disablePortal={disablePortal}
                    style={{ width: anchorEl ? anchorEl.clientWidth : null }}
                    ownerState={ownerState}
                    role="presentation"
                    anchorEl={anchorEl}
                    open={popupOpen}
                    className={clsx(classes.popper, undefined)}
                >
                    <AutocompletePaper ownerState={ownerState} {...paperSlotProps} className={clsx(classes.paper, paperSlotProps?.className)}>
                        {groupedOptions.length === 0 && !freeSolo ? (
                            <AutocompleteNoOptions
                                className={classes.noOptions}
                                ownerState={ownerState}
                                role="presentation"
                                onMouseDown={(event: React.MouseEvent) => {
                                    // Prevent input blur when interacting with the "no options" content
                                    event.preventDefault();
                                }}
                            >
                                {noOptionsText}
                            </AutocompleteNoOptions>
                        ) : null}
                        {groupedOptions.length > 0 ? (
                            <AutocompleteListbox as="ul" className={classes.listbox} ownerState={ownerState} {...otherListboxProps} ref={combinedListboxRef}>
                                {groupedOptions.map((option, index) => renderListOption(option, index))}
                            </AutocompleteListbox>
                        ) : null}
                    </AutocompletePaper>
                </AutocompletePopper>
            ) : null}
        </React.Fragment>
    );
});

export default Autocomplete;
