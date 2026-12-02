'use client';
/**
 * Select: a field that opens a list of options, as MUI's Select drew it (the
 * outlined or standard field, the drop-down arrow that turns when open, the
 * list under the field at least as wide as it), with MenuItem children as the
 * options.
 *
 * Keyboard, as MUI's: Space, Enter, ArrowDown or ArrowUp on the field opens
 * the list with the chosen option focused; in the list ArrowDown / ArrowUp
 * move (without wrapping), Home / End jump, typing jumps to the option that
 * starts with it, Enter or Space chooses; Escape, Tab or a click outside
 * closes it, and focus returns to the field.
 *
 * `onChange` gets an event whose `target` is `{ value, name }`, as MUI's
 * clone was, so `(e) => set(e.target.value)` keeps working.
 *
 * Classes: `ez-select` (the field, with `ez-input` / `ez-input-outlined` or
 * `ez-input-standard`), `ez-select-display`, `ez-select-icon`, and the menu's.
 * MUI → kit: `MenuProps={{ PaperProps: { sx } }}` → `menuProps.paperClassName`;
 * `MenuProps.anchorOrigin/transformOrigin` → `menuProps`; `inputProps.aria-*`
 * → the same props on Select; `sx` → className.
 */
import * as React from 'react';
import ArrowDropDownIcon from './icons/ArrowDropDown';
import { cx } from './cx';
import { MenuSurface, type MenuSurfaceProps } from './Menu';
import type { Origin } from './overlay';
import styles from './Input.module.css';

export interface SelectChangeEvent<T = unknown> extends Omit<Event, 'target'> {
    target: { value: T; name?: string };
}

export interface SelectMenuProps {
    paperClassName?: string;
    paperStyle?: React.CSSProperties;
    listClassName?: string;
    anchorOrigin?: Origin;
    transformOrigin?: Origin;
    elevation?: MenuSurfaceProps['elevation'];
    disableScrollLock?: boolean;
}

export interface SelectProps<T = unknown> {
    value: T;
    onChange?: (event: SelectChangeEvent<T>, child?: React.ReactElement) => void;
    children?: React.ReactNode;
    variant?: 'outlined' | 'standard';
    size?: 'small' | 'medium';
    fullWidth?: boolean;
    /** Show renderValue (or the empty option's text) when the value is empty. */
    displayEmpty?: boolean;
    renderValue?: (value: T) => React.ReactNode;
    multiple?: boolean;
    disabled?: boolean;
    error?: boolean;
    disableUnderline?: boolean;
    name?: string;
    id?: string;
    autoFocus?: boolean;
    onOpen?: (event: React.SyntheticEvent) => void;
    onClose?: (event: React.SyntheticEvent | Event) => void;
    menuProps?: SelectMenuProps;
    className?: string;
    style?: React.CSSProperties;
    displayClassName?: string;
    'aria-label'?: string;
    'aria-labelledby'?: string;
    'aria-describedby'?: string;
    [data: `data-${string}`]: any;
}

const equal = (a: unknown, b: unknown) => (typeof b === 'object' && b !== null ? a === b : String(a) === String(b));
const isEmpty = (display: unknown) => display == null || (typeof display === 'string' && !display.trim());
const isFilled = (value: unknown) => value != null && !(Array.isArray(value) && value.length === 0) && value !== '';
const BOTTOM_CENTER: Origin = { vertical: 'bottom', horizontal: 'center' };
const TOP_CENTER: Origin = { vertical: 'top', horizontal: 'center' };

