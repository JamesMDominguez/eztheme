'use client';
/**
 * Container. Ported from @mui/system 5.18 createContainer.js and
 * @mui/material 5.18 Container (MIT, MUI team): centred, gutters that widen
 * at `sm`, a `maxWidth` breakpoint (`lg` by default) or `fixed` steps.
 */
import * as React from 'react';
import { useDefaultProps } from './system/theming';
import { capitalize, clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import { styled } from './styles/material';
import type { DivProps, StyledComponent } from './types';

export const containerClasses = generateUtilityClasses('MuiContainer', [
    'root', 'disableGutters', 'fixed', 'maxWidthXs', 'maxWidthSm', 'maxWidthMd', 'maxWidthLg', 'maxWidthXl',
]);

const useUtilityClasses = (ownerState: any) => {
    const { classes, fixed, disableGutters, maxWidth } = ownerState;
    const slots = { root: ['root', maxWidth && `maxWidth${capitalize(String(maxWidth))}`, fixed && 'fixed', disableGutters && 'disableGutters'] };
    return composeClasses(slots, (slot) => generateUtilityClass('MuiContainer', slot), classes);
};

const ContainerRoot = styled('div', {
    name: 'MuiContainer',
    slot: 'Root',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [styles.root, styles[`maxWidth${capitalize(String(ownerState.maxWidth))}`], ownerState.fixed && styles.fixed, ownerState.disableGutters && styles.disableGutters];
    },
})(
    ({ theme, ownerState }: any) => ({
        width: '100%',
        marginLeft: 'auto',
        boxSizing: 'border-box',
        marginRight: 'auto',
        display: 'block',
        ...(!ownerState.disableGutters && {
            paddingLeft: theme.spacing(2),
            paddingRight: theme.spacing(2),
            [theme.breakpoints.up('sm')]: { paddingLeft: theme.spacing(3), paddingRight: theme.spacing(3) },
        }),
    }),
    ({ theme, ownerState }: any) => ownerState.fixed && Object.keys(theme.breakpoints.values).reduce((acc: Record<string, any>, breakpoint) => {
        const value = theme.breakpoints.values[breakpoint];
        if (value !== 0) acc[theme.breakpoints.up(breakpoint)] = { maxWidth: `${value}${theme.breakpoints.unit}` };
        return acc;
    }, {}),
    ({ theme, ownerState }: any) => ({
        ...(ownerState.maxWidth === 'xs' && { [theme.breakpoints.up('xs')]: { maxWidth: Math.max(theme.breakpoints.values.xs, 444) } }),
        ...(ownerState.maxWidth && ownerState.maxWidth !== 'xs' && {
            [theme.breakpoints.up(ownerState.maxWidth)]: { maxWidth: `${theme.breakpoints.values[ownerState.maxWidth]}${theme.breakpoints.unit}` },
        }),
    }),
);

export type ContainerProps = DivProps;

const Container = React.forwardRef<any, ContainerProps>(function Container(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiContainer' });
    const { className, component = 'div', disableGutters = false, fixed = false, maxWidth = 'lg', classes: _classes, ...other } = props;
    const ownerState = { ...props, component, disableGutters, fixed, maxWidth };
    const classes = useUtilityClasses(ownerState);
    return <ContainerRoot as={component} ownerState={ownerState} className={clsx(classes.root, className)} ref={ref} {...other} />;
}) as any as StyledComponent<ContainerProps>;

export default Container;
