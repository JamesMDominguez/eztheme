/**
 * Text: a run of type, as MUI's Typography set it. `variant` is Typography's
 * (the theme's type for that role, published by ThemeTokens as
 * --ez-type-<variant>-*), on the element Typography chose for it; `type`
 * lays one of the app's M3 roles (form-core's TYPE) over it.
 *
 * Classes: `ez-text`, `ez-text-<variant>`.
 * MUI → kit: `<Typography variant="body2">` → `<Text variant="body2">`;
 * `component` → `as`; `color="text.secondary"` → `tone="muted"`;
 * `sx={{ ...TYPE.titleSmall }}` → `type="titleSmall"`; other `sx` → className.
 * Typography's default variant (body1) and element choices are kept.
 */
import * as React from 'react';
import { cx } from './cx';
import styles from './Text.module.css';

export type TextVariant = 'body1' | 'body2' | 'caption' | 'subtitle1' | 'subtitle2' | 'overline' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'inherit';

/** form-core's TYPE roles. */
export type TextType =
    | 'displayMedium' | 'displaySmall' | 'headlineSmall'
    | 'titleLarge' | 'titleMedium' | 'titleSmall'
    | 'bodyMedium' | 'bodySmall'
    | 'labelLarge' | 'labelMedium' | 'labelSmall'
    | 'overline';

/** Typography's `color`, by meaning: default text.primary, muted text.secondary, disabled text.disabled; the others the palette's `.main`. */
export type TextTone = 'default' | 'muted' | 'disabled' | 'accent' | 'danger' | 'warning' | 'success';

/** The element Typography renders for each variant. */
export const TEXT_ELEMENT: Record<TextVariant, keyof React.JSX.IntrinsicElements> = {
    h1: 'h1',
    h2: 'h2',
    h3: 'h3',
    h4: 'h4',
    h5: 'h5',
    h6: 'h6',
    subtitle1: 'h6',
    subtitle2: 'h6',
    body1: 'p',
    body2: 'p',
    inherit: 'p',
    caption: 'span',
    overline: 'span',
};

export interface TextProps extends Omit<React.HTMLAttributes<HTMLElement>, 'color'> {
    variant?: TextVariant;
    /** The element; default the variant's (Typography's `component`). */
    as?: keyof React.JSX.IntrinsicElements;
    type?: TextType;
    tone?: TextTone;
    align?: 'left' | 'center' | 'right' | 'justify';
    /** One line, cut with an ellipsis. */
    noWrap?: boolean;
    gutterBottom?: boolean;
    /** For `as="a"` / `as="label"`. */
    href?: string;
    target?: string;
    rel?: string;
    htmlFor?: string;
    [dataOrAria: `data-${string}` | `aria-${string}`]: any;
}

export const Text = React.forwardRef<HTMLElement, TextProps>(function Text(props, ref) {
    const { variant = 'body1', as, type, tone, align, noWrap = false, gutterBottom = false, className, ...other } = props;
    const Element = (as || TEXT_ELEMENT[variant] || 'span') as React.ElementType;
    return (
        <Element
            ref={ref}
            className={cx(
                'ez-text',
                `ez-text-${variant}`,
                styles.root,
                styles[variant],
                type && styles[`t-${type}`],
                tone && styles[`tone-${tone}`],
                align && styles[align],
                noWrap && styles.noWrap,
                gutterBottom && styles.gutterBottom,
                className,
            )}
            {...other}
        />
    );
});

export default Text;