export function Select<T = unknown>(props: SelectProps<T>) {
    const {
        value, onChange, children, variant = 'outlined', size = 'medium', fullWidth = false, displayEmpty = false, renderValue,
        multiple = false, disabled = false, error = false, disableUnderline = false, name, id, autoFocus, onOpen, onClose,
        menuProps = {}, className, style, displayClassName, 'aria-label': ariaLabel, 'aria-labelledby': labelledBy,
        'aria-describedby': describedBy, ...rest
    } = props;
    const [open, setOpen] = React.useState(false);
    const [focused, setFocused] = React.useState(false);
    const rootRef = React.useRef<HTMLDivElement | null>(null);
    const [anchor, setAnchor] = React.useState<HTMLDivElement | null>(null);
    // The list is at least as wide as the field, measured as it opens (MUI's menuMinWidth).
    const [minWidth, setMinWidth] = React.useState<number | undefined>(undefined);
    const displayRef = React.useRef<HTMLDivElement | null>(null);
    const autoId = React.useId();
    const listboxId = `ez-select-list-${autoId.replace(/:/g, '')}`;
    const buttonId = id ?? (name ? `ez-select-${name}` : undefined);
    const outlined = variant === 'outlined';

    React.useEffect(() => { if (autoFocus) displayRef.current?.focus(); }, [autoFocus]);

    const items = React.Children.toArray(children).filter(React.isValidElement) as React.ReactElement<any>[];
    const isSelected = React.useCallback((v: unknown) => (multiple ? Array.isArray(value) && value.some((x) => equal(x, v)) : equal(value, v)), [multiple, value]);

    let display: React.ReactNode = null;
    let computeDisplay = false;
    if (isFilled(value) || displayEmpty) {
        if (renderValue) display = renderValue(value);
        else computeDisplay = true;
    }
    if (computeDisplay) {
        const chosen = items.filter((child) => child.props.value !== undefined && isSelected(child.props.value));
        display = multiple
            ? chosen.reduce<React.ReactNode[]>((out, child, i) => { out.push(child.props.children); if (i < chosen.length - 1) out.push(', '); return out; }, [])
            : chosen[0]?.props.children ?? null;
    }

    const openList = (event: React.SyntheticEvent) => {
        setAnchor(rootRef.current);
        setMinWidth(rootRef.current?.clientWidth);
        setOpen(true);
        onOpen?.(event);
    };
    const closeList = (event: React.SyntheticEvent | Event) => {
        setOpen(false);
        onClose?.(event);
    };

    const choose = React.useCallback((v: unknown, event: React.SyntheticEvent) => {
        let next: unknown;
        if (multiple) {
            const current = Array.isArray(value) ? value : [];
            const i = current.findIndex((x) => equal(x, v));
            next = i === -1 ? [...current, v] : current.filter((_, n) => n !== i);
        } else {
            next = v;
        }
        const child = items.find((c) => equal(c.props.value, v));
        if (!multiple) {
            setOpen(false);
            onClose?.(event);
        }
        if (onChange && (multiple || !equal(value, next))) {
            const native = event.nativeEvent || event;
            const Ctor = (native as Event).constructor as typeof Event;
            const cloned = new Ctor((native as Event).type, native as Event) as unknown as SelectChangeEvent<T>;
            Object.defineProperty(cloned, 'target', { writable: true, value: { value: next, name } });
            onChange(cloned, child);
        }
    }, [multiple, value, items, onChange, onClose, name]);

    const context = React.useMemo(() => ({ itemRole: 'option' as const, isSelected, choose }), [isSelected, choose]);

    const handleMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
        if (event.button !== 0 || disabled) return;
        event.preventDefault();
        displayRef.current?.focus();
        openList(event);
    };
    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (disabled) return;
        if ([' ', 'ArrowUp', 'ArrowDown', 'Enter'].includes(event.key)) {
            event.preventDefault();
            openList(event);
        }
    };

    return (
        <div
            ref={rootRef}
            className={cx(
                'ez-select',
                'ez-input',
                outlined ? 'ez-input-outlined' : 'ez-input-standard',
                styles.root,
                outlined ? styles.outlined : styles.standard,
                !outlined && !disableUnderline && styles.underline,
                size === 'small' && styles.small,
                fullWidth && styles.fullWidth,
                (focused || open) && styles.focused,
                (focused || open) && 'ez-focused',
                error && styles.error,
                error && 'ez-error',
                disabled && styles.disabled,
                disabled && 'ez-disabled',
                className,
            )}
            style={style}
            {...rest}
        >
            <div
                ref={displayRef}
                id={buttonId}
                role="combobox"
                tabIndex={disabled ? -1 : 0}
                aria-disabled={disabled ? 'true' : undefined}
                aria-expanded={open ? 'true' : 'false'}
                aria-haspopup="listbox"
                aria-label={ariaLabel}
                aria-labelledby={labelledBy}
                aria-describedby={describedBy}
                aria-controls={open ? listboxId : undefined}
                className={cx('ez-select-display', styles.input, styles.select, displayClassName)}
                onMouseDown={handleMouseDown}
                onKeyDown={handleKeyDown}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
            >
                {isEmpty(display) ? <span className="notranslate">{'​'}</span> : display}
            </div>
            <input
                aria-invalid={error}
                value={Array.isArray(value) ? value.join(',') : (value as any) ?? ''}
                name={name}
                aria-hidden
                tabIndex={-1}
                disabled={disabled}
                className={styles.nativeInput}
                onChange={() => undefined}
            />
            <ArrowDropDownIcon className={cx('ez-select-icon', styles.selectIcon, open && styles.selectIconOpen)} />
            {outlined ? (
                <fieldset aria-hidden className={cx('ez-input-outline', styles.outline)}>
                    <legend className={styles.legend}><span className="notranslate">{'​'}</span></legend>
                </fieldset>
            ) : null}
            <MenuSurface
                open={open}
                anchorEl={anchor}
                onClose={(event) => closeList(event)}
                anchorOrigin={menuProps.anchorOrigin ?? BOTTOM_CENTER}
                transformOrigin={menuProps.transformOrigin ?? TOP_CENTER}
                elevation={menuProps.elevation}
                paperClassName={menuProps.paperClassName}
                paperStyle={{ minWidth, ...menuProps.paperStyle }}
                listClassName={menuProps.listClassName}
                disableScrollLock={menuProps.disableScrollLock}
                listRole="listbox"
                listProps={{ 'aria-labelledby': labelledBy, 'aria-multiselectable': multiple || undefined } as any}
                wrap={false}
                context={context}
                id={listboxId}
            >
                {children}
            </MenuSurface>
        </div>
    );
}

export default Select;
