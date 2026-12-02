'use client';
/**
 * TextField: a labelled text input, as MUI's TextField drew it: the outlined
 * field with its notched outline (default) or the standard underlined one,
 * small or medium, single-line or a multiline textarea that grows with its
 * text between minRows and maxRows, with optional label, helper text and
 * start / end adornments.
 *
 * Classes: `ez-text-field` (the form control), `ez-input` (the field),
 * `ez-input-outlined` / `ez-input-standard`, `ez-input-outline` (the
 * outline), `ez-input-element` (the <input>/<textarea>).
 * MUI → kit: `InputProps.startAdornment/endAdornment` → `startAdornment` /
 * `endAdornment` (any node; the kit wraps it as InputAdornment did);
 * `InputProps.sx/className` → `inputRootClassName`; `InputProps.disableUnderline`
 * → `disableUnderline`; `inputProps` stays `inputProps` (attributes for the
 * <input>); a bare node as `InputProps.startAdornment` / `endAdornment` (Autocomplete's)
 * → `startContent` / `endContent`, unwrapped; `InputProps.ref` → `inputRootRef`; `sx` → className; `hiddenLabel` has no effect on these variants and
 * goes; `select` → use Select.
 */
import * as React from 'react';
import { cx } from './cx';
import { Text } from './Text';
import styles from './Input.module.css';

export interface TextFieldProps {
    value?: string | number | null;
    defaultValue?: string | number;
    onChange?: React.ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement>;
    onBlur?: React.FocusEventHandler<HTMLInputElement | HTMLTextAreaElement>;
    onFocus?: React.FocusEventHandler<HTMLInputElement | HTMLTextAreaElement>;
    onKeyDown?: React.KeyboardEventHandler<HTMLInputElement | HTMLTextAreaElement>;
    onKeyUp?: React.KeyboardEventHandler<HTMLInputElement | HTMLTextAreaElement>;
    onClick?: React.MouseEventHandler<HTMLDivElement>;
    placeholder?: string;
    type?: string;
    name?: string;
    id?: string;
    autoComplete?: string;
    autoFocus?: boolean;
    inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
    readOnly?: boolean;
    disabled?: boolean;
    required?: boolean;
    error?: boolean;
    variant?: 'outlined' | 'standard';
    size?: 'small' | 'medium';
    fullWidth?: boolean;
    multiline?: boolean;
    /** A fixed number of rows (no growing). */
    rows?: number;
    minRows?: number;
    maxRows?: number;
    label?: React.ReactNode;
    helperText?: React.ReactNode;
    startAdornment?: React.ReactNode;
    endAdornment?: React.ReactNode;
    /** Nodes placed directly in the field, unwrapped, before / after the input (what MUI's InputProps.startAdornment did with a bare node: Autocomplete's tags and indicators). */
    startContent?: React.ReactNode;
    endContent?: React.ReactNode;
    /** The field's own box (`ez-input`), where `ref` is the form control around it; Autocomplete anchors its list here. */
    inputRootRef?: React.Ref<HTMLDivElement>;
    disableUnderline?: boolean;
    inputRef?: React.Ref<HTMLInputElement | HTMLTextAreaElement>;
    /** Attributes for the <input> / <textarea> itself. */
    inputProps?: React.InputHTMLAttributes<HTMLInputElement> & React.TextareaHTMLAttributes<HTMLTextAreaElement> & Record<`data-${string}`, any>;
    className?: string;
    style?: React.CSSProperties;
    inputRootClassName?: string;
    [dataOrAria: `data-${string}` | `aria-${string}`]: any;
}

function assignRef<T>(ref: React.Ref<T> | undefined, value: T) {
    if (typeof ref === 'function') ref(value);
    else if (ref) (ref as React.MutableRefObject<T>).current = value;
}

