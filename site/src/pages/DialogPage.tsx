import * as React from 'react';
import { Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions } from '@ezinputs/ui/Dialog';
import { Button } from '@ezinputs/ui/Button';
import { TextField } from '@ezinputs/ui/TextField';
import { Text } from '@ezinputs/ui/Text';
import { Page, Section, Example, Playground, ThemeStrip, DoDont, PropsTable, ClassTable } from '../docs/blocks';

function Confirm() {
    const [open, setOpen] = React.useState(false);
    const [result, setResult] = React.useState<string | null>(null);
    const close = (what: string) => () => {
        setResult(what);
        setOpen(false);
    };
    return (
        <>
            <Button variant="outlined" color="error" onClick={() => setOpen(true)}>
                Delete form
            </Button>
            <span className="d-muted">{result ? `Last answer: ${result}` : ''}</span>
            <Dialog open={open} onClose={close('dismissed')}>
                <DialogTitle>Delete “Counselor inload, spring”?</DialogTitle>
                <DialogContent>
                    <DialogContentText>Its 42 submissions move to the archive. You can restore the form from there for 30 days.</DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={close('kept')}>Keep it</Button>
                    <Button variant="contained" color="error" onClick={close('deleted')}>
                        Delete form
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
}

function Form() {
    const [open, setOpen] = React.useState(false);
    const [name, setName] = React.useState('');
    return (
        <>
            <Button variant="contained" onClick={() => setOpen(true)}>
                Rename
            </Button>
            <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" fullWidth>
                <DialogTitle>Rename form</DialogTitle>
                <DialogContent>
                    <TextField label="Name" value={name} onChange={(e) => setName(e.target.value)} fullWidth autoFocus />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    <Button variant="contained" disabled={!name.trim()} onClick={() => setOpen(false)}>
                        Rename
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
}

/** A dialog's paper drawn in place, for the theme strip (a real Dialog sits in a portal over the page). */
function StaticDialog() {
    return (
        <div
            className="ez-paper"
            style={{
                background: 'var(--ez-surface)',
                backgroundImage: 'var(--ez-paper-overlay-24)',
                boxShadow: 'var(--ez-shadow-24)',
                borderRadius: 'var(--ez-shape-radius)',
                width: '100%',
                margin: 4,
            }}
        >
            <Text variant="h6" as="div" style={{ padding: '14px 16px 4px' }}>
                Delete this form?
            </Text>
            <DialogContent style={{ padding: '0 16px 4px' }}>
                <DialogContentText style={{ fontSize: 13 }}>Its submissions move to the archive.</DialogContentText>
            </DialogContent>
            <DialogActions style={{ padding: 8 }}>
                <Button size="small">Keep</Button>
                <Button size="small" variant="contained" color="error">
                    Delete
                </Button>
            </DialogActions>
        </div>
    );
}

export default function DialogPage() {
    return (
        <Page
            title="Dialog"
            lede="A dialog stops the page to ask for a decision or a short piece of information. Everything behind it waits until it closes. Use one when the answer matters before anything else can happen."
            importLine="import { Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions } from '@ezinputs/ui/Dialog';"
        >
            <Section title="Try it">
                <Playground
                    knobs={[
                        { name: 'maxWidth', kind: 'enum', options: ['xs', 'sm', 'md', 'lg'], initial: 'sm' },
                        { name: 'fullWidth', kind: 'bool', initial: false },
                        { name: 'fullScreen', kind: 'bool', initial: false },
                        { name: 'dividers', label: 'content dividers', kind: 'bool', initial: false },
                    ]}
                    render={(v) => <Playable v={v} />}
                    code={(v) => {
                        const p: string[] = [];
                        if (v.maxWidth !== 'sm') p.push(`maxWidth="${v.maxWidth}"`);
                        if (v.fullWidth) p.push('fullWidth');
                        if (v.fullScreen) p.push('fullScreen');
                        return `const [open, setOpen] = React.useState(false);

<Button variant="contained" onClick={() => setOpen(true)}>Open dialog</Button>
<Dialog open={open} onClose={() => setOpen(false)}${p.length ? ' ' + p.join(' ') : ''}>
    <DialogTitle>Send for review?</DialogTitle>
    <DialogContent${v.dividers ? ' dividers' : ''}>
        <DialogContentText>
            Your reviewer gets an email with a link to the form.
        </DialogContentText>
    </DialogContent>
    <DialogActions>
        <Button onClick={() => setOpen(false)}>Cancel</Button>
        <Button variant="contained" onClick={send}>Send</Button>
    </DialogActions>
</Dialog>`;
                    }}
                />
            </Section>

            <Section title="Confirm a destructive action">
                <p>
                    Say what will happen in the title, as a question. Say what can be undone in the body. Name the buttons after what they do, and make the destructive one the
                    only contained button, last.
                </p>
                <Example
                    code={`<Dialog open={open} onClose={() => setOpen(false)}>
    <DialogTitle>Delete “Counselor inload, spring”?</DialogTitle>
    <DialogContent>
        <DialogContentText>
            Its 42 submissions move to the archive. You can restore the form from there for 30 days.
        </DialogContentText>
    </DialogContent>
    <DialogActions>
        <Button onClick={() => setOpen(false)}>Keep it</Button>
        <Button variant="contained" color="error" onClick={remove}>Delete form</Button>
    </DialogActions>
</Dialog>`}
                >
                    <Confirm />
                </Example>
            </Section>

            <Section title="A short form">
                <p>
                    A dialog can hold one or two fields. <code>fullWidth</code> with a <code>maxWidth</code> gives it a steady width while the content changes. Keep the submit
                    button disabled until the answer is usable.
                </p>
                <Example
                    code={`<Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" fullWidth>
    <DialogTitle>Rename form</DialogTitle>
    <DialogContent>
        <TextField label="Name" value={name} onChange={(e) => setName(e.target.value)} fullWidth autoFocus />
    </DialogContent>
    <DialogActions>
        <Button onClick={() => setOpen(false)}>Cancel</Button>
        <Button variant="contained" disabled={!name.trim()} onClick={rename}>Rename</Button>
    </DialogActions>
</Dialog>`}
                >
                    <Form />
                </Example>
            </Section>

            <Section title="Behaviour">
                <ul>
                    <li>Focus moves into the dialog when it opens and stays there: Tab wraps from the last control to the first.</li>
                    <li>
                        Escape and a click on the backdrop call <code>onClose</code> with the reason (<code>'escapeKeyDown'</code>, <code>'backdropClick'</code>). Ignore one to
                        keep the dialog open, for example while a save is running.
                    </li>
                    <li>The page behind stops scrolling. Focus goes back to whatever opened the dialog when it closes.</li>
                    <li>
                        <code>DialogTitle</code> names the dialog for screen readers. Without a title, pass <code>aria-label</code>.
                    </li>
                </ul>
            </Section>

            <Section title="In each theme">
                <ThemeStrip>
                    <StaticDialog />
                </ThemeStrip>
            </Section>

            <Section title="Usage">
                <DoDont
                    items={[
                        {
                            kind: 'do',
                            text: 'Ask one question, with buttons that answer it.',
                            node: (
                                <div style={{ width: 260 }}>
                                    <StaticDialog />
                                </div>
                            ),
                        },
                        {
                            kind: 'dont',
                            text: 'Use a dialog for news that needs no answer. A snackbar or a banner interrupts less.',
                            node: (
                                <div className="ez-paper" style={{ background: 'var(--ez-surface)', boxShadow: 'var(--ez-shadow-24)', borderRadius: 'var(--ez-shape-radius)', padding: 16, width: 260 }}>
                                    <DialogContentText style={{ fontSize: 14 }}>Your changes were saved.</DialogContentText>
                                    <DialogActions style={{ padding: '8px 0 0' }}>
                                        <Button size="small">OK</Button>
                                    </DialogActions>
                                </div>
                            ),
                        },
                    ]}
                />
            </Section>

            <Section title="Props">
                <PropsTable
                    rows={[
                        { name: 'open', type: 'boolean', description: 'Whether it shows. Required.' },
                        { name: 'onClose', type: "(event, reason: 'backdropClick' | 'escapeKeyDown') => void", description: 'Called when it should close.' },
                        { name: 'maxWidth', type: "'xs' | 'sm' | 'md' | 'lg' | 'xl' | false", default: "'sm'", description: 'The widest it gets: 444, 600, 900, 1200 or 1536px.' },
                        { name: 'fullWidth', type: 'boolean', default: 'false', description: 'Take the whole maxWidth, whatever the content.' },
                        { name: 'fullScreen', type: 'boolean', default: 'false', description: 'Fill the window: for a phone, or a long task.' },
                        { name: 'paperClassName, paperStyle', type: 'string, CSSProperties', description: 'Your class or style on the paper.' },
                        { name: 'paperProps', type: 'HTMLAttributes', description: 'Handlers and attributes on the paper.' },
                        { name: 'aria-labelledby', type: 'string', default: 'the DialogTitle', description: 'What names the dialog.' },
                        { name: 'aria-label', type: 'string', description: 'A name, where there is no title.' },
                        { name: 'disableScrollLock', type: 'boolean', default: 'false', description: 'Let the page behind keep scrolling.' },
                    ]}
                />
                <h3>The pieces</h3>
                <PropsTable
                    rows={[
                        { name: 'DialogTitle', type: 'h2', description: 'The question or task, in the h6 style. Names the dialog.' },
                        { name: 'DialogContent', type: 'div', description: 'The scrolling body. dividers draws a rule above and below.' },
                        { name: 'DialogContentText', type: 'p', description: 'Body text in the muted ink.' },
                        { name: 'DialogActions', type: 'div', description: 'The buttons, on the right.' },
                    ]}
                />
            </Section>

            <Section title="Classes">
                <ClassTable
                    rows={[
                        ['ez-dialog', 'The layer.'],
                        ['ez-dialog-paper, ez-paper', 'The surface; ez-dialog-paper-fullscreen when fullScreen.'],
                        ['ez-dialog-title, ez-dialog-content, ez-dialog-actions', 'The pieces.'],
                    ]}
                />
            </Section>
        </Page>
    );
}

function Playable({ v }: { v: Record<string, string | boolean> }) {
    const [open, setOpen] = React.useState(false);
    return (
        <>
            <Button variant="contained" onClick={() => setOpen(true)}>
                Open dialog
            </Button>
            <Dialog open={open} onClose={() => setOpen(false)} maxWidth={v.maxWidth as 'sm'} fullWidth={v.fullWidth as boolean} fullScreen={v.fullScreen as boolean}>
                <DialogTitle>Send for review?</DialogTitle>
                <DialogContent dividers={v.dividers as boolean}>
                    <DialogContentText>Your reviewer gets an email with a link to the form.</DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpen(false)}>Cancel</Button>
                    <Button variant="contained" onClick={() => setOpen(false)}>
                        Send
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
}
