import * as React from 'react';
import { createRoot } from 'react-dom/client';
import '@ezinputs/ui/styles';
import ezinputsLogo from './assets/ezinputs-logo.svg';
import './site.css';
import { Select } from '@ezinputs/ui/Select';
import { MenuItem } from '@ezinputs/ui/Menu';
import { Shell } from '@ezinputs/ui/Shell';
import { NavRail, NavRailItem } from '@ezinputs/ui/NavRail';
import { Sheet } from '@ezinputs/ui/Sheet';
import { RAIL, ROUTES, href, useRoute } from './routes';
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

function App() {
    const route = useRoute();
    const [themeId, setThemeId] = useSiteTheme();
    const pages = ROUTES.filter((r) => r.group === route.group);
    const { Page } = route;
    // On a narrow screen the tab row and the rail scroll sideways: bring the
    // open tab and the open group into view.
    const tabsRef = React.useRef<HTMLElement>(null);
    React.useLayoutEffect(() => {
        for (const row of [tabsRef.current, document.querySelector<HTMLElement>('.ez-nav-rail')]) {
            const open = row?.querySelector<HTMLElement>('[aria-current="page"]');
            if (row && open && row.scrollWidth > row.clientWidth) row.scrollLeft = Math.max(0, open.offsetLeft - row.clientWidth / 2 + open.offsetWidth / 2);
        }
    }, [route.path]);
    const bar = (
        <>
            <a className="d-brand" href={href('/')}>
                <img className="d-brand-logo" src={ezinputsLogo} alt="" />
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
            {RAIL.map(({ group, Icon }) => (
                <NavRailItem key={group} icon={<Icon />} label={group} href={href(ROUTES.find((r) => r.group === group)!.path)} selected={group === route.group} />
            ))}
        </NavRail>
    );
    return (
        <Shell bar={bar} nav={nav}>
            <Sheet className="d-sheet" padded={false}>
                <div className="d-sheet-grid">
                    {pages.length > 1 && (
                        <nav className="d-tabs" aria-label={route.group} ref={tabsRef}>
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
