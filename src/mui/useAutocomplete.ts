'use client';
/**
 * useAutocomplete. Ported from @mui/material 5.18 useAutocomplete (MIT, MUI
 * team; the same hook @mui/base ships): the combobox state behind
 * Autocomplete — the value and input value, the popup, filtering, the
 * highlighted option (the `Mui-focused` / `Mui-focusVisible` classes and
 * `aria-activedescendant`, set on the DOM directly as MUI does), keyboard
 * handling, tags and free-solo entries — and the prop getters for each part.
 *
 * Lean: the options ezinputs passes — options, value, inputValue,
 * onInputChange, onChange, getOptionLabel, isOptionEqualToValue,
 * filterOptions, multiple, freeSolo, blurOnSelect, clearOnEscape — with
 * MUI's defaults for the rest. Not ported: `autoComplete`, `autoHighlight`,
 * `autoSelect`, `disableClearable`, `disableCloseOnSelect`, `disabled`,
 * `disabledItemsFocusable`, `disableListWrap`, `filterSelectedOptions`,
 * `getOptionDisabled`, `getOptionKey`, `groupBy`, `includeInputInList`,
 * `open`/`onOpen`/`onClose`, `onHighlightChange`, `openOnFocus`, `readOnly`,
 * `defaultValue`, `id`, and the dev warnings.
 */
import * as React from 'react';
import { setRef, useControlled, useEventCallback, useId, usePreviousProps } from './utils';

function stripDiacritics(string: string) {
    return typeof string.normalize !== 'undefined' ? string.normalize('NFD').replace(/[̀-ͯ]/g, '') : string;
}

export interface FilterOptionsState<T> {
    inputValue: string;
    getOptionLabel: (option: T) => string;
}

export interface CreateFilterOptionsConfig<T> {
    ignoreAccents?: boolean;
    ignoreCase?: boolean;
    limit?: number;
    matchFrom?: 'any' | 'start';
    stringify?: (option: T) => string;
    trim?: boolean;
}

export function createFilterOptions<T>(config: CreateFilterOptionsConfig<T> = {}) {
    const { ignoreAccents = true, ignoreCase = true, limit, matchFrom = 'any', stringify, trim = false } = config;
    return (options: T[], { inputValue, getOptionLabel }: FilterOptionsState<T>): T[] => {
        let input = trim ? inputValue.trim() : inputValue;
        if (ignoreCase) input = input.toLowerCase();
        if (ignoreAccents) input = stripDiacritics(input);
        const filteredOptions = !input ? options : options.filter((option) => {
            let candidate = (stringify || getOptionLabel)(option);
            if (ignoreCase) candidate = candidate.toLowerCase();
            if (ignoreAccents) candidate = stripDiacritics(candidate);
            return matchFrom === 'start' ? candidate.indexOf(input) === 0 : candidate.indexOf(input) > -1;
        });
        return typeof limit === 'number' ? filteredOptions.slice(0, limit) : filteredOptions;
    };
}

function findIndex<T>(array: T[], comp: (item: T) => boolean) {
    for (let i = 0; i < array.length; i += 1) {
        if (comp(array[i])) return i;
    }
    return -1;
}

const defaultFilterOptions = createFilterOptions<any>();

// Number of options to jump in list box when `Page Up` and `Page Down` keys are used.
const pageSize = 5;

const isActiveElementInListbox = (listboxRef: React.RefObject<HTMLElement | null>) => listboxRef.current !== null && listboxRef.current.parentElement?.contains(document.activeElement);

const MULTIPLE_DEFAULT_VALUE: any[] = [];

export type AutocompleteChangeReason = 'createOption' | 'selectOption' | 'removeOption' | 'clear' | 'blur';
export type AutocompleteInputChangeReason = 'input' | 'reset' | 'clear';

export interface UseAutocompleteProps<T> {
    options: ReadonlyArray<T>;
    value?: any;
    inputValue?: string;
    onInputChange?: (event: React.SyntheticEvent, value: string, reason: AutocompleteInputChangeReason) => void;
    onChange?: (event: React.SyntheticEvent, value: any, reason: AutocompleteChangeReason, details?: { option: T }) => void;
    getOptionLabel?: (option: T | string) => string;
    isOptionEqualToValue?: (option: T, value: T) => boolean;
    filterOptions?: (options: T[], state: FilterOptionsState<T>) => T[];
    multiple?: boolean;
    freeSolo?: boolean;
    blurOnSelect?: 'touch' | 'mouse' | true | false;
    clearOnEscape?: boolean;
    componentName?: string;
}

