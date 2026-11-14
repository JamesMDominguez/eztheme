'use client';
/**
 * Table, TableHead, TableBody, TableRow, TableCell and TableContainer. Ported
 * from @mui/material 5.18 (MIT, MUI team), lean: the props ezinputs passes —
 * Table `size`, TableCell `align`, TableContainer `component` (a Paper,
 * `variant="outlined"`), `sx` throughout — with MUI's DOM, classes, CSS and
 * the head/body context that makes a head cell a `th scope="col"`. Not ported:
 * `padding`, `stickyHeader`, `sortDirection`, `hover`/`selected` rows, or a
 * `component` on anything but TableContainer.
 */
import * as React from 'react';
import { alpha, darken, lighten } from '../color';
import { styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { capitalize, clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import type { SxProps } from './types';

type Common = { className?: string; classes?: Record<string, string>; sx?: SxProps; style?: React.CSSProperties; children?: React.ReactNode; [dataOrAria: `data-${string}` | `aria-${string}`]: any };

const TableContext = React.createContext<{ padding: string; size: string; stickyHeader: boolean } | undefined>(undefined);
const Tablelvl2Context = React.createContext<{ variant: 'head' | 'body' | 'footer' } | undefined>(undefined);

// ---------------------------------------------------------------- Table

export const tableClasses = generateUtilityClasses('MuiTable', ['root', 'stickyHeader']);

const TableRoot = styled('table', {
    name: 'MuiTable',
    slot: 'Root',
    overridesResolver: (props, styles) => [styles.root, props.ownerState.stickyHeader && styles.stickyHeader],
})(({ theme, ownerState }: any) => ({
    display: 'table',
    width: '100%',
    borderCollapse: 'collapse',
    borderSpacing: 0,
    '& caption': { ...theme.typography.body2, padding: theme.spacing(2), color: theme.palette.text.secondary, textAlign: 'left', captionSide: 'bottom' },
    ...(ownerState.stickyHeader && { borderCollapse: 'separate' }),
}));

export interface TableProps extends Common {
    size?: 'small' | 'medium';
}

export const Table = React.forwardRef<HTMLTableElement, TableProps>(function Table(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiTable' });
    const { className, size = 'medium', ...other } = props;
    const ownerState = { ...props, component: 'table', padding: 'normal', size, stickyHeader: false };
    const classes = composeClasses({ root: ['root'] }, (slot) => generateUtilityClass('MuiTable', slot), props.classes);
    const table = React.useMemo(() => ({ padding: 'normal', size, stickyHeader: false }), [size]);
    return (
        <TableContext.Provider value={table}>
            <TableRoot as="table" role={null} ref={ref} className={clsx(classes.root, className)} ownerState={ownerState} {...other} />
        </TableContext.Provider>
    );
});

// ---------------------------------------------------------------- TableHead, TableBody

export const tableHeadClasses = generateUtilityClasses('MuiTableHead', ['root']);
export const tableBodyClasses = generateUtilityClasses('MuiTableBody', ['root']);

const TableHeadRoot = styled('thead', { name: 'MuiTableHead', slot: 'Root', overridesResolver: (_props, styles) => styles.root })({ display: 'table-header-group' });
const TableBodyRoot = styled('tbody', { name: 'MuiTableBody', slot: 'Root', overridesResolver: (_props, styles) => styles.root })({ display: 'table-row-group' });

const headLevel = { variant: 'head' as const };
const bodyLevel = { variant: 'body' as const };

export const TableHead = React.forwardRef<HTMLTableSectionElement, Common>(function TableHead(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiTableHead' });
    const { className, ...other } = props;
    const ownerState = { ...props, component: 'thead' };
    const classes = composeClasses({ root: ['root'] }, (slot) => generateUtilityClass('MuiTableHead', slot), props.classes);
    return (
        <Tablelvl2Context.Provider value={headLevel}>
            <TableHeadRoot as="thead" className={clsx(classes.root, className)} ref={ref} role={null} ownerState={ownerState} {...other} />
        </Tablelvl2Context.Provider>
    );
});

export const TableBody = React.forwardRef<HTMLTableSectionElement, Common>(function TableBody(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiTableBody' });
    const { className, ...other } = props;
    const ownerState = { ...props, component: 'tbody' };
    const classes = composeClasses({ root: ['root'] }, (slot) => generateUtilityClass('MuiTableBody', slot), props.classes);
    return (
        <Tablelvl2Context.Provider value={bodyLevel}>
            <TableBodyRoot className={clsx(classes.root, className)} as="tbody" ref={ref} role={null} ownerState={ownerState} {...other} />
        </Tablelvl2Context.Provider>
    );
});

// ---------------------------------------------------------------- TableRow

export const tableRowClasses = generateUtilityClasses('MuiTableRow', ['root', 'selected', 'hover', 'head', 'footer']);

const TableRowRoot = styled('tr', {
    name: 'MuiTableRow',
    slot: 'Root',
    overridesResolver: (props, styles) => [styles.root, props.ownerState.head && styles.head, props.ownerState.footer && styles.footer],
})(({ theme }: any) => ({
    color: 'inherit',
    display: 'table-row',
    verticalAlign: 'middle',
    outline: 0,
    [`&.${tableRowClasses.hover}:hover`]: { backgroundColor: theme.palette.action.hover },
    [`&.${tableRowClasses.selected}`]: {
        backgroundColor: alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity),
        '&:hover': { backgroundColor: alpha(theme.palette.primary.main, theme.palette.action.selectedOpacity + theme.palette.action.hoverOpacity) },
    },
}));

export const TableRow = React.forwardRef<HTMLTableRowElement, Common>(function TableRow(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiTableRow' });
    const { className, ...other } = props;
    const tablelvl2 = React.useContext(Tablelvl2Context);
    const head = tablelvl2 && tablelvl2.variant === 'head';
    const footer = tablelvl2 && tablelvl2.variant === 'footer';
    const ownerState = { ...props, component: 'tr', hover: false, selected: false, head, footer };
    const classes = composeClasses({ root: ['root', head && 'head', footer && 'footer'] }, (slot) => generateUtilityClass('MuiTableRow', slot), props.classes);
    return <TableRowRoot as="tr" ref={ref} className={clsx(classes.root, className)} role={null} ownerState={ownerState} {...other} />;
});

// ---------------------------------------------------------------- TableCell

export const tableCellClasses = generateUtilityClasses('MuiTableCell', [
    'root', 'head', 'body', 'footer', 'sizeSmall', 'sizeMedium', 'paddingCheckbox', 'paddingNone', 'alignLeft', 'alignCenter', 'alignRight', 'alignJustify', 'stickyHeader',
]);

const TableCellRoot = styled('td', {
    name: 'MuiTableCell',
    slot: 'Root',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [
            styles.root,
            styles[ownerState.variant],
            styles[`size${capitalize(ownerState.size)}`],
            ownerState.padding !== 'normal' && styles[`padding${capitalize(ownerState.padding)}`],
            ownerState.align !== 'inherit' && styles[`align${capitalize(ownerState.align)}`],
            ownerState.stickyHeader && styles.stickyHeader,
        ];
    },
})(({ theme, ownerState }: any) => ({
    ...theme.typography.body2,
    display: 'table-cell',
    verticalAlign: 'inherit',
    // MUI's value has a line break and indentation in it; kept, so it serializes the same.
    borderBottom: `1px solid
    ${theme.palette.mode === 'light' ? lighten(alpha(theme.palette.divider, 1), 0.88) : darken(alpha(theme.palette.divider, 1), 0.68)}`,
    textAlign: 'left',
    padding: 16,
    ...(ownerState.variant === 'head' && { color: theme.palette.text.primary, lineHeight: theme.typography.pxToRem(24), fontWeight: theme.typography.fontWeightMedium }),
    ...(ownerState.variant === 'body' && { color: theme.palette.text.primary }),
    ...(ownerState.variant === 'footer' && { color: theme.palette.text.secondary, lineHeight: theme.typography.pxToRem(21), fontSize: theme.typography.pxToRem(12) }),
    ...(ownerState.size === 'small' && { padding: '6px 16px', [`&.${tableCellClasses.paddingCheckbox}`]: { width: 24, padding: '0 12px 0 16px', '& > *': { padding: 0 } } }),
    ...(ownerState.align === 'left' && { textAlign: 'left' }),
    ...(ownerState.align === 'center' && { textAlign: 'center' }),
    ...(ownerState.align === 'right' && { textAlign: 'right', flexDirection: 'row-reverse' }),
    ...(ownerState.align === 'justify' && { textAlign: 'justify' }),
}));

