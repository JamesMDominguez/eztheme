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

export interface Route {
    path: string;
    title: string;
    group: 'Get started' | 'Foundations' | 'Components';
    summary: string;
    Page: React.ComponentType;
}

export const ROUTES: Route[] = [
    { path: '/', title: 'Overview', group: 'Get started', summary: 'What the kit is and how to install it.', Page: Overview },
    { path: '/foundations/colour', title: 'Colour', group: 'Foundations', summary: 'The colour roles, as tokens, in the current theme.', Page: Colour },
    { path: '/foundations/typography', title: 'Typography', group: 'Foundations', summary: 'The type scale and the tokens behind it.', Page: Typography },
    { path: '/components/button', title: 'Button', group: 'Components', summary: 'Text, outlined and contained actions.', Page: ButtonPage },
    { path: '/components/select', title: 'Select', group: 'Components', summary: 'Pick one option, or several, from a list.', Page: SelectPage },
    { path: '/components/dialog', title: 'Dialog', group: 'Components', summary: 'A modal window for a decision or a short task.', Page: DialogPage },
    { path: '/components/menu', title: 'Menu', group: 'Components', summary: 'A list of actions opened from a button.', Page: MenuPage },
    { path: '/components/switch', title: 'Switch', group: 'Components', summary: 'Turn one setting on or off.', Page: SwitchPage },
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