/** MUI's TextareaAutosize: the height of the text, between minRows and maxRows, measured on a hidden twin. */
function useAutosize(input: React.RefObject<HTMLTextAreaElement | null>, shadow: React.RefObject<HTMLTextAreaElement | null>, enabled: boolean, minRows: number | undefined, maxRows: number | undefined, placeholder?: string) {
    const sync = React.useCallback(() => {
        const el = input.current;
        const twin = shadow.current;
        if (!enabled || !el || !twin) return;
        const cs = window.getComputedStyle(el);
        if (cs.width === '0px') return;
        twin.style.width = cs.width;
        twin.value = el.value || placeholder || 'x';
        if (twin.value.slice(-1) === '\n') twin.value += ' ';
        const padding = parseFloat(cs.paddingBottom) + parseFloat(cs.paddingTop);
        const border = parseFloat(cs.borderBottomWidth) + parseFloat(cs.borderTopWidth);
        const innerHeight = twin.scrollHeight;
        twin.value = 'x';
        const singleRowHeight = twin.scrollHeight;
        let outerHeight = innerHeight;
        if (minRows) outerHeight = Math.max(Number(minRows) * singleRowHeight, outerHeight);
        if (maxRows) outerHeight = Math.min(Number(maxRows) * singleRowHeight, outerHeight);
        outerHeight = Math.max(outerHeight, singleRowHeight);
        const outerHeightStyle = outerHeight + (cs.boxSizing === 'border-box' ? padding + border : 0);
        const overflowing = Math.abs(outerHeight - innerHeight) <= 1;
        if (!Number.isFinite(outerHeightStyle) || outerHeightStyle === 0) return;
        el.style.height = `${outerHeightStyle}px`;
        el.style.overflow = overflowing ? 'hidden' : '';
    }, [enabled, input, shadow, minRows, maxRows, placeholder]);
    React.useLayoutEffect(() => { sync(); });
    React.useEffect(() => {
        if (!enabled || typeof ResizeObserver === 'undefined' || !input.current) return undefined;
        const ro = new ResizeObserver(() => sync());
        ro.observe(input.current);
        return () => ro.disconnect();
    }, [enabled, input, sync]);
    return sync;
}

/** InputAdornment: a string is secondary body text; a start one leads with a zero-width space, as MUI's does. */
function Adornment({ position, children }: { position: 'start' | 'end'; children: React.ReactNode }) {
    return (
        <div className={cx('ez-input-adornment', styles.adornment, position === 'start' ? styles.adornmentStart : styles.adornmentEnd)}>
            {typeof children === 'string' ? <Text tone="muted">{children}</Text> : <>{position === 'start' ? <span className="notranslate">{'​'}</span> : null}{children}</>}
        </div>
    );
}

const SHADOW_STYLE: React.CSSProperties = { visibility: 'hidden', position: 'absolute', overflow: 'hidden', height: 0, top: 0, left: 0, transform: 'translateZ(0)', paddingTop: 0, paddingBottom: 0 };