export default function useAutocomplete<T = any>(props: UseAutocompleteProps<T>) {
    const {
        blurOnSelect = false,
        clearOnBlur = !props.freeSolo,
        clearOnEscape = false,
        componentName = 'useAutocomplete',
        defaultValue = props.multiple ? MULTIPLE_DEFAULT_VALUE : null,
        filterOptions = defaultFilterOptions,
        freeSolo = false,
        getOptionLabel: getOptionLabelProp = (option: any) => option.label ?? option,
        handleHomeEndKeys = !props.freeSolo,
        inputValue: inputValueProp,
        isOptionEqualToValue = (option: any, value: any) => option === value,
        multiple = false,
        onChange,
        onInputChange,
        options,
        selectOnFocus = !props.freeSolo,
        value: valueProp,
    } = props as UseAutocompleteProps<T> & Record<string, any>;
    // MUI's defaults for what ezinputs never sets.
    const disabledProp: boolean | undefined = undefined;
    const readOnly = false;
    const defaultHighlighted = -1;

    const id = useId() as string;

    // A new function each render, as in MUI; the callbacks below list it as a dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const getOptionLabel = (option: any): string => {
        const optionLabel = getOptionLabelProp(option);
        if (typeof optionLabel !== 'string') return String(optionLabel);
        return optionLabel;
    };

    const ignoreFocus = React.useRef(false);
    const firstFocus = React.useRef(true);
    const inputRef = React.useRef<HTMLInputElement | null>(null);
    const listboxRef = React.useRef<HTMLElement | null>(null);
    const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);

    const [focusedTag, setFocusedTag] = React.useState(-1);
    const highlightedIndexRef = React.useRef(defaultHighlighted);

    const [value, setValueState] = useControlled<any>({ controlled: valueProp, default: defaultValue, name: componentName });
    const [inputValue, setInputValueState] = useControlled<string>({ controlled: inputValueProp, default: '', name: componentName, state: 'inputValue' });

    const [focused, setFocused] = React.useState(false);

    const resetInputValue = React.useCallback((event: any, newValue: any) => {
        // retain current `inputValue` if new option isn't selected and `clearOnBlur` is false
        // When `multiple` is enabled, `newValue` is an array of all selected items including the newly selected item
        const isOptionSelected = multiple ? value.length < newValue.length : newValue !== null;
        if (!isOptionSelected && !clearOnBlur) return;
        let newInputValue;
        if (multiple) {
            newInputValue = '';
        } else if (newValue == null) {
            newInputValue = '';
        } else {
            const optionLabel = getOptionLabel(newValue);
            newInputValue = typeof optionLabel === 'string' ? optionLabel : '';
        }
        if (inputValue === newInputValue) return;
        setInputValueState(newInputValue);
        if (onInputChange) onInputChange(event, newInputValue, 'reset');
    }, [getOptionLabel, inputValue, multiple, onInputChange, setInputValueState, clearOnBlur, value]);

    const [open, setOpenState] = useControlled<boolean>({ controlled: undefined, default: false, name: componentName, state: 'open' });

    const [inputPristine, setInputPristine] = React.useState(true);

    const inputValueIsSelectedValue = !multiple && value != null && inputValue === getOptionLabel(value);

    const popupOpen = open && !readOnly;

    const filteredOptions: T[] = popupOpen
        ? filterOptions(options.slice() as T[], {
            // we use the empty string to manipulate `filterOptions` to not filter any options
            // i.e. the filter predicate always returns true
            inputValue: inputValueIsSelectedValue && inputPristine ? '' : inputValue,
            getOptionLabel,
        })
        : [];

    const previousProps: any = usePreviousProps({ filteredOptions, value, inputValue });

    React.useEffect(() => {
        const valueChange = value !== previousProps.value;
        if (focused && !valueChange) return;
        // Only reset the input's value when freeSolo if the component's value changes.
        if (freeSolo && !valueChange) return;
        resetInputValue(null, value);
    }, [value, resetInputValue, focused, previousProps.value, freeSolo]);

    const listboxAvailable = open && filteredOptions.length > 0 && !readOnly;

    const focusTag = useEventCallback((tagToFocus: number) => {
        if (tagToFocus === -1) {
            (inputRef.current as HTMLInputElement).focus();
        } else {
            ((anchorEl as HTMLElement).querySelector(`[data-tag-index="${tagToFocus}"]`) as HTMLElement).focus();
        }
    });

    // Ensure the focusedTag is never inconsistent
    React.useEffect(() => {
        if (multiple && focusedTag > value.length - 1) {
            setFocusedTag(-1);
            focusTag(-1);
        }
    }, [value, multiple, focusedTag, focusTag]);

    function validOptionIndex(index: number, direction: 'next' | 'previous') {
        if (!listboxRef.current || index < 0 || index >= filteredOptions.length) return -1;
        let nextFocus = index;
        while (true) {
            const option = listboxRef.current.querySelector(`[data-option-index="${nextFocus}"]`) as any;
            // Same logic as MenuList.js
            const nextFocusDisabled = !option || option.disabled || option.getAttribute('aria-disabled') === 'true';
            if (option && option.hasAttribute('tabindex') && !nextFocusDisabled) {
                // The next option is available
                return nextFocus;
            }
            // The next option is disabled, move to the next element.
            // with looped index
            if (direction === 'next') nextFocus = (nextFocus + 1) % filteredOptions.length;
            else nextFocus = (nextFocus - 1 + filteredOptions.length) % filteredOptions.length;
            // We end up with initial index, that means we don't have available options.
            // All of them are disabled
            if (nextFocus === index) return -1;
        }
    }

    const setHighlightedIndex = useEventCallback(({ index, reason = 'auto' }: { event?: any; index: number; reason?: string }) => {
        highlightedIndexRef.current = index;
        // does the index exist?
        if (index === -1) inputRef.current?.removeAttribute('aria-activedescendant');
        else inputRef.current?.setAttribute('aria-activedescendant', `${id}-option-${index}`);
        if (!listboxRef.current) return;
        const prev = listboxRef.current.querySelector('[role="option"].Mui-focused');
        if (prev) {
            prev.classList.remove('Mui-focused');
            prev.classList.remove('Mui-focusVisible');
        }
        let listboxNode: HTMLElement | null = listboxRef.current;
        if (listboxRef.current.getAttribute('role') !== 'listbox') {
            listboxNode = (listboxRef.current.parentElement as HTMLElement).querySelector('[role="listbox"]');
        }
        // "No results"
        if (!listboxNode) return;
        if (index === -1) {
            listboxNode.scrollTop = 0;
            return;
        }
        const option = listboxRef.current.querySelector(`[data-option-index="${index}"]`) as HTMLElement | null;
        if (!option) return;
        option.classList.add('Mui-focused');
        if (reason === 'keyboard') option.classList.add('Mui-focusVisible');

        // Scroll active descendant into view.
        // Logic copied from https://www.w3.org/WAI/content-assets/wai-aria-practices/patterns/combobox/examples/js/select-only.js
        // In case of mouse clicks and touch (in mobile devices) we avoid scrolling the element and keep both behaviors same.
        // Consider this API instead once it has a better browser support:
        // .scrollIntoView({ scrollMode: 'if-needed', block: 'nearest' });
        if (listboxNode.scrollHeight > listboxNode.clientHeight && reason !== 'mouse' && reason !== 'touch') {
            const element = option;
            const scrollBottom = listboxNode.clientHeight + listboxNode.scrollTop;
            const elementBottom = element.offsetTop + element.offsetHeight;
            if (elementBottom > scrollBottom) {
                listboxNode.scrollTop = elementBottom - listboxNode.clientHeight;
            } else if (element.offsetTop - element.offsetHeight * 0 < listboxNode.scrollTop) {
                listboxNode.scrollTop = element.offsetTop - element.offsetHeight * 0;
            }
        }
    });

    const changeHighlightedIndex = useEventCallback(({ event, diff, direction = 'next', reason = 'auto' }: { event?: any; diff: number | 'reset' | 'start' | 'end'; direction?: 'next' | 'previous'; reason?: string }) => {
        if (!popupOpen) return;
        const getNextIndex = () => {
            const maxIndex = filteredOptions.length - 1;
            if (diff === 'reset') return defaultHighlighted;
            if (diff === 'start') return 0;
            if (diff === 'end') return maxIndex;
            const newIndex = highlightedIndexRef.current + diff;
            if (newIndex < 0) {
                if (Math.abs(diff) > 1) return 0;
                return maxIndex;
            }
            if (newIndex > maxIndex) {
                if (Math.abs(diff) > 1) return maxIndex;
                return 0;
            }
            return newIndex;
        };
        const nextIndex = validOptionIndex(getNextIndex(), direction);
        setHighlightedIndex({ index: nextIndex, reason, event });
    });

    const getPreviousHighlightedOptionIndex = () => {
        const isSameValue = (value1: any, value2: any) => {
            const label1 = value1 ? getOptionLabel(value1) : '';
            const label2 = value2 ? getOptionLabel(value2) : '';
            return label1 === label2;
        };
        if (
            highlightedIndexRef.current !== -1
            && previousProps.filteredOptions
            && previousProps.filteredOptions.length !== filteredOptions.length
            && previousProps.inputValue === inputValue
            && (multiple
                ? value.length === previousProps.value.length && previousProps.value.every((val: any, i: number) => getOptionLabel(value[i]) === getOptionLabel(val))
                : isSameValue(previousProps.value, value))
        ) {
            const previousHighlightedOption = previousProps.filteredOptions[highlightedIndexRef.current];
            if (previousHighlightedOption) {
                return findIndex(filteredOptions, (option) => getOptionLabel(option) === getOptionLabel(previousHighlightedOption));
            }
        }
        return -1;
    };

    // Don't sync the highlighted index with the value when multiple
    const syncValue = multiple ? false : value;
    const syncHighlightedIndex = React.useCallback(() => {
        if (!popupOpen) return;
        // Check if the previously highlighted option still exists in the updated filtered options list and if the value and inputValue haven't changed
        // If it exists and the value and the inputValue haven't changed, just update its index, otherwise continue execution
        const previousHighlightedOptionIndex = getPreviousHighlightedOptionIndex();
        if (previousHighlightedOptionIndex !== -1) {
            highlightedIndexRef.current = previousHighlightedOptionIndex;
            return;
        }
        const valueItem = multiple ? value[0] : value;
        // The popup is empty, reset
        if (filteredOptions.length === 0 || valueItem == null) {
            changeHighlightedIndex({ diff: 'reset' });
            return;
        }
        if (!listboxRef.current) return;
        // Synchronize the value with the highlighted index
        if (valueItem != null) {
            const currentOption = filteredOptions[highlightedIndexRef.current];
            // Keep the current highlighted index if possible
            if (multiple && currentOption && findIndex(value, (val: any) => isOptionEqualToValue(currentOption, val)) !== -1) return;
            const itemIndex = findIndex(filteredOptions, (optionItem) => isOptionEqualToValue(optionItem, valueItem));
            if (itemIndex === -1) changeHighlightedIndex({ diff: 'reset' });
            else setHighlightedIndex({ index: itemIndex });
            return;
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
        // Only sync the highlighted index when the option switch between empty and not
        filteredOptions.length,
        syncValue,
        changeHighlightedIndex,
        setHighlightedIndex,
        popupOpen,
        inputValue,
        multiple,
    ]);

    const handleListboxRef = useEventCallback((node: HTMLElement | null) => {
        setRef(listboxRef, node);
        if (!node) return;
        syncHighlightedIndex();
    });

    React.useEffect(() => {
        syncHighlightedIndex();
    }, [syncHighlightedIndex]);

    const handleOpen = () => {
        if (open) return;
        setOpenState(true);
        setInputPristine(true);
    };

    const handleClose = () => {
        if (!open) return;
        setOpenState(false);
    };

    const handleValue = (event: any, newValue: any, reason: AutocompleteChangeReason, details?: any) => {
        if (multiple) {
            if (value.length === newValue.length && value.every((val: any, i: number) => val === newValue[i])) return;
        } else if (value === newValue) {
            return;
        }
        if (onChange) onChange(event, newValue, reason, details);
        setValueState(newValue);
    };

    const isTouch = React.useRef(false);

    const selectNewValue = (event: any, option: any, reasonProp: AutocompleteChangeReason = 'selectOption', origin = 'options') => {
        let reason = reasonProp;
        let newValue = option;
        if (multiple) {
            newValue = Array.isArray(value) ? value.slice() : [];
            const itemIndex = findIndex(newValue, (valueItem) => isOptionEqualToValue(option, valueItem as T));
            if (itemIndex === -1) {
                newValue.push(option);
            } else if (origin !== 'freeSolo') {
                newValue.splice(itemIndex, 1);
                reason = 'removeOption';
            }
        }
        resetInputValue(event, newValue);
        handleValue(event, newValue, reason, { option });
        if (!event || (!event.ctrlKey && !event.metaKey)) handleClose();
        if (blurOnSelect === true || (blurOnSelect === 'touch' && isTouch.current) || (blurOnSelect === 'mouse' && !isTouch.current)) {
            (inputRef.current as HTMLInputElement).blur();
        }
    };

    function validTagIndex(index: number, direction: 'next' | 'previous') {
        if (index === -1) return -1;
        let nextFocus = index;
        while (true) {
            // Out of range
            if ((direction === 'next' && nextFocus === value.length) || (direction === 'previous' && nextFocus === -1)) return -1;
            const option = (anchorEl as HTMLElement).querySelector(`[data-tag-index="${nextFocus}"]`) as any;
            // Same logic as MenuList.js
            if (!option || !option.hasAttribute('tabindex') || option.disabled || option.getAttribute('aria-disabled') === 'true') {
                nextFocus += direction === 'next' ? 1 : -1;
            } else {
                return nextFocus;
            }
        }
    }

    const handleFocusTag = (_event: any, direction: 'next' | 'previous') => {
        if (!multiple) return;
        if (inputValue === '') handleClose();
        let nextTag = focusedTag;
        if (focusedTag === -1) {
            if (inputValue === '' && direction === 'previous') nextTag = value.length - 1;
        } else {
            nextTag += direction === 'next' ? 1 : -1;
            if (nextTag < 0) nextTag = 0;
            if (nextTag === value.length) nextTag = -1;
        }
        nextTag = validTagIndex(nextTag, direction);
        setFocusedTag(nextTag);
        focusTag(nextTag);
    };

    const handleClear = (event: any) => {
        ignoreFocus.current = true;
        setInputValueState('');
        if (onInputChange) onInputChange(event, '', 'clear');
        handleValue(event, multiple ? [] : null, 'clear');
    };

    const handleKeyDown = (other: Record<string, any>) => (event: any) => {
        if (other.onKeyDown) other.onKeyDown(event);
        if (event.defaultMuiPrevented) return;
        if (focusedTag !== -1 && ['ArrowLeft', 'ArrowRight'].indexOf(event.key) === -1) {
            setFocusedTag(-1);
            focusTag(-1);
        }
        // Wait until IME is settled.
        if (event.which !== 229) {
            switch (event.key) {
            case 'Home':
                if (popupOpen && handleHomeEndKeys) {
                    // Prevent scroll of the page
                    event.preventDefault();
                    changeHighlightedIndex({ diff: 'start', direction: 'next', reason: 'keyboard', event });
                }
                break;
            case 'End':
                if (popupOpen && handleHomeEndKeys) {
                    // Prevent scroll of the page
                    event.preventDefault();
                    changeHighlightedIndex({ diff: 'end', direction: 'previous', reason: 'keyboard', event });
                }
                break;
            case 'PageUp':
                // Prevent scroll of the page
                event.preventDefault();
                changeHighlightedIndex({ diff: -pageSize, direction: 'previous', reason: 'keyboard', event });
                handleOpen();
                break;
            case 'PageDown':
                // Prevent scroll of the page
                event.preventDefault();
                changeHighlightedIndex({ diff: pageSize, direction: 'next', reason: 'keyboard', event });
                handleOpen();
                break;
            case 'ArrowDown':
                // Prevent cursor move
                event.preventDefault();
                changeHighlightedIndex({ diff: 1, direction: 'next', reason: 'keyboard', event });
                handleOpen();
                break;
            case 'ArrowUp':
                // Prevent cursor move
                event.preventDefault();
                changeHighlightedIndex({ diff: -1, direction: 'previous', reason: 'keyboard', event });
                handleOpen();
                break;
            case 'ArrowLeft':
                handleFocusTag(event, 'previous');
                break;
            case 'ArrowRight':
                handleFocusTag(event, 'next');
                break;
            case 'Enter':
                if (highlightedIndexRef.current !== -1 && popupOpen) {
                    const option = filteredOptions[highlightedIndexRef.current];
                    // Avoid early form validation, let the end-users continue filling the form.
                    event.preventDefault();
                    selectNewValue(event, option, 'selectOption');
                } else if (freeSolo && inputValue !== '' && inputValueIsSelectedValue === false) {
                    if (multiple) {
                        // Allow people to add new values before they submit the form.
                        event.preventDefault();
                    }
                    selectNewValue(event, inputValue, 'createOption', 'freeSolo');
                }
                break;
            case 'Escape':
                if (popupOpen) {
                    // Avoid Opera to exit fullscreen mode.
                    event.preventDefault();
                    // Avoid the Modal to handle the event.
                    event.stopPropagation();
                    handleClose();
                } else if (clearOnEscape && (inputValue !== '' || (multiple && value.length > 0))) {
                    // Avoid Opera to exit fullscreen mode.
                    event.preventDefault();
                    // Avoid the Modal to handle the event.
                    event.stopPropagation();
                    handleClear(event);
                }
                break;
            case 'Backspace':
                // Remove the value on the left of the "cursor"
                if (multiple && !readOnly && inputValue === '' && value.length > 0) {
                    const index = focusedTag === -1 ? value.length - 1 : focusedTag;
                    const newValue = value.slice();
                    newValue.splice(index, 1);
                    handleValue(event, newValue, 'removeOption', { option: value[index] });
                }
                break;
            case 'Delete':
                // Remove the value on the right of the "cursor"
                if (multiple && !readOnly && inputValue === '' && value.length > 0 && focusedTag !== -1) {
                    const index = focusedTag;
                    const newValue = value.slice();
                    newValue.splice(index, 1);
                    handleValue(event, newValue, 'removeOption', { option: value[index] });
                }
                break;
            default:
            }
        }
    };

    const handleFocus = () => {
        setFocused(true);
    };

    const handleBlur = (event: any) => {
        // Ignore the event when using the scrollbar with IE11
        if (isActiveElementInListbox(listboxRef)) {
            (inputRef.current as HTMLInputElement).focus();
            return;
        }
        setFocused(false);
        firstFocus.current = true;
        ignoreFocus.current = false;
        if (clearOnBlur) resetInputValue(event, value);
        handleClose();
    };

    const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = event.target.value;
        if (inputValue !== newValue) {
            setInputValueState(newValue);
            setInputPristine(false);
            if (onInputChange) onInputChange(event, newValue, 'input');
        }
        if (newValue === '') {
            if (!multiple) handleValue(event, null, 'clear');
        } else {
            handleOpen();
        }
    };

    const handleOptionMouseMove = (event: React.MouseEvent<HTMLElement>) => {
        const index = Number(event.currentTarget.getAttribute('data-option-index'));
        if (highlightedIndexRef.current !== index) setHighlightedIndex({ event, index, reason: 'mouse' });
    };

    const handleOptionTouchStart = (event: React.TouchEvent<HTMLElement>) => {
        setHighlightedIndex({ event, index: Number(event.currentTarget.getAttribute('data-option-index')), reason: 'touch' });
        isTouch.current = true;
    };

    const handleOptionClick = (event: React.MouseEvent<HTMLElement>) => {
        const index = Number(event.currentTarget.getAttribute('data-option-index'));
        selectNewValue(event, filteredOptions[index], 'selectOption');
        isTouch.current = false;
    };

    const handleTagDelete = (index: number) => (event: any) => {
        const newValue = value.slice();
        newValue.splice(index, 1);
        handleValue(event, newValue, 'removeOption', { option: value[index] });
    };

    const handlePopupIndicator = () => {
        if (open) handleClose();
        else handleOpen();
    };

    // Prevent input blur when interacting with the combobox
    const handleMouseDown = (event: React.MouseEvent<HTMLElement>) => {
        // Prevent focusing the input if click is anywhere outside the Autocomplete
        if (!event.currentTarget.contains(event.target as Node)) return;
        if ((event.target as HTMLElement).getAttribute('id') !== id) event.preventDefault();
    };

    // Focus the input when interacting with the combobox
    const handleClick = (event: React.MouseEvent<HTMLElement>) => {
        // Prevent focusing the input if click is anywhere outside the Autocomplete
        if (!event.currentTarget.contains(event.target as Node)) return;
        const input = inputRef.current as HTMLInputElement;
        input.focus();
        if (selectOnFocus && firstFocus.current && (input.selectionEnd as number) - (input.selectionStart as number) === 0) input.select();
        firstFocus.current = false;
    };

    const handleInputMouseDown = () => {
        if (!disabledProp && (inputValue === '' || !open)) handlePopupIndicator();
    };

    let dirty = freeSolo && inputValue.length > 0;
    dirty = dirty || (multiple ? value.length > 0 : value !== null);

    const groupedOptions = filteredOptions;

    return {
        getRootProps: (other: Record<string, any> = {}) => ({
            'aria-owns': listboxAvailable ? `${id}-listbox` : null,
            ...other,
            onKeyDown: handleKeyDown(other),
            onMouseDown: handleMouseDown,
            onClick: handleClick,
        }),
        getInputLabelProps: () => ({ id: `${id}-label`, htmlFor: id }),
        getInputProps: () => ({
            id,
            value: inputValue,
            onBlur: handleBlur,
            onFocus: handleFocus,
            onChange: handleInputChange,
            onMouseDown: handleInputMouseDown,
            // if open then this is handled imperatively so don't let react override
            // only have an opinion about this when closed
            'aria-activedescendant': popupOpen ? '' : null,
            'aria-autocomplete': 'list' as const,
            'aria-controls': listboxAvailable ? `${id}-listbox` : undefined,
            'aria-expanded': listboxAvailable,
            // Disable browser's suggestion that might overlap with the popup.
            // Handle autocomplete but not autofill.
            autoComplete: 'off',
            ref: inputRef,
            autoCapitalize: 'none',
            spellCheck: 'false',
            role: 'combobox',
            disabled: disabledProp,
        }),
        getClearProps: () => ({ tabIndex: -1, type: 'button', onClick: handleClear }),
        getPopupIndicatorProps: () => ({ tabIndex: -1, type: 'button', onClick: handlePopupIndicator }),
        getTagProps: ({ index }: { index: number }) => ({
            key: index,
            'data-tag-index': index,
            tabIndex: -1,
            onDelete: handleTagDelete(index),
        }),
        getListboxProps: () => ({
            role: 'listbox',
            id: `${id}-listbox`,
            'aria-labelledby': `${id}-label`,
            ref: handleListboxRef,
            onMouseDown: (event: React.MouseEvent) => {
                // Prevent blur
                event.preventDefault();
            },
        }),
        getOptionProps: ({ index, option }: { index: number; option: T }) => {
            const selected = (multiple ? value : [value]).some((value2: any) => value2 != null && isOptionEqualToValue(option, value2));
            const disabled = false;
            return {
                key: getOptionLabel(option),
                tabIndex: -1,
                role: 'option',
                id: `${id}-option-${index}`,
                onMouseMove: handleOptionMouseMove,
                onClick: handleOptionClick,
                onTouchStart: handleOptionTouchStart,
                'data-option-index': index,
                'aria-disabled': disabled,
                'aria-selected': selected,
            };
        },
        id,
        inputValue,
        value,
        dirty,
        expanded: popupOpen && anchorEl,
        popupOpen,
        focused: focused || focusedTag !== -1,
        anchorEl,
        setAnchorEl,
        focusedTag,
        groupedOptions,
    };
}
