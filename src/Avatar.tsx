'use client';
/**
 * Avatar: a 40px circle holding an image, initials or the person glyph, as
 * MUI's Avatar drew it (@mui/material 5.18, MIT). With `src` it shows the
 * image once it loads and falls back if it fails; without one (or on a
 * failure) it wears the default grey (`--ez-avatar-fill`, `--ez-avatar-ink`)
 * unless the caller's class colours it.
 *
 * Classes: `ez-avatar` (globals.css lists it beside `.MuiAvatar-root`),
 * `ez-avatar-img`, `ez-avatar-fallback`.
 * MUI → kit: `variant` rounded / square stays; `sx` → `className`.
 */
import * as React from 'react';
import { cx } from './cx';
import { createIcon } from './icons/createIcon';
import styles from './Avatar.module.css';

const PersonGlyph = createIcon('Person', undefined, <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />);

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
    src?: string;
    alt?: string;
    variant?: 'circular' | 'rounded' | 'square';
}

function useLoaded(src: string | undefined) {
    const [loaded, setLoaded] = React.useState<false | 'loaded' | 'error'>(false);
    React.useEffect(() => {
        if (!src) return undefined;
        setLoaded(false);
        let active = true;
        const image = new Image();
        image.onload = () => { if (active) setLoaded('loaded'); };
        image.onerror = () => { if (active) setLoaded('error'); };
        image.src = src;
        return () => { active = false; };
    }, [src]);
    return loaded;
}

export const Avatar = React.forwardRef<HTMLDivElement, AvatarProps>(function Avatar(props, ref) {
    const { src, alt, variant = 'circular', className, children: childrenProp, ...other } = props;
    const loaded = useLoaded(src);
    const showImg = Boolean(src) && loaded !== 'error';

    let children: React.ReactNode;
    if (showImg) children = <img alt={alt} src={src} className={cx('ez-avatar-img', styles.img)} />;
    else if (!!childrenProp || childrenProp === 0) children = childrenProp;
    else if (src && alt) children = alt[0];
    else children = <PersonGlyph className={cx('ez-avatar-fallback', styles.fallback)} />;

    return (
        <div ref={ref} className={cx('ez-avatar', styles.root, variant !== 'circular' && styles[variant], !showImg && styles.colorDefault, className)} {...other}>
            {children}
        </div>
    );
});

export default Avatar;