export const TextField = React.forwardRef<HTMLDivElement, TextFieldProps>(function TextField(props, ref) {
    const {
        value, defaultValue, onChange, onBlur, onFocus, onKeyDown, onKeyUp, onClick, placeholder, type = 'text', name, id: idProp,
        autoComplete, autoFocus, inputMode, readOnly, disabled = false, required = false, error = false, variant = 'outlined',
        size = 'medium', fullWidth = false, multiline = false, rows, minRows, maxRows, label, helperText, startAdornment,
        endAdornment, startContent, endContent, inputRootRef, disableUnderline = false, inputRef, inputProps, className, style, inputRootClassName, ...rest
    } = props;
    const autoId = React.useId();
    const id = idProp ?? (label != null || helperText != null ? `ez-text-field-${autoId.replace(/:/g, '')}` : undefined);
    const [focused, setFocused] = React.useState(false);
    const [filledState, setFilledState] = React.useState(() => String(value ?? defaultValue ?? '') !== '');
    const filled = value !== undefined ? String(value ?? '') !== '' : filledState;
    const textarea = React.useRef<HTMLTextAreaElement | null>(null);
    const shadow = React.useRef<HTMLTextAreaElement | null>(null);
    const autosize = multiline && !(rows && !minRows && !maxRows);
    const syncHeight = useAutosize(textarea, shadow, autosize, rows || minRows, maxRows, placeholder);

    const outlined = variant === 'outlined';
    const withLabel = label != null && label !== '';
    const shrink = focused || filled || Boolean(startAdornment) || Boolean(startContent);
    const helperId = helperText != null && id ? `${id}-helper-text` : undefined;
    const labelId = withLabel && id ? `${id}-label` : undefined;

    const { className: inputPropsClass, style: inputPropsStyle, onChange: inputPropsChange, onFocus: inputPropsFocus, onBlur: inputPropsBlur, ...inputAttrs } = inputProps || {};
    const handleChange = (event: React.ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) => {
        if (value === undefined) setFilledState(event.target.value !== '');
        inputPropsChange?.(event);
        onChange?.(event);
        if (autosize) syncHeight();
    };
    const common = {
        id,
        name,
        value: value === null ? '' : value,
        defaultValue,
        placeholder,
        disabled,
        required,
        readOnly,
        autoFocus,
        autoComplete,
        'aria-invalid': error,
        'aria-describedby': helperId,
        className: cx('ez-input-element', styles.input, inputPropsClass),
        style: inputPropsStyle,
        onChange: handleChange,
        onFocus: (e: React.FocusEvent<any>) => { setFocused(true); inputPropsFocus?.(e); onFocus?.(e); },
        onBlur: (e: React.FocusEvent<any>) => { setFocused(false); inputPropsBlur?.(e); onBlur?.(e); },
        onKeyDown,
        onKeyUp,
        ...inputAttrs,
    };

    let field: React.ReactNode;
    if (multiline) {
        const setTextarea = (el: HTMLTextAreaElement | null) => { textarea.current = el; assignRef(inputRef as React.Ref<HTMLTextAreaElement>, el); };
        field = autosize ? (
            <>
                <textarea {...(common as any)} ref={setTextarea} rows={rows || minRows || 1} />
                <textarea aria-hidden className={cx('ez-input-element', styles.input, inputPropsClass)} readOnly ref={shadow} tabIndex={-1} style={{ ...inputPropsStyle, ...SHADOW_STYLE }} />
            </>
        ) : <textarea {...(common as any)} ref={setTextarea} rows={rows} />;
    } else {
        field = <input {...(common as any)} ref={(el: HTMLInputElement | null) => assignRef(inputRef as React.Ref<HTMLInputElement>, el)} type={type} inputMode={inputMode} />;
    }

    const labelText = withLabel && required ? <>{label}<span aria-hidden className={cx(error && styles.asteriskError)}>{' *'}</span></> : label;
    return (
        // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- the caller's onClick on the form control, as TextField forwarded it; the input inside handles the keyboard
        <div ref={ref} className={cx('ez-text-field', styles.formControl, fullWidth && styles.fullWidth, className)} style={style} onClick={onClick} {...rest}>
            {withLabel ? (
                <label
                    id={labelId}
                    htmlFor={id}
                    data-shrink={shrink}
                    className={cx(
                        styles.label,
                        size === 'small' && styles.labelSmall,
                        shrink && styles.shrink,
                        outlined && styles.labelOutlined,
                        focused && styles.labelFocused,
                        disabled && styles.labelDisabled,
                        error && styles.labelError,
                    )}
                >
                    {labelText}
                </label>
            ) : null}
            <div
                ref={inputRootRef}
                className={cx(
                    'ez-input',
                    outlined ? 'ez-input-outlined' : 'ez-input-standard',
                    styles.root,
                    outlined ? styles.outlined : styles.standard,
                    !outlined && !disableUnderline && styles.underline,
                    size === 'small' && styles.small,
                    multiline && styles.multiline,
                    fullWidth && styles.fullWidth,
                    focused && styles.focused,
                    focused && 'ez-focused',
                    error && styles.error,
                    error && 'ez-error',
                    disabled && styles.disabled,
                    disabled && 'ez-disabled',
                    (startAdornment != null || startContent != null) && styles.adornedStart,
                    (endAdornment != null || endContent != null) && styles.adornedEnd,
                    inputRootClassName,
                )}
            >
                {startAdornment != null ? <Adornment position="start">{startAdornment}</Adornment> : null}
                {startContent}
                {field}
                {endAdornment != null ? <Adornment position="end">{endAdornment}</Adornment> : null}
                {endContent}
                {outlined ? (
                    <fieldset aria-hidden className={cx('ez-input-outline', styles.outline)}>
                        <legend className={withLabel ? cx(styles.legendLabel, shrink && styles.notched) : styles.legend}>
                            {withLabel ? <span>{required ? <>{label}{' '}{'*'}</> : label}</span> : <span className="notranslate">{'​'}</span>}
                        </legend>
                    </fieldset>
                ) : null}
            </div>
            {helperText != null ? (
                <p id={helperId} className={cx('ez-input-helper', styles.helper, size === 'small' && styles.helperSmall, outlined && styles.helperContained, disabled && styles.helperDisabled, error && styles.helperError)}>
                    {helperText}
                </p>
            ) : null}
        </div>
    );
});

export default TextField;
