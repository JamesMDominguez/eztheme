import { forwardRef, type ReactNode, type SVGProps } from 'react';
import styles from './Icon.module.css';

export type IconFontSize = 'small' | 'medium' | 'large' | 'inherit';
/** The theme colours an icon can take by name: each is the --ez-* token MUI's palette colour became. */
export type IconColor = 'inherit' | 'primary' | 'error' | 'warning' | 'success';

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'color' | 'fontSize' | 'ref'> {
    /** 24px by default; small is 20px, large 35px, inherit follows the text. */
    fontSize?: IconFontSize;
    color?: IconColor;
    /** A literal colour for the glyph (MUI's htmlColor). */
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
 * filled with the current colour, 24px unless told otherwise. `ez-icon` is a
 * stable class for stylesheets (globals.css matches it beside .MuiSvgIcon-root
 * while both kinds are on screen).
 */
export function createIcon(name: string, viewBox: string | undefined, children: ReactNode) {
    const Icon = forwardRef<SVGSVGElement, IconProps>(function Icon(
        { fontSize = 'medium', color, htmlColor, titleAccess, className, style, ...rest },
        ref,
    ) {
        const fill = htmlColor ?? (color && color !== 'inherit' ? COLOR[color] : undefined);
        return (
            <svg
                ref={ref}
                className={['ez-icon', styles.icon, styles[fontSize], className].filter(Boolean).join(' ')}
                style={fill ? { color: fill, ...style } : style}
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
