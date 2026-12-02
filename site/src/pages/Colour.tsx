import * as React from 'react';
import { decomposeColor, getContrastRatio } from '@ezinputs/ui/color';
import { Page, Section, Code } from '../docs/blocks';
import { useThemeId } from '../theme/ThemeIdContext';
import { ezthemeNames } from '../theme/siteThemes';

interface Role {
    token: string;
    name: string;
    /** The token drawn on it, for the label and the contrast figure. */
    on?: string;
    use: string;
}

const GROUPS: Array<{ title: string; intro: string; roles: Role[] }> = [
    {
        title: 'Accent',
        intro: 'The theme\'s one brand colour. A filled button, a checked switch, the selected row. Use it for the main action on a screen, not for decoration.',
        roles: [
            { token: '--ez-accent', name: 'Accent', on: '--ez-on-accent', use: 'Filled buttons, checked controls, focus rings.' },
            { token: '--ez-accent-strong', name: 'Accent strong', on: '--ez-on-accent', use: 'A contained button while hovered.' },
            { token: '--ez-accent-soft', name: 'Accent soft', on: '--ez-text', use: 'Selected rows and tonal buttons.' },
            { token: '--ez-secondary', name: 'Secondary', on: '--ez-on-secondary', use: 'A second, rarer accent.' },
        ],
    },
    {
        title: 'Status',
        intro: 'Each status has a fill (the main colour, for buttons and icons), a soft wash for a chip or banner, and an ink: the same hue dark enough to be read as text on the wash.',
        roles: [
            { token: '--ez-danger', name: 'Danger', on: '--ez-on-danger', use: 'Destructive buttons, errors.' },
            { token: '--ez-danger-soft', name: 'Danger soft', on: '--ez-danger-ink', use: 'An error chip or banner.' },
            { token: '--ez-warning', name: 'Warning', on: '--ez-on-warning', use: 'Something needs a look.' },
            { token: '--ez-warning-soft', name: 'Warning soft', on: '--ez-warning-ink', use: 'A pending chip.' },
            { token: '--ez-success', name: 'Success', on: '--ez-on-success', use: 'Done, approved.' },
            { token: '--ez-success-soft', name: 'Success soft', on: '--ez-success-ink', use: 'An approved chip.' },
            { token: '--ez-info', name: 'Info', on: '--ez-on-info', use: 'Neutral notices.' },
            { token: '--ez-info-soft', name: 'Info soft', on: '--ez-info-ink', use: 'An in-review chip.' },
        ],
    },
    {
        title: 'Surfaces',
        intro: 'A ladder from the page up. Cards sit on the page, raised panels and menus on the cards. Each step is a little further from the page colour.',
        roles: [
            { token: '--ez-surface-muted', name: 'Page', on: '--ez-text', use: 'Behind everything.' },
            { token: '--ez-surface', name: 'Surface', on: '--ez-text', use: 'Cards, dialogs, menus.' },
            { token: '--ez-surface-low', name: 'Surface low', on: '--ez-text', use: 'A footer or side panel inside a card.' },
            { token: '--ez-surface-container', name: 'Container', on: '--ez-text', use: 'Grouped settings.' },
            { token: '--ez-surface-high', name: 'Container high', on: '--ez-text', use: 'A raised panel.' },
            { token: '--ez-fill', name: 'Fill', on: '--ez-text', use: 'A neutral button or field fill.' },
        ],
    },
    {
        title: 'Text and lines',
        intro: 'Three strengths of text, and three of line. Muted text should still pass 4.5:1 on the surface.',
        roles: [
            { token: '--ez-text', name: 'Text', on: '--ez-surface', use: 'Body text and headings.' },
            { token: '--ez-text-muted', name: 'Text muted', on: '--ez-surface', use: 'Secondary text, labels.' },
            { token: '--ez-text-disabled', name: 'Text disabled', on: '--ez-surface', use: 'A disabled control\'s label.' },
            { token: '--ez-border', name: 'Border', on: '--ez-text', use: 'Card edges, dividers.' },
            { token: '--ez-outline', name: 'Outline', on: '--ez-text', use: 'A field\'s outline.' },
            { token: '--ez-outline-variant', name: 'Outline variant', on: '--ez-text', use: 'A quieter edge.' },
        ],
    },
];

