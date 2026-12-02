import * as React from 'react';
import { Menu, MenuItem, MenuDivider, MenuSubheader, MenuList } from '@ezinputs/ui/Menu';
import { Button } from '@ezinputs/ui/Button';
import { IconButton } from '@ezinputs/ui/IconButton';
import MoreVert from '@ezinputs/ui/icons/MoreVert';
import Edit from '@ezinputs/ui/icons/Edit';
import ContentCopy from '@ezinputs/ui/icons/ContentCopy';
import Delete from '@ezinputs/ui/icons/Delete';
import Settings from '@ezinputs/ui/icons/Settings';
import { Page, Section, Example, ThemeStrip, DoDont, PropsTable, ClassTable } from '../docs/blocks';

function useMenu() {
    const [anchor, setAnchor] = React.useState<HTMLElement | null>(null);
    return {
        anchor,
        open: (e: React.MouseEvent<HTMLElement>) => setAnchor(e.currentTarget),
        close: () => setAnchor(null),
    };
}

function Basic() {
    const m = useMenu();
    const [last, setLast] = React.useState<string | null>(null);
    const pick = (what: string) => () => {
        setLast(what);
        m.close();
    };
    return (
        <>
            <Button variant="outlined" onClick={m.open} aria-haspopup="menu" aria-expanded={Boolean(m.anchor)}>
                Actions
            </Button>
            <Menu open={Boolean(m.anchor)} anchorEl={m.anchor} onClose={m.close}>
                <MenuItem onClick={pick('Edit')}>Edit</MenuItem>
                <MenuItem onClick={pick('Duplicate')}>Duplicate</MenuItem>
                <MenuItem onClick={pick('Archive')}>Archive</MenuItem>
            </Menu>
            <span className="d-muted">{last ? `Chose ${last}` : 'Nothing chosen yet'}</span>
        </>
    );
}

function WithIcons() {
    const m = useMenu();
    return (
        <>
            <IconButton aria-label="More actions" onClick={m.open} aria-haspopup="menu" aria-expanded={Boolean(m.anchor)}>
                <MoreVert />
            </IconButton>
            <Menu open={Boolean(m.anchor)} anchorEl={m.anchor} onClose={m.close}>
                <MenuItem icon={<Edit fontSize="small" />} onClick={m.close}>
                    Edit
                </MenuItem>
                <MenuItem icon={<ContentCopy fontSize="small" />} onClick={m.close}>
                    Duplicate
                </MenuItem>
                <MenuItem icon={<Settings fontSize="small" />} disabled>
                    Settings
                </MenuItem>
                <MenuDivider />
                <MenuItem icon={<Delete fontSize="small" color="error" />} onClick={m.close} style={{ color: 'var(--ez-danger-ink)' }}>
                    Delete
                </MenuItem>
            </Menu>
        </>
    );
}

function Selected() {
    const m = useMenu();
    const [sort, setSort] = React.useState('Newest first');
    const options = ['Newest first', 'Oldest first', 'Name, A to Z'];
    return (
        <>
            <Button onClick={m.open} aria-haspopup="menu" aria-expanded={Boolean(m.anchor)}>
                Sort: {sort}
            </Button>
            <Menu open={Boolean(m.anchor)} anchorEl={m.anchor} onClose={m.close}>
                <MenuSubheader>Sort by</MenuSubheader>
                {options.map((o) => (
                    <MenuItem
                        key={o}
                        selected={o === sort}
                        onClick={() => {
                            setSort(o);
                            m.close();
                        }}
                    >
                        {o}
                    </MenuItem>
                ))}
            </Menu>
        </>
    );
}

/** A menu drawn open in place, for the theme strip (a real Menu sits in a portal). */
function StaticMenu() {
    return (
        <div className="ez-paper" style={{ background: 'var(--ez-surface)', backgroundImage: 'var(--ez-paper-overlay-8)', boxShadow: 'var(--ez-shadow-8)', borderRadius: 'var(--ez-shape-radius)', minWidth: 160 }}>
            <MenuList aria-label="Example menu">
                <MenuItem>Edit</MenuItem>
                <MenuItem selected>Duplicate</MenuItem>
                <MenuItem disabled>Archive</MenuItem>
            </MenuList>
        </div>
    );
}

const BASIC = `const [anchor, setAnchor] = React.useState(null);

<Button onClick={(event) => setAnchor(event.currentTarget)}>Actions</Button>
<Menu open={Boolean(anchor)} anchorEl={anchor} onClose={() => setAnchor(null)}>
    <MenuItem onClick={edit}>Edit</MenuItem>
    <MenuItem onClick={duplicate}>Duplicate</MenuItem>
    <MenuItem onClick={archive}>Archive</MenuItem>
</Menu>`;

