'use client';
/**
 * Button: MUI's Button, as the app uses it. Draws what MUI's
 * Button drew in each theme (its CSS plus the theme's button overrides,
 * which ThemeTokens publishes as --ez-button-*), on a native <button>.
 *
 * Classes: `ez-button`, `ez-button-<variant>`, `ez-button-base`.
 * MUI → kit: same props, minus `sx` (use className) and `component`
 * (`href` gives an <a>, `as="span"` a span).
 */
import * as React from 'react';
import { ButtonBase } from './ButtonBase';
import { cx } from './cx';
import styles from './Button.module.css';

export type ButtonColor = 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success' | 'inherit';

export interface ButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'color'> {
    /** `tonal`: a soft tint of the colour with the text ink, for the one secondary action beside a contained button. */
    variant?: 'text' | 'outlined' | 'contained' | 'tonal';
    /** `inherit` takes the surrounding text colour (text and outlined buttons). */
    color?: ButtonColor;
    size?: 'small' | 'medium';
    startIcon?: React.ReactNode;
    endIcon?: React.ReactNode;
    /** No resting shadow on a contained button. */
    disableElevation?: boolean;
    disableRipple?: boolean;
    fullWidth?: boolean;
    /** Renders an <a>. */
    href?: string;
    target?: string;
    rel?: string;
    /** Another element (a `span` inside a label, say), with button semantics. */
    as?: 'button' | 'a' | 'span' | 'div';
    [dataOrAria: `data-${string}` | `aria-${string}`]: any;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(props, ref) {
    const {
        variant = 'text',
        color = 'primary',
        size = 'medium',
        startIcon,
        endIcon,
        disableElevation = false,
        fullWidth = false,
        className,
        children,
        ...other
    } = props;
    return (
        <ButtonBase
            ref={ref as React.Ref<HTMLElement>}
            focusRipple
            className={cx(
                'ez-button',
                `ez-button-${variant}`,
                styles.root,
                styles[variant],
                styles[color],
                styles[size],
                disableElevation && styles.flat,
                fullWidth && styles.fullWidth,
                className,
            )}
            {...(other as Record<string, unknown>)}
        >
            {startIcon ? <span className={cx('ez-button-start-icon', styles.startIcon)}>{startIcon}</span> : null}
            {children}
            {endIcon ? <span className={cx('ez-button-end-icon', styles.endIcon)}>{endIcon}</span> : null}
        </ButtonBase>
    );
});

export default Button;
