'use client';
/**
 * Checkbox. Ported from @mui/material 5.18 Checkbox (MIT, MUI team), lean:
 * the props ezinputs passes — checked, onChange, size, color, disabled,
 * indeterminate, icon, checkedIcon, inputProps, tabIndex, onClick, sx — and
 * what FormControlLabel hands it. Not ported: `indeterminateIcon`,
 * `defaultChecked`. The CSS is MUI's in full.
 */
import * as React from 'react';
import { alpha } from '../color';
import { CheckBoxIcon, CheckBoxOutlineBlankIcon, IndeterminateCheckBoxIcon } from './internalIcons';
import { rootShouldForwardProp, styled } from './styles/material';
import SwitchBase, { type SwitchBaseProps } from './SwitchBase';
import { useDefaultProps } from './system/theming';
import { capitalize, clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';

export function getCheckboxUtilityClass(slot: string) {
    return generateUtilityClass('MuiCheckbox', slot);
}

export const checkboxClasses = generateUtilityClasses('MuiCheckbox', ['root', 'checked', 'disabled', 'indeterminate', 'colorPrimary', 'colorSecondary', 'sizeSmall', 'sizeMedium']);

export interface CheckboxProps extends SwitchBaseProps {
    color?: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';
    size?: 'small' | 'medium';
    indeterminate?: boolean;
    icon?: React.ReactElement<any>;
    checkedIcon?: React.ReactElement<any>;
}

const useUtilityClasses = (ownerState: any) => {
    const { classes, indeterminate, color, size } = ownerState;
    const slots = { root: ['root', indeterminate && 'indeterminate', `color${capitalize(color)}`, `size${capitalize(size)}`] };
    const composedClasses = composeClasses(slots, getCheckboxUtilityClass, classes);
    return { ...classes, ...composedClasses };
};

const CheckboxRoot = styled(SwitchBase, {
    shouldForwardProp: (prop: string) => rootShouldForwardProp(prop) || prop === 'classes',
    name: 'MuiCheckbox',
    slot: 'Root',
    overridesResolver: (props: any, styles: any) => {
        const { ownerState } = props;
        return [
            styles.root,
            ownerState.indeterminate && styles.indeterminate,
            styles[`size${capitalize(ownerState.size)}`],
            ownerState.color !== 'default' && styles[`color${capitalize(ownerState.color)}`],
        ];
    },
})(({ theme, ownerState }: any) => ({
    color: (theme.vars || theme).palette.text.secondary,
    ...(!ownerState.disableRipple && {
        '&:hover': {
            backgroundColor: theme.vars
                ? `rgba(${ownerState.color === 'default' ? theme.vars.palette.action.activeChannel : theme.vars.palette[ownerState.color].mainChannel} / ${theme.vars.palette.action.hoverOpacity})`
                : alpha(ownerState.color === 'default' ? theme.palette.action.active : theme.palette[ownerState.color].main, theme.palette.action.hoverOpacity),
            // Reset on touch devices, it doesn't add specificity
            '@media (hover: none)': { backgroundColor: 'transparent' },
        },
    }),
    ...(ownerState.color !== 'default' && {
        [`&.${checkboxClasses.checked}, &.${checkboxClasses.indeterminate}`]: { color: (theme.vars || theme).palette[ownerState.color].main },
        [`&.${checkboxClasses.disabled}`]: { color: (theme.vars || theme).palette.action.disabled },
    }),
}));

const defaultCheckedIcon = <CheckBoxIcon />;
const defaultIcon = <CheckBoxOutlineBlankIcon />;
const defaultIndeterminateIcon = <IndeterminateCheckBoxIcon />;

const Checkbox = React.forwardRef<HTMLSpanElement, CheckboxProps>(function Checkbox(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiCheckbox' });
    const { checkedIcon = defaultCheckedIcon, color = 'primary', icon: iconProp = defaultIcon, indeterminate = false, inputProps, size = 'medium', className, ...other } = props;
    const indeterminateIconProp = defaultIndeterminateIcon;
    const icon = indeterminate ? indeterminateIconProp : iconProp;
    const indeterminateIcon = indeterminate ? indeterminateIconProp : checkedIcon;
    const ownerState = { ...props, color, indeterminate, size };
    const classes = useUtilityClasses(ownerState);
    return (
        <CheckboxRoot
            type="checkbox"
            inputProps={{ 'data-indeterminate': indeterminate, ...inputProps }}
            icon={React.cloneElement(icon, { fontSize: icon.props.fontSize ?? size })}
            checkedIcon={React.cloneElement(indeterminateIcon, { fontSize: indeterminateIcon.props.fontSize ?? size })}
            ownerState={ownerState}
            ref={ref}
            className={clsx(classes.root, className)}
            {...other}
            classes={classes}
        />
    );
});

export default Checkbox;
