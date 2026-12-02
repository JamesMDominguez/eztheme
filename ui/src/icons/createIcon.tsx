import { forwardRef, type CSSProperties, type ReactNode, type SVGProps } from 'react';
import styles from './Icon.module.css';

export type IconFontSize = 'small' | 'medium' | 'large' | 'inherit';
/** The theme colours an icon can take by name: each is the --ez-* token MUI's palette colour became. */
export type IconColor = 'inherit' | 'primary' | 'error' | 'warning' | 'success';

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'color' | 'fontSize' | 'ref'> {
    /** 24px by default; small is 20px, large 35px, inherit follows the text. */
    fontSize?: IconFontSize;
    /** An exact size (a number is px). Replaces MUI's `sx={{ fontSize }}`. */
    size?: number | string;
    /** A theme colour by name. */
    color?: IconColor;
    /** Any colour for the glyph. Replaces MUI's `sx={{ color }}`. */
    tint?: string;
    /** A colour as the SVG's own `color` attribute, which any CSS rule outranks (MUI's htmlColor). */
    htmlColor?: string;
    /** Makes the icon an image with this accessible name instead of decoration. */
    titleAccess?: string;
}

const COLOR: Record<Exclude<IconColor, 'inherit'>, string> = {
    primary: 'var(--ez-accent)',
    error: 'var(--ez-danger)',
    warning: 'var(--ez-warning)',
    success: 'var(--ez-success)',
};

/**
 * One Material icon, drawn the way MUI's SvgIcon draws it: 1em square,
 * filled with the current colour, 24px unless told otherwise.
 *
 * Size and colour go through the icon's own one-class rule, as MUI's sx does,
 * not an inline style: a parent rule that styles its icons
 * (`& .ez-icon { font-size: 24px }`, a theme's icon colour in globals.css)
 * still outranks them, exactly as it outranked MUI's. `style` stays inline
 * for callers that already passed an inline style. `ez-icon` is the stable
 * class for stylesheets; globals.css matches it beside .MuiSvgIcon-root while
 * both kinds are on screen.
 */
export function createIcon(name: string, viewBox: string | undefined, children: ReactNode) {
    const Icon = forwardRef<SVGSVGElement, IconProps>(function Icon(
        { fontSize = 'medium', size, color, tint, htmlColor, titleAccess, className, style, ...rest },
        ref,
    ) {
        const ink = tint ?? (color && color !== 'inherit' ? COLOR[color] : undefined);
        const vars: Record<string, string> = {};
        if (size !== undefined) vars['--ez-icon-size'] = typeof size === 'number' ? `${size}px` : size;
        if (ink !== undefined) vars['--ez-icon-tint'] = ink;
        const merged = Object.keys(vars).length ? ({ ...vars, ...style } as CSSProperties) : style;
        return (
            <svg
                ref={ref}
                className={['ez-icon', styles.icon, size !== undefined ? styles.sized : styles[fontSize], ink !== undefined && styles.tinted, className].filter(Boolean).join(' ')}
                style={merged}
                color={htmlColor}
                focusable="false"
                aria-hidden={titleAccess ? undefined : true}
                role={titleAccess ? 'img' : undefined}
                viewBox={viewBox ?? '0 0 24 24'}
                data-testid={`${name}Icon`}
                {...rest}
            >
                {children}
                {titleAccess ? <title>{titleAccess}</title> : null}
            </svg>
        );
    });
    Icon.displayName = `${name}Icon`;
    return Icon;
}
