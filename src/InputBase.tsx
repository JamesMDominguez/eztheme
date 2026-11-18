'use client';
/**
 * InputBase: MUI's bare input (@mui/material 5.18, MIT) — the root every
 * TextField draws, with no outline, underline or label: body1 at 1.4375em,
 * the input inside it full width. For a field the caller frames itself (a
 * search pill, a rename-in-place).
 *
 * Classes: `ez-input` (+ `ez-focused`; globals.css lists `.ez-input` beside
 * `.MuiInputBase-root`), `ez-input-element` on the input.
 * MUI → kit: `sx` → `className`; `inputProps` stay attributes on the input;
 * `'&:focus-within'` stays a rule on the class (or `.x:global(.ez-focused)`).
 */
import * as React from 'react';
import { cx } from './cx';
import styles from './Input.module.css';

export interface InputBaseProps {
    value?: string | number;
    defaultValue?: string | number;
    onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
    placeholder?: string;
    type?: string;
    autoFocus?: boolean;
    disabled?: boolean;
    fullWidth?: boolean;
    name?: string;
    /** Attributes on the input (aria-label, maxLength…). */
    inputProps?: React.InputHTMLAttributes<HTMLInputElement> & Record<`data-${string}`, any>;
    inputRef?: React.Ref<HTMLInputElement>;
    onFocus?: React.FocusEventHandler<HTMLInputElement>;
    onBlur?: React.FocusEventHandler<HTMLInputElement>;
    onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
    onClick?: React.MouseEventHandler<HTMLDivElement>;
    className?: string;
    style?: React.CSSProperties;
}

export const InputBase = React.forwardRef<HTMLDivElement, InputBaseProps>(function InputBase(props, ref) {
    const {
        value, defaultValue, onChange, placeholder, type = 'text', autoFocus, disabled = false, fullWidth = false, name,
        inputProps, inputRef, onFocus, onBlur, onKeyDown, onClick, className, style,
    } = props;
    const [focused, setFocused] = React.useState(false);
    const { className: inputClass, ...restInput } = inputProps || {};
    return (
        <div
            ref={ref}
            className={cx('ez-input', styles.root, fullWidth && styles.fullWidth, focused && cx('ez-focused', styles.focused), disabled && cx('ez-disabled', styles.disabled), className)}
            style={style}
            onClick={onClick}
        >
            <input
                className={cx('ez-input-element', styles.input, inputClass)}
                value={value}
                defaultValue={defaultValue}
                onChange={onChange}
                placeholder={placeholder}
                type={type}
                // eslint-disable-next-line jsx-a11y/no-autofocus -- the caller asks for it, as MUI's prop did
                autoFocus={autoFocus}
                disabled={disabled}
                name={name}
                ref={inputRef}
                onFocus={(e) => { setFocused(true); onFocus?.(e); }}
                onBlur={(e) => { setFocused(false); onBlur?.(e); }}
                onKeyDown={onKeyDown}
                {...restInput}
            />
        </div>
    );
});

export default InputBase;
