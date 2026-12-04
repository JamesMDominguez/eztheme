import * as React from 'react';
import { NavRail, NavRailItem } from '@ezinputs/ui/NavRail';
import HomeRounded from '@ezinputs/ui/icons/HomeRounded';
import InboxRounded from '@ezinputs/ui/icons/InboxRounded';
import { Page, Section, Example, Playground, States, DoDont, PropsTable, ClassTable } from '../docs/blocks';
import { DemoApp } from './layoutDemo';

// A rail item on its own, on the ground colour with the sheet beside it, so
// the open tab's curves have something to join.
function Swatch({ children }: { children: React.ReactNode }) {
    return (
        <div
            className="ez-shell"
            style={{ '--ez-sheet-bg': 'var(--ez-surface)', display: 'flex', alignItems: 'center', padding: '24px 0 24px 12px', borderRadius: 12, width: 150 } as React.CSSProperties}
        >
            <div style={{ width: 84, display: 'grid' }}>{children}</div>
            <div style={{ alignSelf: 'stretch', flex: 1, background: 'var(--ez-sheet-bg)', borderRadius: '12px 0 0 12px' }} />
        </div>
    );
}

export default function NavRailPage() {
    return (
        <Page
            title="NavRail"
            lede="The navigation rail is the Studio layout's column of destinations: an icon over a short label. The open one is a tab in the Sheet's colour that joins the Sheet beside it."
            importLine="import { NavRail, NavRailItem } from '@ezinputs/ui/NavRail';"
        >
            <Section title="Try it">
                <Playground
                    knobs={[{ name: 'align', kind: 'enum', options: ['center', 'start'], initial: 'center' }]}
                    render={(v) => <DemoApp align={v.align as 'center'} height={440} />}
                    code={(v) => `<NavRail aria-label="Main"${v.align !== 'center' ? ` align="${v.align}"` : ''}>
    <NavRailItem icon={<HomeRounded />} label="Home" selected={open === 'Home'} onClick={() => setOpen('Home')} />
    <NavRailItem icon={<InboxRounded />} label="Inbox" selected={open === 'Inbox'} onClick={() => setOpen('Inbox')} />
    <NavRailItem icon={<DescriptionRounded />} label="Forms" selected={open === 'Forms'} onClick={() => setOpen('Forms')} />
    <NavRailItem icon={<SettingsRounded />} label="Setup" selected={open === 'Setup'} onClick={() => setOpen('Setup')} />
</NavRail>`}
                />
            </Section>

            <Section title="States">
                <p>
                    Hover or Tab to an item and a pill shows behind its icon. The open item has no pill: it is the tab. It gets <code>aria-current="page"</code>, and a
                    keyboard focus on it underlines the label.
                </p>
                <States
                    items={[
                        {
                            label: 'open',
                            node: (
                                <Swatch>
                                    <NavRailItem icon={<HomeRounded />} label="Home" selected />
                                </Swatch>
                            ),
                        },
                        {
                            label: 'closed',
                            node: (
                                <Swatch>
                                    <NavRailItem icon={<InboxRounded />} label="Inbox" />
                                </Swatch>
                            ),
                        },
                        {
                            label: 'disabled',
                            node: (
                                <Swatch>
                                    <NavRailItem icon={<InboxRounded />} label="Inbox" disabled />
                                </Swatch>
                            ),
                        },
                    ]}
                />
            </Section>

            <Section title="Switching">
                <p>
                    Open another item and the tab slides to it. The edge on the side it is heading moves first and the far edge follows, so the tab stretches toward
                    the new item and then draws in behind it, as ezInputs' rail does. It takes about half a second. With reduced motion turned on, it moves
                    without the slide. On a phone the rail is a row and the open item is a plain pill.
                </p>
            </Section>

            <Section title="Links or buttons">
                <p>
                    Give an item <code>href</code> and it is a link, so it opens in a new tab on a middle-click and shows its address. Without one it is a button and
                    you handle <code>onClick</code>. Use links when each destination has its own URL; these docs do.
                </p>
                <Example
                    layout="column"
                    code={`<NavRailItem icon={<HomeRounded />} label="Home" href="#/" selected={path === '/'} />
<NavRailItem icon={<InboxRounded />} label="Inbox" onClick={() => setOpen('Inbox')} selected={open === 'Inbox'} />`}
                >
                    <p className="d-muted" style={{ margin: 0 }}>
                        The rail on the left of this page is the live example: each item is a link.
                    </p>
                </Example>
            </Section>

            <Section title="Placement">
                <p>
                    <code>align="center"</code> (the default) centres the items on the window, not on the column under the bar, so a short rail sits in the middle of
                    the screen. <code>align="start"</code> stacks them from the top, for a rail with many items.
                </p>
            </Section>

            <Section title="Usage">
                <DoDont
                    items={[
                        {
                            kind: 'do',
                            text: 'Keep labels to a word, about 11 characters at most.',
                            node: (
                                <Swatch>
                                    <NavRailItem icon={<InboxRounded />} label="Inbox" />
                                </Swatch>
                            ),
                        },
                        {
                            kind: 'dont',
                            text: 'Write a phrase. It wraps into a block that no longer reads as one destination.',
                            node: (
                                <Swatch>
                                    <NavRailItem icon={<InboxRounded />} label="Submissions to review" />
                                </Swatch>
                            ),
                        },
                        {
                            kind: 'do',
                            text: 'Use three to seven destinations: the main places in the app.',
                            node: <span className="d-muted">Home · Inbox · Forms · People · Setup</span>,
                        },
                        {
                            kind: 'dont',
                            text: 'Put actions in the rail. "New form" is a button on a page, not a place.',
                            node: <span className="d-muted">Home · Inbox · New form · Log out</span>,
                        },
                    ]}
                />
            </Section>

            <Section title="Props">
                <PropsTable
                    rows={[
                        { name: 'NavRail align', type: "'center' | 'start'", default: "'center'", description: 'Centre the items on the window, or stack them from the top.' },
                        { name: 'NavRail aria-label', type: 'string', description: 'Names the navigation for screen readers.' },
                        { name: 'NavRailItem icon', type: 'ReactNode', description: "The icon, 24px: the kit's filled or Rounded Material icons at their default size, as ezInputs does." },
                        { name: 'NavRailItem label', type: 'ReactNode', description: 'The short name under it.' },
                        { name: 'NavRailItem selected', type: 'boolean', default: 'false', description: 'The open destination; sets aria-current="page".' },
                        { name: 'NavRailItem href, target, rel', type: 'string', description: 'Makes the item a link.' },
                        { name: 'NavRailItem onClick', type: '(event) => void', description: 'Called when it is pressed.' },
                        { name: 'NavRailItem disabled', type: 'boolean', default: 'false', description: 'Greys it out; a disabled link becomes a button.' },
                    ]}
                />
                <p className="d-muted" style={{ marginTop: 12 }}>
                    Sizes are ezInputs' rail as measured: a 24px icon in a 32px slot over an 11px/600 label, 4px above and below (a 58px item), muted
                    until open; the open item is 700 with its icon in <code>--ez-accent-ink</code>. Tokens: <code>--ez-rail-indicator-width</code> and{' '}
                    <code>-height</code> (the 56 × 32 pill), <code>--ez-rail-label-size</code> (11px), and <code>--ez-sheet-bg</code> for the open tab.
                </p>
            </Section>

            <Section title="Classes">
                <ClassTable
                    rows={[
                        ['ez-nav-rail', 'The nav.'],
                        ['ez-nav-rail-tab', 'The sliding tab behind the open item.'],
                        ['ez-nav-rail-item', 'An item; ez-selected when open, ez-disabled when disabled.'],
                        ['ez-nav-rail-icon', 'The icon and its pill.'],
                        ['ez-nav-rail-label', 'The label.'],
                    ]}
                />
            </Section>
        </Page>
    );
}
