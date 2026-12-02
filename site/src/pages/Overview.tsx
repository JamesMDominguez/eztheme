import { Button } from '@ezinputs/ui/Button';
import { Switch } from '@ezinputs/ui/Switch';
import { Select } from '@ezinputs/ui/Select';
import { MenuItem } from '@ezinputs/ui/Menu';
import { Alert } from '@ezinputs/ui/Alert';
import { Avatar } from '@ezinputs/ui/Avatar';
import { ShapeBadge } from '@ezinputs/ui/ShapeBadge';
import { Badge } from '@ezinputs/ui/Badge';
import { Chip } from '@ezinputs/ui/Chip';
import InboxRounded from '@ezinputs/ui/icons/InboxRounded';
import { Page, Section, Code, ThemeStrip } from '../docs/blocks';
import { ROUTES, href } from '../routes';

const INSTALL = `npm install https://github.com/JamesMDominguez/eztheme/releases/download/ui-v0.3.0/ezinputs-ui-0.3.0.tgz`;

const SETUP = `// Once, at the root of the app: every kit stylesheet, ahead of your own CSS.
import '@ezinputs/ui/styles';

// Then each component from its own path.
import { Button } from '@ezinputs/ui/Button';

export function SaveBar() {
    return <Button variant="contained">Save</Button>;
}`;

const THEME = `import { applyTheme } from 'eztheme/dom';

// Writes the theme's --ez-* colour roles on <html>.
applyTheme('dark');`;

function Art({ path }: { path: string }) {
    switch (path) {
        case '/components/button':
            return (
                <>
                    <Button variant="contained">Save</Button>
                    <Button variant="outlined">Cancel</Button>
                </>
            );
        case '/components/switch':
            return <Switch defaultChecked inputProps={{ 'aria-label': 'Example' }} />;
        case '/components/select':
            return (
                <Select size="small" value="week" aria-label="Example">
                    <MenuItem value="week">This week</MenuItem>
                </Select>
            );
        case '/foundations/colour':
            return (
                <>
                    {['--ez-accent', '--ez-success', '--ez-warning', '--ez-danger'].map((v) => (
                        <span key={v} style={{ width: 28, height: 28, borderRadius: 999, background: `var(${v})` }} />
                    ))}
                </>
            );
        case '/foundations/typography':
            return <span style={{ fontFamily: 'var(--ez-type-h4-family)', fontSize: 40, fontWeight: 600 }}>Aa</span>;
        case '/components/dialog':
            return <span style={{ width: 120, height: 72, borderRadius: 12, background: 'var(--ez-surface)', boxShadow: 'var(--ez-shadow-8)' }} />;
        case '/components/menu':
            return (
                <span style={{ width: 110, borderRadius: 8, background: 'var(--ez-surface)', boxShadow: 'var(--ez-shadow-8)', padding: '8px 0', display: 'grid', gap: 8 }}>
                    {[70, 50, 60].map((w) => (
                        <span key={w} style={{ height: 8, width: w, marginLeft: 14, borderRadius: 4, background: 'var(--ez-fill)' }} />
                    ))}
                </span>
            );
        case '/components/alert':
            return <Alert severity="success" style={{ width: 170, fontSize: 12 }}>Published.</Alert>;
        case '/components/avatar':
            return (
                <>
                    <Avatar>AR</Avatar>
                    <Avatar>JD</Avatar>
                </>
            );
        case '/components/shape-badge':
            return (
                <>
                    <ShapeBadge shape="cookie" size={40} fill="color-mix(in srgb, var(--ez-accent) 18%, transparent)" />
                    <ShapeBadge shape="clover" size={40} fill="color-mix(in srgb, var(--ez-accent) 18%, transparent)" />
                    <ShapeBadge shape="gem" size={40} fill="color-mix(in srgb, var(--ez-accent) 18%, transparent)" />
                </>
            );
        case '/components/badge':
            return (
                <Badge badgeContent={4} color="error">
                    <InboxRounded />
                </Badge>
            );
        case '/components/chip':
            return (
                <>
                    <Chip label="Approved" color="success" size="small" />
                    <Chip label="Fall 2026" variant="outlined" size="small" />
                </>
            );
        case '/components/card':
            return <span style={{ width: 120, height: 72, borderRadius: 4, background: 'var(--ez-surface)', boxShadow: 'var(--ez-shadow-1)' }} />;
        case '/components/list':
        case '/components/table':
            return (
                <span style={{ width: 130, display: 'grid', gap: 7 }}>
                    {[0, 1, 2].map((i) => (
                        <span key={i} style={{ height: 10, borderRadius: 3, background: i === 0 && path.endsWith('table') ? 'var(--ez-text-muted)' : 'var(--ez-fill)' }} />
                    ))}
                </span>
            );
        case '/layout/shell':
        case '/layout/nav-rail':
        case '/layout/sheet':
            return (
                <span style={{ width: 140, height: 84, borderRadius: 8, background: 'var(--d-ground, var(--ez-surface-muted))', display: 'grid', gridTemplateColumns: '28px 1fr', gridTemplateRows: '16px 1fr', padding: '0 6px 6px 0' }}>
                    <span style={{ gridColumn: 2, gridRow: 2, borderRadius: 8, background: 'var(--ez-surface)', outline: path === '/layout/sheet' ? '2px solid var(--ez-accent)' : undefined }} />
                    <span style={{ gridColumn: 1, gridRow: 2, display: 'grid', alignContent: 'center', justifyItems: 'center', gap: 6, outline: path === '/layout/nav-rail' ? '2px solid var(--ez-accent)' : undefined, borderRadius: 6 }}>
                        <span style={{ width: 12, height: 6, borderRadius: 3, background: 'var(--ez-text-muted)' }} />
                        <span style={{ width: 12, height: 6, borderRadius: 3, background: 'var(--ez-fill)' }} />
                    </span>
                </span>
            );
        default:
            return null;
    }
}

