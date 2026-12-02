import * as React from 'react';
import { Page, Section, Playground, Code, DoDont, PropsTable, ClassTable } from '../docs/blocks';
import { DemoApp } from './layoutDemo';

const SCROLL = `const sheetRef = React.useRef<HTMLElement>(null);

React.useEffect(() => {
    sheetRef.current?.scrollTo(0, 0);
}, [page]);

<Sheet ref={sheetRef}>{page}</Sheet>`;

export default function SheetPage() {
    return (
        <Page
            title="Sheet"
            lede="The Sheet is the page in the Studio layout: a rounded panel in the surface colour beside the rail and under the bar, with the layout's page padding. In a fixed Shell it is the one thing that scrolls."
            importLine="import { Sheet } from '@ezinputs/ui/Sheet';"
        >
            <Section title="Try it">
                <Playground
                    knobs={[{ name: 'padded', kind: 'bool', initial: true }]}
                    render={(v) => <DemoApp padded={v.padded as boolean} height={440} />}
                    code={(v) => `<Sheet${v.padded ? '' : ' padded={false}'}>
    <h1>Home</h1>
    …
</Sheet>`}
                />
            </Section>

            <Section title="Padding">
                <p>
                    By default the Sheet pads its content with <code>--ez-page-pad-y</code> and <code>--ez-page-pad-x</code> (34px and 40px; 20px and 16px on a phone).{' '}
                    <code>padded={'{false}'}</code> drops it, for a page that lays out its own edges. These docs do that and pad 32px themselves, as ezInputs does.
                </p>
            </Section>

            <Section title="Scrolling">
                <p>
                    In a fixed Shell the window doesn't scroll; the Sheet does. So when the page changes, scroll the Sheet back to the top, not the window. The Sheet
                    forwards its ref for this.
                </p>
                <Code code={SCROLL} />
            </Section>

            <Section title="Element">
                <p>
                    A Sheet is a <code>main</code>, as the page's main content. Where the page has its own <code>main</code> inside, make the Sheet a <code>div</code> or{' '}
                    <code>section</code> with <code>as</code>, so there is only one.
                </p>
            </Section>

            <Section title="Usage">
                <DoDont
                    items={[
                        {
                            kind: 'do',
                            text: 'Put the page straight on the Sheet, in sections or cards of its own.',
                            node: <code>{'<Sheet><h1>Home</h1>…</Sheet>'}</code>,
                        },
                        {
                            kind: 'dont',
                            text: 'Put a second Sheet inside it. There is one page surface; use cards inside.',
                            node: <code>{'<Sheet><Sheet>…</Sheet></Sheet>'}</code>,
                        },
                    ]}
                />
            </Section>

            <Section title="Props">
                <PropsTable
                    rows={[
                        { name: 'as', type: "'main' | 'div' | 'section'", default: "'main'", description: 'The element.' },
                        { name: 'padded', type: 'boolean', default: 'true', description: "The layout's page padding. False: none." },
                        { name: 'ref', type: 'Ref<HTMLElement>', description: 'The scrolling element.' },
                        { name: 'className, style', type: 'string, CSSProperties', description: 'On the root.' },
                    ]}
                />
                <p className="d-muted" style={{ marginTop: 12 }}>
                    Tokens: <code>--ez-sheet-bg</code> (its colour, set by Shell), <code>--ez-corner-extra-large</code> (28px corners), <code>--ez-sheet-inset</code> (18px to
                    the window's edge), <code>--ez-page-pad-y</code> and <code>--ez-page-pad-x</code>.
                </p>
            </Section>

            <Section title="Classes">
                <ClassTable rows={[['ez-sheet', 'The root.']]} />
            </Section>
        </Page>
    );
}
