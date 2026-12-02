import * as React from 'react';
import { List, ListItem, ListItemButton, ListItemIcon, ListItemText } from '@ezinputs/ui/List';
import { Avatar } from '@ezinputs/ui/Avatar';
import InboxRounded from '@ezinputs/ui/icons/InboxRounded';
import DescriptionRounded from '@ezinputs/ui/icons/DescriptionRounded';
import GroupsRounded from '@ezinputs/ui/icons/GroupsRounded';
import SettingsRounded from '@ezinputs/ui/icons/SettingsRounded';
import { Page, Section, Example, Playground, ThemeStrip, DoDont, PropsTable, ClassTable } from '../docs/blocks';

const ITEMS = [
    { label: 'Inbox', detail: '4 waiting on you', Icon: InboxRounded },
    { label: 'Forms', detail: '12 published', Icon: DescriptionRounded },
    { label: 'People', detail: '48 in this workspace', Icon: GroupsRounded },
    { label: 'Setup', detail: 'Workspace settings', Icon: SettingsRounded },
];

function Nav({ icons = true, secondary = false }: { icons?: boolean; secondary?: boolean }) {
    const [open, setOpen] = React.useState('Inbox');
    return (
        <List as="nav" aria-label="Admin" style={{ width: 300, background: 'var(--ez-surface)', borderRadius: 12 }}>
            {ITEMS.map(({ label, detail, Icon }) => (
                <ListItem key={label} disablePadding>
                    <ListItemButton selected={open === label} onClick={() => setOpen(label)} aria-current={open === label ? 'page' : undefined}>
                        {icons && (
                            <ListItemIcon>
                                <Icon />
                            </ListItemIcon>
                        )}
                        <ListItemText primary={label} secondary={secondary ? detail : undefined} />
                    </ListItemButton>
                </ListItem>
            ))}
        </List>
    );
}

