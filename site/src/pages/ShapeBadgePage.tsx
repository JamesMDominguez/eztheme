import * as React from 'react';
import { ShapeBadge, HeroBurst, IDENTITY_SHAPES, SHAPE_LIBRARY, shapeForKey, shapeForKeyAt } from '@ezinputs/ui/ShapeBadge';
import type { ShapeName } from '@ezinputs/ui/ShapeBadge';
import DescriptionRounded from '@ezinputs/ui/icons/DescriptionRounded';
import EventRounded from '@ezinputs/ui/icons/EventRounded';
import { Page, Section, Example, Playground, States, Code, DoDont, PropsTable, ClassTable } from '../docs/blocks';

const TINT = 'color-mix(in srgb, var(--ez-accent) 18%, transparent)';
const FORMS = ['Inload Fall 2026', 'Comptime', 'Resume 2026', 'Weekly pickup'];

const INSTALL = `npm install https://github.com/JamesMDominguez/shapemorph/releases/download/v0.1.0/shapemorph-0.1.0.tgz`;

/** A pressable row with a badge, so the hover and selected morphs have a button to live in. */
function Row({ title, selected, onSelect }: { title: string; selected: boolean; onSelect: () => void }) {
    return (
        <button
            type="button"
            className="d-shape-row"
            aria-current={selected ? 'page' : undefined}
            onClick={onSelect}
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                width: '100%',
                padding: '10px 14px',
                border: 0,
                borderRadius: 14,
                font: 'inherit',
                textAlign: 'left',
                cursor: 'pointer',
                color: 'var(--ez-text)',
                background: selected ? 'var(--ez-surface-high)' : 'var(--ez-surface)',
                fontWeight: selected ? 700 : 500,
            }}
        >
            <ShapeBadge shape={shapeForKey(title)} fill={TINT} size={40}>
                <DescriptionRounded style={{ fontSize: 20 }} />
            </ShapeBadge>
            {title}
            <span className="d-muted" style={{ marginLeft: 'auto', fontSize: 12, fontWeight: 500 }}>
                {shapeForKey(title)}
            </span>
        </button>
    );
}

function FormList() {
    const [open, setOpen] = React.useState(FORMS[0]);
    return (
        <div style={{ display: 'grid', gap: 6, width: '100%', maxWidth: 420 }}>
            {FORMS.map((f) => (
                <Row key={f} title={f} selected={open === f} onSelect={() => setOpen(f)} />
            ))}
        </div>
    );
}

