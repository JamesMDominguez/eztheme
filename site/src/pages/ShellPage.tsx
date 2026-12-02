import * as React from 'react';
import { Page, Section, Example, Playground, Code, DoDont, PropsTable, ClassTable } from '../docs/blocks';
import { DemoApp } from './layoutDemo';

const APP = `import { Shell } from '@ezinputs/ui/Shell';
import { NavRail, NavRailItem } from '@ezinputs/ui/NavRail';
import { Sheet } from '@ezinputs/ui/Sheet';

export function App() {
    const [open, setOpen] = React.useState('Home');
    return (
        <Shell
            bar={<Brand />}
            nav={
                <NavRail aria-label="Main">
                    <NavRailItem icon={<HomeRounded />} label="Home" selected={open === 'Home'} onClick={() => setOpen('Home')} />
                    <NavRailItem icon={<InboxRounded />} label="Inbox" selected={open === 'Inbox'} onClick={() => setOpen('Inbox')} />
                </NavRail>
            }
        >
            <Sheet>{/* the open page */}</Sheet>
        </Shell>
    );
}`;

export default function ShellPage() {
    return (
        <Page
            title="Shell"
            lede="Shell is the frame of an app in the Studio layout: a bar along the top, a navigation rail down the left, and the page beside it on a rounded Sheet. These docs are drawn in one."
            importLine="import { Shell } from '@ezinputs/ui/Shell';"
        >
            <Section title="Try it">
                <Playground
                    knobs={[
                        { name: 'bar', kind: 'bool', initial: true },
                        { name: 'nav', kind: 'bool', initial: true },
                    ]}
                    render={(v) => <DemoApp withBar={v.bar as boolean} withNav={v.nav as boolean} height={440} />}
                    code={(v) => `<Shell${v.bar ? '\n    bar={<Brand />}' : ''}${v.nav ? '\n    nav={<NavRail aria-label="Main">…</NavRail>}' : ''}
>
    <Sheet>…</Sheet>
</Shell>`}
                />
            </Section>

            <Section title="The three parts">
                <p>
                    Shell is a grid. <code>bar</code> goes in the top row, <code>nav</code> in the left column, and the children (a <code>Sheet</code>) in the cell that is
                    left. The bar's content is laid out in a row, so a brand, a search field and a few actions sit side by side. Leave out <code>nav</code> and the rail's
                    column goes with it.
                </p>
                <Code code={APP} />
                <p>
                    The sizes are layout tokens, which eztheme's <code>applyLayout('studio')</code> writes: <code>--ez-bar-height</code> (72px),{' '}
                    <code>--ez-rail-column</code> (104px), and the Sheet's <code>--ez-corner-extra-large</code> and <code>--ez-sheet-inset</code>. The ground around the Sheet
                    is <code>--ez-surface-muted</code>. These docs set ezInputs' tighter sizes (a 64px bar, a 96px rail, a 12px inset) on top.
                </p>
            </Section>

            <Section title="Fixed or not">
                <p>
                    By default the Shell fills the window (<code>100dvh</code>) and only the Sheet scrolls, so the bar and rail stay put. With <code>fixed={'{false}'}</code>{' '}
                    it grows with its content and the page scrolls as a whole; the demos on these pages use that, inside a box.
                </p>
                <Example layout="column" code={`<Shell fixed={false} bar={…} nav={…}>\n    <Sheet>…</Sheet>\n</Shell>`}>
                    <DemoApp height={440} />
                </Example>
            </Section>

            <Section title="On a phone">
                <p>
                    Below 900px wide the rail moves under the bar and its items sit in a row, and the Sheet takes the full width with an 8px edge. Nothing in your code
                    changes.
                </p>
            </Section>

            <Section title="Usage">
                <DoDont
                    items={[
                        {
                            kind: 'do',
                            text: 'Render one Shell at the root of the app and swap the Sheet\'s content as people move around.',
                            node: <code>{'<Shell …><Sheet>{page}</Sheet></Shell>'}</code>,
                        },
                        {
                            kind: 'dont',
                            text: 'Scroll the window in a fixed Shell. Scroll the Sheet: sheetRef.current.scrollTo(0, 0).',
                            node: <code>{'window.scrollTo(0, 0)'}</code>,
                        },
                    ]}
                />
            </Section>

            <Section title="Props">
                <PropsTable
                    rows={[
                        { name: 'bar', type: 'ReactNode', description: "The top bar's content, laid out in a row." },
                        { name: 'nav', type: 'ReactNode', description: 'The rail, usually a NavRail. Without it there is no rail column.' },
                        { name: 'children', type: 'ReactNode', description: 'The page, usually a Sheet.' },
                        { name: 'fixed', type: 'boolean', default: 'true', description: 'Fill the window and scroll only the Sheet. False: grow with the content.' },
                        { name: 'className, style', type: 'string, CSSProperties', description: 'On the root.' },
                    ]}
                />
                <p className="d-muted" style={{ marginTop: 12 }}>
                    Shell sets <code>--ez-sheet-bg</code> to the surface colour, so the Sheet and the rail's open tab match. Set it on the Shell to change both.
                </p>
            </Section>

            <Section title="Classes">
                <ClassTable
                    rows={[
                        ['ez-shell', 'The root grid.'],
                        ['ez-shell-bar', 'The bar (a header).'],
                        ['ez-shell-nav', "The rail's column."],
                    ]}
                />
            </Section>
        </Page>
    );
}
