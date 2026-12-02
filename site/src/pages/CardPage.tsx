import * as React from 'react';
import { Card, CardContent } from '@ezinputs/ui/Card';
import { Button } from '@ezinputs/ui/Button';
import { Chip } from '@ezinputs/ui/Chip';
import { Text } from '@ezinputs/ui/Text';
import { Page, Section, Example, Playground, ThemeStrip, DoDont, PropsTable, ClassTable } from '../docs/blocks';

function FormCard({ variant = 'elevation' as 'elevation' | 'outlined', title = 'Inload Fall 2026', body = '23 of 24 still to file. No deadline set.' }) {
    return (
        <Card variant={variant} style={{ width: 280 }}>
            <CardContent>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <Text variant="subtitle1" as="div" style={{ fontWeight: 600 }}>
                        {title}
                    </Text>
                    <Chip label="Open" color="success" size="small" />
                </div>
                <Text variant="body2" tone="muted">
                    {body}
                </Text>
                <div style={{ marginTop: 16 }}>
                    <Button size="small" variant="outlined">
                        Open form
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}

export default function CardPage() {
    return (
        <Page
            title="Card"
            lede="A card holds one thing and what you can do with it: a form, a person, a report. It is a surface with rounded corners that clips what is inside, raised with a soft shadow or outlined flat."
            importLine="import { Card, CardContent } from '@ezinputs/ui/Card';"
        >
            <Section title="Try it">
                <Playground
                    knobs={[
                        { name: 'variant', kind: 'enum', options: ['elevation', 'outlined'], initial: 'elevation' },
                        { name: 'title', kind: 'text', initial: 'Inload Fall 2026' },
                        { name: 'body', kind: 'text', initial: '23 of 24 still to file. No deadline set.' },
                    ]}
                    render={(v) => <FormCard variant={v.variant as 'elevation'} title={v.title as string} body={v.body as string} />}
                    code={(v) => `<Card${v.variant !== 'elevation' ? ` variant="${v.variant}"` : ''}>
    <CardContent>
        <Text variant="subtitle1" as="div">${v.title}</Text>
        <Text variant="body2" tone="muted">${v.body}</Text>
        <Button size="small" variant="outlined">Open form</Button>
    </CardContent>
</Card>`}
                />
            </Section>

            <Section title="Variants">
                <p>
                    <code>elevation</code> (the default) lifts the card with the theme's first shadow. <code>outlined</code> is flat with a divider edge, for a page where
                    many cards sit side by side and the shadows would add up to noise.
                </p>
                <Example
                    code={`<Card>
    <CardContent>…</CardContent>
</Card>

<Card variant="outlined">
    <CardContent>…</CardContent>
</Card>`}
                >
                    <FormCard />
                    <FormCard variant="outlined" />
                </Example>
            </Section>

            <Section title="Padding">
                <p>
                    A <code>Card</code> has no padding of its own, so an image or a table can run to its edge. <code>CardContent</code> pads 16px, with 24px under the last
                    one.
                </p>
                <Example
                    code={`<Card>
    <div className="cover" />
    <CardContent>
        <Text variant="subtitle1" as="div">Fall orientation</Text>
        <Text variant="body2" tone="muted">Thursday, 10am, Room 204</Text>
    </CardContent>
</Card>`}
                >
                    <Card style={{ width: 280 }}>
                        <div style={{ height: 96, background: 'linear-gradient(135deg, var(--ez-accent-soft), var(--ez-surface-high))' }} />
                        <CardContent>
                            <Text variant="subtitle1" as="div" style={{ fontWeight: 600 }}>
                                Fall orientation
                            </Text>
                            <Text variant="body2" tone="muted">
                                Thursday, 10am, Room 204
                            </Text>
                        </CardContent>
                    </Card>
                </Example>
            </Section>

            <Section title="In each theme">
                <ThemeStrip>
                    <Card style={{ width: '100%' }}>
                        <CardContent>
                            <Text variant="subtitle2" as="div">Inload Fall 2026</Text>
                            <Text variant="body2" tone="muted">23 still to file</Text>
                        </CardContent>
                    </Card>
                </ThemeStrip>
            </Section>

            <Section title="Usage">
                <DoDont
                    items={[
                        {
                            kind: 'do',
                            text: 'One subject per card, with its actions inside it.',
                            node: <FormCard />,
                        },
                        {
                            kind: 'dont',
                            text: 'Put a card inside a card. Use spacing or a divider inside the one.',
                            node: (
                                <Card style={{ width: 240 }}>
                                    <CardContent>
                                        <Card variant="outlined">
                                            <CardContent>
                                                <Text variant="body2">A card in a card</Text>
                                            </CardContent>
                                        </Card>
                                    </CardContent>
                                </Card>
                            ),
                        },
                    ]}
                />
            </Section>

            <Section title="Props">
                <PropsTable
                    rows={[
                        { name: 'variant', type: "'elevation' | 'outlined'", default: "'elevation'", description: 'A shadow, or a flat edge. (Card)' },
                        { name: 'children', type: 'ReactNode', description: 'Usually one or more CardContent.' },
                        { name: 'className, style', type: 'string, CSSProperties', description: 'On the root. Both parts take any div attribute.' },
                    ]}
                />
            </Section>

            <Section title="Classes">
                <ClassTable
                    rows={[
                        ['ez-card', 'The card (also ez-paper).'],
                        ['ez-card-content', 'A padded section.'],
                    ]}
                />
            </Section>
        </Page>
    );
}
