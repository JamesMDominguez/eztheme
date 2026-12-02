import * as React from 'react';
import { createRoot } from 'react-dom/client';
import '@ezinputs/ui/styles';
import './site.css';
import { Select } from '@ezinputs/ui/Select';
import { MenuItem } from '@ezinputs/ui/Menu';
import { Shell } from '@ezinputs/ui/Shell';
import { NavRail, NavRailItem } from '@ezinputs/ui/NavRail';
import { Sheet } from '@ezinputs/ui/Sheet';
import HomeRounded from '@ezinputs/ui/icons/HomeRounded';
import PaletteRounded from '@ezinputs/ui/icons/PaletteRounded';
import WidgetsRounded from '@ezinputs/ui/icons/WidgetsRounded';
import { ROUTES, href, useRoute, type Route } from './routes';
import { ThemeIdContext } from './theme/ThemeIdContext';
import { DEFAULT_SITE_THEME, SITE_THEMES, applySiteTheme, siteTheme } from './theme/siteThemes';

const THEME_KEY = 'ezui-docs-theme';

function useSiteTheme(): [string, (id: string) => void] {
    const [id, setId] = React.useState(() => siteTheme(localStorage.getItem(THEME_KEY) || DEFAULT_SITE_THEME).id);
    React.useLayoutEffect(() => {
        applySiteTheme(id);
        localStorage.setItem(THEME_KEY, id);
    }, [id]);
    return [id, setId];
}

// The rail's destinations: one per group of pages, opening its first page.
const RAIL: Array<{ group: Route['group']; label: string; Icon: React.ComponentType }> = [
    { group: 'Get started', label: 'Start', Icon: HomeRounded },
    { group: 'Foundations', label: 'Foundations', Icon: PaletteRounded },
    { group: 'Components', label: 'Components', Icon: WidgetsRounded },
];

function App() {
    const route = useRoute();
    const [themeId, setThemeId] = useSiteTheme();
    const pages = ROUTES.filter((r) => r.group === route.group);
    const { Page } = route;
    const bar = (
        <>
            <a className="d-brand" href={href('/')}>
                <b>@ezinputs/ui</b>
                <span>React components on eztheme</span>
            </a>
            <div className="d-top-spacer" />
            <span className="d-top-label" id="theme-label">
                Theme
            </span>
            <Select size="small" value={themeId} onChange={(e) => setThemeId(e.target.value as string)} aria-labelledby="theme-label" style={{ minWidth: 180 }}>
                {SITE_THEMES.map((t) => (
                    <MenuItem key={t.id} value={t.id}>
                        {t.name}
                    </MenuItem>
                ))}
            </Select>
        </>
    );
    const nav = (
        <NavRail aria-label="Sections">
            {RAIL.map(({ group, label, Icon }) => (
                <NavRailItem key={group} icon={<Icon />} label={label} href={href(ROUTES.find((r) => r.group === group)!.path)} selected={group === route.group} />
            ))}
        </NavRail>
    );
    return (
        <Shell bar={bar} nav={nav}>
            <Sheet className="d-sheet" padded={false}>
                <div className={pages.length > 1 ? 'd-sheet-grid' : 'd-sheet-grid single'}>
                    {pages.length > 1 && (
                        <nav className="d-nav" aria-label={route.group}>
                            <h2>{route.group}</h2>
                            {pages.map((r) => (
                                <a key={r.path} href={href(r.path)} aria-current={r.path === route.path ? 'page' : undefined}>
                                    {r.title}
                                </a>
                            ))}
                        </nav>
                    )}
                    <div className="d-main">
                        {/* Remount per page: a page's live state starts fresh. */}
                        <ThemeIdContext.Provider value={themeId}>
                            <Page key={route.path} />
                        </ThemeIdContext.Provider>
                    </div>
                </div>
            </Sheet>
        </Shell>
    );
}

createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <App />
    </React.StrictMode>,
);
