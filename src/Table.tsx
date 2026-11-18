'use client';
/**
 * Table, TableHead, TableBody, TableRow, TableCell, TableContainer: MUI's
 * (@mui/material 5.18, MIT), lean. Table `size` small / medium; a cell in a
 * TableHead is a `th scope="col"` in the head style, else a `td`; TableCell
 * `align`. TableContainer scrolls sideways and, with `paper="outlined"`, is
 * the flat outlined Paper MUI's `component={Paper} variant="outlined"` drew.
 * The cell rule is `--ez-table-rule` (the divider, made opaque and lightened
 * as MUI did), or the theme's own MuiTableCell borderColor.
 *
 * Classes: `ez-table`, `ez-table-head`, `ez-table-body`, `ez-table-row`,
 * `ez-table-cell` (+ `ez-table-cell-head`), `ez-table-container`.
 * MUI → kit: `sx` → `className`.
 */
import * as React from 'react';
import { cx } from './cx';
import { Paper } from './Paper';
import styles from './Table.module.css';

const SizeContext = React.createContext<'small' | 'medium'>('medium');
const HeadContext = React.createContext<'head' | 'body' | undefined>(undefined);

export interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
    size?: 'small' | 'medium';
}

export const Table = React.forwardRef<HTMLTableElement, TableProps>(function Table({ size = 'medium', className, ...other }, ref) {
    return (
        <SizeContext.Provider value={size}>
            <table ref={ref} className={cx('ez-table', styles.table, className)} {...other} />
        </SizeContext.Provider>
    );
});

export const TableHead = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(function TableHead({ className, ...other }, ref) {
    return (
        <HeadContext.Provider value="head">
            <thead ref={ref} className={cx('ez-table-head', styles.head, className)} {...other} />
        </HeadContext.Provider>
    );
});

export const TableBody = React.forwardRef<HTMLTableSectionElement, React.HTMLAttributes<HTMLTableSectionElement>>(function TableBody({ className, ...other }, ref) {
    return (
        <HeadContext.Provider value="body">
            <tbody ref={ref} className={cx('ez-table-body', styles.body, className)} {...other} />
        </HeadContext.Provider>
    );
});

export const TableRow = React.forwardRef<HTMLTableRowElement, React.HTMLAttributes<HTMLTableRowElement>>(function TableRow({ className, ...other }, ref) {
    return <tr ref={ref} className={cx('ez-table-row', styles.row, className)} {...other} />;
});

export interface TableCellProps extends Omit<React.TdHTMLAttributes<HTMLTableCellElement>, 'align'> {
    align?: 'inherit' | 'left' | 'center' | 'right' | 'justify';
}

export const TableCell = React.forwardRef<HTMLTableCellElement, TableCellProps>(function TableCell({ align = 'inherit', className, ...other }, ref) {
    const size = React.useContext(SizeContext);
    const level = React.useContext(HeadContext);
    const head = level === 'head';
    const Element = head ? 'th' : 'td';
    return (
        <Element
            ref={ref as React.Ref<HTMLTableCellElement>}
            scope={head ? 'col' : undefined}
            className={cx('ez-table-cell', styles.cell, head && cx('ez-table-cell-head', styles.cellHead), level === 'body' && styles.cellBody, size === 'small' && styles.cellSmall, align !== 'inherit' && styles[`align-${align}`], className)}
            {...other}
        />
    );
});

export interface TableContainerProps extends React.HTMLAttributes<HTMLDivElement> {
    /** Draw the container as a flat outlined Paper (MUI's component={Paper} variant="outlined"). */
    paper?: 'outlined';
}

export const TableContainer = React.forwardRef<HTMLDivElement, TableContainerProps>(function TableContainer({ paper, className, ...other }, ref) {
    if (paper === 'outlined') return <Paper ref={ref} elevation={0} className={cx('ez-table-container', styles.outlined, styles.container, className)} {...other} />;
    return <div ref={ref} className={cx('ez-table-container', styles.container, className)} {...other} />;
});

export default Table;
