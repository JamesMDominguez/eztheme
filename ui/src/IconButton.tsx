'use client';
/**
 * IconButton: a round button holding one icon, as MUI's IconButton draws it
 * (centred ripple, focus ripple, the action colour, `edge` and `size`).
 *
 * Classes: `ez-icon-button`, `ez-button-base`.
 * MUI → kit: same props, minus `sx` (use className) and `component`
 * (`href` gives an <a>).
 */
import * as React from 'react';
import { ButtonBase } from './ButtonBase';
import { cx } from './cx';
import styles from './IconButton.module.css';

export interface IconButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'color'> {
    size?: 'small' | 'medium';
    /** Default: the theme's action colour. */
    color?: 'default' | 'inherit' | 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success';
    /** Pull the button out by its padding on that side, to line the icon up with the edge. */
    edge?: 'start' | 'end' | false;
    disableRipple?: boolean;
    href?: string;
    target?: string;
    rel?: string;
    [dataOrAria: `data-${string}` | `aria-${string}`]: any;
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(props, ref) {
    const { size = 'medium', color = 'default', edge = false, className, children, ...other } = props;
    return (
        <ButtonBase
            ref={ref as React.Ref<HTMLElement>}
            centerRipple
            focusRipple
            className={cx(
                'ez-icon-button',
                styles.root,
                color !== 'default' && styles[color],
                size === 'small' && styles.small,
                edge === 'start' && styles.edgeStart,
                edge === 'end' && styles.edgeEnd,
                className,
            )}
            {...(other as Record<string, unknown>)}
        >
            {children}
        </ButtonBase>
    );
});

export default IconButton;
