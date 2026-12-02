// The pieces every docs page is made of: a page header, sections, live
// examples with their code, a playground, a props table, do / don't cards and
// the same specimen drawn in several themes at once.

import * as React from 'react';
import { Button } from '@ezinputs/ui/Button';
import { Select } from '@ezinputs/ui/Select';
import { MenuItem } from '@ezinputs/ui/Menu';
import { Switch } from '@ezinputs/ui/Switch';
import { TextField } from '@ezinputs/ui/TextField';
import ContentCopy from '@ezinputs/ui/icons/ContentCopy';
import Check from '@ezinputs/ui/icons/Check';
import { applySiteTheme, siteTheme } from '../theme/siteThemes';
import { RAIL, useRoute } from '../routes';

export function Page({ title, lede, importLine, children }: { title: string; lede: React.ReactNode; importLine?: string; children?: React.ReactNode }) {
    React.useEffect(() => {
        document.title = `${title} · @ezinputs/ui`;
    }, [title]);
    const group = useRoute().group;
    const Icon = RAIL.find((r) => r.group === group)?.Icon;
    return (
        <article className="d-page">
            <header>
                <div className="d-title">
                    {Icon && (
                        <span className="d-title-tile" aria-hidden="true">
                            <Icon />
                        </span>
                    )}
                    <h1>{title}</h1>
                </div>
                <p className="d-lede">{lede}</p>
                {importLine && (
                    <div className="d-import">
                        <code>{importLine}</code>
                    </div>
                )}
            </header>
            {children}
        </article>
    );
}

export function Section({ title, id, children }: { title: string; id?: string; children?: React.ReactNode }) {
    return (
        <section className="d-section" id={id}>
            <h2>{title}</h2>
            {children}
        </section>
    );
}

export function CopyButton({ text }: { text: string }) {
    const [copied, setCopied] = React.useState(false);
    React.useEffect(() => {
        if (!copied) return;
        const t = setTimeout(() => setCopied(false), 1500);
        return () => clearTimeout(t);
    }, [copied]);
    return (
        <Button
            className="d-copy"
            size="small"
            startIcon={copied ? <Check fontSize="small" /> : <ContentCopy fontSize="small" />}
            onClick={() => {
                navigator.clipboard?.writeText(text).then(() => setCopied(true), () => undefined);
            }}
        >
            {copied ? 'Copied' : 'Copy'}
        </Button>
    );
}

export function Code({ code }: { code: string }) {
    return (
        <div className="d-code">
            <pre>
                <code>{code}</code>
            </pre>
            <CopyButton text={code} />
        </div>
    );
}

/** A live example and the code that draws it. */
export function Example({ code, children, layout = 'row' }: { code?: string; children: React.ReactNode; layout?: 'row' | 'center' | 'column' }) {
    return (
        <div className="d-example">
            <div className={`d-stage ${layout === 'row' ? '' : layout}`}>{children}</div>
            {code && <Code code={code} />}
        </div>
    );
}

// ── Playground ──────────────────────────────────────────────────────────────

export type Knob =
    | { name: string; label?: string; kind: 'enum'; options: string[]; initial: string }
    | { name: string; label?: string; kind: 'bool'; initial: boolean }
    | { name: string; label?: string; kind: 'text'; initial: string };

export type KnobValues = Record<string, string | boolean>;

/**
 * Controls on the right, the component in the middle, its code underneath.
 * The controls are kit components too.
 */
export function Playground({ knobs, render, code }: { knobs: Knob[]; render: (v: KnobValues) => React.ReactNode; code: (v: KnobValues) => string }) {
    const [values, setValues] = React.useState<KnobValues>(() => Object.fromEntries(knobs.map((k) => [k.name, k.initial])));
    const set = (name: string, value: string | boolean) => setValues((v) => ({ ...v, [name]: value }));
    return (
        <div className="d-example d-play">
            <div className="d-stage">{render(values)}</div>
            <div className="d-controls">
                {knobs.map((k) => (
                    <div className="d-control" key={k.name}>
                        <span id={`knob-${k.name}`}>{k.label ?? k.name}</span>
                        {k.kind === 'enum' && (
                            <Select size="small" fullWidth value={values[k.name] as string} onChange={(e) => set(k.name, e.target.value as string)} aria-labelledby={`knob-${k.name}`}>
                                {k.options.map((o) => (
                                    <MenuItem key={o} value={o}>
                                        {o}
                                    </MenuItem>
                                ))}
                            </Select>
                        )}
                        {k.kind === 'bool' && (
                            <Switch checked={values[k.name] as boolean} onChange={(_, c) => set(k.name, c)} inputProps={{ 'aria-labelledby': `knob-${k.name}` }} />
                        )}
                        {k.kind === 'text' && (
                            <TextField
                                size="small"
                                fullWidth
                                value={values[k.name] as string}
                                onChange={(e) => set(k.name, e.target.value)}
                                inputProps={{ 'aria-labelledby': `knob-${k.name}` }}
                            />
                        )}
                    </div>
                ))}
            </div>
            <Code code={code(values)} />
        </div>
    );
}

