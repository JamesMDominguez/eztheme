'use client';
/**
 * useAutocomplete: the combobox state behind Autocomplete — the value and the
 * text in the input, the open list, filtering, the highlighted option, the
 * keyboard and the tags of a `multiple` one — with a prop getter for each
 * part. It does what MUI's useAutocomplete did (5.18, MIT), so a call site
 * moved onto the kit behaves as it did.
 *
 * Focus stays in the input the whole time; the highlighted option is the
 * input's `aria-activedescendant`, set on the DOM directly (as MUI's was, so
 * a render never moves it) together with `data-focused` and, from the
 * keyboard, `data-focus-visible` on the option. That is why Menu's roving
 * `useListKeys` (which moves DOM focus between items) does not fit here: the
 * arrow keys, Home / End and the page keys move the highlight instead.
 *
 * Keyboard: ArrowDown / ArrowUp open the list and move the highlight (wrapping),
 * Home / End jump to the first / last option, PageUp / PageDown move by five,
 * Enter chooses the highlighted option (or, freeSolo, what was typed), Escape
 * closes the list (or, `clearOnEscape`, clears), typing filters, Backspace in
 * an empty `multiple` input removes the last tag (Delete the focused one),
 * ArrowLeft / ArrowRight in an empty one move between the tags.
 *
 * Options: options, value, inputValue, onInputChange, onChange,
 * getOptionLabel, isOptionEqualToValue, filterOptions, multiple, freeSolo,
 * blurOnSelect, clearOnEscape. Not ported (no caller passes them):
 * `autoComplete`, `autoHighlight`, `autoSelect`, `disableClearable`,
 * `disableCloseOnSelect`, `disabled`, `disabledItemsFocusable`,
 * `disableListWrap`, `filterSelectedOptions`, `getOptionDisabled`,
 * `getOptionKey`, `groupBy`, `includeInputInList`, `open` / `onOpen` /
 * `onClose`, `onHighlightChange`, `openOnFocus`, `readOnly`, `defaultValue`.
 */
import * as React from 'react';

export type AutocompleteChangeReason = 'createOption' | 'selectOption' | 'removeOption' | 'clear' | 'blur';
export type AutocompleteInputChangeReason = 'input' | 'reset' | 'clear';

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

const stripDiacritics = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');

/** MUI's createFilterOptions: the default filter (a case- and accent-blind substring match on the label). */
export function createFilterOptions<T>(config: CreateFilterOptionsConfig<T> = {}) {
    const { ignoreAccents = true, ignoreCase = true, limit, matchFrom = 'any', stringify, trim = false } = config;
    return (options: T[], { inputValue, getOptionLabel }: FilterOptionsState<T>): T[] => {
        let input = trim ? inputValue.trim() : inputValue;
        if (ignoreCase) input = input.toLowerCase();
        if (ignoreAccents) input = stripDiacritics(input);
        const filtered = !input ? options : options.filter((option) => {
            let candidate = (stringify || getOptionLabel)(option);
            if (ignoreCase) candidate = candidate.toLowerCase();
            if (ignoreAccents) candidate = stripDiacritics(candidate);
            return matchFrom === 'start' ? candidate.indexOf(input) === 0 : candidate.indexOf(input) > -1;
        });
        return typeof limit === 'number' ? filtered.slice(0, limit) : filtered;
    };
}

const defaultFilterOptions = createFilterOptions<any>();
const PAGE = 5;
const NONE: any[] = [];

function indexWhere<T>(array: T[], test: (item: T) => boolean) {
    for (let i = 0; i < array.length; i += 1) if (test(array[i])) return i;
    return -1;
}

/** A value that is the prop's when one is given, else its own state: MUI's useControlled. */
function useControlled<T>(controlled: T | undefined, initial: T): [T, (next: T) => void] {
    const isControlled = React.useRef(controlled !== undefined).current;
    const [state, setState] = React.useState<T>(initial);
    return [isControlled ? (controlled as T) : state, React.useCallback((next: T) => { if (!isControlled) setState(next); }, [isControlled])];
}

