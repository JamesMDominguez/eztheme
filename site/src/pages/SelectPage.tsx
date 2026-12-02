import * as React from 'react';
import { Select } from '@ezinputs/ui/Select';
import { MenuItem, MenuSubheader } from '@ezinputs/ui/Menu';
import { Page, Section, Example, Playground, States, ThemeStrip, DoDont, PropsTable, ClassTable } from '../docs/blocks';

const TERMS = ['Fall 2026', 'Spring 2027', 'Summer 2027'];

function Term({ initial = 'Fall 2026', ...props }: { initial?: string } & Partial<React.ComponentProps<typeof Select>>) {
    const [term, setTerm] = React.useState(initial);
    return (
        <Select value={term} onChange={(e) => setTerm(e.target.value as string)} aria-label="Term" {...props}>
            {TERMS.map((t) => (
                <MenuItem key={t} value={t}>
                    {t}
                </MenuItem>
            ))}
        </Select>
    );
}

function Labelled() {
    const [status, setStatus] = React.useState('');
    return (
        <div style={{ display: 'grid', gap: 6, minWidth: 240 }}>
            <span id="status-label" style={{ fontSize: 13, color: 'var(--ez-text-muted)' }}>
                Status
            </span>
            <Select
                value={status}
                onChange={(e) => setStatus(e.target.value as string)}
                displayEmpty
                renderValue={(v) => (v ? String(v) : <span style={{ color: 'var(--ez-text-muted)' }}>Any status</span>)}
                aria-labelledby="status-label"
                fullWidth
            >
                <MenuItem value="">Any status</MenuItem>
                <MenuSubheader>Open</MenuSubheader>
                <MenuItem value="Draft">Draft</MenuItem>
                <MenuItem value="Submitted">Submitted</MenuItem>
                <MenuSubheader>Closed</MenuSubheader>
                <MenuItem value="Approved">Approved</MenuItem>
                <MenuItem value="Returned" disabled>
                    Returned
                </MenuItem>
            </Select>
        </div>
    );
}

function Multiple() {
    const [days, setDays] = React.useState<string[]>(['Mon', 'Wed']);
    return (
        <Select multiple value={days} onChange={(e) => setDays(e.target.value as string[])} aria-label="Days" style={{ minWidth: 240 }}>
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((d) => (
                <MenuItem key={d} value={d}>
                    {d}
                </MenuItem>
            ))}
        </Select>
    );
}

