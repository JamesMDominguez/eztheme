'use client';
/**
 * Badge. Ported from @mui/material 5.18 Badge and @mui/base useBadge (MIT, MUI
 * team), lean: the props ezinputs passes — badgeContent, color, max, sx,
 * children — with MUI's DOM, classes and CSS (its full variants list, so the
 * CSS serializes the same), and its keep-the-last-look while hiding. Not
 * ported: `slots`/`components`, `slotProps`, `component`, `anchorOrigin`,
 * `overlap`, `variant`, `invisible`, `showZero`.
 */
import * as React from 'react';
import { styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { capitalize, clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import { usePreviousProps, useSlotProps } from './utils';
import type { SxProps } from './types';

export function getBadgeUtilityClass(slot: string) {
    return generateUtilityClass('MuiBadge', slot);
}

export const badgeClasses = generateUtilityClasses('MuiBadge', [
    'root', 'badge', 'dot', 'standard', 'anchorOriginTopRight', 'anchorOriginBottomRight', 'anchorOriginTopLeft', 'anchorOriginBottomLeft', 'invisible',
    'colorError', 'colorInfo', 'colorPrimary', 'colorSecondary', 'colorSuccess', 'colorWarning', 'overlapRectangular', 'overlapCircular',
    'anchorOriginTopLeftCircular', 'anchorOriginTopLeftRectangular', 'anchorOriginTopRightCircular', 'anchorOriginTopRightRectangular',
    'anchorOriginBottomLeftCircular', 'anchorOriginBottomLeftRectangular', 'anchorOriginBottomRightCircular', 'anchorOriginBottomRightRectangular',
]);

export interface BadgeProps {
    badgeContent?: React.ReactNode;
    color?: 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';
    max?: number;
    children?: React.ReactNode;
    className?: string;
    classes?: Record<string, string>;
    sx?: SxProps;
    style?: React.CSSProperties;
    [dataOrAria: `data-${string}` | `aria-${string}`]: any;
}

const RADIUS_STANDARD = 10;
const RADIUS_DOT = 4;

const BadgeRoot = styled('span', { name: 'MuiBadge', slot: 'Root', overridesResolver: (_props, styles) => styles.root })({
    position: 'relative',
    display: 'inline-flex',
    verticalAlign: 'middle',
    flexShrink: 0,
});

const corner = (vertical: string, horizontal: string, overlap: string, place: Record<string, any>, transform: string, transformOrigin: string) => ({
    props: ({ ownerState }: any) => ownerState.anchorOrigin.vertical === vertical && ownerState.anchorOrigin.horizontal === horizontal && ownerState.overlap === overlap,
    style: { ...place, transform: `scale(1) ${transform}`, transformOrigin, [`&.${badgeClasses.invisible}`]: { transform: `scale(0) ${transform}` } },
});

const BadgeBadge = styled('span', {
    name: 'MuiBadge',
    slot: 'Badge',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [
            styles.badge,
            styles[ownerState.variant],
            styles[`anchorOrigin${capitalize(ownerState.anchorOrigin.vertical)}${capitalize(ownerState.anchorOrigin.horizontal)}${capitalize(ownerState.overlap)}`],
            ownerState.color !== 'default' && styles[`color${capitalize(ownerState.color)}`],
            ownerState.invisible && styles.invisible,
        ];
    },
})(({ theme }: any) => ({
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    boxSizing: 'border-box',
    fontFamily: theme.typography.fontFamily,
    fontWeight: theme.typography.fontWeightMedium,
    fontSize: theme.typography.pxToRem(12),
    minWidth: RADIUS_STANDARD * 2,
    lineHeight: 1,
    padding: '0 6px',
    height: RADIUS_STANDARD * 2,
    borderRadius: RADIUS_STANDARD,
    zIndex: 1,
    transition: theme.transitions.create('transform', { easing: theme.transitions.easing.easeInOut, duration: theme.transitions.duration.enteringScreen }),
    variants: [
        ...Object.keys(theme.palette)
            .filter((key) => theme.palette[key].main && theme.palette[key].contrastText)
            .map((color) => ({ props: { color }, style: { backgroundColor: theme.palette[color].main, color: theme.palette[color].contrastText } })),
        { props: { variant: 'dot' }, style: { borderRadius: RADIUS_DOT, height: RADIUS_DOT * 2, minWidth: RADIUS_DOT * 2, padding: 0 } },
        corner('top', 'right', 'rectangular', { top: 0, right: 0 }, 'translate(50%, -50%)', '100% 0%'),
        corner('bottom', 'right', 'rectangular', { bottom: 0, right: 0 }, 'translate(50%, 50%)', '100% 100%'),
        corner('top', 'left', 'rectangular', { top: 0, left: 0 }, 'translate(-50%, -50%)', '0% 0%'),
        corner('bottom', 'left', 'rectangular', { bottom: 0, left: 0 }, 'translate(-50%, 50%)', '0% 100%'),
        corner('top', 'right', 'circular', { top: '14%', right: '14%' }, 'translate(50%, -50%)', '100% 0%'),
        corner('bottom', 'right', 'circular', { bottom: '14%', right: '14%' }, 'translate(50%, 50%)', '100% 100%'),
        corner('top', 'left', 'circular', { top: '14%', left: '14%' }, 'translate(-50%, -50%)', '0% 0%'),
        corner('bottom', 'left', 'circular', { bottom: '14%', left: '14%' }, 'translate(-50%, 50%)', '0% 100%'),
        {
            props: { invisible: true },
            style: { transition: theme.transitions.create('transform', { easing: theme.transitions.easing.easeInOut, duration: theme.transitions.duration.leavingScreen }) },
        },
    ],
}));

const anchorOrigin = { vertical: 'top', horizontal: 'right' };

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(function Badge(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiBadge' });
    const { className, classes: classesProp, children, color: colorProp = 'default', max: maxProp = 99, badgeContent: badgeContentProp, ...other } = props;

    // @mui/base useBadge, with invisible=false and showZero=false.
    const hookPrev = usePreviousProps({ badgeContent: badgeContentProp, max: maxProp }) as any;
    const invisibleFromHook = badgeContentProp === 0;
    const { badgeContent, max = maxProp } = invisibleFromHook ? hookPrev : { badgeContent: badgeContentProp, max: maxProp };
    const displayValueFromHook = badgeContent && Number(badgeContent) > max ? `${max}+` : badgeContent;

    const prevProps = usePreviousProps({ anchorOrigin, color: colorProp, overlap: 'rectangular', variant: 'standard', badgeContent: badgeContentProp }) as any;
    const invisible = invisibleFromHook || badgeContent == null;
    // While hidden, the badge keeps the look it last had (props itself carries no anchorOrigin/overlap/variant).
    const { color = colorProp, overlap = 'rectangular', anchorOrigin: anchor = anchorOrigin, variant = 'standard' } = invisible ? prevProps : props;
    const ownerState = { ...props, badgeContent, invisible, max, displayValue: displayValueFromHook, showZero: false, anchorOrigin: anchor, color, overlap, variant };
    const classes = composeClasses(
        {
            root: ['root'],
            badge: [
                'badge', variant, invisible && 'invisible', `anchorOrigin${capitalize(anchor.vertical)}${capitalize(anchor.horizontal)}`,
                `anchorOrigin${capitalize(anchor.vertical)}${capitalize(anchor.horizontal)}${capitalize(overlap)}`, `overlap${capitalize(overlap)}`,
                color !== 'default' && `color${capitalize(color)}`,
            ],
        },
        getBadgeUtilityClass,
        classesProp || {},
    );

    const rootProps = useSlotProps({ elementType: BadgeRoot, externalSlotProps: undefined, externalForwardedProps: other, additionalProps: { ref, as: undefined }, ownerState, className: clsx(undefined, classes.root, className) });
    const badgeProps = useSlotProps({ elementType: BadgeBadge, externalSlotProps: undefined, ownerState, className: clsx(classes.badge, undefined) });

    return (
        <BadgeRoot {...rootProps}>
            {children}
            <BadgeBadge {...badgeProps}>{displayValueFromHook}</BadgeBadge>
        </BadgeRoot>
    );
});

export default Badge;
