'use client';
/**
 * Radio: one choice of several, as MUI's Radio drew it (@mui/material 5.18,
 * MIT): the round 9px-padded switch base, the ring with a dot that scales in
 * on the easing curves MUI used, the centred ripple, and a transparent native
 * radio on top, so the keyboard, the form and a wrapping <label> work as a
 * radio does.
 *
 * `checked`, `onChange(event, checked)`, `value`, `name`, `size` small (the
 * 20px ring), `disabled`, `disableRipple`, `tabIndex` (the native input's, as
 * MUI's SwitchBase passed it), `inputProps`, `color` primary (default) or
 * default. A Radio inside a RadioGroup (ControlLabel.tsx) reads the group's
 * value, name and onChange when it sets none of its own.
 *
 * Classes: `ez-radio` (with `ez-button-base`), `ez-checked`, `ez-disabled`,
 * `ez-radio-input`. MUI → kit: same props; `sx` → className;
 * `component="span"` goes (the root is a span already).
 */
import * as React from 'react';
import { ButtonBase } from './ButtonBase';
import { cx } from './cx';
import { createIcon } from './icons/createIcon';
import { useRadioGroup } from './radioGroupContext';
import styles from './Radio.module.css';

const RingIcon = createIcon('RadioButtonUnchecked', undefined, <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z" />);
const DotIcon = createIcon('RadioButtonChecked', undefined, <path d="M8.465 8.465C9.37 7.56 10.62 7 12 7C14.76 7 17 9.24 17 12C17 13.38 16.44 14.63 15.535 15.535C14.63 16.44 13.38 17 12 17C9.24 17 7 14.76 7 12C7 10.62 7.56 9.37 8.465 8.465Z" />);

export interface RadioProps {
    checked?: boolean;
    onChange?: (event: React.ChangeEvent<HTMLInputElement>, checked: boolean) => void;
    value?: string;
    name?: string;
    disabled?: boolean;
    size?: 'small' | 'medium';
    color?: 'primary' | 'default';
    disableRipple?: boolean;
    /** The native radio's tab stop (MUI's SwitchBase put it there). */
    tabIndex?: number;
    inputProps?: React.InputHTMLAttributes<HTMLInputElement> & Record<`data-${string}`, any>;
    inputRef?: React.Ref<HTMLInputElement>;
    className?: string;
    style?: React.CSSProperties;
    [dataOrAria: `data-${string}` | `aria-${string}`]: any;
}

export const Radio = React.forwardRef<HTMLSpanElement, RadioProps>(function Radio(props, ref) {
    const {
        checked: checkedProp, onChange: onChangeProp, value, name: nameProp, disabled = false, size = 'medium', color = 'primary',
        disableRipple = false, tabIndex, inputProps, inputRef, className, style, ...other
    } = props;
    // Inside a RadioGroup (ControlLabel.tsx) a Radio that sets none of these takes them from it, as MUI's did.
    const group = useRadioGroup();
    let checked = checkedProp ?? false;
    let name = nameProp;
    let onChange = onChangeProp;
    if (group) {
        if (checkedProp === undefined && value !== undefined) checked = String(group.value) === String(value);
        if (name === undefined) name = group.name;
        onChange = (event, isChecked) => { onChangeProp?.(event, isChecked); group.onChange(event); };
    }
    return (
        <ButtonBase
            ref={ref as React.Ref<HTMLElement>}
            as="span"
            role={undefined}
            tabIndex={-1}
            centerRipple
            focusRipple
            disableRipple={disableRipple}
            disabled={disabled}
            className={cx(
                'ez-radio', styles.root, !disableRipple && styles.hoverable, color === 'primary' && styles.primary,
                checked && cx('ez-checked', styles.checked), disabled && cx('ez-disabled', styles.disabled), className,
            )}
            style={style}
            {...(other as Record<string, unknown>)}
        >
            <input
                type="radio"
                className={cx('ez-radio-input', styles.input)}
                checked={checked}
                disabled={disabled}
                name={name}
                {...(value === undefined ? {} : { value })}
                tabIndex={tabIndex}
                ref={inputRef}
                onChange={(event) => onChange?.(event, event.target.checked)}
                {...inputProps}
            />
            <span className={styles.icon}>
                <RingIcon fontSize={size} className={styles.ring} />
                <DotIcon fontSize={size} className={cx(styles.dot, checked && styles.dotOn)} />
            </span>
        </ButtonBase>
    );
});

export default Radio;