export default function ShapeBadgePage() {
    return (
        <Page
            title="ShapeBadge"
            lede="A shape badge sets a glyph on one of Material 3 Expressive's shapes. Give each form or person a shape picked from its name, and the same record wears the same shape on every list."
            importLine="import { ShapeBadge, shapeForKey } from '@ezinputs/ui/ShapeBadge';"
        >
            <Section title="Try it">
                <Playground
                    knobs={[
                        { name: 'shape', kind: 'enum', options: Object.keys(SHAPE_LIBRARY), initial: 'cookie' },
                        { name: 'size', kind: 'enum', options: ['32', '40', '48', '64'], initial: '48' },
                        { name: 'glyph', kind: 'bool', initial: true },
                    ]}
                    render={(v) => (
                        <ShapeBadge shape={v.shape as ShapeName} size={Number(v.size)} fill={TINT}>
                            {v.glyph ? <EventRounded style={{ fontSize: Number(v.size) / 2 }} /> : null}
                        </ShapeBadge>
                    )}
                    code={(v) => `<ShapeBadge${v.shape !== 'cookie' ? ` shape="${v.shape}"` : ''}${v.size !== '32' ? ` size={${v.size}}` : ''} fill={tint}>${v.glyph ? '\n    <EventRounded />\n' : ''}</ShapeBadge>`}
                />
            </Section>

            <Section title="Install">
                <p>
                    The shapes come from the <code>shapemorph</code> library, an optional peer dependency of the kit. Install it in an app that uses ShapeBadge; an app that
                    doesn't, doesn't need it.
                </p>
                <Code code={INSTALL} />
            </Section>

            <Section title="One shape per record">
                <p>
                    <code>shapeForKey(key)</code> hashes a key, such as a form's title, onto one of the identity shapes, so the form's badge is the same on every list and
                    in every session. Point at a row to see its badge turn into its partner shape; the open row's badge settles on a soft square.
                </p>
                <Example
                    layout="column"
                    code={`{forms.map((form) => (
    <button key={form.id} aria-current={form.id === open ? 'page' : undefined} onClick={() => setOpen(form.id)}>
        <ShapeBadge shape={shapeForKey(form.title)} fill={tint} size={40}>
            <DescriptionRounded />
        </ShapeBadge>
        {form.title}
    </button>
))}`}
                >
                    <FormList />
                </Example>
                <p>
                    For a run of rows from one record, such as one person's seven entries, <code>shapeForKeyAt(key, i)</code> starts on the record's shape and steps on
                    from there, so the rows read as siblings rather than copies.
                </p>
                <States
                    items={[0, 1, 2, 3, 4].map((i) => ({
                        label: `shapeForKeyAt(…, ${i})`,
                        node: <ShapeBadge shape={shapeForKeyAt('Comptime', i)} fill={TINT} size={40} />,
                    }))}
                />
            </Section>

            <Section title="The identity shapes">
                <p>
                    These are the shapes <code>shapeForKey</code> picks from. The spiky ones and the ones without a middle are left out: a spike behind a small icon reads
                    as a warning, and a half-disc has nowhere to hold one.
                </p>
                <States items={IDENTITY_SHAPES.map((s) => ({ label: s, node: <ShapeBadge shape={s} fill={TINT} size={40} /> }))} />
            </Section>

            <Section title="Hover and selected">
                <ul>
                    <li>Inside a link or button, under the pointer, a badge turns into its partner: a soft shape into a cut one, a cut one into a soft one.</li>
                    <li>
                        Inside an element with <code>aria-selected="true"</code> or <code>aria-current="page"</code> it settles on the soft square, and stays there under
                        the pointer.
                    </li>
                    <li>
                        The morph is CSS (every outline has the same run of commands), on the theme's fast spring. Safari has no CSS <code>d</code> yet, so it keeps the
                        shape still. With reduced motion the shape changes without the morph.
                    </li>
                    <li>
                        Put <code>data-ez-shape-still</code> on <code>&lt;html&gt;</code> to hold every badge still, for a theme that moves in steps.
                    </li>
                </ul>
            </Section>

            <Section title="HeroBurst">
                <p>A large faint burst that bleeds off a hero card's corner. Put it in a card that is positioned and clips its overflow.</p>
                <Example
                    layout="column"
                    code={`<div style={{ position: 'relative', overflow: 'hidden' }}>
    <HeroBurst fill={tint} />
    …
</div>`}
                >
                    <div style={{ position: 'relative', overflow: 'hidden', width: '100%', maxWidth: 420, height: 160, borderRadius: 24, background: 'var(--ez-surface)', padding: 24, boxSizing: 'border-box' }}>
                        <HeroBurst fill={TINT} />
                        <div style={{ position: 'relative', fontSize: 22, fontWeight: 800 }}>Good morning</div>
                        <div className="d-muted" style={{ position: 'relative', marginTop: 4 }}>3 submissions are waiting for you.</div>
                    </div>
                </Example>
            </Section>

            <Section title="Usage">
                <DoDont
                    items={[
                        {
                            kind: 'do',
                            text: 'Pick the shape from the record, so it means something: the same form, the same shape.',
                            node: <ShapeBadge shape={shapeForKey('Comptime')} fill={TINT} size={40} />,
                        },
                        {
                            kind: 'dont',
                            text: 'Use a spiky shape behind a small glyph. It reads as a warning.',
                            node: (
                                <ShapeBadge shape="burst" fill={TINT} size={40}>
                                    <DescriptionRounded style={{ fontSize: 18 }} />
                                </ShapeBadge>
                            ),
                        },
                    ]}
                />
            </Section>

            <Section title="Props">
                <PropsTable
                    rows={[
                        { name: 'fill', type: 'string', description: "The shape's colour: any CSS colour, usually a tint of the record's own. Required." },
                        { name: 'shape', type: 'ShapeName', default: "'cookie'", description: 'Which shape. shapeForKey(key) picks one per record.' },
                        { name: 'size', type: 'number', default: '32', description: 'Width and height in px.' },
                        { name: 'children', type: 'ReactNode', description: 'The glyph on the shape: an icon or initials.' },
                        { name: 'HeroBurst fill, size', type: 'string, number', default: "—, 300", description: 'The burst\'s colour and size.' },
                        { name: 'className, style', type: 'string, CSSProperties', description: 'On the root.' },
                    ]}
                />
                <h3>Helpers</h3>
                <PropsTable
                    rows={[
                        { name: 'shapeForKey(key)', type: 'ShapeName', description: 'The same identity shape for the same key, every time.' },
                        { name: 'shapeForKeyAt(key, i)', type: 'ShapeName', description: "The key's shape at 0, then the set walked on from there." },
                        { name: 'IDENTITY_SHAPES', type: 'ShapeName[]', description: 'The shapes the hash walks.' },
                        { name: 'SHAPE_LIBRARY', type: 'Record<ShapeName, Shape>', description: 'Every shape a badge can wear, by name.' },
                    ]}
                />
            </Section>

            <Section title="Classes">
                <ClassTable
                    rows={[
                        ['ez-shape-badge', 'The root.'],
                        ['ez-shape-badge-glyph', 'The glyph on the shape.'],
                        ['ez-hero-burst', 'HeroBurst.'],
                    ]}
                />
            </Section>
        </Page>
    );
}
