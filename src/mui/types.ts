/**
 * The prop types the components share, as lean as the components: what MUI's
 * types give the app's call sites, so a handler's event or an `sx` callback's
 * theme is typed. A component's own props add to these. Anything else a call
 * site passes is accepted as before (the index signature), since the lean
 * components forward the rest to their root.
 */
import type * as React from 'react';
import type { Theme } from './styles/createTheme';

/** A value in an `sx` object: a CSS value, a nested selector, a breakpoint array, or a function of the theme. */
export type SxValue<T = Theme> =
    | string
    | number
    | boolean
    | null
    | undefined
    | SxObject<T>
    | ReadonlyArray<string | number | boolean | null | undefined | SxObject<T>>
    | ((theme: T) => any);

export interface SxObject<T = Theme> {
    [property: string]: SxValue<T>;
}

/** What an `sx` prop accepts: an object, a function of the theme, or an array of them. */
export type SxProps<T = Theme> =
    | SxObject<T>
    | ((theme: T) => any)
    | ReadonlyArray<boolean | null | undefined | SxObject<T> | ((theme: T) => any)>;

/** The props every styled component takes, beside its element's own. */
export interface StyledProps {
    sx?: SxProps;
    className?: string;
    classes?: Record<string, string>;
    style?: React.CSSProperties;
    children?: React.ReactNode;
    component?: React.ElementType;
    ref?: React.Ref<any>;
}

/** A styled component's props over an element's HTML attributes (`color` is the component's own). */
export type ElementProps<A, Own = object> = Omit<A, 'color' | 'ref' | keyof Own> & StyledProps & Own & { [other: string]: any };

/** Over any element, since `component` can make the root a form, an input or a link. */
export type DivProps<Own = object> = ElementProps<React.HTMLAttributes<any>, Own>;
export type ButtonProps<Own = object> = ElementProps<React.ButtonHTMLAttributes<HTMLButtonElement> & { href?: string }, Own>;

/** How a lean component is exported: callable with its props, and MUI's statics. */
export type StyledComponent<P> = ((props: P) => React.ReactElement | null) & { muiName?: string; displayName?: string; muiSkipListHighlight?: boolean };
