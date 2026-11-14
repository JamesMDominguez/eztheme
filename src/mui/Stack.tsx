'use client';
/**
 * Stack. Ported from @mui/system 5.18 createStack.js and @mui/material 5.18
 * Stack (MIT, MUI team): flex column or row, `spacing` as margins between
 * children (or `gap` with `useFlexGap`), responsive in theme order.
 */
import * as React from 'react';
import { extendSxProp } from './system/styleFunctionSx';
import { createUnarySpacing, getValue, handleBreakpoints, mergeBreakpointsInOrder, resolveBreakpointValues } from './system/style';
import { useDefaultProps } from './system/theming';
import { clsx, composeClasses, deepmerge, generateUtilityClass } from './system/utils';
import { styled } from './styles/material';
import type { DivProps, StyledComponent } from './types';

function joinChildren(children: React.ReactNode, separator: React.ReactElement) {
    const childrenArray = React.Children.toArray(children).filter(Boolean);
    return childrenArray.reduce<React.ReactNode[]>((output, child, index) => {
        output.push(child);
        if (index < childrenArray.length - 1) output.push(React.cloneElement(separator, { key: `separator-${index}` }));
        return output;
    }, []);
}

const getSideFromDirection = (direction: string) => (({ row: 'Left', 'row-reverse': 'Right', column: 'Top', 'column-reverse': 'Bottom' }) as Record<string, string>)[direction];

export const style = ({ ownerState, theme }: any) => {
    let styles: any = {
        display: 'flex',
        flexDirection: 'column',
        ...handleBreakpoints({ theme }, resolveBreakpointValues({ values: ownerState.direction, breakpoints: theme.breakpoints.values }), (propValue) => ({ flexDirection: propValue })),
    };
    if (ownerState.spacing) {
        const transformer = createUnarySpacing(theme);
        const base = Object.keys(theme.breakpoints.values).reduce<Record<string, boolean>>((acc, breakpoint) => {
            if ((typeof ownerState.spacing === 'object' && ownerState.spacing[breakpoint] != null) || (typeof ownerState.direction === 'object' && ownerState.direction[breakpoint] != null)) {
                acc[breakpoint] = true;
            }
            return acc;
        }, {});
        const directionValues = resolveBreakpointValues({ values: ownerState.direction, base });
        const spacingValues = resolveBreakpointValues({ values: ownerState.spacing, base });
        if (typeof directionValues === 'object') {
            Object.keys(directionValues).forEach((breakpoint, index, breakpoints) => {
                const directionValue = directionValues[breakpoint];
                if (!directionValue) {
                    const previousDirectionValue = index > 0 ? directionValues[breakpoints[index - 1]] : 'column';
                    directionValues[breakpoint] = previousDirectionValue;
                }
            });
        }
        const styleFromPropValue = (propValue: any, breakpoint?: string) => {
            if (ownerState.useFlexGap) return { gap: getValue(transformer, propValue) };
            return {
                '& > :not(style):not(style)': { margin: 0 },
                '& > :not(style) ~ :not(style)': {
                    [`margin${getSideFromDirection(breakpoint ? directionValues[breakpoint] : ownerState.direction)}`]: getValue(transformer, propValue),
                },
            };
        };
        styles = deepmerge(styles, handleBreakpoints({ theme }, spacingValues, styleFromPropValue));
    }
    styles = mergeBreakpointsInOrder(theme.breakpoints, styles);
    return styles;
};

const StackRoot = styled('div', { name: 'MuiStack', slot: 'Root', overridesResolver: (_props, styles) => styles.root })(style);

export type StackProps = DivProps;

const Stack = React.forwardRef<any, StackProps>(function Stack(inProps, ref) {
    const themeProps = useDefaultProps({ props: inProps, name: 'MuiStack' });
    const props = extendSxProp(themeProps);
    const { component = 'div', direction = 'column', spacing = 0, divider, children, className, useFlexGap = false, ...other } = props;
    const ownerState = { direction, spacing, useFlexGap };
    const classes = composeClasses({ root: ['root'] }, (slot) => generateUtilityClass('MuiStack', slot), {});
    return (
        <StackRoot as={component} ownerState={ownerState} ref={ref} className={clsx(classes.root, className)} {...other}>
            {divider ? joinChildren(children, divider) : children}
        </StackRoot>
    );
}) as any as StyledComponent<StackProps>;

export default Stack;
