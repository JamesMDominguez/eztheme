'use client';
/**
 * Autocomplete: a text field that offers a list of options under it as you
 * type, as MUI's Autocomplete drew and drove it (the field with its clear and
 * open buttons, Chip tags for `multiple`, a list in a paper under the field
 * as wide as it). The state and keyboard are useAutocomplete's.
 *
 * ARIA, as MUI's: the input is `role="combobox"` with `aria-expanded`,
 * `aria-controls` the list and `aria-activedescendant` the highlighted
 * option; the list is `role="listbox"` and each option `role="option"` with
 * `aria-selected`. Focus never leaves the input.
 *
 * The list is not a Popover or a Menu: those take focus, and here it has to
 * stay in the input. It is a Paper in a portal at z-index 1300, centred under
 * the field (over it when there is no room below) and as wide as the field,
 * kept inside the window. A scoped theme's tokens (TokenScope) reach it.
 *
 * Classes: `ez-autocomplete` (root; `-focused`, `-expanded`, `-full-width`,
 * `-has-popup-icon`, `-has-clear-icon`), `ez-autocomplete-input-root`,
 * `-input`, `-tag`, `-end-adornment`, `-clear-indicator`,
 * `-popup-indicator` (`-open`), `-popper`, `-paper`, `-listbox`, `-no-options`,
 * `-option`. The highlighted option carries `data-focused` (and
 * `data-focus-visible` from the keyboard); the chosen one `aria-selected`.
 *
 * MUI → kit:
 * - `renderInput(params)`: `<TextField {...params} />` as before. `params`
 *   holds what MUI's did, under the kit TextField's names: `id`, `disabled`,
 *   `fullWidth`, `size`, `inputProps` (the combobox attributes and handlers,
 *   with the input's class), plus `inputRef`; `InputProps.ref` →
 *   `inputRootRef`; `InputProps.className` → `inputRootClassName`;
 *   `InputProps.onClick` → `onClick`; `InputProps.startAdornment` (the tags)
 *   and `.endAdornment` (the buttons) → `startContent` and `endContent`,
 *   which the TextField places unwrapped. A caller's own `startAdornment`
 *   (a search icon) goes beside them. `InputLabelProps` has no counterpart:
 *   the TextField labels its input from `id`. `hiddenLabel` is not a prop of
 *   the kit TextField; it has no effect on its outlined field.
 * - `renderTags(value, getTagProps)` and `renderOption(props, option, state)`
 *   are MUI's, as is `getTagProps({ index })` (key, className, disabled,
 *   `data-tag-index`, tabIndex, onDelete).
 * - `slotProps.paper.sx` → `paperClassName`. `sx` → className.
 *
 * Props: options, value, inputValue, onInputChange, onChange, getOptionLabel,
 * isOptionEqualToValue, filterOptions, multiple, freeSolo, forcePopupIcon,
 * fullWidth, size, blurOnSelect, clearOnEscape, noOptionsText, renderInput,
 * renderOption, renderTags, paperClassName, className. Not ported: `groupBy`
 * / `renderGroup`, `loading` / `loadingText`, `limitTags`, `ChipProps`,
 * `disablePortal`, `disabled`, `readOnly`, `disableClearable`,
 * `disableCloseOnSelect`, `autoHighlight`, `autoSelect`, `openOnFocus`,
 * `open` / `onOpen` / `onClose`, `filterSelectedOptions`,
 * `getOptionDisabled`, the `*Text` labels (English: "Clear", "Open",
 * "Close"), the `*Component` / `slots` overrides, and the standard and
 * filled field (it draws for the outlined TextField). A freeSolo list with
 * nothing to show draws no paper (MUI drew an empty one).
 */
import * as React from 'react';
import { createPortal } from 'react-dom';
import { Chip } from './Chip';
import { cx } from './cx';
import ArrowDropDownIcon from './icons/ArrowDropDown';
import CloseIcon from './icons/Close';
import { IconButton } from './IconButton';
import { useMounted } from './overlay';
import { Paper } from './Paper';
import { useScopeStyle } from './TokenScope';
import useAutocomplete, { createFilterOptions, type AutocompleteChangeReason, type AutocompleteInputChangeReason, type FilterOptionsState } from './useAutocomplete';
import styles from './Autocomplete.module.css';

export { createFilterOptions };
export type { AutocompleteChangeReason, AutocompleteInputChangeReason, FilterOptionsState };

/** What `renderInput` receives: spread it onto a TextField. */
export interface AutocompleteRenderInputParams {
    id: string;
    disabled: boolean;
    fullWidth: boolean;
    size: 'small' | undefined;
    inputRef: React.Ref<HTMLInputElement>;
    inputRootRef: React.Ref<HTMLDivElement>;
    inputRootClassName: string;
    startContent: React.ReactNode;
    endContent: React.ReactNode;
    onClick: React.MouseEventHandler<HTMLDivElement>;
    inputProps: Record<string, any>;
}

