/**
 * iconMarkup: a kit icon as an SVG string, for apps whose pages are plain
 * JavaScript writing HTML (Chess Coach, Photo Studio). The same glyph and
 * classes the React component draws, so a stylesheet treats both alike.
 *
 *   import HomeRounded from '@ezinputs/ui/icons/HomeRounded';
 *   el.innerHTML = iconMarkup(HomeRounded, { size: 22 });
 */
import * as React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { IconProps } from './icons/createIcon';

export function iconMarkup(Icon: React.ComponentType<IconProps>, props: IconProps = {}): string {
    return renderToStaticMarkup(<Icon {...props} />);
}

export default iconMarkup;
