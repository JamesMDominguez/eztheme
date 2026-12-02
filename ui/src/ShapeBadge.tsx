/**
 * ShapeBadge: a glyph on one of Material 3 Expressive's shapes, the way
 * ezInputs marks a form or a person in a list. The eight-point cookie by
 * default; `shapeForKey(title)` gives each record a shape of its own, so the
 * same form wears the same shape on every list.
 *
 * Under the pointer (inside a link or button) a badge morphs into its
 * partner, soft to cut or cut to soft; selected (`aria-selected`,
 * `aria-current="page"`) it settles on the soft square. Every outline has the
 * same run of commands, so the browser interpolates `d` in CSS: no script per
 * row. A browser without CSS `d` (Safari) keeps the shape still, and so does a
 * page with `data-ez-shape-still` on <html> (for themes that move in steps).
 * With reduced motion the shape changes without the morph.
 *
 * The geometry is the `shapemorph` library's, an optional peer dependency:
 * install it to use this module.
 *
 * HeroBurst: the large faint burst that bleeds off a hero card's corner. Put
 * it in a card that is `position: relative; overflow: hidden`.
 *
 * Classes: `ez-shape-badge`, `ez-shape-badge-glyph`, `ez-hero-burst`.
 */
import * as React from 'react';
import { cx } from './cx';
import styles from './ShapeBadge.module.css';
import { BADGE_RADIUS, BURST, COOKIE, SHAPE_LIBRARY, badgeOutline, badgePartner, pathForShape } from './shapeBadgeShapes';
import type { ShapeName } from './shapeBadgeShapes';

export { IDENTITY_SHAPES, SHAPE_LIBRARY, shapeForKey, shapeForKeyAt } from './shapeBadgeShapes';
export type { ShapeName } from './shapeBadgeShapes';

const PATHS = new Map<ShapeName, string>();
function badgePath(shape: ShapeName): string {
    const known = PATHS.get(shape);
    if (known) return known;
    const path = badgeOutline(SHAPE_LIBRARY[shape] || COOKIE, BADGE_RADIUS);
    PATHS.set(shape, path);
    return path;
}

export interface ShapeBadgeProps {
    /** The glyph: an icon, initials. */
    children?: React.ReactNode;
    /** The shape's colour: any CSS colour, usually a tint of the record's own. */
    fill: string;
    /** Width and height in px. */
    size?: number;
    /** Which shape; `shapeForKey(key)` picks one per record. */
    shape?: ShapeName;
    className?: string;
    style?: React.CSSProperties;
}

export function ShapeBadge({ children, fill, size = 32, shape = 'cookie', className, style }: ShapeBadgeProps) {
    const partner = badgePartner(shape);
    return (
        <span className={cx('ez-shape-badge', styles.badge, className)} style={{ ['--_size' as string]: `${size}px`, ...style } as React.CSSProperties}>
            <svg viewBox="-50 -50 100 100" width={size} height={size} aria-hidden="true" focusable="false" className={styles.svg}>
                <path className={styles.path} d={badgePath(shape)} fill={fill} data-ez-badge-shape={partner} />
            </svg>
            {children != null && <span className={cx('ez-shape-badge-glyph', styles.glyph)}>{children}</span>}
        </span>
    );
}

export interface HeroBurstProps {
    fill: string;
    /** Width and height in px. */
    size?: number;
    className?: string;
    style?: React.CSSProperties;
}

export function HeroBurst({ fill, size = 300, className, style }: HeroBurstProps) {
    const r = size / 2;
    const d = React.useMemo(() => pathForShape(BURST, r), [r]);
    return (
        <svg
            viewBox={`${-r} ${-r} ${size} ${size}`}
            width={size}
            height={size}
            aria-hidden="true"
            focusable="false"
            className={cx('ez-hero-burst', styles.burst, className)}
            style={style}
        >
            <path d={d} fill={fill} />
        </svg>
    );
}

export default ShapeBadge;
