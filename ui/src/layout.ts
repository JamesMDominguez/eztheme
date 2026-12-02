/**
 * The class names that replace <Stack>: put one on the element, and the rest
 * of what the Stack's props said (alignItems, gap, padding, the spacing value)
 * in your own CSS Module class beside it. See README, "Layout".
 *
 *   <Stack direction="row" spacing={1} alignItems="center">     before
 *   <div className={cx(stack.spacedRow, styles.toolbar)}>       after
 *   .toolbar { --ez-stack-space: 8px; align-items: center; }
 *
 * `column` / `row` are a Stack with no `spacing`; `spacedColumn` /
 * `spacedRow` a Stack with one (MUI's margin rule, read from
 * --ez-stack-space). `useFlexGap` or `gap` means plain `gap` in your class
 * with `column` / `row`.
 */
import layout from './layout.module.css';

export const stack = {
    column: layout.column as string,
    row: layout.row as string,
    spacedColumn: layout.spacedColumn as string,
    spacedRow: layout.spacedRow as string,
};

export { cx } from './cx';
