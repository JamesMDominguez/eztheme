'use client';
/**
 * BottomNavigation and BottomNavigationAction. Ported from @mui/material 5.18
 * (MIT, MUI team): the selected value, `showLabels`, the label and icon
 * layout, the focus ripple, MUI's DOM, classes and CSS. Not ported:
 * `component`.
 */
import * as React from 'react';
import ButtonBase from './ButtonBase';
import { styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import type { SxProps } from './types';

type Common = { className?: string; classes?: Record<string, string>; sx?: SxProps; style?: React.CSSProperties; children?: React.ReactNode; [dataOrAria: `data-${string}` | `aria-${string}`]: any };

export const bottomNavigationClasses = generateUtilityClasses('MuiBottomNavigation', ['root']);
export const bottomNavigationActionClasses = generateUtilityClasses('MuiBottomNavigationAction', ['root', 'iconOnly', 'selected', 'label']);

const BottomNavigationRoot = styled('div', { name: 'MuiBottomNavigation', slot: 'Root', overridesResolver: (_props, styles) => styles.root })(({ theme }: any) => ({
    display: 'flex',
    justifyContent: 'center',
    height: 56,
    backgroundColor: theme.palette.background.paper,
}));

export interface BottomNavigationProps extends Common {
    value?: any;
    onChange?: (event: React.SyntheticEvent, value: any) => void;
    showLabels?: boolean;
}

export const BottomNavigation = React.forwardRef<HTMLDivElement, BottomNavigationProps>(function BottomNavigation(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiBottomNavigation' });
    const { children, className, onChange, showLabels = false, value, ...other } = props;
    const ownerState = { ...props, component: 'div', showLabels };
    const classes = composeClasses({ root: ['root'] }, (slot) => generateUtilityClass('MuiBottomNavigation', slot), props.classes);
    return (
        <BottomNavigationRoot as="div" className={clsx(classes.root, className)} ref={ref} ownerState={ownerState} {...other}>
            {React.Children.map(children, (child, childIndex) => {
                if (!React.isValidElement(child)) return null;
                const childProps = child.props as any;
                const childValue = childProps.value === undefined ? childIndex : childProps.value;
                return React.cloneElement(child as React.ReactElement<any>, {
                    selected: childValue === value,
                    showLabel: childProps.showLabel !== undefined ? childProps.showLabel : showLabels,
                    value: childValue,
                    onChange,
                });
            })}
        </BottomNavigationRoot>
    );
});

const BottomNavigationActionRoot = styled(ButtonBase, {
    name: 'MuiBottomNavigationAction',
    slot: 'Root',
    overridesResolver: (props, styles) => [styles.root, !props.ownerState.showLabel && !props.ownerState.selected && styles.iconOnly],
})(({ theme, ownerState }: any) => ({
    transition: theme.transitions.create(['color', 'padding-top'], { duration: theme.transitions.duration.short }),
    padding: '0px 12px',
    minWidth: 80,
    maxWidth: 168,
    color: theme.palette.text.secondary,
    flexDirection: 'column',
    flex: '1',
    ...(!ownerState.showLabel && !ownerState.selected && { paddingTop: 14 }),
    ...(!ownerState.showLabel && !ownerState.selected && !ownerState.label && { paddingTop: 0 }),
    [`&.${bottomNavigationActionClasses.selected}`]: { color: theme.palette.primary.main },
}));

const BottomNavigationActionLabel = styled('span', { name: 'MuiBottomNavigationAction', slot: 'Label', overridesResolver: (_props, styles) => styles.label })(({ theme, ownerState }: any) => ({
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.pxToRem(12),
    opacity: 1,
    transition: 'font-size 0.2s, opacity 0.2s',
    transitionDelay: '0.1s',
    ...(!ownerState.showLabel && !ownerState.selected && { opacity: 0, transitionDelay: '0s' }),
    [`&.${bottomNavigationActionClasses.selected}`]: { fontSize: theme.typography.pxToRem(14) },
}));

export interface BottomNavigationActionProps extends Common {
    label?: React.ReactNode;
    value?: any;
    icon?: React.ReactNode;
    onClick?: React.MouseEventHandler<HTMLButtonElement>;
    // Given by BottomNavigation.
    selected?: boolean;
    showLabel?: boolean;
    onChange?: (event: React.SyntheticEvent, value: any) => void;
    [extra: string]: any;
}

export const BottomNavigationAction = React.forwardRef<HTMLButtonElement, BottomNavigationActionProps>(function BottomNavigationAction(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiBottomNavigationAction' });
    const { className, icon, label, onChange, onClick, selected: _selected, showLabel: _showLabel, value, ...other } = props;
    const ownerState = props;
    const classes = composeClasses(
        {
            root: ['root', !props.showLabel && !props.selected && 'iconOnly', props.selected && 'selected'],
            label: ['label', !props.showLabel && !props.selected && 'iconOnly', props.selected && 'selected'],
        },
        (slot) => generateUtilityClass('MuiBottomNavigationAction', slot),
        props.classes,
    );
    const handleChange = (event: React.MouseEvent<HTMLButtonElement>) => {
        if (onChange) onChange(event, value);
        if (onClick) onClick(event);
    };
    return (
        <BottomNavigationActionRoot ref={ref} className={clsx(classes.root, className)} focusRipple onClick={handleChange} ownerState={ownerState} {...other}>
            {icon}
            <BottomNavigationActionLabel className={classes.label} ownerState={ownerState}>
                {label}
            </BottomNavigationActionLabel>
        </BottomNavigationActionRoot>
    );
});

export default BottomNavigation;
