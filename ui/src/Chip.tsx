'use client';
/**
 * Chip: a compact label, as MUI's Chip draws it. Clickable when given
 * `onClick` (a ButtonBase with the ripple, as a div with role="button"),
 * deletable when given `onDelete` (the cancel icon, Backspace / Delete).
 *
 * Classes: `ez-chip`, `ez-chip-label`, `ez-chip-icon`, `ez-chip-delete-icon`.
 * MUI → kit: same props, minus `sx` (use className).
 */
import * as React from 'react';
import { ButtonBase } from './ButtonBase';
import CancelIcon from './icons/Cancel';
import { cx } from './cx';
import styles from './Chip.module.css';

export type ChipColor = 'default' | 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success';

export interface ChipProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'color' | 'onClick'> {
    label?: React.ReactNode;
    size?: 'small' | 'medium';
    variant?: 'filled' | 'outlined';
    color?: ChipColor;
    /** An icon element; it gets the chip's icon class (and its grey, unless it has a colour). */
    icon?: React.ReactElement<any>;
    onClick?: React.MouseEventHandler<HTMLElement>;
    onDelete?: (event: React.SyntheticEvent) => void;
    deleteIcon?: React.ReactElement<any>;
    disabled?: boolean;
    [dataOrAria: `data-${string}` | `aria-${string}`]: any;
}

const isDeleteKey = (event: React.KeyboardEvent) => event.key === 'Backspace' || event.key === 'Delete';

export const Chip = React.forwardRef<HTMLDivElement, ChipProps>(function Chip(props, ref) {
    const {
        label,
        size = 'medium',
        variant = 'filled',
        color = 'default',
        icon,
        onClick,
        onDelete,
        deleteIcon,
        disabled = false,
        className,
        onKeyDown,
        onKeyUp,
        tabIndex,
        ...other
    } = props;
    const clickable = Boolean(onClick);
    const colored = color !== 'default';
    const own = React.useRef<HTMLElement | null>(null);

    const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.currentTarget === event.target && isDeleteKey(event)) event.preventDefault();
        onKeyDown?.(event);
    };
    const handleKeyUp = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.currentTarget === event.target) {
            if (onDelete && isDeleteKey(event)) onDelete(event);
            else if (event.key === 'Escape') (event.currentTarget as HTMLElement).blur();
        }
        onKeyUp?.(event);
    };

    const rootClass = cx(
        'ez-chip',
        styles.root,
        styles[variant],
        size === 'small' && styles.small,
        colored && styles[color],
        colored && styles.colored,
        clickable && styles.clickable,
        onDelete && styles.deletable,
        disabled && styles.disabled,
        className,
    );

    const iconEl = icon && React.isValidElement(icon)
        ? React.cloneElement(icon as React.ReactElement<any>, {
            className: cx('ez-chip-icon', styles.icon, ((icon.props as any).color || color) === color && styles.iconInk, (icon.props as any).className),
        })
        : null;
    const handleDeleteClick = (event: React.MouseEvent) => {
        event.stopPropagation();
        onDelete?.(event);
    };
    let deleteEl: React.ReactNode = null;
    if (onDelete) {
        deleteEl = deleteIcon && React.isValidElement(deleteIcon)
            ? React.cloneElement(deleteIcon as React.ReactElement<any>, { className: cx((deleteIcon.props as any).className, 'ez-chip-delete-icon', styles.deleteIcon), onClick: handleDeleteClick })
            : <CancelIcon className={cx('ez-chip-delete-icon', styles.deleteIcon)} onClick={handleDeleteClick} />;
    }
    const content = (
        <>
            {iconEl}
            <span className={cx('ez-chip-label', styles.label)}>{label}</span>
            {deleteEl}
        </>
    );

    if (clickable || onDelete) {
        return (
            <ButtonBase
                ref={(el) => { own.current = el; if (typeof ref === 'function') ref(el as HTMLDivElement); else if (ref) ref.current = el as HTMLDivElement; }}
                as="div"
                className={rootClass}
                disabled={disabled}
                disableRipple={Boolean(onDelete)}
                onClick={onClick}
                onKeyDown={handleKeyDown}
                onKeyUp={handleKeyUp}
                tabIndex={tabIndex}
                {...(other as Record<string, unknown>)}
            >
                {content}
            </ButtonBase>
        );
    }
    return (
        // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- a static chip forwards keys a caller made it focusable for, as MUI's does
        <div ref={ref} className={rootClass} onKeyDown={handleKeyDown} onKeyUp={handleKeyUp} tabIndex={tabIndex} {...other}>
            {content}
        </div>
    );
});

export default Chip;