export default function SelectPage() {
    return (
        <Page
            title="Select"
            lede="A select picks one option from a short list, or several with multiple. It looks like a field and opens a menu of options under it. For a long list people will want to type into, use Autocomplete."
            importLine="import { Select } from '@ezinputs/ui/Select';  import { MenuItem } from '@ezinputs/ui/Menu';"
        >
            <Section title="Try it">
                <Playground
                    knobs={[
                        { name: 'variant', kind: 'enum', options: ['outlined', 'standard'], initial: 'outlined' },
                        { name: 'size', kind: 'enum', options: ['small', 'medium'], initial: 'medium' },
                        { name: 'disabled', kind: 'bool', initial: false },
                        { name: 'error', kind: 'bool', initial: false },
                        { name: 'fullWidth', kind: 'bool', initial: false },
                    ]}
                    render={(v) => (
                        <div style={{ width: v.fullWidth ? '100%' : undefined, minWidth: 200 }}>
                            <Term variant={v.variant as 'outlined'} size={v.size as 'medium'} disabled={v.disabled as boolean} error={v.error as boolean} fullWidth={v.fullWidth as boolean} />
                        </div>
                    )}
                    code={(v) => {
                        const p: string[] = [];
                        if (v.variant !== 'outlined') p.push(`variant="${v.variant}"`);
                        if (v.size !== 'medium') p.push(`size="${v.size}"`);
                        if (v.disabled) p.push('disabled');
                        if (v.error) p.push('error');
                        if (v.fullWidth) p.push('fullWidth');
                        return `import { Select } from '@ezinputs/ui/Select';
import { MenuItem } from '@ezinputs/ui/Menu';

const [term, setTerm] = React.useState('Fall 2026');

<Select
    value={term}
    onChange={(event) => setTerm(event.target.value)}
    aria-label="Term"${p.length ? `\n    ${p.join('\n    ')}` : ''}
>
    <MenuItem value="Fall 2026">Fall 2026</MenuItem>
    <MenuItem value="Spring 2027">Spring 2027</MenuItem>
    <MenuItem value="Summer 2027">Summer 2027</MenuItem>
</Select>`;
                    }}
                />
            </Section>

            <Section title="States">
                <p>Open one to see the list. Hover and keyboard focus are live: Tab to a select, then Space, Enter or an arrow key opens it on the chosen option.</p>
                <States
                    items={[
                        { label: 'outlined', node: <Term /> },
                        { label: 'outlined, error', node: <Term error /> },
                        { label: 'outlined, disabled', node: <Term disabled /> },
                        { label: 'standard', node: <Term variant="standard" /> },
                        { label: 'standard, error', node: <Term variant="standard" error /> },
                        { label: 'small', node: <Term size="small" /> },
                    ]}
                />
            </Section>

            <Section title="A label, an empty value and groups">
                <p>
                    Select has no label of its own. Put the label beside it and point at it with <code>aria-labelledby</code>. With <code>displayEmpty</code> and{' '}
                    <code>renderValue</code>, an empty value shows a placeholder. <code>MenuSubheader</code> groups the options; a heading is never chosen.
                </p>
                <Example
                    code={`<span id="status-label">Status</span>
<Select
    value={status}
    onChange={(event) => setStatus(event.target.value)}
    displayEmpty
    renderValue={(v) => v || <span className="placeholder">Any status</span>}
    aria-labelledby="status-label"
    fullWidth
>
    <MenuItem value="">Any status</MenuItem>
    <MenuSubheader>Open</MenuSubheader>
    <MenuItem value="Draft">Draft</MenuItem>
    <MenuItem value="Submitted">Submitted</MenuItem>
    <MenuSubheader>Closed</MenuSubheader>
    <MenuItem value="Approved">Approved</MenuItem>
    <MenuItem value="Returned" disabled>Returned</MenuItem>
</Select>`}
                >
                    <Labelled />
                </Example>
            </Section>

            <Section title="Several values">
                <p>
                    With <code>multiple</code>, the value is an array, the list stays open as you pick, and the field shows the choices joined with commas.
                </p>
                <Example
                    code={`const [days, setDays] = React.useState(['Mon', 'Wed']);

<Select multiple value={days} onChange={(event) => setDays(event.target.value)} aria-label="Days">
    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((d) => <MenuItem key={d} value={d}>{d}</MenuItem>)}
</Select>`}
                >
                    <Multiple />
                </Example>
            </Section>

            <Section title="In each theme">
                <ThemeStrip>
                    <Term size="small" />
                    <Term size="small" variant="standard" />
                </ThemeStrip>
            </Section>

            <Section title="Usage">
                <DoDont
                    items={[
                        { kind: 'do', text: 'Use a select for five to fifteen options people scan, not type.', node: <Term /> },
                        {
                            kind: 'dont',
                            text: 'Hide two options behind a click. Use a switch or two radio buttons instead.',
                            node: (
                                <Select value="Yes" aria-label="Include weekends" onChange={() => undefined}>
                                    <MenuItem value="Yes">Yes</MenuItem>
                                    <MenuItem value="No">No</MenuItem>
                                </Select>
                            ),
                        },
                    ]}
                />
            </Section>

            <Section title="Keyboard">
                <PropsTable
                    rows={[
                        { name: 'Space, Enter, ↑, ↓', type: 'closed', description: 'Open the list on the chosen option.' },
                        { name: '↑, ↓', type: 'open', description: 'Move between options. They stop at the ends rather than wrap.' },
                        { name: 'a letter', type: 'open', description: 'Jump to the next option starting with it.' },
                        { name: 'Enter', type: 'open', description: 'Choose the option.' },
                        { name: 'Escape, Tab', type: 'open', description: 'Close without choosing. Focus goes back to the field.' },
                    ]}
                />
            </Section>

            <Section title="Props">
                <PropsTable
                    rows={[
                        { name: 'value', type: 'T | T[]', description: 'The chosen value (an array with multiple). Required.' },
                        { name: 'onChange', type: '(event) => void', description: 'event.target.value is the new value.' },
                        { name: 'children', type: 'MenuItem, MenuSubheader', description: 'The options. Each MenuItem has a value.' },
                        { name: 'variant', type: "'outlined' | 'standard'", default: "'outlined'", description: 'A box, or a line underneath.' },
                        { name: 'size', type: "'small' | 'medium'", default: "'medium'", description: 'Small is for toolbars and dense rows.' },
                        { name: 'multiple', type: 'boolean', default: 'false', description: 'Pick several; value is an array.' },
                        { name: 'displayEmpty', type: 'boolean', default: 'false', description: 'Show the display (renderValue) even when the value is empty.' },
                        { name: 'renderValue', type: '(value) => ReactNode', description: 'What the field shows for the value.' },
                        { name: 'disabled, error', type: 'boolean', default: 'false', description: 'The field\'s state.' },
                        { name: 'fullWidth', type: 'boolean', default: 'false', description: 'Fill the container.' },
                        { name: 'disableUnderline', type: 'boolean', default: 'false', description: 'standard only: no line.' },
                        { name: 'aria-label, aria-labelledby', type: 'string', description: 'The field\'s name. One of them is needed.' },
                        { name: 'menuProps', type: '{ paperClassName, listClassName, anchorOrigin, … }', description: 'Passed to the list\'s menu.' },
                        { name: 'onOpen, onClose', type: '(event) => void', description: 'When the list opens and closes.' },
                        { name: 'name, id', type: 'string', description: 'The field\'s name and id.' },
                    ]}
                />
            </Section>

            <Section title="Classes">
                <ClassTable
                    rows={[
                        ['ez-select', 'The field root (with ez-input, ez-input-outlined or ez-input-standard).'],
                        ['ez-select-display', 'The text showing the value.'],
                        ['ez-select-icon', 'The arrow.'],
                        ['ez-focused, ez-error, ez-disabled', 'The field\'s state.'],
                        ['ez-menu-paper, ez-menu-item', 'The open list (see Menu).'],
                    ]}
                />
            </Section>
        </Page>
    );
}