function useComputed(names: string[]): Record<string, string> {
    const themeId = useThemeId();
    const [values, setValues] = React.useState<Record<string, string>>({});
    React.useEffect(() => {
        // An effect, not a layout effect: the page's theme is applied in the
        // root's layout effect, which runs after this page's.
        const cs = getComputedStyle(document.documentElement);
        setValues(Object.fromEntries(names.map((n) => [n, cs.getPropertyValue(n).trim()])));
    }, [themeId, names.join()]);
    return values;
}

/** A translucent colour as it looks laid over `under` (the contrast maths ignores alpha). */
function over(colour: string, under: string): string {
    const c = decomposeColor(colour);
    const a = c.values[3] ?? 1;
    if (a >= 1) return colour;
    const u = decomposeColor(under).values;
    const mix = [0, 1, 2].map((i) => Math.round(c.values[i] * a + u[i] * (1 - a)));
    return `rgb(${mix.join(', ')})`;
}

const ratio = (a: string | undefined, b: string | undefined, under: string | undefined) => {
    if (!a || !b) return null;
    try {
        const base = under ? over(under, '#fff') : '#fff';
        const fill = over(a, base);
        return getContrastRatio(fill, over(b, fill));
    } catch {
        return null;
    }
};

function Swatch({ role, values, fromEztheme }: { role: Role; values: Record<string, string>; fromEztheme: boolean }) {
    const value = values[role.token];
    const on = role.on ? values[role.on] : undefined;
    const isText = role.token.startsWith('--ez-text');
    // Text roles are drawn on their surface; the others are fills with their ink on top.
    const r = isText ? ratio(on, value, values['--ez-surface']) : ratio(value, on, values['--ez-surface']);
    return (
        <div className="d-swatch">
            <div
                className="chip"
                style={isText ? { background: `var(${role.on})`, color: `var(${role.token})` } : { background: `var(${role.token})`, color: role.on ? `var(${role.on})` : undefined }}
            >
                <span>{role.name}</span>
                {r !== null && <span className="d-ratio">{r.toFixed(1)}:1</span>}
            </div>
            <div className="meta">
                <code>{role.token}</code>
                <span>{value || 'not set'}{fromEztheme ? '' : ' · kit layer'}</span>
                <span>{role.use}</span>
            </div>
        </div>
    );
}

const USE = `.banner {
    background: var(--ez-warning-soft);
    color: var(--ez-warning-ink);
    border: 1px solid var(--ez-border);
}`;

export default function Colour() {
    const names = React.useMemo(() => [...new Set(['--ez-surface', ...GROUPS.flatMap((g) => g.roles.flatMap((r) => [r.token, r.on].filter(Boolean) as string[]))])], []);
    const values = useComputed(names);
    const themeId = useThemeId();
    const ez = React.useMemo(() => ezthemeNames(), [themeId, values]);
    return (
        <Page
            title="Colour"
            lede="Colours are roles, not values. A component asks for the accent or the surface, and the theme decides what that is. Switch the theme at the top and every swatch here repaints with that theme's values."
        >
            <Section title="How to use the roles">
                <p>
                    Write the role as a CSS variable. Pair each fill with its ink: <code>--ez-accent</code> with <code>--ez-on-accent</code>, a soft wash with its{' '}
                    <code>-ink</code>. The figure on each swatch is the contrast between the two in the current theme; text needs 4.5:1, large text and icons 3:1.
                </p>
                <Code code={USE} />
                <p className="d-muted">
                    Roles marked <i>kit layer</i> are not written by eztheme's <code>applyTheme</code> yet. This site derives them from the theme's palette with the kit's own
                    colour rules.
                </p>
            </Section>
            {GROUPS.map((g) => (
                <Section title={g.title} key={g.title}>
                    <p>{g.intro}</p>
                    <div className="d-swatches">
                        {g.roles.map((r) => (
                            <Swatch key={r.token} role={r} values={values} fromEztheme={ez.has(r.token)} />
                        ))}
                    </div>
                </Section>
            ))}
        </Page>
    );
}
