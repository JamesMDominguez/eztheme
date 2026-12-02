import { Button } from '@ezinputs/ui/Button';
import Send from '@ezinputs/ui/icons/Send';
import Delete from '@ezinputs/ui/icons/Delete';
import Add from '@ezinputs/ui/icons/Add';
import { Page, Section, Example, Playground, States, ThemeStrip, DoDont, PropsTable, ClassTable, Code, jsxProps } from '../docs/blocks';

const DEFAULTS = { variant: 'text', color: 'primary', size: 'medium', label: 'Submit', startIcon: false, disabled: false, disableElevation: false, fullWidth: false };

export default function ButtonPage() {
    return (
        <Page
            title="Button"
            lede="A button starts an action: save, send, delete. Four variants show how much the action matters: contained for the main one, tonal or outlined for a second, text for the rest."
            importLine="import { Button } from '@ezinputs/ui/Button';"
        >
            <Section title="Try it">
                <Playground
                    knobs={[
                        { name: 'variant', kind: 'enum', options: ['text', 'outlined', 'tonal', 'contained'], initial: 'contained' },
                        { name: 'color', kind: 'enum', options: ['primary', 'secondary', 'error', 'warning', 'info', 'success', 'inherit'], initial: 'primary' },
                        { name: 'size', kind: 'enum', options: ['small', 'medium'], initial: 'medium' },
                        { name: 'label', kind: 'text', initial: 'Submit' },
                        { name: 'startIcon', label: 'start icon', kind: 'bool', initial: false },
                        { name: 'disabled', kind: 'bool', initial: false },
                        { name: 'disableElevation', kind: 'bool', initial: false },
                        { name: 'fullWidth', kind: 'bool', initial: false },
                    ]}
                    render={(v) => (
                        <Button
                            variant={v.variant as 'contained'}
                            color={v.color as 'primary'}
                            size={v.size as 'medium'}
                            startIcon={v.startIcon ? <Send /> : undefined}
                            disabled={v.disabled as boolean}
                            disableElevation={v.disableElevation as boolean}
                            fullWidth={v.fullWidth as boolean}
                        >
                            {v.label as string}
                        </Button>
                    )}
                    code={(v) => {
                        const props = jsxProps(v, DEFAULTS, ['label', 'startIcon']);
                        const icon = v.startIcon ? ' startIcon={<Send />}' : '';
                        const imports = `import { Button } from '@ezinputs/ui/Button';${v.startIcon ? "\nimport Send from '@ezinputs/ui/icons/Send';" : ''}`;
                        return `${imports}\n\n<Button${props}${icon}>${v.label}</Button>`;
                    }}
                />
            </Section>

            <Section title="Variants">
                <p>
                    Use one contained button per screen or dialog, for the action most people came to take. A tonal button is the second action: a soft fill of the colour
                    with the text ink on it, so it reads as a button without competing. Outlined does the same job where a fill would be too much. Text is for the way out.
                </p>
                <Example
                    code={`<Button variant="contained">Submit</Button>
<Button variant="tonal">Save draft</Button>
<Button variant="outlined">Preview</Button>
<Button>Cancel</Button>`}
                >
                    <Button variant="contained">Submit</Button>
                    <Button variant="tonal">Save draft</Button>
                    <Button variant="outlined">Preview</Button>
                    <Button>Cancel</Button>
                </Example>
            </Section>

            <Section title="States">
                <p>
                    Enabled and disabled are drawn below. Hover, focus and press are live: point at a button, Tab to it, or hold it down. Hover lays an 8% layer of the label
                    colour over the button and lifts a filled one; press and keyboard focus lay 12%, and focus adds a ring in the accent.
                </p>
                <States
                    items={[
                        { label: 'contained', node: <Button variant="contained">Submit</Button> },
                        { label: 'contained, disabled', node: <Button variant="contained" disabled>Submit</Button> },
                        { label: 'tonal', node: <Button variant="tonal">Save draft</Button> },
                        { label: 'tonal, disabled', node: <Button variant="tonal" disabled>Save draft</Button> },
                        { label: 'outlined', node: <Button variant="outlined">Preview</Button> },
                        { label: 'outlined, disabled', node: <Button variant="outlined" disabled>Preview</Button> },
                        { label: 'text', node: <Button>Cancel</Button> },
                        { label: 'text, disabled', node: <Button disabled>Cancel</Button> },
                    ]}
                />
            </Section>

            <Section title="The M3 look">
                <p>
                    These docs set <code>data-ez-look="m3"</code> on <code>&lt;html&gt;</code>, so the buttons here are ezInputs' Material 3 buttons: 40px pills, labels in
                    sentence case, and the text ink on every button but the contained one, which carries the accent. Without the attribute the kit draws MUI's
                    buttons: 36px tall, 4px corners, uppercase labels.
                </p>
                <Code code={`<html data-ez-look="m3">`} />
            </Section>

            <Section title="Colours">
                <p>
                    <code>color</code> picks a palette role. Keep to <code>primary</code> for most actions and <code>error</code> for ones that destroy something. The others are
                    there for the rare case that needs them.
                </p>
                <States
                    items={(['primary', 'secondary', 'error', 'warning', 'info', 'success'] as const).map((c) => ({
                        label: c,
                        node: (
                            <div style={{ display: 'grid', gap: 8, justifyItems: 'center' }}>
                                <Button variant="contained" color={c}>Action</Button>
                                <Button variant="tonal" color={c}>Action</Button>
                                <Button variant="outlined" color={c}>Action</Button>
                                <Button color={c}>Action</Button>
                            </div>
                        ),
                    }))}
                />
            </Section>

            <Section title="Sizes and icons">
                <Example
                    code={`<Button variant="contained" size="small" startIcon={<Add />}>New form</Button>
<Button variant="contained" startIcon={<Add />}>New form</Button>
<Button variant="outlined" color="error" startIcon={<Delete />}>Delete</Button>
<Button variant="outlined" endIcon={<Send />}>Send</Button>`}
                >
                    <Button variant="contained" size="small" startIcon={<Add />}>New form</Button>
                    <Button variant="contained" startIcon={<Add />}>New form</Button>
                    <Button variant="outlined" color="error" startIcon={<Delete />}>Delete</Button>
                    <Button variant="outlined" endIcon={<Send />}>Send</Button>
                </Example>
            </Section>

            <Section title="In each theme">
                <p>The same buttons. A theme can change more than colour: Neo-brutalism's corners and Retro Game's pixel face come from the theme's tokens too.</p>
                <ThemeStrip>
                    <Button variant="contained">Submit</Button>
                    <Button variant="tonal">Draft</Button>
                    <Button>Cancel</Button>
                </ThemeStrip>
            </Section>

            <Section title="Usage">
                <DoDont
                    items={[
                        {
                            kind: 'do',
                            text: 'Put the main action last, on the right, as the only contained button.',
                            node: (
                                <>
                                    <Button>Cancel</Button>
                                    <Button variant="contained">Delete</Button>
                                </>
                            ),
                        },
                        {
                            kind: 'dont',
                            text: 'Give two actions the same weight. People have to read both to know which one moves them forward.',
                            node: (
                                <>
                                    <Button variant="contained">Save</Button>
                                    <Button variant="contained">Submit</Button>
                                </>
                            ),
                        },
                        {
                            kind: 'do',
                            text: 'Name the action with a verb: Delete form, Send for review.',
                            node: <Button variant="contained" color="error">Delete form</Button>,
                        },
                        {
                            kind: 'dont',
                            text: 'Use vague labels like OK or Yes. The label should still make sense read on its own.',
                            node: <Button variant="contained">OK</Button>,
                        },
                    ]}
                />
            </Section>

            <Section title="Props">
                <p>Any other prop goes to the native element (<code>onClick</code>, <code>aria-*</code>, <code>form</code>, …).</p>
                <PropsTable
                    rows={[
                        { name: 'variant', type: "'text' | 'outlined' | 'tonal' | 'contained'", default: "'text'", description: 'How much the action stands out.' },
                        { name: 'color', type: "'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success' | 'inherit'", default: "'primary'", description: 'The palette role. inherit takes the parent\'s text colour (text and outlined only).' },
                        { name: 'size', type: "'small' | 'medium'", default: "'medium'", description: 'Small is for dense rows and toolbars.' },
                        { name: 'startIcon', type: 'ReactNode', description: 'An icon before the label.' },
                        { name: 'endIcon', type: 'ReactNode', description: 'An icon after the label.' },
                        { name: 'disabled', type: 'boolean', default: 'false', description: 'Greys it out and stops clicks.' },
                        { name: 'disableElevation', type: 'boolean', default: 'false', description: 'No shadow on a contained button.' },
                        { name: 'disableRipple', type: 'boolean', default: 'false', description: 'No ripple on press.' },
                        { name: 'fullWidth', type: 'boolean', default: 'false', description: 'Fill the width of its container.' },
                        { name: 'type', type: "'button' | 'submit' | 'reset'", default: "'button'", description: 'The native button type. The default is button, not submit.' },
                        { name: 'href', type: 'string', description: 'Render a link (<a>) that looks like the button.' },
                        { name: 'as', type: "'button' | 'a' | 'span' | 'div'", description: 'Render another element, for a button inside a link or a label.' },
                        { name: 'className', type: 'string', description: 'Your own class. It wins over the kit\'s styles: the kit\'s sit in a cascade layer.' },
                    ]}
                />
            </Section>

            <Section title="Classes">
                <ClassTable
                    rows={[
                        ['ez-button', 'Every Button and IconButton.'],
                        ['ez-button-contained, ez-button-tonal, ez-button-outlined, ez-button-text', 'The variant.'],
                        ['ez-button-start-icon, ez-button-end-icon', 'The icon slots.'],
                        ['ez-button-base', 'Anything built on ButtonBase (Button, IconButton, a clickable Chip, MenuItem).'],
                        ['ez-bare-button', 'Pass it as className to drop the kit\'s look and keep the behaviour.'],
                    ]}
                />
            </Section>
        </Page>
    );
}
