import * as React from 'react';
import { Badge } from '@ezinputs/ui/Badge';
import { Button } from '@ezinputs/ui/Button';
import { IconButton } from '@ezinputs/ui/IconButton';
import InboxRounded from '@ezinputs/ui/icons/InboxRounded';
import NotificationsNone from '@ezinputs/ui/icons/NotificationsNone';
import MailOutlineRounded from '@ezinputs/ui/icons/MailOutlineRounded';
import { Page, Section, Example, Playground, States, ThemeStrip, DoDont, PropsTable, ClassTable } from '../docs/blocks';

const COLORS = ['default', 'primary', 'secondary', 'error', 'warning', 'info', 'success'] as const;

function Counter() {
    const [n, setN] = React.useState(3);
    return (
        <>
            <Badge badgeContent={n} color="error">
                <InboxRounded />
            </Badge>
            <Button size="small" variant="outlined" onClick={() => setN((x) => x + 1)}>
                Add one
            </Button>
            <Button size="small" onClick={() => setN(0)}>
                Clear
            </Button>
        </>
    );
}

export default function BadgePage() {
    return (
        <Page
            title="Badge"
            lede="A badge is a small count on the corner of an icon: how many items are waiting in the inbox, how many alerts are new. At zero it shrinks away."
            importLine="import { Badge } from '@ezinputs/ui/Badge';"
        >
            <Section title="Try it">
                <Playground
                    knobs={[
                        { name: 'count', kind: 'text', initial: '4' },
                        { name: 'color', kind: 'enum', options: [...COLORS], initial: 'error' },
                        { name: 'max', kind: 'enum', options: ['9', '99', '999'], initial: '99' },
                    ]}
                    render={(v) => (
                        <Badge badgeContent={Number(v.count) || 0} color={v.color as 'error'} max={Number(v.max)}>
                            <InboxRounded />
                        </Badge>
                    )}
                    code={(v) => {
                        const props = [`badgeContent={${Number(v.count) || 0}}`];
                        if (v.color !== 'default') props.push(`color="${v.color}"`);
                        if (v.max !== '99') props.push(`max={${v.max}}`);
                        return `<Badge ${props.join(' ')}>
    <InboxRounded />
</Badge>`;
                    }}
                />
            </Section>

            <Section title="Colours">
                <p>
                    <code>default</code> has no fill, only the number; use it beside other ink. Pick <code>error</code> for things that need attention and{' '}
                    <code>primary</code> for plain counts.
                </p>
                <States
                    items={COLORS.map((c) => ({
                        label: c,
                        node: (
                            <Badge badgeContent={4} color={c}>
                                <MailOutlineRounded />
                            </Badge>
                        ),
                    }))}
                />
            </Section>

            <Section title="Counting">
                <p>
                    A count over <code>max</code> shows as <code>99+</code>. A count of 0, or none, hides the badge: it scales away and keeps its last number while it
                    goes, so it doesn't flash an empty dot.
                </p>
                <Example
                    code={`const [count, setCount] = React.useState(3);

<Badge badgeContent={count} color="error">
    <InboxRounded />
</Badge>`}
                >
                    <Counter />
                </Example>
                <Example
                    code={`<Badge badgeContent={120} color="primary"><InboxRounded /></Badge>
<Badge badgeContent={120} max={999} color="primary"><InboxRounded /></Badge>`}
                >
                    <Badge badgeContent={120} color="primary">
                        <InboxRounded />
                    </Badge>
                    <Badge badgeContent={120} max={999} color="primary">
                        <InboxRounded />
                    </Badge>
                </Example>
            </Section>

            <Section title="On a button">
                <p>
                    Wrap the icon, not the button, so the count sits on the glyph. The button's label should say the number too, since the badge itself isn't read as
                    part of the name.
                </p>
                <Example
                    code={`<IconButton aria-label="Notifications, 2 new">
    <Badge badgeContent={2} color="error">
        <NotificationsNone />
    </Badge>
</IconButton>`}
                >
                    <IconButton aria-label="Notifications, 2 new">
                        <Badge badgeContent={2} color="error">
                            <NotificationsNone />
                        </Badge>
                    </IconButton>
                </Example>
            </Section>

            <Section title="In each theme">
                <ThemeStrip>
                    <Badge badgeContent={4} color="error">
                        <InboxRounded />
                    </Badge>
                    <Badge badgeContent={12} color="primary">
                        <MailOutlineRounded />
                    </Badge>
                    <Badge badgeContent={120} color="success">
                        <NotificationsNone />
                    </Badge>
                </ThemeStrip>
            </Section>

            <Section title="Usage">
                <DoDont
                    items={[
                        {
                            kind: 'do',
                            text: 'Count things someone can go and clear.',
                            node: (
                                <Badge badgeContent={3} color="error">
                                    <InboxRounded />
                                </Badge>
                            ),
                        },
                        {
                            kind: 'dont',
                            text: 'Put words in a badge. Use a Chip for a label.',
                            node: (
                                <Badge badgeContent="New!" color="primary">
                                    <InboxRounded />
                                </Badge>
                            ),
                        },
                    ]}
                />
            </Section>

            <Section title="Props">
                <PropsTable
                    rows={[
                        { name: 'badgeContent', type: 'ReactNode', description: 'The count. 0 or nothing hides the badge.' },
                        { name: 'color', type: "'default' | 'primary' | 'secondary' | 'error' | 'warning' | 'info' | 'success'", default: "'default'", description: 'The fill.' },
                        { name: 'max', type: 'number', default: '99', description: 'Above this the badge shows max+.' },
                        { name: 'badgeClassName', type: 'string', description: 'A class on the count itself.' },
                        { name: 'children', type: 'ReactNode', description: 'What the badge sits on, usually an icon.' },
                        { name: 'className, style', type: 'string, CSSProperties', description: 'On the wrapper.' },
                    ]}
                />
            </Section>

            <Section title="Classes">
                <ClassTable
                    rows={[
                        ['ez-badge', 'The wrapper.'],
                        ['ez-badge-badge', 'The count; ez-badge-invisible while hidden.'],
                    ]}
                />
            </Section>
        </Page>
    );
}