export default function ListPage() {
    return (
        <Page
            title="List"
            lede="A list is a column of rows, each a line or two of text with an optional icon. Rows can be plain, or pressable for navigation and picking. It is a ul, so it is read out as a list."
            importLine="import { List, ListItem, ListItemButton, ListItemIcon, ListItemText } from '@ezinputs/ui/List';"
        >
            <Section title="Try it">
                <Playground
                    knobs={[
                        { name: 'icons', kind: 'bool', initial: true },
                        { name: 'secondary', kind: 'bool', initial: false },
                    ]}
                    render={(v) => <Nav icons={v.icons as boolean} secondary={v.secondary as boolean} />}
                    code={(v) => `<List as="nav" aria-label="Admin">
    {items.map((item) => (
        <ListItem key={item.label} disablePadding>
            <ListItemButton selected={item.label === open} onClick={() => setOpen(item.label)}>
${v.icons ? '                <ListItemIcon>{item.icon}</ListItemIcon>\n' : ''}                <ListItemText primary={item.label}${v.secondary ? ' secondary={item.detail}' : ''} />
            </ListItemButton>
        </ListItem>
    ))}
</List>`}
                />
            </Section>

            <Section title="The parts">
                <ul>
                    <li>
                        <code>List</code>: the <code>ul</code>, with 8px above and below. <code>as="nav"</code> or <code>as="div"</code> changes the element.
                    </li>
                    <li>
                        <code>ListItem</code>: an <code>li</code>, padded 8px 16px. Give it <code>disablePadding</code> when it holds a <code>ListItemButton</code>, which
                        pads itself.
                    </li>
                    <li>
                        <code>ListItemButton</code>: a pressable row with a ripple. <code>selected</code> tints it in the accent.
                    </li>
                    <li>
                        <code>ListItemIcon</code>: a 56px slot for an icon. An <code>Avatar</code> can go straight in the row instead.
                    </li>
                    <li>
                        <code>ListItemText</code>: the <code>primary</code> line and an optional muted <code>secondary</code> line.
                    </li>
                </ul>
            </Section>

            <Section title="Plain rows">
                <p>Without a button the rows are only text, for a list that is read, not pressed.</p>
                <Example
                    layout="center"
                    code={`<List>
    <ListItem>
        <Avatar>AR</Avatar>
        <ListItemText primary="Ana Reyes" secondary="Counselor · Filed Monday" />
    </ListItem>
    …
</List>`}
                >
                    <List style={{ width: 320, background: 'var(--ez-surface)', borderRadius: 12 }}>
                        {[
                            ['AR', 'Ana Reyes', 'Counselor · Filed Monday'],
                            ['JD', 'Jordan Diaz', 'Counselor · Not filed'],
                            ['MK', 'Mina Kato', 'Coordinator · Filed today'],
                        ].map(([i, n, d]) => (
                            <ListItem key={n} style={{ gap: 16 }}>
                                <Avatar>{i}</Avatar>
                                <ListItemText primary={n} secondary={d} />
                            </ListItem>
                        ))}
                    </List>
                </Example>
            </Section>

            <Section title="In each theme">
                <ThemeStrip>
                    <List style={{ width: '100%' }} disablePadding>
                        {ITEMS.slice(0, 2).map(({ label, Icon }, i) => (
                            <ListItem key={label} disablePadding>
                                <ListItemButton selected={i === 0}>
                                    <ListItemIcon>
                                        <Icon />
                                    </ListItemIcon>
                                    <ListItemText primary={label} />
                                </ListItemButton>
                            </ListItem>
                        ))}
                    </List>
                </ThemeStrip>
            </Section>

            <Section title="Usage">
                <DoDont
                    items={[
                        {
                            kind: 'do',
                            text: 'Start each row with the word people scan for.',
                            node: (
                                <List style={{ width: 220 }} disablePadding>
                                    <ListItem>
                                        <ListItemText primary="Inbox" secondary="4 waiting" />
                                    </ListItem>
                                </List>
                            ),
                        },
                        {
                            kind: 'dont',
                            text: 'Run more than two lines in a row. Past that, it wants a Card or a Table.',
                            node: (
                                <List style={{ width: 220 }} disablePadding>
                                    <ListItem>
                                        <ListItemText primary="Inbox" secondary="4 waiting on you, 2 returned, 1 overdue since Monday, last opened an hour ago" />
                                    </ListItem>
                                </List>
                            ),
                        },
                    ]}
                />
            </Section>

            <Section title="Props">
                <PropsTable
                    rows={[
                        { name: 'List as', type: "'ul' | 'div' | 'nav'", default: "'ul'", description: 'The element.' },
                        { name: 'List disablePadding', type: 'boolean', default: 'false', description: 'Drops the 8px above and below.' },
                        { name: 'ListItem disablePadding', type: 'boolean', default: 'false', description: 'Drops the row padding, for a row that holds a ListItemButton.' },
                        { name: 'ListItem disableGutters', type: 'boolean', default: 'false', description: 'Drops only the side padding.' },
                        { name: 'ListItemButton selected', type: 'boolean', default: 'false', description: 'The open or chosen row.' },
                        { name: 'ListItemButton disableGutters', type: 'boolean', default: 'false', description: 'Drops the side padding.' },
                        { name: 'ListItemButton onClick, href, disabled', type: '…', description: 'As on any button.' },
                        { name: 'ListItemText primary', type: 'ReactNode', description: 'The first line.' },
                        { name: 'ListItemText secondary', type: 'ReactNode', description: 'A muted second line.' },
                        { name: 'ListItemText primaryClassName, secondaryClassName', type: 'string', description: 'A class on either line.' },
                    ]}
                />
            </Section>

            <Section title="Classes">
                <ClassTable
                    rows={[
                        ['ez-list', 'The list.'],
                        ['ez-list-item', 'A row.'],
                        ['ez-list-item-button', 'A pressable row (also ez-button-base); ez-selected when selected.'],
                        ['ez-list-item-icon', 'The icon slot.'],
                        ['ez-list-item-text', 'The text slot.'],
                        ['ez-list-item-text-primary, ez-list-item-text-secondary', 'Its two lines.'],
                    ]}
                />
            </Section>
        </Page>
    );
}
