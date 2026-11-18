'use client';
/**
 * List, ListItem, ListItemButton, ListItemIcon, ListItemText: MUI's
 * (@mui/material 5.18, MIT), lean — the navigation-list shape: a `ul` (or
 * `as="div"`), its `li` items (`disablePadding`), a pressable row on
 * ButtonBase (`selected`, `disableGutters`), the 56px icon slot and the text
 * slot with a primary (body1, block) and an optional secondary line (body2,
 * muted). Not carried: `dense`, `divider`, `alignItems="flex-start"`,
 * secondary actions, subheaders (a Menu's is MenuSubheader).
 *
 * Classes: `ez-list`, `ez-list-item`, `ez-list-item-button` (an
 * `ez-button-base` too), `ez-list-item-icon`, `ez-list-item-text`,
 * `ez-list-item-text-primary`, `ez-list-item-text-secondary`; globals.css
 * lists each beside its Mui* class.
 * MUI → kit: `sx` → `className`; `primaryTypographyProps={{ sx }}` →
 * `primaryClassName` (and `secondaryClassName`).
 */
import * as React from 'react';
import { cx } from './cx';
import { ButtonBase, type ButtonBaseProps } from './ButtonBase';
import { Text } from './Text';
import styles from './List.module.css';

export interface ListProps extends React.HTMLAttributes<HTMLElement> {
    as?: 'ul' | 'div' | 'nav';
    disablePadding?: boolean;
}

export const List = React.forwardRef<HTMLElement, ListProps>(function List({ as = 'ul', disablePadding = false, className, ...other }, ref) {
    const Element = as as React.ElementType;
    return <Element ref={ref} className={cx('ez-list', styles.list, !disablePadding && styles.listPadding, className)} {...other} />;
});

export interface ListItemProps extends React.LiHTMLAttributes<HTMLLIElement> {
    disablePadding?: boolean;
    disableGutters?: boolean;
}

export const ListItem = React.forwardRef<HTMLLIElement, ListItemProps>(function ListItem({ disablePadding = false, disableGutters = false, className, ...other }, ref) {
    return <li ref={ref} className={cx('ez-list-item', styles.item, !disablePadding && styles.itemPadding, !disablePadding && !disableGutters && styles.itemGutters, className)} {...other} />;
});

export interface ListItemButtonProps extends Omit<ButtonBaseProps, 'as'> {
    selected?: boolean;
    disableGutters?: boolean;
    [data: `data-${string}`]: any;
}

export const ListItemButton = React.forwardRef<HTMLElement, ListItemButtonProps>(function ListItemButton({ selected = false, disableGutters = false, disabled, className, ...other }, ref) {
    return (
        <ButtonBase
            ref={ref}
            as="div"
            disabled={disabled}
            className={cx('ez-list-item-button', styles.button, !disableGutters && styles.buttonGutters, selected && cx('ez-selected', styles.selected), disabled && styles.buttonDisabled, className)}
            {...other}
        />
    );
});

export const ListItemIcon = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(function ListItemIcon({ className, ...other }, ref) {
    return <div ref={ref} className={cx('ez-list-item-icon', styles.icon, className)} {...other} />;
});

export interface ListItemTextProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
    primary?: React.ReactNode;
    secondary?: React.ReactNode;
    children?: React.ReactNode;
    /** On the primary line (MUI's primaryTypographyProps). */
    primaryClassName?: string;
    secondaryClassName?: string;
    primaryProps?: React.HTMLAttributes<HTMLElement>;
}

export const ListItemText = React.forwardRef<HTMLDivElement, ListItemTextProps>(function ListItemText(props, ref) {
    const { primary: primaryProp, secondary, children, primaryClassName, secondaryClassName, primaryProps, className, ...other } = props;
    const primary = primaryProp != null ? primaryProp : children;
    const multiline = primary != null && primary !== false && secondary != null && secondary !== false;
    return (
        <div ref={ref} className={cx('ez-list-item-text', styles.text, multiline && styles.multiline, className)} {...other}>
            {primary != null ? <Text as="span" className={cx('ez-list-item-text-primary', styles.primary, primaryClassName)} {...primaryProps}>{primary}</Text> : null}
            {secondary != null ? <Text variant="body2" tone="muted" className={cx('ez-list-item-text-secondary', styles.secondary, secondaryClassName)}>{secondary}</Text> : null}
        </div>
    );
});

export default List;
