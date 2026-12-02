'use client';
/**
 * Checkbox: a box that is ticked or not, as MUI's Checkbox drew it (the
 * round 9px-padded switch base, the outline / filled box icon, the centred
 * ripple), with a transparent native checkbox on top, so the keyboard, the
 * form and a wrapping <label> all work as a checkbox does.
 *
 * Controlled with `checked` or uncontrolled with `defaultChecked`;
 * `onChange(event, checked)` as MUI's. `size` small draws the 20px box.
 *
 * `indeterminate` draws the dash box in the checked colour, as MUI's did; the
 * native checkbox keeps its own `checked` and carries `data-indeterminate`.
 *
 * Classes: `ez-checkbox` (with `ez-button-base`), `ez-checked`, `ez-disabled`,
 * `ez-indeterminate`, `ez-checkbox-input`. MUI → kit: same props; `sx` → className, and a rule
 * on `.ez-checked` where it targeted MUI's checked state.
 */
import * as React from 'react';
import { ButtonBase } from './ButtonBase';
import { cx } from './cx';
import { createIcon } from './icons/createIcon';
import styles from './Checkbox.module.css';

const CheckBoxOutlineBlankIcon = createIcon('CheckBoxOutlineBlank', undefined, <path d="M19 5v14H5V5h14m0-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z" />);
const CheckBoxIcon = createIcon('CheckBox', undefined, <path d="M19 3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.11 0 2-.9 2-2V5c0-1.1-.89-2-2-2zm-9 14l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />);

const IndeterminateCheckBoxIcon = createIcon('IndeterminateCheckBox', undefined, <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-2 10H7v-2h10v2z" />);

export interface CheckboxProps {
    checked?: boolean;
    indeterminate?: boolean;
    /** On the root; the box's own click, before a wrapping row hears it. */
    onClick?: React.MouseEventHandler<HTMLElement>;
    defaultChecked?: boolean;
    onChange?: (event: React.ChangeEvent<HTMLInputElement>, checked: boolean) => void;
    disabled?: boolean;
    size?: 'small' | 'medium';
    name?: string;
    value?: string;
    required?: boolean;
    /** Attributes for the native checkbox (aria-label…). */
    inputProps?: React.InputHTMLAttributes<HTMLInputElement> & Record<`data-${string}`, any>;
    inputRef?: React.Ref<HTMLInputElement>;
    /** Drawn in place of the box when unchecked / checked (MUI's icon / checkedIcon). */
    icon?: React.ReactNode;
    checkedIcon?: React.ReactNode;
    disableRipple?: boolean;
    className?: string;
    style?: React.CSSProperties;
    [dataOrAria: `data-${string}` | `aria-${string}`]: any;
}

export const Checkbox = React.forwardRef<HTMLSpanElement, CheckboxProps>(function Checkbox(props, ref) {
    const {
        checked: checkedProp, defaultChecked, onChange, disabled = false, size = 'medium', name, value, required,
        inputProps, inputRef, disableRipple = false, icon, checkedIcon, indeterminate = false, onClick, className, style, ...other
    } = props;
    const controlled = checkedProp !== undefined;
    const [own, setOwn] = React.useState(Boolean(defaultChecked));
    const checked = controlled ? Boolean(checkedProp) : own;
    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.nativeEvent.defaultPrevented) return;
        if (!controlled) setOwn(event.target.checked);
        onChange?.(event, event.target.checked);
    };
    const Icon = indeterminate ? IndeterminateCheckBoxIcon : checked ? CheckBoxIcon : CheckBoxOutlineBlankIcon;
    const drawn = indeterminate ? undefined : checked ? checkedIcon : icon;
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
            className={cx('ez-checkbox', styles.root, styles.primary, checked && 'ez-checked', indeterminate && 'ez-indeterminate', (checked || indeterminate) && styles.checked, disabled && cx('ez-disabled', styles.disabled), className)}
            style={style}
            onClick={onClick}
            {...(other as Record<string, unknown>)}
        >
            <input
                type="checkbox"
                className={cx('ez-checkbox-input', styles.input)}
                checked={controlled ? checked : undefined}
                defaultChecked={controlled ? undefined : defaultChecked}
                disabled={disabled}
                name={name}
                {...(value === undefined ? {} : { value })}
                required={required}
                ref={inputRef}
                onChange={handleChange}
                {...(indeterminate ? { 'data-indeterminate': true } : {})}
                {...inputProps}
            />
            {drawn ?? <Icon fontSize={size} />}
        </ButtonBase>
    );
});

export default Checkbox;
