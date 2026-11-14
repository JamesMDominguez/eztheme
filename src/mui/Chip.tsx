'use client';
/**
 * Chip. Ported from @mui/material 5.18 Chip (MIT, MUI team), lean: the props
 * ezinputs passes — label, size, variant, color, icon, onClick, onDelete,
 * deleteIcon, disabled (from Autocomplete's tag props), tabIndex, sx — with
 * MUI's DOM, classes and CSS for each. Not ported, because nothing passes
 * them: `avatar`, `component`, an explicit `clickable`, `skipFocusWhenDisabled`.
 * The CSS is MUI's in full (its avatar rules included), so it serializes the same.
 */
import * as React from 'react';
import { alpha } from '../color';
import ButtonBase from './ButtonBase';
import { CancelIcon } from './internalIcons';
import { styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { capitalize, clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import { useForkRef } from './utils';
import type { SxProps } from './types';

export function getChipUtilityClass(slot: string) {
    return generateUtilityClass('MuiChip', slot);
}

export const chipClasses = generateUtilityClasses('MuiChip', [
    'root', 'sizeSmall', 'sizeMedium', 'colorError', 'colorInfo', 'colorPrimary', 'colorSecondary', 'colorSuccess', 'colorWarning', 'disabled', 'clickable',
    'clickableColorPrimary', 'clickableColorSecondary', 'deletable', 'deletableColorPrimary', 'deletableColorSecondary', 'outlined', 'filled', 'outlinedPrimary',
    'outlinedSecondary', 'filledPrimary', 'filledSecondary', 'avatar', 'avatarSmall', 'avatarMedium', 'avatarColorPrimary', 'avatarColorSecondary', 'icon', 'iconSmall',
    'iconMedium', 'iconColorPrimary', 'iconColorSecondary', 'label', 'labelSmall', 'labelMedium', 'deleteIcon', 'deleteIconSmall', 'deleteIconMedium',
    'deleteIconColorPrimary', 'deleteIconColorSecondary', 'deleteIconOutlinedColorPrimary', 'deleteIconOutlinedColorSecondary', 'deleteIconFilledColorPrimary',
    'deleteIconFilledColorSecondary', 'focusVisible',
]);

type ChipColor = 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';

export interface ChipProps {
    label?: React.ReactNode;
    size?: 'small' | 'medium';
    variant?: 'filled' | 'outlined';
    color?: ChipColor;
    icon?: React.ReactElement<any>;
    onClick?: React.MouseEventHandler<any>;
    onDelete?: (event: any) => void;
    deleteIcon?: React.ReactElement<any>;
    disabled?: boolean;
    tabIndex?: number;
    onKeyDown?: React.KeyboardEventHandler<any>;
    onKeyUp?: React.KeyboardEventHandler<any>;
    className?: string;
    classes?: Record<string, string>;
    sx?: SxProps;
    title?: string;
    style?: React.CSSProperties;
    [dataOrAria: `data-${string}` | `aria-${string}`]: any;
}

const ChipRoot = styled('div', {
    name: 'MuiChip',
    slot: 'Root',
    overridesResolver: (props, styles) => {
        const { color, iconColor, clickable, onDelete, size, variant } = props.ownerState;
        return [
            { [`& .${chipClasses.avatar}`]: styles.avatar },
            { [`& .${chipClasses.avatar}`]: styles[`avatar${capitalize(size)}`] },
            { [`& .${chipClasses.avatar}`]: styles[`avatarColor${capitalize(color)}`] },
            { [`& .${chipClasses.icon}`]: styles.icon },
            { [`& .${chipClasses.icon}`]: styles[`icon${capitalize(size)}`] },
            { [`& .${chipClasses.icon}`]: styles[`iconColor${capitalize(iconColor)}`] },
            { [`& .${chipClasses.deleteIcon}`]: styles.deleteIcon },
            { [`& .${chipClasses.deleteIcon}`]: styles[`deleteIcon${capitalize(size)}`] },
            { [`& .${chipClasses.deleteIcon}`]: styles[`deleteIconColor${capitalize(color)}`] },
            { [`& .${chipClasses.deleteIcon}`]: styles[`deleteIcon${capitalize(variant)}Color${capitalize(color)}`] },
            styles.root,
            styles[`size${capitalize(size)}`],
            styles[`color${capitalize(color)}`],
            clickable && styles.clickable,
            // MUI's own typo (a stray parenthesis), kept so a theme override resolves as it did.
            clickable && color !== 'default' && styles[`clickableColor${capitalize(color)})`],
            onDelete && styles.deletable,
            onDelete && color !== 'default' && styles[`deletableColor${capitalize(color)}`],
            styles[variant],
            styles[`${variant}${capitalize(color)}`],
        ];
    },
})(
    ({ theme, ownerState }: any) => {
        const textColor = theme.palette.mode === 'light' ? theme.palette.grey[700] : theme.palette.grey[300];
        return {
            maxWidth: '100%',
            fontFamily: theme.typography.fontFamily,
            fontSize: theme.typography.pxToRem(13),
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            height: 32,
            color: theme.palette.text.primary,
            backgroundColor: theme.palette.action.selected,
            borderRadius: 32 / 2,
            whiteSpace: 'nowrap',
            transition: theme.transitions.create(['background-color', 'box-shadow']),
            cursor: 'unset',
            outline: 0,
            textDecoration: 'none',
            border: 0,
            padding: 0,
            verticalAlign: 'middle',
            boxSizing: 'border-box',
            [`&.${chipClasses.disabled}`]: { opacity: theme.palette.action.disabledOpacity, pointerEvents: 'none' },
            [`& .${chipClasses.avatar}`]: { marginLeft: 5, marginRight: -6, width: 24, height: 24, color: textColor, fontSize: theme.typography.pxToRem(12) },
            [`& .${chipClasses.avatarColorPrimary}`]: { color: theme.palette.primary.contrastText, backgroundColor: theme.palette.primary.dark },
            [`& .${chipClasses.avatarColorSecondary}`]: { color: theme.palette.secondary.contrastText, backgroundColor: theme.palette.secondary.dark },
            [`& .${chipClasses.avatarSmall}`]: { marginLeft: 4, marginRight: -4, width: 18, height: 18, fontSize: theme.typography.pxToRem(10) },
            [`& .${chipClasses.icon}`]: {
                marginLeft: 5,
                marginRight: -6,
                ...(ownerState.size === 'small' && { fontSize: 18, marginLeft: 4, marginRight: -4 }),
                ...(ownerState.iconColor === ownerState.color && { color: textColor, ...(ownerState.color !== 'default' && { color: 'inherit' }) }),
            },
            [`& .${chipClasses.deleteIcon}`]: {
                WebkitTapHighlightColor: 'transparent',
                color: alpha(theme.palette.text.primary, 0.26),
                fontSize: 22,
                cursor: 'pointer',
                margin: '0 5px 0 -6px',
                '&:hover': { color: alpha(theme.palette.text.primary, 0.4) },
                ...(ownerState.size === 'small' && { fontSize: 16, marginRight: 4, marginLeft: -4 }),
                ...(ownerState.color !== 'default' && {
                    color: alpha(theme.palette[ownerState.color].contrastText, 0.7),
                    '&:hover, &:active': { color: theme.palette[ownerState.color].contrastText },
                }),
            },
            ...(ownerState.size === 'small' && { height: 24 }),
            ...(ownerState.color !== 'default' && { backgroundColor: theme.palette[ownerState.color].main, color: theme.palette[ownerState.color].contrastText }),
            ...(ownerState.onDelete && {
                [`&.${chipClasses.focusVisible}`]: { backgroundColor: alpha(theme.palette.action.selected, theme.palette.action.selectedOpacity + theme.palette.action.focusOpacity) },
            }),
            ...(ownerState.onDelete && ownerState.color !== 'default' && { [`&.${chipClasses.focusVisible}`]: { backgroundColor: theme.palette[ownerState.color].dark } }),
        };
    },
    ({ theme, ownerState }: any) => ({
        ...(ownerState.clickable && {
            userSelect: 'none',
            WebkitTapHighlightColor: 'transparent',
            cursor: 'pointer',
            '&:hover': { backgroundColor: alpha(theme.palette.action.selected, theme.palette.action.selectedOpacity + theme.palette.action.hoverOpacity) },
            [`&.${chipClasses.focusVisible}`]: { backgroundColor: alpha(theme.palette.action.selected, theme.palette.action.selectedOpacity + theme.palette.action.focusOpacity) },
            '&:active': { boxShadow: theme.shadows[1] },
        }),
        ...(ownerState.clickable && ownerState.color !== 'default' && { [`&:hover, &.${chipClasses.focusVisible}`]: { backgroundColor: theme.palette[ownerState.color].dark } }),
    }),
    ({ theme, ownerState }: any) => ({
        ...(ownerState.variant === 'outlined' && {
            backgroundColor: 'transparent',
            border: `1px solid ${theme.palette.mode === 'light' ? theme.palette.grey[400] : theme.palette.grey[700]}`,
            [`&.${chipClasses.clickable}:hover`]: { backgroundColor: theme.palette.action.hover },
            [`&.${chipClasses.focusVisible}`]: { backgroundColor: theme.palette.action.focus },
            [`& .${chipClasses.avatar}`]: { marginLeft: 4 },
            [`& .${chipClasses.avatarSmall}`]: { marginLeft: 2 },
            [`& .${chipClasses.icon}`]: { marginLeft: 4 },
            [`& .${chipClasses.iconSmall}`]: { marginLeft: 2 },
            [`& .${chipClasses.deleteIcon}`]: { marginRight: 5 },
            [`& .${chipClasses.deleteIconSmall}`]: { marginRight: 3 },
        }),
        ...(ownerState.variant === 'outlined' && ownerState.color !== 'default' && {
            color: theme.palette[ownerState.color].main,
            border: `1px solid ${alpha(theme.palette[ownerState.color].main, 0.7)}`,
            [`&.${chipClasses.clickable}:hover`]: { backgroundColor: alpha(theme.palette[ownerState.color].main, theme.palette.action.hoverOpacity) },
            [`&.${chipClasses.focusVisible}`]: { backgroundColor: alpha(theme.palette[ownerState.color].main, theme.palette.action.focusOpacity) },
            [`& .${chipClasses.deleteIcon}`]: {
                color: alpha(theme.palette[ownerState.color].main, 0.7),
                '&:hover, &:active': { color: theme.palette[ownerState.color].main },
            },
        }),
    }),
);

const ChipLabel = styled('span', {
    name: 'MuiChip',
    slot: 'Label',
    overridesResolver: (props, styles) => [styles.label, styles[`label${capitalize(props.ownerState.size)}`]],
})(({ ownerState }: any) => ({
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    paddingLeft: 12,
    paddingRight: 12,
    whiteSpace: 'nowrap',
    ...(ownerState.variant === 'outlined' && { paddingLeft: 11, paddingRight: 11 }),
    ...(ownerState.size === 'small' && { paddingLeft: 8, paddingRight: 8 }),
    ...(ownerState.size === 'small' && ownerState.variant === 'outlined' && { paddingLeft: 7, paddingRight: 7 }),
}));

const isDeleteKeyboardEvent = (event: React.KeyboardEvent) => event.key === 'Backspace' || event.key === 'Delete';

const Chip = React.forwardRef<HTMLDivElement, ChipProps>(function Chip(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiChip' });
    const { className, color = 'default', deleteIcon: deleteIconProp, disabled = false, icon: iconProp, label, onClick, onDelete, onKeyDown, onKeyUp, size = 'medium', variant = 'filled', tabIndex, ...other } = props;
    const chipRef = React.useRef<HTMLElement | null>(null);
    const handleRef = useForkRef(chipRef, ref);

    const handleDeleteIconClick = (event: React.MouseEvent) => {
        event.stopPropagation();
        if (onDelete) onDelete(event);
    };
    const handleKeyDown = (event: React.KeyboardEvent<any>) => {
        if (event.currentTarget === event.target && isDeleteKeyboardEvent(event)) event.preventDefault();
        if (onKeyDown) onKeyDown(event);
    };
    const handleKeyUp = (event: React.KeyboardEvent<any>) => {
        if (event.currentTarget === event.target) {
            if (onDelete && isDeleteKeyboardEvent(event)) onDelete(event);
            else if (event.key === 'Escape' && chipRef.current) chipRef.current.blur();
        }
        if (onKeyUp) onKeyUp(event);
    };

    const clickable = !!onClick;
    const component = clickable || onDelete ? ButtonBase : 'div';
    const iconColor = React.isValidElement(iconProp) ? (iconProp.props as any).color || color : color;
    const ownerState = { ...props, component, disabled, size, color, iconColor, onDelete: !!onDelete, clickable, variant };
    const classes = composeClasses(
        {
            root: [
                'root', variant, disabled && 'disabled', `size${capitalize(size)}`, `color${capitalize(color)}`, clickable && 'clickable', clickable && `clickableColor${capitalize(color)}`,
                onDelete && 'deletable', onDelete && `deletableColor${capitalize(color)}`, `${variant}${capitalize(color)}`,
            ],
            label: ['label', `label${capitalize(size)}`],
            icon: ['icon', `icon${capitalize(size)}`, `iconColor${capitalize(iconColor)}`],
            deleteIcon: ['deleteIcon', `deleteIcon${capitalize(size)}`, `deleteIconColor${capitalize(color)}`, `deleteIcon${capitalize(variant)}Color${capitalize(color)}`],
        },
        getChipUtilityClass,
        props.classes,
    );
    // MUI reads `classes.focusVisible`, a slot it never composes, so this is always undefined there too.
    const moreProps = component === ButtonBase ? { component: 'div', focusVisibleClassName: undefined, ...(onDelete && { disableRipple: true }) } : {};

    let deleteIcon: React.ReactNode = null;
    if (onDelete) {
        deleteIcon = deleteIconProp && React.isValidElement(deleteIconProp)
            ? React.cloneElement(deleteIconProp as React.ReactElement<any>, { className: clsx((deleteIconProp.props as any).className, classes.deleteIcon), onClick: handleDeleteIconClick })
            : <CancelIcon className={clsx(classes.deleteIcon)} onClick={handleDeleteIconClick} />;
    }
    const icon = iconProp && React.isValidElement(iconProp)
        ? React.cloneElement(iconProp as React.ReactElement<any>, { className: clsx(classes.icon, (iconProp.props as any).className) })
        : null;

    return (
        <ChipRoot
            as={component}
            className={clsx(classes.root, className)}
            disabled={clickable && disabled ? true : undefined}
            onClick={onClick}
            onKeyDown={handleKeyDown}
            onKeyUp={handleKeyUp}
            ref={handleRef}
            tabIndex={tabIndex}
            ownerState={ownerState}
            {...moreProps}
            {...other}
        >
            {icon}
            <ChipLabel className={clsx(classes.label)} ownerState={ownerState}>
                {label}
            </ChipLabel>
            {deleteIcon}
        </ChipRoot>
    );
});

export default Chip;
