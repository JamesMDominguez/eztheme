import * as React from 'react';
import { Switch } from '@ezinputs/ui/Switch';
import { ControlLabel, FormGroup } from '@ezinputs/ui/ControlLabel';
import { Button } from '@ezinputs/ui/Button';
import { Page, Section, Example, Playground, States, ThemeStrip, DoDont, PropsTable, ClassTable } from '../docs/blocks';

function Controlled() {
    const [on, setOn] = React.useState(true);
    return (
        <>
            <ControlLabel control={<Switch checked={on} onChange={(_, c) => setOn(c)} />} label="Email me when a form is submitted" />
            <span className="d-muted">{on ? 'On' : 'Off'}</span>
        </>
    );
}

export default function SwitchPage() {
    return (
        <Page
            title="Switch"
            lede="A switch turns one setting on or off, and the change takes effect straight away. If the choice only applies once someone presses Save, use a checkbox."
            importLine="import { Switch } from '@ezinputs/ui/Switch';"
        >
            <Section title="Try it">
                <Playground
                    knobs={[
                        { name: 'checked', kind: 'bool', initial: true },
                        { name: 'disabled', kind: 'bool', initial: false },
                        { name: 'size', kind: 'enum', options: ['small', 'medium'], initial: 'medium' },
                        { name: 'label', kind: 'text', initial: 'Show weekends' },
                    ]}
                    render={(v) => (
                        <ControlLabel
                            control={<Switch checked={v.checked as boolean} disabled={v.disabled as boolean} size={v.size as 'medium'} />}
                            label={v.label as string}
                        />
                    )}
                    code={(v) => {
                        const props = ['checked={on}', 'onChange={(event, checked) => setOn(checked)}'];
                        if (v.disabled) props.push('disabled');
                        if (v.size !== 'medium') props.push(`size="${v.size}"`);
                        return `import { Switch } from '@ezinputs/ui/Switch';
import { ControlLabel } from '@ezinputs/ui/ControlLabel';

const [on, setOn] = React.useState(${v.checked ? 'true' : 'false'});

<ControlLabel
    control={<Switch ${props.join(' ')} />}
    label="${v.label}"
/>`;
                    }}
                />
            </Section>

            <Section title="States">
                <p>Off, on, and each disabled. Hover a live switch for its state layer; Tab to it and the layer stays; Space toggles it.</p>
                <States
                    items={[
                        { label: 'off', node: <Switch inputProps={{ 'aria-label': 'Off' }} /> },
                        { label: 'on', node: <Switch defaultChecked inputProps={{ 'aria-label': 'On' }} /> },
                        { label: 'off, disabled', node: <Switch disabled inputProps={{ 'aria-label': 'Off, disabled' }} /> },
                        { label: 'on, disabled', node: <Switch defaultChecked disabled inputProps={{ 'aria-label': 'On, disabled' }} /> },
                        { label: 'small, off', node: <Switch size="small" inputProps={{ 'aria-label': 'Small, off' }} /> },
                        { label: 'small, on', node: <Switch size="small" defaultChecked inputProps={{ 'aria-label': 'Small, on' }} /> },
                    ]}
                />
            </Section>

            <Section title="The M3 look">
                <p>
                    These docs set <code>data-ez-look="m3"</code> on <code>&lt;html&gt;</code>, so the switches here are ezInputs' Material 3 switch: a 52×32 track with an
                    outline, and a thumb that grows from a 16px dot to 24px with a check when it's on. <code>size="small"</code> scales that same drawing down rather than
                    drawing a different switch. Without the attribute the kit draws MUI's switch: a thin 34×14 track under a 20px thumb.
                </p>
            </Section>

            <Section title="With a label">
                <p>
                    A switch on its own has no name. Wrap it in <code>ControlLabel</code> so the label is clickable and read out with it, or give it{' '}
                    <code>{"inputProps={{ 'aria-label': '…' }}"}</code> where the label is elsewhere on screen.
                </p>
                <Example
                    layout="column"
                    code={`const [on, setOn] = React.useState(true);

<ControlLabel
    control={<Switch checked={on} onChange={(event, checked) => setOn(checked)} />}
    label="Email me when a form is submitted"
/>`}
                >
                    <Controlled />
                </Example>
                <p>A group of settings is a <code>FormGroup</code>:</p>
                <Example
                    layout="column"
                    code={`<FormGroup>
    <ControlLabel control={<Switch defaultChecked />} label="Submissions" />
    <ControlLabel control={<Switch />} label="Comments" />
    <ControlLabel control={<Switch disabled />} label="Weekly summary (coming soon)" />
</FormGroup>`}
                >
                    <FormGroup>
                        <ControlLabel control={<Switch defaultChecked />} label="Submissions" />
                        <ControlLabel control={<Switch />} label="Comments" />
                        <ControlLabel control={<Switch disabled />} label="Weekly summary (coming soon)" />
                    </FormGroup>
                </Example>
            </Section>

            <Section title="In each theme">
                <ThemeStrip>
                    <Switch defaultChecked inputProps={{ 'aria-label': 'On' }} />
                    <Switch inputProps={{ 'aria-label': 'Off' }} />
                    <Switch defaultChecked disabled inputProps={{ 'aria-label': 'On, disabled' }} />
                </ThemeStrip>
            </Section>

            <Section title="Usage">
                <DoDont
                    items={[
                        {
                            kind: 'do',
                            text: 'Use a switch for a setting that applies the moment it flips.',
                            node: <ControlLabel control={<Switch defaultChecked />} label="Dark mode" />,
                        },
                        {
                            kind: 'dont',
                            text: 'Put a switch in a form that needs a Save. Use a checkbox there.',
                            node: (
                                <div style={{ display: 'grid', gap: 12, justifyItems: 'start' }}>
                                    <ControlLabel control={<Switch />} label="I agree to the terms" />
                                    <Button variant="contained" size="small">Save</Button>
                                </div>
                            ),
                        },
                        {
                            kind: 'do',
                            text: 'Name the setting, not the state: "Notifications", not "Notifications on".',
                            node: <ControlLabel control={<Switch defaultChecked />} label="Notifications" />,
                        },
                        {
                            kind: 'dont',
                            text: 'Use a switch for a choice between two things. It reads as on and off, not A or B.',
                            node: <ControlLabel control={<Switch />} label="Monthly / yearly" />,
                        },
                    ]}
                />
            </Section>

            <Section title="Props">
                <PropsTable
                    rows={[
                        { name: 'checked', type: 'boolean', description: 'On or off, when you hold the state.' },
                        { name: 'defaultChecked', type: 'boolean', description: 'The starting state, when the switch holds it.' },
                        { name: 'onChange', type: '(event, checked: boolean) => void', description: 'Called on each flip.' },
                        { name: 'disabled', type: 'boolean', default: 'false', description: 'Greys it out and stops changes.' },
                        { name: 'size', type: "'small' | 'medium'", default: "'medium'", description: 'Small is for dense rows. In the M3 look it scales the same switch down (0.78).' },
                        { name: 'name, value', type: 'string', description: 'For a native form post.' },
                        { name: 'inputProps', type: 'InputHTMLAttributes', description: 'Attributes on the checkbox input: aria-label, id, data-*.' },
                        { name: 'inputRef', type: 'Ref<HTMLInputElement>', description: 'A ref to the input.' },
                        { name: 'className, style', type: 'string, CSSProperties', description: 'On the root span. Set --ez-switch-on here to recolour the checked state.' },
                    ]}
                />
            </Section>

            <Section title="Classes">
                <ClassTable
                    rows={[
                        ['ez-switch', 'The root.'],
                        ['ez-switch-base', 'The part that moves; gets ez-checked and ez-disabled.'],
                        ['ez-switch-thumb, ez-switch-track', 'The knob (with the check, when on) and the track.'],
                    ]}
                />
            </Section>
        </Page>
    );
}