export type AutocompleteGetTagProps = (params: { index: number }) => {
    key: number;
    className: string;
    disabled: boolean;
    'data-tag-index': number;
    tabIndex: number;
    onDelete: (event: React.SyntheticEvent) => void;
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
    onInputChange?: (event: React.SyntheticEvent | null, value: string, reason: AutocompleteInputChangeReason) => void;
    onChange?: (event: React.SyntheticEvent, value: any, reason: AutocompleteChangeReason, details?: { option: T }) => void;
    getOptionLabel?: (option: any) => string;
    isOptionEqualToValue?: (option: T, value: any) => boolean;
    filterOptions?: (options: T[], state: FilterOptionsState<T>) => T[];
    multiple?: boolean;
    freeSolo?: boolean;
    forcePopupIcon?: true | false | 'auto';
    fullWidth?: boolean;
    size?: 'small' | 'medium';
    blurOnSelect?: 'touch' | 'mouse' | boolean;
    clearOnEscape?: boolean;
    noOptionsText?: React.ReactNode;
    renderInput: (params: AutocompleteRenderInputParams) => React.ReactNode;
    renderOption?: (props: React.HTMLAttributes<HTMLLIElement> & { key: any }, option: T, state: AutocompleteRenderOptionState) => React.ReactNode;
    renderTags?: (value: T[], getTagProps: AutocompleteGetTagProps) => React.ReactNode;
    paperClassName?: string;
    className?: string;
    style?: React.CSSProperties;
    [dataOrAria: `data-${string}` | `aria-${string}`]: any;
}

/** The list's layer: a fixed box under the anchor (over it when there is no room below), as wide as it, inside the window. */
function Popup({ anchorEl, open, children }: { anchorEl: HTMLElement; open: boolean; children: React.ReactNode }) {
    const mounted = useMounted();
    const scope = useScopeStyle();
    const box = React.useRef<HTMLDivElement | null>(null);
    const place = React.useCallback(() => {
        const el = box.current;
        if (!el) return;
        const a = anchorEl.getBoundingClientRect();
        const win = el.ownerDocument.defaultView || window;
        el.style.width = `${anchorEl.clientWidth}px`;
        const { offsetWidth: w, offsetHeight: h } = el;
        let top = a.bottom;
        if (top + h > win.innerHeight && a.top > win.innerHeight - a.bottom) top = a.top - h;
        // Centred under it, as Popper's default placement is (the paper is its clientWidth, so a bordered field is offset by its border).
        const left = Math.min(Math.max(a.left + a.width / 2 - w / 2, 0), Math.max(0, win.innerWidth - w));
        el.style.top = `${Math.round(top)}px`;
        el.style.left = `${Math.round(left)}px`;
    }, [anchorEl]);
    // Placed after every render while open, as the list grows and shrinks with what is typed.
    React.useLayoutEffect(() => { if (open && mounted) place(); });
    React.useEffect(() => {
        if (!open) return undefined;
        window.addEventListener('resize', place);
        window.addEventListener('scroll', place, true);
        return () => { window.removeEventListener('resize', place); window.removeEventListener('scroll', place, true); };
    }, [open, place]);
    if (!open || !mounted) return null;
    return createPortal(
        <div ref={box} role="presentation" className={cx('ez-autocomplete-popper', styles.popper)} style={{ position: 'fixed', top: 0, left: 0, ...scope }} data-ez-overlay="">
            {children}
        </div>,
        anchorEl.ownerDocument.body,
    );
}

