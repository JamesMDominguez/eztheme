'use client';
/**
 * SvgIcon and createSvgIcon. Ported from @mui/material 5.18 SvgIcon and
 * utils/createSvgIcon (MIT, MUI team): `MuiSvgIcon-*` classes, 1em square,
 * `fontSize` and `color` from the theme. The icons MUI's own components draw
 * use this (internalIcons.tsx); the app's icons are in ../icons, ours.
 */
import * as React from 'react';
import { styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { capitalize, clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import type { ElementProps, StyledComponent } from './types';

export function getSvgIconUtilityClass(slot: string) {
    return generateUtilityClass('MuiSvgIcon', slot);
}

export const svgIconClasses = generateUtilityClasses('MuiSvgIcon', [
    'root', 'colorPrimary', 'colorSecondary', 'colorAction', 'colorError', 'colorDisabled', 'fontSizeInherit', 'fontSizeSmall', 'fontSizeMedium', 'fontSizeLarge',
]);

const SvgIconRoot = styled('svg', {
    name: 'MuiSvgIcon',
    slot: 'Root',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [styles.root, ownerState.color !== 'inherit' && styles[`color${capitalize(ownerState.color)}`], styles[`fontSize${capitalize(ownerState.fontSize)}`]];
    },
})(({ theme, ownerState }: any) => ({
    userSelect: 'none',
    width: '1em',
    height: '1em',
    display: 'inline-block',
    fill: ownerState.hasSvgAsChild ? undefined : 'currentColor',
    flexShrink: 0,
    transition: theme.transitions?.create?.('fill', { duration: theme.transitions?.duration?.shorter }),
    fontSize: ({
        inherit: 'inherit',
        small: theme.typography?.pxToRem?.(20) || '1.25rem',
        medium: theme.typography?.pxToRem?.(24) || '1.5rem',
        large: theme.typography?.pxToRem?.(35) || '2.1875rem',
    } as Record<string, string>)[ownerState.fontSize],
    color: (theme.vars || theme).palette?.[ownerState.color]?.main
        ?? ({ action: (theme.vars || theme).palette?.action?.active, disabled: (theme.vars || theme).palette?.action?.disabled, inherit: undefined } as Record<string, any>)[ownerState.color],
}));

export type SvgIconProps = ElementProps<React.SVGProps<SVGSVGElement>, { fontSize?: string; color?: string; titleAccess?: string; htmlColor?: string; inheritViewBox?: boolean }>;

const SvgIcon = React.forwardRef<any, SvgIconProps>(function SvgIcon(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiSvgIcon' });
    const { children, className, color = 'inherit', component = 'svg', fontSize = 'medium', htmlColor, inheritViewBox = false, titleAccess, viewBox = '0 0 24 24', ...other } = props;
    const hasSvgAsChild = React.isValidElement(children) && children.type === 'svg';
    const ownerState = { ...props, color, component, fontSize, instanceFontSize: inProps.fontSize, inheritViewBox, viewBox, hasSvgAsChild };
    const more: Record<string, any> = {};
    if (!inheritViewBox) more.viewBox = viewBox;
    const classes = composeClasses(
        { root: ['root', color !== 'inherit' && `color${capitalize(color)}`, `fontSize${capitalize(fontSize)}`] },
        getSvgIconUtilityClass,
        props.classes,
    );
    return (
        <SvgIconRoot
            as={component}
            className={clsx(classes.root, className)}
            focusable="false"
            color={htmlColor}
            aria-hidden={titleAccess ? undefined : true}
            role={titleAccess ? 'img' : undefined}
            ref={ref}
            {...more}
            {...other}
            {...(hasSvgAsChild && (children as React.ReactElement<any>).props)}
            ownerState={ownerState}
        >
            {hasSvgAsChild ? (children as React.ReactElement<any>).props.children : children}
            {titleAccess ? <title>{titleAccess}</title> : null}
        </SvgIconRoot>
    );
}) as any as StyledComponent<SvgIconProps>;

SvgIcon.muiName = 'SvgIcon';

export default SvgIcon;

/** An icon component from a path, as MUI makes its own (`data-testid="<Name>Icon"`). */
export function createSvgIcon(path: React.ReactNode, displayName: string) {
    function Component(props: SvgIconProps, ref: React.Ref<any>) {
        return (
            <SvgIcon data-testid={`${displayName}Icon`} ref={ref} {...props}>
                {path}
            </SvgIcon>
        );
    }
    if (process.env.NODE_ENV !== 'production') Component.displayName = `${displayName}Icon`;
    (Component as any).muiName = SvgIcon.muiName;
    // As in MUI, muiName is on the inner function only, not the memo wrapper.
    return React.memo(React.forwardRef(Component)) as any;
}