export interface TableCellProps extends Common {
    align?: 'inherit' | 'left' | 'center' | 'right' | 'justify';
    colSpan?: number;
}

export const TableCell = React.forwardRef<HTMLTableCellElement, TableCellProps>(function TableCell(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiTableCell' });
    const { align = 'inherit', className, ...other } = props;
    const table = React.useContext(TableContext);
    const tablelvl2 = React.useContext(Tablelvl2Context);
    const isHeadCell = tablelvl2 && tablelvl2.variant === 'head';
    const component = isHeadCell ? 'th' : 'td';
    const scope = component === 'td' ? undefined : isHeadCell ? 'col' : undefined;
    const variant = tablelvl2 && tablelvl2.variant;
    const ownerState = {
        ...props,
        align,
        component,
        padding: table && table.padding ? table.padding : 'normal',
        size: table && table.size ? table.size : 'medium',
        sortDirection: undefined,
        stickyHeader: variant === 'head' && table && table.stickyHeader,
        variant,
    };
    const classes = composeClasses(
        {
            root: [
                'root', variant, ownerState.stickyHeader && 'stickyHeader', align !== 'inherit' && `align${capitalize(align)}`,
                ownerState.padding !== 'normal' && `padding${capitalize(ownerState.padding)}`, `size${capitalize(ownerState.size)}`,
            ],
        },
        (slot) => generateUtilityClass('MuiTableCell', slot),
        props.classes,
    );
    return <TableCellRoot as={component} ref={ref} className={clsx(classes.root, className)} aria-sort={null} scope={scope} ownerState={ownerState} {...other} />;
});

// ---------------------------------------------------------------- TableContainer

export const tableContainerClasses = generateUtilityClasses('MuiTableContainer', ['root']);

const TableContainerRoot = styled('div', { name: 'MuiTableContainer', slot: 'Root', overridesResolver: (_props, styles) => styles.root })({
    width: '100%',
    overflowX: 'auto',
});

export interface TableContainerProps extends Common {
    component?: React.ElementType;
    variant?: string;
}

export const TableContainer = React.forwardRef<HTMLDivElement, TableContainerProps>(function TableContainer(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiTableContainer' });
    const { className, component = 'div', ...other } = props;
    const ownerState = { ...props, component };
    const classes = composeClasses({ root: ['root'] }, (slot) => generateUtilityClass('MuiTableContainer', slot), props.classes);
    return <TableContainerRoot ref={ref} as={component} className={clsx(classes.root, className)} ownerState={ownerState} {...other} />;
});

export default Table;