export const Autocomplete = React.forwardRef<HTMLDivElement, AutocompleteProps<any>>(function Autocomplete(props, ref) {
    const {
        blurOnSelect, className, clearOnEscape, filterOptions, forcePopupIcon = 'auto', freeSolo = false, fullWidth = false, getOptionLabel: getOptionLabelProp,
        inputValue: inputValueProp, isOptionEqualToValue, multiple = false, noOptionsText = 'No options', onChange, onInputChange, options, paperClassName,
        renderInput, renderOption: renderOptionProp, renderTags, size = 'medium', style, value: valueProp, ...other
    } = props;
    const {
        getRootProps, getInputProps, getPopupIndicatorProps, getClearProps, getTagProps, getListboxProps, getOptionProps,
        value, dirty, expanded, popupOpen, focused, focusedTag, anchorEl, setAnchorEl, inputValue, filteredOptions, pressField,
    } = useAutocomplete({
        blurOnSelect, clearOnEscape, filterOptions, freeSolo, getOptionLabel: getOptionLabelProp, inputValue: inputValueProp,
        isOptionEqualToValue, multiple, onChange, onInputChange, options, value: valueProp,
    });

    const hasClearIcon = dirty;
    const hasPopupIcon = (!freeSolo || forcePopupIcon === true) && forcePopupIcon !== false;
    const getOptionLabel = getOptionLabelProp || ((option: any) => option?.label ?? option);
    const inputFocused = focusedTag === -1;

    let startContent: React.ReactNode;
    if (multiple && value.length > 0) {
        const tagProps: AutocompleteGetTagProps = (params) => ({ className: cx('ez-autocomplete-tag', styles.tag), disabled: false, ...getTagProps(params) });
        if (renderTags) {
            startContent = renderTags(value, tagProps);
        } else {
            startContent = value.map((option: any, index: number) => {
                const { key, ...tag } = tagProps({ index });
                return <Chip key={key} label={getOptionLabel(option)} size={size} {...tag} />;
            });
        }
    }

    const renderOption = renderOptionProp || ((optionProps: any, option: any) => {
        const { key, ...rest } = optionProps;
        return <li key={key} {...rest}>{getOptionLabel(option)}</li>;
    });

    const { ref: inputRef, ...inputProps } = getInputProps();
    const { ref: listboxRef, ...listboxProps } = getListboxProps();
    const popupIndicator = getPopupIndicatorProps();
    const noOptions = filteredOptions.length === 0 && !freeSolo;
    const popupLabel = popupOpen ? 'Close' : 'Open';

    return (
        <>
            <div
                ref={ref}
                className={cx(
                    'ez-autocomplete',
                    styles.root,
                    expanded && 'ez-autocomplete-expanded',
                    focused && cx('ez-autocomplete-focused', styles.focused),
                    fullWidth && cx('ez-autocomplete-full-width', styles.fullWidth),
                    hasClearIcon && cx('ez-autocomplete-has-clear-icon', styles.hasClearIcon),
                    hasPopupIcon && cx('ez-autocomplete-has-popup-icon', styles.hasPopupIcon),
                    size === 'small' && styles.small,
                    multiple && styles.multiple,
                    inputFocused && styles.inputFocused,
                    className,
                )}
                style={style}
                {...getRootProps(other)}
            >
                {renderInput({
                    id: inputProps.id,
                    disabled: false,
                    fullWidth: true,
                    size: size === 'small' ? 'small' : undefined,
                    inputRef,
                    inputRootRef: setAnchorEl,
                    inputRootClassName: cx('ez-autocomplete-input-root', styles.inputRoot),
                    startContent,
                    endContent: hasClearIcon || hasPopupIcon ? (
                        <div className={cx('ez-autocomplete-end-adornment', styles.endAdornment)}>
                            {hasClearIcon ? (
                                <IconButton {...getClearProps()} aria-label="Clear" title="Clear" className={cx('ez-autocomplete-clear-indicator', styles.clearIndicator)}>
                                    <CloseIcon fontSize="small" />
                                </IconButton>
                            ) : null}
                            {hasPopupIcon ? (
                                <IconButton
                                    {...popupIndicator}
                                    aria-label={popupLabel}
                                    title={popupLabel}
                                    className={cx('ez-autocomplete-popup-indicator', styles.popupIndicator, popupOpen && cx('ez-autocomplete-popup-indicator-open', styles.popupIndicatorOpen))}
                                >
                                    <ArrowDropDownIcon />
                                </IconButton>
                            ) : null}
                        </div>
                    ) : undefined,
                    // A press on the field's own box (its padding), not on a tag, a button or the input.
                    onClick: (event) => { if (event.target === anchorEl || event.target === event.currentTarget) pressField(); },
                    inputProps: { className: cx('ez-autocomplete-input', styles.input), ...inputProps },
                })}
            </div>
            {anchorEl ? (
                <Popup anchorEl={anchorEl} open={popupOpen && !(freeSolo && filteredOptions.length === 0)}>
                    <Paper className={cx('ez-autocomplete-paper', styles.paper, paperClassName)}>
                        {noOptions ? (
                            // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- keeps the input focused while the text is pressed
                            <div className={cx('ez-autocomplete-no-options', styles.noOptions)} role="presentation" onMouseDown={(event) => event.preventDefault()}>
                                {noOptionsText}
                            </div>
                        ) : null}
                        {filteredOptions.length > 0 ? (
                            <ul {...listboxProps} ref={listboxRef as React.Ref<HTMLUListElement>} className={cx('ez-autocomplete-listbox', styles.listbox)}>
                                {filteredOptions.map((option, index) => {
                                    const optionProps = getOptionProps({ option, index });
                                    return renderOption(
                                        { ...optionProps, className: cx('ez-autocomplete-option', styles.option) } as any,
                                        option,
                                        { selected: optionProps['aria-selected'], index, inputValue },
                                    );
                                })}
                            </ul>
                        ) : null}
                    </Paper>
                </Popup>
            ) : null}
        </>
    );
});

export default Autocomplete;
