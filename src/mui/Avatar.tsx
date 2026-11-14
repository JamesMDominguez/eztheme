'use client';
/**
 * Avatar. Ported from @mui/material 5.18 Avatar (MIT, MUI team), lean: the
 * props ezinputs passes — src, alt, variant, imgProps, sx, children — with
 * MUI's DOM, classes and CSS, the image-load check and the Person fallback.
 * Not ported: `component`, `slots`/`slotProps`, `srcSet`, `sizes`.
 */
import * as React from 'react';
import { PersonIcon } from './internalIcons';
import { styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import type { SxProps } from './types';

export function getAvatarUtilityClass(slot: string) {
    return generateUtilityClass('MuiAvatar', slot);
}

export const avatarClasses = generateUtilityClasses('MuiAvatar', ['root', 'colorDefault', 'circular', 'rounded', 'square', 'img', 'fallback']);

export interface AvatarProps {
    src?: string;
    alt?: string;
    variant?: 'circular' | 'rounded' | 'square';
    imgProps?: React.ImgHTMLAttributes<HTMLImageElement> & { crossOrigin?: any; referrerPolicy?: any };
    children?: React.ReactNode;
    className?: string;
    classes?: Record<string, string>;
    sx?: SxProps;
    style?: React.CSSProperties;
    title?: string;
    [dataOrAria: `data-${string}` | `aria-${string}`]: any;
}

const AvatarRoot = styled('div', {
    name: 'MuiAvatar',
    slot: 'Root',
    overridesResolver: (props, styles) => [styles.root, styles[props.ownerState.variant], props.ownerState.colorDefault && styles.colorDefault],
})(({ theme }: any) => ({
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    width: 40,
    height: 40,
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.pxToRem(20),
    lineHeight: 1,
    borderRadius: '50%',
    overflow: 'hidden',
    userSelect: 'none',
    variants: [
        { props: { variant: 'rounded' }, style: { borderRadius: theme.shape.borderRadius } },
        { props: { variant: 'square' }, style: { borderRadius: 0 } },
        {
            props: { colorDefault: true },
            style: { color: theme.palette.background.default, backgroundColor: theme.palette.grey[400], ...theme.applyStyles('dark', { backgroundColor: theme.palette.grey[600] }) },
        },
    ],
}));

const AvatarImg = styled('img', { name: 'MuiAvatar', slot: 'Img', overridesResolver: (_props, styles) => styles.img })({
    width: '100%',
    height: '100%',
    textAlign: 'center',
    objectFit: 'cover',
    color: 'transparent',
    textIndent: 10000,
});

const AvatarFallback = styled(PersonIcon, { name: 'MuiAvatar', slot: 'Fallback', overridesResolver: (_props, styles) => styles.fallback })({
    width: '75%',
    height: '75%',
});

function useLoaded({ crossOrigin, referrerPolicy, src }: { crossOrigin?: any; referrerPolicy?: any; src?: string }) {
    const [loaded, setLoaded] = React.useState<false | 'loaded' | 'error'>(false);
    React.useEffect(() => {
        if (!src) return undefined;
        setLoaded(false);
        let active = true;
        const image = new Image();
        image.onload = () => {
            if (active) setLoaded('loaded');
        };
        image.onerror = () => {
            if (active) setLoaded('error');
        };
        image.crossOrigin = crossOrigin;
        image.referrerPolicy = referrerPolicy;
        image.src = src;
        return () => {
            active = false;
        };
    }, [crossOrigin, referrerPolicy, src]);
    return loaded;
}

const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(function Avatar(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiAvatar' });
    const { alt, children: childrenProp, className, imgProps, src, variant = 'circular', ...other } = props;
    const loaded = useLoaded({ ...imgProps, src });
    const hasImg = src;
    const hasImgNotFailing = hasImg && loaded !== 'error';
    const ownerState = { ...props, colorDefault: !hasImgNotFailing, component: 'div', variant };
    const classes = composeClasses({ root: ['root', variant, !hasImgNotFailing && 'colorDefault'], img: ['img'], fallback: ['fallback'] }, getAvatarUtilityClass, props.classes);

    let children: React.ReactNode = null;
    if (hasImgNotFailing) {
        // MUI's useSlot: className from the slot, then imgProps, then alt/src (srcSet and sizes undefined).
        children = <AvatarImg alt={alt} src={src} srcSet={undefined} sizes={undefined} {...imgProps} className={clsx(classes.img, imgProps?.className)} ownerState={ownerState} />;
    } else if (!!childrenProp || childrenProp === 0) {
        children = childrenProp;
    } else if (hasImg && alt) {
        children = alt[0];
    } else {
        children = <AvatarFallback ownerState={ownerState} className={classes.fallback} />;
    }

    return (
        <AvatarRoot as="div" ownerState={ownerState} className={clsx(classes.root, className)} ref={ref} {...other}>
            {children}
        </AvatarRoot>
    );
});

export default Avatar;
