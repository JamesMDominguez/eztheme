/**
 * Divider: a hairline, as MUI's Divider drew it (@mui/material 5.18, MIT):
 * an `hr`, horizontal or vertical, in the theme's divider colour. Only what
 * the app passes: `orientation`, `flexItem`. In a Menu, use MenuDivider.
 *
 * Classes: `ez-divider` (globals.css's drawer rules match `hr` already).
 * MUI → kit: same props; `sx` → className.
 */
import * as React from 'react';
import { cx } from './cx';
import styles from './Divider.module.css';

export interface DividerProps extends React.HTMLAttributes<HTMLHRElement> {
    orientation?: 'horizontal' | 'vertical';
    /** Stretch to the flex row's height (a vertical divider in a toolbar). */
    flexItem?: boolean;
}

export const Divider = React.forwardRef<HTMLHRElement, DividerProps>(function Divider({ orientation = 'horizontal', flexItem = false, className, ...other }, ref) {
    return (
        <hr
            ref={ref}
            className={cx('ez-divider', styles.root, orientation === 'vertical' && styles.vertical, flexItem && styles.flexItem, className)}
            {...other}
        />
    );
});

export default Divider;
