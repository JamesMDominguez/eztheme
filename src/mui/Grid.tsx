'use client';
/**
 * Grid (MUI 5's flexbox Grid, not Grid2). Ported from @mui/material 5.18
 * Grid (MIT, MUI team): containers with negative-margin spacing, items sized
 * in twelfths per breakpoint, the same `MuiGrid-*` classes.
 */
import * as React from 'react';
import { extendSxProp } from './system/styleFunctionSx';
import { handleBreakpoints, resolveBreakpointValues } from './system/style';
import { useDefaultProps } from './system/theming';
import { clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import { styled, useTheme } from './styles/material';
import type { DivProps, StyledComponent } from './types';

export function getGridUtilityClass(slot: string) {
    return generateUtilityClass('MuiGrid', slot);
}

const SPACINGS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const DIRECTIONS = ['column-reverse', 'column', 'row-reverse', 'row'];
const WRAPS = ['nowrap', 'wrap-reverse', 'wrap'];
const GRID_SIZES = ['auto', true, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export const gridClasses = generateUtilityClasses('MuiGrid', [
    'root', 'container', 'item', 'zeroMinWidth',
    ...SPACINGS.map((spacing) => `spacing-xs-${spacing}`),
    ...DIRECTIONS.map((direction) => `direction-xs-${direction}`),
    ...WRAPS.map((wrap) => `wrap-xs-${wrap}`),
    ...GRID_SIZES.map((size) => `grid-xs-${size}`),
    ...GRID_SIZES.map((size) => `grid-sm-${size}`),
    ...GRID_SIZES.map((size) => `grid-md-${size}`),
    ...GRID_SIZES.map((size) => `grid-lg-${size}`),
    ...GRID_SIZES.map((size) => `grid-xl-${size}`),
]);

const GridContext = React.createContext<any>(undefined);

function getOffset(val: any) {
    const parse = parseFloat(val);
    return `${parse}${String(val).replace(String(parse), '') || 'px'}`;
}

export function generateGrid({ theme, ownerState }: any) {
    let size: any;
    return theme.breakpoints.keys.reduce((globalStyles: Record<string, any>, breakpoint: string) => {
        let styles: Record<string, any> = {};
        if (ownerState[breakpoint]) size = ownerState[breakpoint];
        if (!size) return globalStyles;
        if (size === true) {
            styles = { flexBasis: 0, flexGrow: 1, maxWidth: '100%' };
        } else if (size === 'auto') {
            styles = { flexBasis: 'auto', flexGrow: 0, flexShrink: 0, maxWidth: 'none', width: 'auto' };
        } else {
            const columnsBreakpointValues = resolveBreakpointValues({ values: ownerState.columns, breakpoints: theme.breakpoints.values });
            const columnValue = typeof columnsBreakpointValues === 'object' ? columnsBreakpointValues[breakpoint] : columnsBreakpointValues;
            if (columnValue === undefined || columnValue === null) return globalStyles;
            const width = `${Math.round((size / columnValue) * 10e7) / 10e5}%`;
            let more = {};
            if (ownerState.container && ownerState.item && ownerState.columnSpacing !== 0) {
                const themeSpacing = theme.spacing(ownerState.columnSpacing);
                if (themeSpacing !== '0px') {
                    const fullWidth = `calc(${width} + ${getOffset(themeSpacing)})`;
                    more = { flexBasis: fullWidth, maxWidth: fullWidth };
                }
            }
            styles = { flexBasis: width, flexGrow: 0, maxWidth: width, ...more };
        }
        if (theme.breakpoints.values[breakpoint] === 0) Object.assign(globalStyles, styles);
        else globalStyles[theme.breakpoints.up(breakpoint)] = styles;
        return globalStyles;
    }, {});
}

export function generateDirection({ theme, ownerState }: any) {
    const directionValues = resolveBreakpointValues({ values: ownerState.direction, breakpoints: theme.breakpoints.values });
    return handleBreakpoints({ theme }, directionValues, (propValue) => {
        const output: Record<string, any> = { flexDirection: propValue };
        if (propValue.indexOf('column') === 0) output[`& > .${gridClasses.item}`] = { maxWidth: 'none' };
        return output;
    });
}

function extractZeroValueBreakpointKeys({ breakpoints, values }: { breakpoints: Record<string, number>; values: Record<string, any> }) {
    let nonZeroKey = '';
    Object.keys(values).forEach((key) => {
        if (nonZeroKey !== '') return;
        if (values[key] !== 0) nonZeroKey = key;
    });
    const sortedBreakpointKeysByValue = Object.keys(breakpoints).sort((a, b) => breakpoints[a] - breakpoints[b]);
    return sortedBreakpointKeysByValue.slice(0, sortedBreakpointKeysByValue.indexOf(nonZeroKey));
}

function generateGap(axis: 'row' | 'column') {
    return ({ theme, ownerState }: any) => {
        const { container } = ownerState;
        const spacingValue = axis === 'row' ? ownerState.rowSpacing : ownerState.columnSpacing;
        let styles = {};
        if (container && spacingValue !== 0) {
            const spacingValues = resolveBreakpointValues({ values: spacingValue, breakpoints: theme.breakpoints.values });
            let zeroValueBreakpointKeys: string[] | undefined;
            if (typeof spacingValues === 'object') zeroValueBreakpointKeys = extractZeroValueBreakpointKeys({ breakpoints: theme.breakpoints.values, values: spacingValues });
            styles = handleBreakpoints({ theme }, spacingValues, (propValue, breakpoint) => {
                const themeSpacing = theme.spacing(propValue);
                if (themeSpacing !== '0px') {
                    return axis === 'row'
                        ? { marginTop: `-${getOffset(themeSpacing)}`, [`& > .${gridClasses.item}`]: { paddingTop: getOffset(themeSpacing) } }
                        : { width: `calc(100% + ${getOffset(themeSpacing)})`, marginLeft: `-${getOffset(themeSpacing)}`, [`& > .${gridClasses.item}`]: { paddingLeft: getOffset(themeSpacing) } };
                }
                if (zeroValueBreakpointKeys?.includes(breakpoint as string)) return {};
                return axis === 'row'
                    ? { marginTop: 0, [`& > .${gridClasses.item}`]: { paddingTop: 0 } }
                    : { width: '100%', marginLeft: 0, [`& > .${gridClasses.item}`]: { paddingLeft: 0 } };
            });
        }
        return styles;
    };
}

export const generateRowGap = generateGap('row');
export const generateColumnGap = generateGap('column');

export function resolveSpacingStyles(spacing: any, breakpoints: string[], styles: Record<string, any> = {}) {
    if (!spacing || spacing <= 0) return [];
    if ((typeof spacing === 'string' && !Number.isNaN(Number(spacing))) || typeof spacing === 'number') return [styles[`spacing-xs-${String(spacing)}`]];
    const spacingStyles: any[] = [];
    breakpoints.forEach((breakpoint) => {
        const value = spacing[breakpoint];
        if (Number(value) > 0) spacingStyles.push(styles[`spacing-${breakpoint}-${String(value)}`]);
    });
    return spacingStyles;
}

const GridRoot = styled('div', {
    name: 'MuiGrid',
    slot: 'Root',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        const { container, direction, item, spacing, wrap, zeroMinWidth, breakpoints } = ownerState;
        let spacingStyles: any[] = [];
        if (container) spacingStyles = resolveSpacingStyles(spacing, breakpoints, styles);
        const breakpointsStyles: any[] = [];
        breakpoints.forEach((breakpoint: string) => {
            const value = ownerState[breakpoint];
            if (value) breakpointsStyles.push(styles[`grid-${breakpoint}-${String(value)}`]);
        });
        return [
            styles.root,
            container && styles.container,
            item && styles.item,
            zeroMinWidth && styles.zeroMinWidth,
            ...spacingStyles,
            direction !== 'row' && styles[`direction-xs-${String(direction)}`],
            wrap !== 'wrap' && styles[`wrap-xs-${String(wrap)}`],
            ...breakpointsStyles,
        ];
    },
})(
    ({ ownerState }: any) => ({
        boxSizing: 'border-box',
        ...(ownerState.container && { display: 'flex', flexWrap: 'wrap', width: '100%' }),
        ...(ownerState.item && { margin: 0 }),
        ...(ownerState.zeroMinWidth && { minWidth: 0 }),
        ...(ownerState.wrap !== 'wrap' && { flexWrap: ownerState.wrap }),
    }),
    generateDirection,
    generateRowGap,
    generateColumnGap,
    generateGrid,
);

export function resolveSpacingClasses(spacing: any, breakpoints: string[]) {
    if (!spacing || spacing <= 0) return [];
    if ((typeof spacing === 'string' && !Number.isNaN(Number(spacing))) || typeof spacing === 'number') return [`spacing-xs-${String(spacing)}`];
    const classes: string[] = [];
    breakpoints.forEach((breakpoint) => {
        const value = spacing[breakpoint];
        if (Number(value) > 0) classes.push(`spacing-${breakpoint}-${String(value)}`);
    });
    return classes;
}

const useUtilityClasses = (ownerState: any) => {
    const { classes, container, direction, item, spacing, wrap, zeroMinWidth, breakpoints } = ownerState;
    let spacingClasses: string[] = [];
    if (container) spacingClasses = resolveSpacingClasses(spacing, breakpoints);
    const breakpointsClasses: string[] = [];
    breakpoints.forEach((breakpoint: string) => {
        const value = ownerState[breakpoint];
        if (value) breakpointsClasses.push(`grid-${breakpoint}-${String(value)}`);
    });
    const slots = {
        root: [
            'root', container && 'container', item && 'item', zeroMinWidth && 'zeroMinWidth', ...spacingClasses,
            direction !== 'row' && `direction-xs-${String(direction)}`, wrap !== 'wrap' && `wrap-xs-${String(wrap)}`, ...breakpointsClasses,
        ],
    };
    return composeClasses(slots, getGridUtilityClass, classes);
};

export type GridProps = DivProps;

const Grid = React.forwardRef<any, GridProps>(function Grid(inProps, ref) {
    const themeProps = useDefaultProps({ props: inProps, name: 'MuiGrid' });
    const { breakpoints } = useTheme<any>();
    const props = extendSxProp(themeProps);
    const {
        className,
        columns: columnsProp,
        columnSpacing: columnSpacingProp,
        component = 'div',
        container = false,
        direction = 'row',
        item = false,
        rowSpacing: rowSpacingProp,
        spacing = 0,
        wrap = 'wrap',
        zeroMinWidth = false,
        ...other
    } = props;
    const rowSpacing = rowSpacingProp || spacing;
    const columnSpacing = columnSpacingProp || spacing;
    const columnsContext = React.useContext(GridContext);
    const columns = container ? columnsProp || 12 : columnsContext;
    const breakpointsValues: Record<string, any> = {};
    const otherFiltered: Record<string, any> = { ...other };
    breakpoints.keys.forEach((breakpoint: string) => {
        if (other[breakpoint] != null) {
            breakpointsValues[breakpoint] = other[breakpoint];
            delete otherFiltered[breakpoint];
        }
    });
    const ownerState = {
        ...props, columns, container, direction, item, rowSpacing, columnSpacing, wrap, zeroMinWidth, spacing,
        ...breakpointsValues,
        breakpoints: breakpoints.keys,
    };
    const classes = useUtilityClasses(ownerState);
    return (
        <GridContext.Provider value={columns}>
            <GridRoot ownerState={ownerState} className={clsx(classes.root, className)} as={component} ref={ref} {...otherFiltered} />
        </GridContext.Provider>
    );
}) as any as StyledComponent<GridProps>;

export default Grid;
