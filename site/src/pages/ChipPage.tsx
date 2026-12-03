import * as React from 'react';
import { Chip } from '@ezinputs/ui/Chip';
import EventRounded from '@ezinputs/ui/icons/EventRounded';
import CheckCircleRounded from '@ezinputs/ui/icons/CheckCircleRounded';
import { Page, Section, Example, Playground, States, ThemeStrip, DoDont, PropsTable, ClassTable } from '../docs/blocks';

const COLORS = ['default', 'primary', 'secondary', 'error', 'warning', 'info', 'success'] as const;

function Filters() {
    const all = ['Approved', 'Pending', 'Returned', 'Withdrawn'];
    const [on, setOn] = React.useState<string[]>(['Pending']);
    return (
        <>
            {all.map((s) => {
                const active = on.includes(s);
                return (
                    <Chip
                        key={s}
                        label={s}
                        variant="outlined"
                        selected={active}
                        onClick={() => setOn((list) => (active ? list.filter((x) => x !== s) : [...list, s]))}
                    />
                );
            })}
        </>
    );
}

function Tags() {
    const [tags, setTags] = React.useState(['Counseling', 'Fall 2026', 'Part-time']);
    return (
        <>
            {tags.map((t) => (
                <Chip key={t} label={t} onDelete={() => setTags((list) => list.filter((x) => x !== t))} />
            ))}
            {tags.length === 0 && <span className="d-muted">All removed. Reload the page to get them back.</span>}
        </>
    );
}