/** A function that is always the latest one, with a stable identity. */
function useEvent<A extends any[], R>(fn: (...args: A) => R): (...args: A) => R {
    const ref = React.useRef(fn);
    React.useLayoutEffect(() => { ref.current = fn; });
    return React.useCallback((...args: A) => ref.current(...args), []);
}

export interface UseAutocompleteProps<T> {
    options: ReadonlyArray<T>;
    value?: any;
    inputValue?: string;
    onInputChange?: (event: React.SyntheticEvent | null, value: string, reason: AutocompleteInputChangeReason) => void;
    onChange?: (event: React.SyntheticEvent, value: any, reason: AutocompleteChangeReason, details?: { option: T }) => void;
    getOptionLabel?: (option: any) => string;
    isOptionEqualToValue?: (option: T, value: any) => boolean;
    filterOptions?: (options: T[], state: FilterOptionsState<T>) => T[];
    multiple?: boolean;
    freeSolo?: boolean;
    blurOnSelect?: 'touch' | 'mouse' | boolean;
    clearOnEscape?: boolean;
}

export default function useAutocomplete<T = any>(props: UseAutocompleteProps<T>) {
    const {
        blurOnSelect = false,
        clearOnEscape = false,
        filterOptions = defaultFilterOptions,
        freeSolo = false,
        getOptionLabel: getOptionLabelProp = (option: any) => option?.label ?? option,
        inputValue: inputValueProp,
        isOptionEqualToValue = (option: any, value: any) => option === value,
        multiple = false,
        onChange,
        onInputChange,
        options,
        value: valueProp,
    } = props;
    const clearOnBlur = !freeSolo;
    const handleHomeEndKeys = !freeSolo;
    const selectOnFocus = !freeSolo;

    const id = React.useId().replace(/:/g, '');
    const getOptionLabel = (option: any): string => {
        const label = getOptionLabelProp(option);
        return typeof label === 'string' ? label : String(label);
    };

    const ignoreFocus = React.useRef(false);
    const firstFocus = React.useRef(true);
    const inputRef = React.useRef<HTMLInputElement | null>(null);
    const listboxRef = React.useRef<HTMLElement | null>(null);
    const [anchorEl, setAnchorEl] = React.useState<HTMLElement | null>(null);
    const [focusedTag, setFocusedTag] = React.useState(-1);
    const highlighted = React.useRef(-1);

    const [value, setValue] = useControlled<any>(valueProp, multiple ? NONE : null);
    const [inputValue, setInputValue] = useControlled<string>(inputValueProp, '');
    const [focused, setFocused] = React.useState(false);
    const [open, setOpen] = React.useState(false);
    const [inputPristine, setInputPristine] = React.useState(true);

    const resetInputValue = (event: React.SyntheticEvent | null, newValue: any) => {
        // Keep what was typed when nothing was chosen and the field isn't cleared on blur.
        const selected = multiple ? value.length < newValue.length : newValue !== null;
        if (!selected && !clearOnBlur) return;
        let next = '';
        if (!multiple && newValue != null) next = getOptionLabel(newValue);
        if (inputValue === next) return;
        setInputValue(next);
        onInputChange?.(event, next, 'reset');
    };

    const inputValueIsSelectedValue = !multiple && value != null && inputValue === getOptionLabel(value);
    const filteredOptions: T[] = open
        ? filterOptions(options.slice() as T[], {
            // Show every option while the input just holds the chosen one's label.
            inputValue: inputValueIsSelectedValue && inputPristine ? '' : inputValue,
            getOptionLabel,
        })
        : [];

    const previous = React.useRef<{ filteredOptions: T[]; value: any; inputValue: string } | null>(null);
    React.useEffect(() => { previous.current = { filteredOptions, value, inputValue }; });
    const prev = previous.current;

    // The input follows the value when it changes from outside (or on mount), not while typing.
    const lastValue = React.useRef(value);
    React.useEffect(() => {
        const changed = value !== lastValue.current;
        lastValue.current = value;
        if (focused && !changed) return;
        if (freeSolo && !changed) return;
        resetInputValue(null, value);
        // eslint-disable-next-line react-hooks/exhaustive-deps -- as MUI's: when the value or focus changes
    }, [value, focused]);

    const listboxAvailable = open && filteredOptions.length > 0;

    const focusTag = useEvent((tag: number) => {
        if (tag === -1) inputRef.current?.focus();
        else (anchorEl?.querySelector(`[data-tag-index="${tag}"]`) as HTMLElement | null)?.focus();
    });
    React.useEffect(() => {
        if (multiple && focusedTag > value.length - 1) { setFocusedTag(-1); focusTag(-1); }
    }, [value, multiple, focusedTag, focusTag]);

    /** The nearest option from `index` (wrapping) that can be highlighted, or -1. */
    function validOptionIndex(index: number, direction: 'next' | 'previous') {
        if (!listboxRef.current || index < 0 || index >= filteredOptions.length) return -1;
        let next = index;
        for (;;) {
            const option = listboxRef.current.querySelector(`[data-option-index="${next}"]`) as HTMLElement | null;
            if (option && option.hasAttribute('tabindex') && option.getAttribute('aria-disabled') !== 'true') return next;
            next = direction === 'next' ? (next + 1) % filteredOptions.length : (next - 1 + filteredOptions.length) % filteredOptions.length;
            if (next === index) return -1;
        }
    }

    const setHighlightedIndex = useEvent(({ index, reason = 'auto' }: { index: number; reason?: string }) => {
        highlighted.current = index;
        if (index === -1) inputRef.current?.removeAttribute('aria-activedescendant');
        else inputRef.current?.setAttribute('aria-activedescendant', `${id}-option-${index}`);
        const listbox = listboxRef.current;
        if (!listbox) return;
        const before = listbox.querySelector('[role="option"][data-focused]');
        before?.removeAttribute('data-focused');
        before?.removeAttribute('data-focus-visible');
        if (index === -1) { listbox.scrollTop = 0; return; }
        const option = listbox.querySelector(`[data-option-index="${index}"]`) as HTMLElement | null;
        if (!option) return;
        option.setAttribute('data-focused', '');
        if (reason === 'keyboard') option.setAttribute('data-focus-visible', '');
        // Keep the highlighted option in view, from the keyboard only (a mouse or touch already sees it).
        if (listbox.scrollHeight > listbox.clientHeight && reason !== 'mouse' && reason !== 'touch') {
            const bottom = listbox.clientHeight + listbox.scrollTop;
            const optionBottom = option.offsetTop + option.offsetHeight;
            if (optionBottom > bottom) listbox.scrollTop = optionBottom - listbox.clientHeight;
            else if (option.offsetTop < listbox.scrollTop) listbox.scrollTop = option.offsetTop;
        }
    });

    const changeHighlightedIndex = useEvent(({ diff, direction = 'next', reason = 'auto' }: { diff: number | 'reset' | 'start' | 'end'; direction?: 'next' | 'previous'; reason?: string }) => {
        if (!open) return;
        const max = filteredOptions.length - 1;
        let next: number;
        if (diff === 'reset') next = -1;
        else if (diff === 'start') next = 0;
        else if (diff === 'end') next = max;
        else {
            next = highlighted.current + diff;
            if (next < 0) next = Math.abs(diff) > 1 ? 0 : max;
            else if (next > max) next = Math.abs(diff) > 1 ? max : 0;
        }
        setHighlightedIndex({ index: validOptionIndex(next, direction), reason });
    });

    /** Where the option that was highlighted now is, when only the filtered list changed under it. */
    const previousHighlightedIndex = () => {
        const sameLabel = (a: any, b: any) => (a ? getOptionLabel(a) : '') === (b ? getOptionLabel(b) : '');
        if (
            highlighted.current !== -1 && prev
            && prev.filteredOptions.length !== filteredOptions.length
            && prev.inputValue === inputValue
            && (multiple
                ? value.length === prev.value.length && prev.value.every((v: any, i: number) => getOptionLabel(value[i]) === getOptionLabel(v))
                : sameLabel(prev.value, value))
        ) {
            const was = prev.filteredOptions[highlighted.current];
            if (was) return indexWhere(filteredOptions, (o) => getOptionLabel(o) === getOptionLabel(was));
        }
        return -1;
    };

    // Don't sync the highlight with the value when multiple.
    const syncValue = multiple ? false : value;
    const syncHighlightedIndex = React.useCallback(() => {
        if (!open) return;
        const moved = previousHighlightedIndex();
        if (moved !== -1) { highlighted.current = moved; return; }
        const item = multiple ? value[0] : value;
        if (filteredOptions.length === 0 || item == null) { changeHighlightedIndex({ diff: 'reset' }); return; }
        if (!listboxRef.current) return;
        const current = filteredOptions[highlighted.current];
        if (multiple && current && indexWhere(value, (v: any) => isOptionEqualToValue(current, v)) !== -1) return;
        const at = indexWhere(filteredOptions, (o) => isOptionEqualToValue(o, item));
        if (at === -1) changeHighlightedIndex({ diff: 'reset' });
        else setHighlightedIndex({ index: at });
        // eslint-disable-next-line react-hooks/exhaustive-deps -- as MUI's: only when the list switches between empty and not, or the value / text change
    }, [filteredOptions.length, syncValue, changeHighlightedIndex, setHighlightedIndex, open, inputValue, multiple]);

    const handleListboxRef = useEvent((node: HTMLElement | null) => {
        listboxRef.current = node;
        if (node) syncHighlightedIndex();
    });
    React.useEffect(() => { syncHighlightedIndex(); }, [syncHighlightedIndex]);

    const handleOpen = () => {
        if (open) return;
        setOpen(true);
        setInputPristine(true);
    };
    const handleClose = () => { if (open) setOpen(false); };

    const handleValue = (event: React.SyntheticEvent, newValue: any, reason: AutocompleteChangeReason, details?: { option: T }) => {
        if (multiple) {
            if (value.length === newValue.length && value.every((v: any, i: number) => v === newValue[i])) return;
        } else if (value === newValue) return;
        onChange?.(event, newValue, reason, details);
        setValue(newValue);
    };

    const isTouch = React.useRef(false);
    const selectNewValue = (event: any, option: any, reasonProp: AutocompleteChangeReason = 'selectOption', origin = 'options') => {
        let reason = reasonProp;
        let newValue = option;
        if (multiple) {
            newValue = Array.isArray(value) ? value.slice() : [];
            const at = indexWhere(newValue, (v) => isOptionEqualToValue(option, v));
            if (at === -1) newValue.push(option);
            else if (origin !== 'freeSolo') { newValue.splice(at, 1); reason = 'removeOption'; }
        }
        resetInputValue(event, newValue);
        handleValue(event, newValue, reason, { option });
        if (!event || (!event.ctrlKey && !event.metaKey)) handleClose();
        if (blurOnSelect === true || (blurOnSelect === 'touch' && isTouch.current) || (blurOnSelect === 'mouse' && !isTouch.current)) inputRef.current?.blur();
    };

    function validTagIndex(index: number, direction: 'next' | 'previous') {
        if (index === -1) return -1;
        let next = index;
        for (;;) {
            if ((direction === 'next' && next === value.length) || (direction === 'previous' && next === -1)) return -1;
            const tag = anchorEl?.querySelector(`[data-tag-index="${next}"]`) as HTMLElement | null;
            if (!tag || !tag.hasAttribute('tabindex') || tag.getAttribute('aria-disabled') === 'true') next += direction === 'next' ? 1 : -1;
            else return next;
        }
    }
    const handleFocusTag = (direction: 'next' | 'previous') => {
        if (!multiple) return;
        if (inputValue === '') handleClose();
        let tag = focusedTag;
        if (focusedTag === -1) {
            if (inputValue === '' && direction === 'previous') tag = value.length - 1;
        } else {
            tag += direction === 'next' ? 1 : -1;
            if (tag < 0) tag = 0;
            if (tag === value.length) tag = -1;
        }
        tag = validTagIndex(tag, direction);
        setFocusedTag(tag);
        focusTag(tag);
    };

    const handleClear = (event: React.SyntheticEvent) => {
        ignoreFocus.current = true;
        setInputValue('');
        onInputChange?.(event, '', 'clear');
        handleValue(event, multiple ? [] : null, 'clear');
    };

    const removeTag = (event: React.SyntheticEvent, index: number) => {
        const next = value.slice();
        next.splice(index, 1);
        handleValue(event, next, 'removeOption', { option: value[index] });
    };

    const handleKeyDown = (other: Record<string, any>) => (event: React.KeyboardEvent<HTMLElement>) => {
        other.onKeyDown?.(event);
        if (focusedTag !== -1 && event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') { setFocusedTag(-1); focusTag(-1); }
        // Wait until an IME has settled.
        if (event.nativeEvent.isComposing || (event as any).which === 229) return;
        const nav = (diff: number | 'start' | 'end', direction: 'next' | 'previous') => {
            event.preventDefault();
            changeHighlightedIndex({ diff, direction, reason: 'keyboard' });
        };
        switch (event.key) {
        case 'Home': if (open && handleHomeEndKeys) nav('start', 'next'); break;
        case 'End': if (open && handleHomeEndKeys) nav('end', 'previous'); break;
        case 'PageUp': nav(-PAGE, 'previous'); handleOpen(); break;
        case 'PageDown': nav(PAGE, 'next'); handleOpen(); break;
        case 'ArrowDown': nav(1, 'next'); handleOpen(); break;
        case 'ArrowUp': nav(-1, 'previous'); handleOpen(); break;
        case 'ArrowLeft': handleFocusTag('previous'); break;
        case 'ArrowRight': handleFocusTag('next'); break;
        case 'Enter':
            if (highlighted.current !== -1 && open) {
                // Don't submit a form around it: the person is still filling it in.
                event.preventDefault();
                selectNewValue(event, filteredOptions[highlighted.current], 'selectOption');
            } else if (freeSolo && inputValue !== '' && !inputValueIsSelectedValue) {
                if (multiple) event.preventDefault();
                selectNewValue(event, inputValue, 'createOption', 'freeSolo');
            }
            break;
        case 'Escape':
            if (open) {
                event.preventDefault();
                // Not the Dialog's too: it closes on the next Escape.
                event.stopPropagation();
                handleClose();
            } else if (clearOnEscape && (inputValue !== '' || (multiple && value.length > 0))) {
                event.preventDefault();
                event.stopPropagation();
                handleClear(event);
            }
            break;
        case 'Backspace':
            // Remove the tag to the left of the caret.
            if (multiple && inputValue === '' && value.length > 0) removeTag(event, focusedTag === -1 ? value.length - 1 : focusedTag);
            break;
        case 'Delete':
            if (multiple && inputValue === '' && value.length > 0 && focusedTag !== -1) removeTag(event, focusedTag);
            break;
        default:
        }
    };

    const handleBlur = (event: React.FocusEvent) => {
        // Using the list's scrollbar blurs the input: put focus back.
        if (listboxRef.current !== null && listboxRef.current.parentElement?.contains(document.activeElement)) { inputRef.current?.focus(); return; }
        setFocused(false);
        firstFocus.current = true;
        ignoreFocus.current = false;
        if (clearOnBlur) resetInputValue(event, value);
        handleClose();
    };

    const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const next = event.target.value;
        if (inputValue !== next) {
            setInputValue(next);
            setInputPristine(false);
            onInputChange?.(event, next, 'input');
        }
        if (next === '') {
            if (!multiple) handleValue(event, null, 'clear');
        } else handleOpen();
    };

    const optionIndex = (event: { currentTarget: Element }) => Number(event.currentTarget.getAttribute('data-option-index'));

    const handlePopupIndicator = () => { if (open) handleClose(); else handleOpen(); };

    const pressField = () => { if (inputValue === '' || !open) handlePopupIndicator(); };

    let dirty = freeSolo && inputValue.length > 0;
    dirty = dirty || (multiple ? value.length > 0 : value !== null);

    return {
        getRootProps: (other: Record<string, any> = {}) => ({
            'aria-owns': listboxAvailable ? `${id}-listbox` : undefined,
            ...other,
            onKeyDown: handleKeyDown(other),
            // Keep the input focused while the field is pressed anywhere but the input itself.
            onMouseDown: (event: React.MouseEvent<HTMLElement>) => {
                if (!event.currentTarget.contains(event.target as Node)) return;
                if ((event.target as HTMLElement).getAttribute('id') !== id) event.preventDefault();
            },
            onClick: (event: React.MouseEvent<HTMLElement>) => {
                if (!event.currentTarget.contains(event.target as Node)) return;
                const input = inputRef.current as HTMLInputElement;
                input.focus();
                if (selectOnFocus && firstFocus.current && (input.selectionEnd as number) - (input.selectionStart as number) === 0) input.select();
                firstFocus.current = false;
            },
        }),
        getInputLabelProps: () => ({ id: `${id}-label`, htmlFor: id }),
        getInputProps: () => ({
            id,
            value: inputValue,
            onBlur: handleBlur,
            onFocus: () => setFocused(true),
            onChange: handleInputChange,
            // A press on the input toggles the list when it is empty or closed.
            onMouseDown: pressField,
            // While open this is set on the DOM directly, so a render doesn't override it.
            'aria-activedescendant': open ? '' : null,
            'aria-autocomplete': 'list' as const,
            'aria-controls': listboxAvailable ? `${id}-listbox` : undefined,
            'aria-expanded': listboxAvailable,
            autoComplete: 'off',
            ref: inputRef,
            autoCapitalize: 'none',
            spellCheck: false,
            role: 'combobox',
        }),
        getClearProps: () => ({ tabIndex: -1, type: 'button' as const, onClick: handleClear }),
        getPopupIndicatorProps: () => ({ tabIndex: -1, type: 'button' as const, onClick: handlePopupIndicator }),
        getTagProps: ({ index }: { index: number }) => ({
            key: index,
            'data-tag-index': index,
            tabIndex: -1,
            onDelete: (event: React.SyntheticEvent) => removeTag(event, index),
        }),
        getListboxProps: () => ({
            role: 'listbox',
            id: `${id}-listbox`,
            'aria-labelledby': `${id}-label`,
            ref: handleListboxRef,
            // Pressing the list must not blur the input.
            onMouseDown: (event: React.MouseEvent) => event.preventDefault(),
        }),
        getOptionProps: ({ index, option }: { index: number; option: T }) => {
            const selected = (multiple ? value : [value]).some((v: any) => v != null && isOptionEqualToValue(option, v));
            return {
                key: getOptionLabel(option),
                tabIndex: -1,
                role: 'option',
                id: `${id}-option-${index}`,
                onMouseMove: (event: React.MouseEvent<HTMLElement>) => {
                    const at = optionIndex(event);
                    if (highlighted.current !== at) setHighlightedIndex({ index: at, reason: 'mouse' });
                },
                onClick: (event: React.MouseEvent<HTMLElement>) => {
                    selectNewValue(event, filteredOptions[optionIndex(event)], 'selectOption');
                    isTouch.current = false;
                },
                onTouchStart: (event: React.TouchEvent<HTMLElement>) => {
                    setHighlightedIndex({ index: optionIndex(event), reason: 'touch' });
                    isTouch.current = true;
                },
                'data-option-index': index,
                'aria-disabled': false,
                'aria-selected': selected,
            };
        },
        id,
        inputValue,
        value,
        dirty,
        popupOpen: open,
        expanded: open && Boolean(anchorEl),
        focused: focused || focusedTag !== -1,
        anchorEl,
        setAnchorEl,
        focusedTag,
        filteredOptions,
        /** A click on the field's own box (not on a tag or button): what pressing the input does. */
        pressField,
    };
}