/** Write a JSX opening tag's props from values, leaving out defaults. */
export function jsxProps(values: KnobValues, defaults: KnobValues, skip: string[] = []): string {
    const out: string[] = [];
    for (const [k, v] of Object.entries(values)) {
        if (skip.includes(k) || v === defaults[k]) continue;
        if (v === true) out.push(k);
        else if (v === false) out.push(`${k}={false}`);
        else out.push(`${k}="${v}"`);
    }
    return out.length ? ` ${out.join(' ')}` : '';
}

// ── States, themes, guidance, props ─────────────────────────────────────────

export function States({ items }: { items: Array<{ label: string; node: React.ReactNode }> }) {
    return (
        <div className="d-example">
            <div className="d-states">
                {items.map((s) => (
                    <div className="d-state" key={s.label}>
                        {s.node}
                        <small>{s.label}</small>
                    </div>
                ))}
            </div>
        </div>
    );
}

/** One tile with a look of its own: the theme's tokens are set on the tile itself. */
export function ThemeTile({ themeId, children }: { themeId: string; children: React.ReactNode }) {
    const ref = React.useRef<HTMLDivElement>(null);
    React.useLayoutEffect(() => {
        if (ref.current) applySiteTheme(themeId, ref.current);
    }, [themeId]);
    const s = siteTheme(themeId);
    return (
        <div className="d-tile" ref={ref}>
            <header>
                <span>{s.name}</span>
            </header>
            <div>{children}</div>
        </div>
    );
}

export const STRIP_THEMES = ['light', 'dark', 'studio', 'corkboard', 'blueprint', 'synthwave-noir', 'neo-brutalism', 'green-earthy'];

export function ThemeStrip({ children, themes = STRIP_THEMES }: { children: React.ReactNode; themes?: string[] }) {
    return (
        <div className="d-strip">
            {themes.map((id) => (
                <ThemeTile key={id} themeId={id}>
                    {children}
                </ThemeTile>
            ))}
        </div>
    );
}

export function DoDont({ items }: { items: Array<{ kind: 'do' | 'dont'; title?: string; text: React.ReactNode; node: React.ReactNode }> }) {
    return (
        <div className="d-dodont">
            {items.map((g, i) => (
                <div className={`d-guide ${g.kind}`} key={i}>
                    <div className="d-stage">{g.node}</div>
                    <footer>
                        <b>{g.title ?? (g.kind === 'do' ? 'Do' : "Don't")}</b>
                        {g.text}
                    </footer>
                </div>
            ))}
        </div>
    );
}

export interface PropRow {
    name: string;
    type: string;
    default?: string;
    description: React.ReactNode;
}

export function PropsTable({ rows }: { rows: PropRow[] }) {
    return (
        <div className="d-table-wrap">
            <table className="d-table">
                <thead>
                    <tr>
                        <th>Prop</th>
                        <th>Type</th>
                        <th>Default</th>
                        <th>What it does</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map((r) => (
                        <tr key={r.name}>
                            <td>
                                <code>{r.name}</code>
                            </td>
                            <td className="d-type">
                                <code>{r.type}</code>
                            </td>
                            <td>{r.default ? <code>{r.default}</code> : <span className="d-muted">–</span>}</td>
                            <td>{r.description}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export function ClassTable({ rows }: { rows: Array<[string, string]> }) {
    return (
        <div className="d-table-wrap">
            <table className="d-table">
                <thead>
                    <tr>
                        <th>Class</th>
                        <th>On</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map(([c, on]) => (
                        <tr key={c}>
                            <td>
                                <code>{c}</code>
                            </td>
                            <td>{on}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
