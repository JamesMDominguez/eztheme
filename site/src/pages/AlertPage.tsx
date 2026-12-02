import * as React from 'react';
import { Alert } from '@ezinputs/ui/Alert';
import { Button } from '@ezinputs/ui/Button';
import ScheduleRounded from '@ezinputs/ui/icons/ScheduleRounded';
import { Page, Section, Example, Playground, ThemeStrip, DoDont, PropsTable, ClassTable } from '../docs/blocks';

function Dismissable() {
    const [open, setOpen] = React.useState(true);
    return open ? (
        <Alert severity="info" onClose={() => setOpen(false)} style={{ width: '100%' }}>
            Submissions now save a draft every few seconds.
        </Alert>
    ) : (
        <Button variant="outlined" size="small" onClick={() => setOpen(true)}>
            Show it again
        </Button>
    );
}

export default function AlertPage() {
    return (
        <Page
            title="Alert"
            lede="An alert is a short message in a tinted strip: something went wrong, something needs a look, or something worked. It sits in the page beside what it is about and stays until it no longer applies, or until someone closes it."
            importLine="import { Alert } from '@ezinputs/ui/Alert';"
        >
            <Section title="Try it">
                <Playground
                    knobs={[
                        { name: 'severity', kind: 'enum', options: ['success', 'info', 'warning', 'error'], initial: 'warning' },
                        { name: 'variant', kind: 'enum', options: ['standard', 'outlined'], initial: 'standard' },
                        { name: 'closable', kind: 'bool', initial: false },
                        { name: 'message', kind: 'text', initial: 'Two people have not filed this week.' },
                    ]}
                    render={(v) => (
                        <Alert
                            severity={v.severity as 'warning'}
                            variant={v.variant as 'standard'}
                            onClose={v.closable ? () => undefined : undefined}
                            style={{ width: '100%', maxWidth: 520 }}
                        >
                            {v.message as string}
                        </Alert>
                    )}
                    code={(v) => {
                        const props = [];
                        if (v.severity !== 'success') props.push(`severity="${v.severity}"`);
                        if (v.variant !== 'standard') props.push(`variant="${v.variant}"`);
                        if (v.closable) props.push('onClose={() => setOpen(false)}');
                        return `<Alert${props.length ? ' ' + props.join(' ') : ''}>
    ${v.message}
</Alert>`;
                    }}
                />
            </Section>

            <Section title="Severities">
                <p>
                    Four kinds, each with its own icon and colour. The default is <code>success</code>, as in MUI, so name the severity every time; an alert that says
                    something failed in green is worse than no alert.
                </p>
                <Example
                    layout="column"
                    code={`<Alert severity="success">The form is published.</Alert>
<Alert severity="info">Submissions close on Friday at 5pm.</Alert>
<Alert severity="warning">Two people have not filed this week.</Alert>
<Alert severity="error">The export failed. Try again in a minute.</Alert>`}
                >
                    <div style={{ display: 'grid', gap: 8, width: '100%' }}>
                        <Alert severity="success">The form is published.</Alert>
                        <Alert severity="info">Submissions close on Friday at 5pm.</Alert>
                        <Alert severity="warning">Two people have not filed this week.</Alert>
                        <Alert severity="error">The export failed. Try again in a minute.</Alert>
                    </div>
                </Example>
                <p>
                    <code>variant="outlined"</code> swaps the fill for a 1px edge, for a page that already has a lot of tint on it:
                </p>
                <Example
                    layout="column"
                    code={`<Alert severity="info" variant="outlined">Submissions close on Friday at 5pm.</Alert>
<Alert severity="error" variant="outlined">The export failed. Try again in a minute.</Alert>`}
                >
                    <div style={{ display: 'grid', gap: 8, width: '100%' }}>
                        <Alert severity="info" variant="outlined">
                            Submissions close on Friday at 5pm.
                        </Alert>
                        <Alert severity="error" variant="outlined">
                            The export failed. Try again in a minute.
                        </Alert>
                    </div>
                </Example>
            </Section>

            <Section title="Icon and close button">
                <p>
                    <code>icon</code> replaces the severity's icon, and <code>icon={'{false}'}</code> drops it. Pass <code>onClose</code> and the alert gets a close
                    button; hiding it is up to you.
                </p>
                <Example
                    layout="column"
                    code={`const [open, setOpen] = React.useState(true);

{open && (
    <Alert severity="info" onClose={() => setOpen(false)}>
        Submissions now save a draft every few seconds.
    </Alert>
)}

<Alert severity="warning" icon={<ScheduleRounded fontSize="inherit" />}>
    The window closes in 2 hours.
</Alert>`}
                >
                    <div style={{ display: 'grid', gap: 8, width: '100%', justifyItems: 'start' }}>
                        <Dismissable />
                        <Alert severity="warning" icon={<ScheduleRounded fontSize="inherit" />} style={{ width: '100%' }}>
                            The window closes in 2 hours.
                        </Alert>
                        <Alert severity="success" icon={false} style={{ width: '100%' }}>
                            Saved.
                        </Alert>
                    </div>
                </Example>
            </Section>

            <Section title="In each theme">
                <ThemeStrip>
                    <div style={{ display: 'grid', gap: 6, width: '100%' }}>
                        <Alert severity="success">Published.</Alert>
                        <Alert severity="error">Export failed.</Alert>
                    </div>
                </ThemeStrip>
            </Section>

            <Section title="Usage">
                <DoDont
                    items={[
                        {
                            kind: 'do',
                            text: 'Say what happened and what to do next, in one or two short sentences.',
                            node: <Alert severity="error">The export failed. Try again in a minute.</Alert>,
                        },
                        {
                            kind: 'dont',
                            text: 'Show a raw error. Nobody reading the page can act on a status code.',
                            node: <Alert severity="error">Error 502: upstream timed out (req 8f3a…)</Alert>,
                        },
                        {
                            kind: 'do',
                            text: 'Keep an alert while the thing it describes is still true.',
                            node: <Alert severity="warning">This form is not published yet.</Alert>,
                        },
                        {
                            kind: 'dont',
                            text: 'Use an alert to confirm a quick action. A snackbar says "Saved" and goes away.',
                            node: <Alert severity="success">Your change was saved successfully!</Alert>,
                        },
                    ]}
                />
            </Section>

            <Section title="Props">
                <PropsTable
                    rows={[
                        { name: 'severity', type: "'success' | 'info' | 'warning' | 'error'", default: "'success'", description: 'The colour and the icon.' },
                        { name: 'variant', type: "'standard' | 'outlined'", default: "'standard'", description: 'A tinted fill, or a 1px edge.' },
                        { name: 'icon', type: 'ReactNode | false', description: "Replaces the severity's icon; false drops it." },
                        { name: 'onClose', type: '(event) => void', description: 'Shows the close button and is called when it is pressed.' },
                        { name: 'children', type: 'ReactNode', description: 'The message.' },
                        { name: 'className, style', type: 'string, CSSProperties', description: 'On the root.' },
                    ]}
                />
                <p className="d-muted" style={{ marginTop: 12 }}>
                    The colours are kit tokens: <code>--ez-alert-&lt;severity&gt;-ink</code>, <code>-bg</code> and <code>-edge</code>.
                </p>
            </Section>

            <Section title="Classes">
                <ClassTable
                    rows={[
                        ['ez-alert', 'The root (also ez-paper).'],
                        ['ez-alert-icon', 'The icon slot.'],
                        ['ez-alert-message', 'The message.'],
                        ['ez-alert-action', 'The close button slot.'],
                    ]}
                />
            </Section>
        </Page>
    );
}