export default function MenuPage() {
    return (
        <Page
            title="Menu"
            lede="A menu is a short list of actions that opens from a button and closes when one is chosen. It keeps a row or toolbar tidy when there are more actions than room."
            importLine="import { Menu, MenuItem, MenuDivider, MenuSubheader } from '@ezinputs/ui/Menu';"
        >
            <Section title="Open from a button">
                <p>
                    The menu opens under the element in <code>anchorEl</code>. It closes on Escape, Tab or a click outside, and focus returns to the button. Choosing an item
                    doesn't close it on its own: close it in the item's handler.
                </p>
                <Example code={BASIC}>
                    <Basic />
                </Example>
            </Section>

            <Section title="Icons, a divider and a disabled item">
                <p>
                    Give an item an <code>icon</code> and its text moves into a slot beside it. A <code>MenuDivider</code> sets a destructive action apart from the rest.
                </p>
                <Example
                    code={`<IconButton aria-label="More actions" onClick={open}><MoreVert /></IconButton>
<Menu open={Boolean(anchor)} anchorEl={anchor} onClose={close}>
    <MenuItem icon={<Edit fontSize="small" />}>Edit</MenuItem>
    <MenuItem icon={<ContentCopy fontSize="small" />}>Duplicate</MenuItem>
    <MenuItem icon={<Settings fontSize="small" />} disabled>Settings</MenuItem>
    <MenuDivider />
    <MenuItem icon={<Delete fontSize="small" color="error" />}>Delete</MenuItem>
</Menu>`}
                >
                    <WithIcons />
                </Example>
            </Section>

            <Section title="A chosen item">
                <p>
                    <code>selected</code> marks the current choice. When the menu opens, focus starts on it, so a keyboard user lands where they left off.
                </p>
                <Example
                    code={`<Menu open={Boolean(anchor)} anchorEl={anchor} onClose={close}>
    <MenuSubheader>Sort by</MenuSubheader>
    {options.map((o) => (
        <MenuItem key={o} selected={o === sort} onClick={() => { setSort(o); close(); }}>{o}</MenuItem>
    ))}
</Menu>`}
                >
                    <Selected />
                </Example>
            </Section>

            <Section title="In each theme">
                <p>Items drawn in place: enabled, selected, disabled.</p>
                <ThemeStrip>
                    <StaticMenu />
                </ThemeStrip>
            </Section>

            <Section title="Usage">
                <DoDont
                    items={[
                        { kind: 'do', text: 'Keep a menu to actions on one thing, a verb each.', node: <StaticMenu /> },
                        {
                            kind: 'dont',
                            text: 'Hide the main action in a menu. If most people need it, make it a button.',
                            node: (
                                <IconButton aria-label="More actions">
                                    <MoreVert />
                                </IconButton>
                            ),
                        },
                    ]}
                />
            </Section>

            <Section title="Keyboard">
                <PropsTable
                    rows={[
                        { name: '↑, ↓', type: 'open', description: 'Move between items, wrapping at the ends.' },
                        { name: 'Home, End', type: 'open', description: 'First and last item.' },
                        { name: 'a letter', type: 'open', description: 'Jump to the next item starting with it.' },
                        { name: 'Enter, Space', type: 'open', description: 'Choose the item.' },
                        { name: 'Escape, Tab', type: 'open', description: 'Close. Focus goes back to the button.' },
                    ]}
                />
            </Section>

            <Section title="Menu props">
                <PropsTable
                    rows={[
                        { name: 'open', type: 'boolean', description: 'Whether it shows. Required.' },
                        { name: 'anchorEl', type: 'Element | null', description: 'What it opens from. Required.' },
                        { name: 'onClose', type: "(event, reason: 'backdropClick' | 'escapeKeyDown' | 'tabKeyDown') => void", description: 'Called when it should close.' },
                        { name: 'anchorOrigin', type: '{ vertical, horizontal }', default: "bottom, left", description: 'The point on the anchor it opens from.' },
                        { name: 'transformOrigin', type: '{ vertical, horizontal }', default: 'top, left', description: 'The point on the menu that meets it.' },
                        { name: 'elevation', type: 'number', default: '8', description: 'The shadow step.' },
                        { name: 'variant', type: "'selectedMenu' | 'menu'", default: "'selectedMenu'", description: 'selectedMenu focuses the selected item on open; menu always the first.' },
                        { name: 'autoFocus', type: 'boolean', default: 'true', description: 'Move focus into the menu on open.' },
                        { name: 'paperClassName, listClassName', type: 'string', description: 'Your class on the paper or the list.' },
                        { name: 'container', type: 'Element', description: 'Where the menu is portalled. Default: document.body.' },
                    ]}
                />
                <h3>MenuItem props</h3>
                <PropsTable
                    rows={[
                        { name: 'onClick', type: '(event) => void', description: 'The action.' },
                        { name: 'icon', type: 'ReactNode', description: 'An icon before the text.' },
                        { name: 'selected', type: 'boolean', default: 'false', description: 'The current choice.' },
                        { name: 'disabled', type: 'boolean', default: 'false', description: 'Shown, not chosen, skipped by the keyboard.' },
                        { name: 'value', type: 'unknown', description: 'The option\'s value inside a Select.' },
                        { name: 'textClassName', type: 'string', description: 'Your class on the text slot (with icon).' },
                    ]}
                />
            </Section>

            <Section title="Classes">
                <ClassTable
                    rows={[
                        ['ez-menu', 'The layer.'],
                        ['ez-menu-paper, ez-paper', 'The surface.'],
                        ['ez-menu-list', 'The list.'],
                        ['ez-menu-item', 'Each item.'],
                        ['ez-menu-divider, ez-menu-subheader', 'A rule and a group heading.'],
                    ]}
                />
            </Section>
        </Page>
    );
}