export default function Overview() {
    const pages = ROUTES.filter((r) => r.path !== '/');
    return (
        <Page
            title="@ezinputs/ui"
            lede="React components for the ezinputs app and James's other apps. Plain React and CSS Modules, native elements first, and every colour, size and font read from eztheme's --ez-* tokens, so the same component takes on whichever theme the page wears."
        >
            <Section title="One component, many looks">
                <p>
                    Each tile below sets a different eztheme theme on itself. The buttons and the switch are the same kit components; only the tokens around them change. The
                    theme menu at the top does the same for the whole site.
                </p>
                <ThemeStrip>
                    <Button variant="contained">Submit</Button>
                    <Button variant="outlined">Save draft</Button>
                    <Switch defaultChecked inputProps={{ 'aria-label': 'Notify me' }} />
                </ThemeStrip>
            </Section>

            <Section title="Install">
                <p>The kit is not on npm. Each release is a tarball attached to a GitHub release of the eztheme repo, so no account or token is needed.</p>
                <Code code={INSTALL} />
                <p>It needs React 18 or later. Vite takes the ES-module build as it is. A Next.js app lists the kit in <code>transpilePackages</code>, because it imports CSS Modules.</p>
                <Code code={SETUP} />
            </Section>

            <Section title="Give it a theme">
                <p>
                    The kit's CSS is static: it draws everything from CSS custom properties. eztheme writes the colour roles for any of its themes. The kit also reads a type
                    scale, an elevation ramp and a few derived colours (the stronger shade of each colour, the ink on it, hover and disabled opacities), which eztheme doesn't
                    publish yet. Without them the kit falls back to Material's light-theme defaults, so a dark theme needs them. This site builds them from each theme in{' '}
                    <code>site/src/theme/kitTokens.ts</code>.
                </p>
                <Code code={THEME} />
            </Section>

            <Section title="Rules the kit keeps">
                <ul>
                    <li>One component per file, with its styles in a CSS Module beside it. No MUI, Emotion or <code>sx</code> prop.</li>
                    <li>Native elements first: <code>&lt;button&gt;</code>, <code>&lt;input&gt;</code>, <code>&lt;dialog&gt;</code>, <code>:focus-visible</code>.</li>
                    <li>Menus, the combobox and tooltips are the kit's own code, each with keyboard support: arrow keys, type-to-jump, Escape, and focus back where it was.</li>
                    <li>
                        Each component carries a stable <code>ez-*</code> class (<code>ez-button</code>, <code>ez-switch</code>, …) for a stylesheet to target. To restyle one
                        place, pass your own <code>className</code>.
                    </li>
                </ul>
            </Section>

            <Section title="In these docs">
                <div className="d-cards">
                    {pages.map((r) => (
                        <div className="d-card" key={r.path}>
                            <div className="d-card-art" inert>
                                <Art path={r.path} />
                            </div>
                            <div>
                                <a href={href(r.path)}>{r.title}</a>
                                <span>{r.summary}</span>
                            </div>
                        </div>
                    ))}
                </div>
                <p className="d-muted" style={{ marginTop: 16 }}>
                    Not written up yet: Autocomplete, Checkbox, ControlLabel, Divider, Drawer, IconButton, Popover, Progress, Radio, Skeleton, Snackbar, Stepper, Text,
                    TextField, Tooltip. The README in <code>ui/</code> lists their props.
                </p>
            </Section>
        </Page>
    );
}
