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
import HomeRounded from '@ezinputs/ui/icons/HomeRounded';
import PaletteRounded from '@ezinputs/ui/icons/PaletteRounded';
import PlayArrowRounded from '@ezinputs/ui/icons/PlayArrowRounded';
import TuneRounded from '@ezinputs/ui/icons/TuneRounded';
import LayersRounded from '@ezinputs/ui/icons/LayersRounded';

/**
 * The rail's groups. Components are grouped by what they do, as
 * m3.material.io groups them, so each group's pages fit in one row of tabs
 * when the whole kit is written up. Still to come: Display (Chip, Badge,
 * Avatar, Card, List, Table, Alert) and Layout (Shell, NavRail, Sheet).
 */
export type Group = 'Start' | 'Foundations' | 'Actions' | 'Inputs' | 'Overlays';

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
];

export const ROUTES: Route[] = [
    { path: '/', title: 'Overview', group: 'Start', summary: 'What the kit is and how to install it.', Page: Overview },
    { path: '/foundations/colour', title: 'Colour', group: 'Foundations', summary: 'The colour roles, as tokens, in the current theme.', Page: Colour },
    { path: '/foundations/typography', title: 'Typography', group: 'Foundations', summary: 'The type scale and the tokens behind it.', Page: Typography },
    { path: '/components/button', title: 'Button', group: 'Actions', summary: 'Text, outlined and contained actions.', Page: ButtonPage },
    { path: '/components/menu', title: 'Menu', group: 'Actions', summary: 'A list of actions opened from a button.', Page: MenuPage },
    { path: '/components/select', title: 'Select', group: 'Inputs', summary: 'Pick one option, or several, from a list.', Page: SelectPage },
    { path: '/components/switch', title: 'Switch', group: 'Inputs', summary: 'Turn one setting on or off.', Page: SwitchPage },
    { path: '/components/dialog', title: 'Dialog', group: 'Overlays', summary: 'A modal window for a decision or a short task.', Page: DialogPage },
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