export default function ChipPage() {
    return (
        <Page
            title="Chip"
            lede="A chip is a compact label: a status, a tag, a filter. It can just sit there, be pressed like a small button, or carry a cross to remove it."
            importLine="import { Chip } from '@ezinputs/ui/Chip';"
        >
            <Section title="Try it">
                <Playground
                    knobs={[
                        { name: 'label', kind: 'text', initial: 'Approved' },
                        { name: 'color', kind: 'enum', options: [...COLORS], initial: 'success' },
                        { name: 'variant', kind: 'enum', options: ['filled', 'outlined'], initial: 'filled' },
                        { name: 'size', kind: 'enum', options: ['small', 'medium'], initial: 'medium' },
                        { name: 'icon', kind: 'bool', initial: false },
                        { name: 'clickable', kind: 'bool', initial: false },
                        { name: 'deletable', kind: 'bool', initial: false },
                        { name: 'disabled', kind: 'bool', initial: false },
                    ]}
                    render={(v) => (
                        <Chip
                            label={v.label as string}
                            color={v.color as 'success'}
                            variant={v.variant as 'filled'}
                            size={v.size as 'medium'}
                            icon={v.icon ? <CheckCircleRounded /> : undefined}
                            onClick={v.clickable ? () => undefined : undefined}
                            onDelete={v.deletable ? () => undefined : undefined}
                            disabled={v.disabled as boolean}
                        />
                    )}
                    code={(v) => {
                        const props = [`label="${v.label}"`];
                        if (v.color !== 'default') props.push(`color="${v.color}"`);
                        if (v.variant !== 'filled') props.push(`variant="${v.variant}"`);
                        if (v.size !== 'medium') props.push(`size="${v.size}"`);
                        if (v.icon) props.push('icon={<CheckCircleRounded />}');
                        if (v.clickable) props.push('onClick={open}');
                        if (v.deletable) props.push('onDelete={remove}');
                        if (v.disabled) props.push('disabled');
                        return `<Chip ${props.join(' ')} />`;
                    }}
                />
            </Section>

            <Section title="Colours and variants">
                <p>Filled for a status that should stand out; outlined for a quieter label, or the off state of a filter.</p>
                <States
                    items={[
                        ...COLORS.map((c) => ({ label: c, node: <Chip label="Label" color={c} /> })),
                        ...COLORS.map((c) => ({ label: `${c}, outlined`, node: <Chip label="Label" color={c} variant="outlined" /> })),
                    ]}
                />
            </Section>

            <Section title="Filter chips">
                <p>
                    With <code>onClick</code> the chip is a button: it takes focus, ripples, and Enter or Space presses it. For a filter, give it{' '}
                    <code>selected</code> as well. The chip then reads as a toggle (<code>aria-pressed</code>), and when it's on it takes a tonal fill with a check
                    before the label.
                </p>
                <Example
                    code={`const [on, setOn] = React.useState(['Pending']);

{statuses.map((s) => {
    const active = on.includes(s);
    return (
        <Chip
            key={s}
            label={s}
            variant="outlined"
            selected={active}
            onClick={() => toggle(s)}
        />
    );
})}`}
                >
                    <Filters />
                </Example>
            </Section>

            <Section title="The M3 look">
                <p>
                    These docs set <code>data-ez-look="m3"</code> on <code>&lt;html&gt;</code>, so the chips here have Material 3's shape: 8px corners, a 14px label and a
                    1px outline. Without the attribute the kit draws MUI's chips: fully round, 13px. A selected chip has the tonal fill and the check in both looks.
                </p>
            </Section>

            <Section title="Removable">
                <p>
                    With <code>onDelete</code> the chip shows a cross. Pressing it, or Backspace or Delete while the chip has focus, calls <code>onDelete</code>;
                    removing the chip is up to you.
                </p>
                <Example code={`<Chip label="Counseling" onDelete={() => remove('Counseling')} />`}>
                    <Tags />
                </Example>
                <Example code={`<Chip label="Mon, Dec 7" icon={<EventRounded />} size="small" onDelete={clearDate} />`}>
                    <Chip label="Mon, Dec 7" icon={<EventRounded />} size="small" onDelete={() => undefined} />
                </Example>
            </Section>

            <Section title="In each theme">
                <ThemeStrip>
                    <Chip label="Approved" color="success" />
                    <Chip label="Returned" color="warning" />
                    <Chip label="Fall 2026" variant="outlined" onDelete={() => undefined} />
                </ThemeStrip>
            </Section>

            <Section title="Usage">
                <DoDont
                    items={[
                        {
                            kind: 'do',
                            text: 'Keep the label to a word or two.',
                            node: <Chip label="Approved" color="success" />,
                        },
                        {
                            kind: 'dont',
                            text: 'Use a chip as the main action. That is a Button.',
                            node: <Chip label="Submit form" color="primary" onClick={() => undefined} />,
                        },
                        {
                            kind: 'do',
                            text: 'Use the same colour for the same status everywhere it appears.',
                            node: (
                                <div style={{ display: 'flex', gap: 6 }}>
                                    <Chip label="Approved" color="success" size="small" />
                                    <Chip label="Approved" color="success" size="small" />
                                </div>
                            ),
                        },
                        {
                            kind: 'dont',
                            text: 'Colour chips at random. A colour that means nothing reads as one that does.',
                            node: (
                                <div style={{ display: 'flex', gap: 6 }}>
                                    <Chip label="Fall" color="info" size="small" />
                                    <Chip label="Spring" color="error" size="small" />
                                </div>
                            ),
                        },
                    ]}
                />
            </Section>

            <Section title="Props">
                <PropsTable
                    rows={[
                        { name: 'label', type: 'ReactNode', description: 'The text.' },
                        { name: 'color', type: "'default' | 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success'", default: "'default'", description: 'The colour.' },
                        { name: 'variant', type: "'filled' | 'outlined'", default: "'filled'", description: 'A fill, or an edge.' },
                        { name: 'size', type: "'small' | 'medium'", default: "'medium'", description: '24px or 32px tall.' },
                        { name: 'icon', type: 'ReactElement', description: 'An icon before the label.' },
                        { name: 'onClick', type: '(event) => void', description: 'Makes the chip a button.' },
                        { name: 'onDelete', type: '(event) => void', description: 'Shows the cross; also called on Backspace and Delete.' },
                        { name: 'deleteIcon', type: 'ReactElement', description: 'Replaces the cross.' },
                        { name: 'disabled', type: 'boolean', default: 'false', description: 'Greys it out and stops presses.' },
                        { name: 'selected', type: 'boolean', description: "A filter chip's state, with onClick: sets aria-pressed; true shows the check and the tonal fill. Leave it out for a plain chip." },
                        { name: 'className, style', type: 'string, CSSProperties', description: 'On the root.' },
                    ]}
                />
            </Section>

            <Section title="Classes">
                <ClassTable
                    rows={[
                        ['ez-chip', 'The root.'],
                        ['ez-chip-selected', 'A selected filter chip.'],
                        ['ez-chip-label', 'The text.'],
                        ['ez-chip-icon', 'The leading icon, or the check when selected.'],
                        ['ez-chip-delete-icon', 'The cross.'],
                    ]}
                />
            </Section>
        </Page>
    );
}
