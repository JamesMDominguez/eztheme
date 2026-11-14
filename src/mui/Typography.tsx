'use client';
/**
 * Typography. Ported from @mui/material 5.18 Typography (MIT, MUI team): the
 * theme's type variants, the same element per variant, the same classes.
 */
import * as React from 'react';
import { extendSxProp } from './system/styleFunctionSx';
import { useDefaultProps } from './system/theming';
import { capitalize, clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import { styled } from './styles/material';
import type { DivProps, StyledComponent } from './types';

export function getTypographyUtilityClass(slot: string) {
    return generateUtilityClass('MuiTypography', slot);
}

export const typographyClasses = generateUtilityClasses('MuiTypography', [
    'root', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'subtitle1', 'subtitle2', 'body1', 'body2', 'inherit', 'button', 'caption', 'overline',
    'alignLeft', 'alignRight', 'alignCenter', 'alignJustify', 'noWrap', 'gutterBottom', 'paragraph',
]);

const useUtilityClasses = (ownerState: any) => {
    const { align, gutterBottom, noWrap, paragraph, variant, classes } = ownerState;
    const slots = {
        root: ['root', variant, ownerState.align !== 'inherit' && `align${capitalize(align)}`, gutterBottom && 'gutterBottom', noWrap && 'noWrap', paragraph && 'paragraph'],
    };
    return composeClasses(slots, getTypographyUtilityClass, classes);
};

export const TypographyRoot = styled('span', {
    name: 'MuiTypography',
    slot: 'Root',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [
            styles.root,
            ownerState.variant && styles[ownerState.variant],
            ownerState.align !== 'inherit' && styles[`align${capitalize(ownerState.align)}`],
            ownerState.noWrap && styles.noWrap,
            ownerState.gutterBottom && styles.gutterBottom,
            ownerState.paragraph && styles.paragraph,
        ];
    },
})(({ theme, ownerState }: any) => ({
    margin: 0,
    ...(ownerState.variant === 'inherit' && { font: 'inherit' }),
    ...(ownerState.variant !== 'inherit' && theme.typography[ownerState.variant]),
    ...(ownerState.align !== 'inherit' && { textAlign: ownerState.align }),
    ...(ownerState.noWrap && { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }),
    ...(ownerState.gutterBottom && { marginBottom: '0.35em' }),
    ...(ownerState.paragraph && { marginBottom: 16 }),
}));

const defaultVariantMapping: Record<string, string> = {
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
};

const colorTransformations: Record<string, string> = {
    primary: 'primary.main',
    textPrimary: 'text.primary',
    secondary: 'secondary.main',
    textSecondary: 'text.secondary',
    error: 'error.main',
};

const transformDeprecatedColors = (color: any) => colorTransformations[color] || color;

export type TypographyProps = DivProps;

const Typography = React.forwardRef<any, TypographyProps>(function Typography(inProps, ref) {
    const themeProps = useDefaultProps({ props: inProps, name: 'MuiTypography' });
    const color = transformDeprecatedColors(themeProps.color);
    const props = extendSxProp({ ...themeProps, color });
    const {
        align = 'inherit',
        className,
        component,
        gutterBottom = false,
        noWrap = false,
        paragraph = false,
        variant = 'body1',
        variantMapping = defaultVariantMapping,
        ...other
    } = props;
    const ownerState = { ...props, align, color, className, component, gutterBottom, noWrap, paragraph, variant, variantMapping };
    const Component = component || (paragraph ? 'p' : variantMapping[variant] || defaultVariantMapping[variant]) || 'span';
    const classes = useUtilityClasses(ownerState);
    return <TypographyRoot as={Component} ref={ref} ownerState={ownerState} className={clsx(classes.root, className)} {...other} />;
}) as any as StyledComponent<TypographyProps>;

export default Typography;
