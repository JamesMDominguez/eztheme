// The pages, in nav order, and a hash router (the site is static files, so
// deep links work on any host without a server rewrite).

import * as React from 'react';
import Overview from './pages/Overview';
import Colour from './pages/Colour';
import Typography from './pages/Typography';
import ButtonPage from './pages/ButtonPage';
import SelectPage from './pages/SelectPage';
import DialogPage from './pages/DialogPage';
import MenuPage from './pages/MenuPage';
import SwitchPage from './pages/SwitchPage';
import AlertPage from './pages/AlertPage';
import AvatarPage from './pages/AvatarPage';
import ShapeBadgePage from './pages/ShapeBadgePage';
import BadgePage from './pages/BadgePage';
import CardPage from './pages/CardPage';
import ChipPage from './pages/ChipPage';
import ListPage from './pages/ListPage';
import TablePage from './pages/TablePage';
import ShellPage from './pages/ShellPage';
import NavRailPage from './pages/NavRailPage';
import SheetPage from './pages/SheetPage';
import AppBarPage from './pages/AppBarPage';
import OtherAppsPage from './pages/OtherAppsPage';
import HomeRounded from '@ezinputs/ui/icons/HomeRounded';
import PaletteRounded from '@ezinputs/ui/icons/PaletteRounded';
import PlayArrowRounded from '@ezinputs/ui/icons/PlayArrowRounded';
import TuneRounded from '@ezinputs/ui/icons/TuneRounded';
import LayersRounded from '@ezinputs/ui/icons/LayersRounded';
import ViewQuiltRounded from '@ezinputs/ui/icons/ViewQuiltRounded';
import WebRounded from '@ezinputs/ui/icons/WebRounded';

/**
 * The rail's groups. Components are grouped by what they do, as
 * m3.material.io groups them, so each group's pages fit in one row of tabs
 * when the whole kit is written up.
 */
export type Group = 'Start' | 'Foundations' | 'Actions' | 'Inputs' | 'Overlays' | 'Display' | 'Layout';

export interface Route {
    path: string;
    title: string;
    group: Group;
    summary: string;
    Page: React.ComponentType;
}

// The rail: one item per group, opening the group's first page. The icon
// also heads each page in the group (Page in docs/blocks).
export const RAIL: Array<{ group: Group; Icon: React.ComponentType }> = [
    { group: 'Start', Icon: HomeRounded },
    { group: 'Foundations', Icon: PaletteRounded },
    { group: 'Actions', Icon: PlayArrowRounded },
    { group: 'Inputs', Icon: TuneRounded },
    { group: 'Overlays', Icon: LayersRounded },
    { group: 'Display', Icon: ViewQuiltRounded },
    { group: 'Layout', Icon: WebRounded },
];

export const ROUTES: Route[] = [
    { path: '/', title: 'Overview', group: 'Start', summary: 'What the kit is and how to install it.', Page: Overview },
    { path: '/other-apps', title: 'Other apps', group: 'Start', summary: "ezInputs' look in an app outside ezInputs.", Page: OtherAppsPage },
    { path: '/foundations/colour', title: 'Colour', group: 'Foundations', summary: 'The colour roles, as tokens, in the current theme.', Page: Colour },
    { path: '/foundations/typography', title: 'Typography', group: 'Foundations', summary: 'The type scale and the tokens behind it.', Page: Typography },
    { path: '/components/button', title: 'Button', group: 'Actions', summary: 'Text, outlined and contained actions.', Page: ButtonPage },
    { path: '/components/menu', title: 'Menu', group: 'Actions', summary: 'A list of actions opened from a button.', Page: MenuPage },
    { path: '/components/select', title: 'Select', group: 'Inputs', summary: 'Pick one option, or several, from a list.', Page: SelectPage },
    { path: '/components/switch', title: 'Switch', group: 'Inputs', summary: 'Turn one setting on or off.', Page: SwitchPage },
    { path: '/components/dialog', title: 'Dialog', group: 'Overlays', summary: 'A modal window for a decision or a short task.', Page: DialogPage },
    { path: '/components/alert', title: 'Alert', group: 'Display', summary: 'A short message about something that happened.', Page: AlertPage },
    { path: '/components/avatar', title: 'Avatar', group: 'Display', summary: 'A person or team, as a photo, initials or a glyph.', Page: AvatarPage },
    { path: '/components/badge', title: 'Badge', group: 'Display', summary: 'A count on the corner of an icon.', Page: BadgePage },
    { path: '/components/card', title: 'Card', group: 'Display', summary: 'One subject and its actions, on a surface.', Page: CardPage },
    { path: '/components/chip', title: 'Chip', group: 'Display', summary: 'A compact label, filter or tag.', Page: ChipPage },
    { path: '/components/list', title: 'List', group: 'Display', summary: 'Rows of text and icons, plain or pressable.', Page: ListPage },
    { path: '/components/shape-badge', title: 'ShapeBadge', group: 'Display', summary: 'A glyph on one of the M3 Expressive shapes.', Page: ShapeBadgePage },
    { path: '/components/table', title: 'Table', group: 'Display', summary: 'Records in rows, fields in columns.', Page: TablePage },
    { path: '/layout/shell', title: 'Shell', group: 'Layout', summary: 'The Studio frame: bar, rail and sheet.', Page: ShellPage },
    { path: '/layout/nav-rail', title: 'NavRail', group: 'Layout', summary: 'The column of destinations down the left.', Page: NavRailPage },
    { path: '/layout/app-bar', title: 'App bar', group: 'Layout', summary: "ezInputs' top bar, as classes for plain HTML.", Page: AppBarPage },
    { path: '/layout/sheet', title: 'Sheet', group: 'Layout', summary: 'The rounded page surface that scrolls.', Page: SheetPage },
];

const pathOf = () => {
    const raw = window.location.hash.replace(/^#/, '') || '/';
    return raw.split('?')[0];
};

export function useRoute(): Route {
    const [path, setPath] = React.useState(pathOf);
    React.useEffect(() => {
        const on = () => {
            setPath(pathOf());
            // The page scrolls inside the sheet, not the window.
            document.querySelector('.d-sheet')?.scrollTo(0, 0);
        };
        window.addEventListener('hashchange', on);
        return () => window.removeEventListener('hashchange', on);
    }, []);
    return ROUTES.find((r) => r.path === path) || ROUTES[0];
}

export const href = (path: string) => `#${path}`;
