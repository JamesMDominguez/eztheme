'use client';
/**
 * Switch: MUI's own default Switch (MUI Material 5.18, MIT) — the 58×38
 * track and thumb (40×24 at `size="small"`) on a round switch base holding a
 * transparent native checkbox, in the primary colour when on.
 *
 * Inside [data-ez-look="m3"] it is Material 3's switch instead, ezInputs'
 * M3Switch: a 52×32 pill with an outline, the thumb a 16px dot that grows
 * to 24px with a check mark when on, a state layer around it on hover.
 * `size="small"` scales that whole drawing (0.78) rather than redrawing it.
 *
 * Classes: `ez-switch`,
 * `ez-switch-base` (with `ez-button-base`),
 * `ez-checked`, `ez-disabled`, `ez-switch-input`, `ez-switch-thumb`,
 * `ez-switch-track`. MUI → kit: same props; an `sx` that set the on colour
 * through MUI's checked switch and track selectors
 * sets `--ez-switch-on` on the root instead (className or style).
 */
import * as React from 'react';
import { ButtonBase } from './ButtonBase';
import CheckRounded from './icons/CheckRounded';
import { cx } from './cx';
import styles from './Switch.module.css';

export interface SwitchProps {
    checked?: boolean;
    defaultChecked?: boolean;
    onChange?: (event: React.ChangeEvent<HTMLInputElement>, checked: boolean) => void;
    disabled?: boolean;
    size?: 'small' | 'medium';
    name?: string;
    value?: string;
    /** Attributes for the native checkbox (aria-label…). */
    inputProps?: React.InputHTMLAttributes<HTMLInputElement> & Record<`data-${string}`, any>;
    inputRef?: React.Ref<HTMLInputElement>;
    disableRipple?: boolean;
    /** On the root (a margin, `--ez-switch-on`). */
    className?: string;
    style?: React.CSSProperties;
    [dataOrAria: `data-${string}` | `aria-${string}`]: any;
}

export const Switch = React.forwardRef<HTMLSpanElement, SwitchProps>(function Switch(props, ref) {
    const {
        checked: checkedProp, defaultChecked, onChange, disabled = false, size = 'medium', name, value,
        inputProps, inputRef, disableRipple = false, className, style, ...other
    } = props;
    const controlled = checkedProp !== undefined;
    const [own, setOwn] = React.useState(Boolean(defaultChecked));
    const checked = controlled ? Boolean(checkedProp) : own;
    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.nativeEvent.defaultPrevented) return;
        if (!controlled) setOwn(event.target.checked);
        onChange?.(event, event.target.checked);
    };
    return (
        <span className={cx('ez-switch', styles.root, size === 'small' && styles.small, className)} style={style} {...other}>
            <ButtonBase
                ref={ref as React.Ref<HTMLElement>}
                as="span"
                role={undefined}
                tabIndex={-1}
                centerRipple
                focusRipple
                disableRipple={disableRipple}
                disabled={disabled}
                className={cx('ez-switch-base', styles.base, checked && cx('ez-checked', styles.checked), disabled && cx('ez-disabled', styles.disabled))}
            >
                <input
                    type="checkbox"
                    className={cx('ez-switch-input', styles.input)}
                    checked={controlled ? checked : undefined}
                    defaultChecked={controlled ? undefined : defaultChecked}
                    disabled={disabled}
                    name={name}
                    {...(value === undefined ? {} : { value })}
                    ref={inputRef}
                    onChange={handleChange}
                    {...inputProps}
                />
                <span className={cx('ez-switch-thumb', styles.thumb)}>
                    {checked && <CheckRounded className={styles.check} aria-hidden="true" />}
                </span>
            </ButtonBase>
            <span className={cx('ez-switch-track', styles.track)} />
        </span>
    );
});

export default Switch;
