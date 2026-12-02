import * as React from 'react';
import { Avatar } from '@ezinputs/ui/Avatar';
import GroupsRounded from '@ezinputs/ui/icons/GroupsRounded';
import { Page, Section, Example, Playground, States, ThemeStrip, DoDont, PropsTable, ClassTable } from '../docs/blocks';

// A small photo drawn in the page, so the examples need no network.
const PHOTO =
    'data:image/svg+xml;utf8,' +
    encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" fill="#c9b79c"/><circle cx="40" cy="31" r="15" fill="#7a5a3a"/><path d="M12 80c3-17 15-26 28-26s25 9 28 26z" fill="#3f5f7f"/></svg>`,
    );

export default function AvatarPage() {
    return (
        <Page
            title="Avatar"
            lede="An avatar stands for a person or a team: their photo, their initials, or a plain person glyph when there is neither. It is 40px and round unless you say otherwise."
            importLine="import { Avatar } from '@ezinputs/ui/Avatar';"
        >
            <Section title="Try it">
                <Playground
                    knobs={[
                        { name: 'content', kind: 'enum', options: ['photo', 'initials', 'icon', 'none'], initial: 'initials' },
                        { name: 'variant', kind: 'enum', options: ['circular', 'rounded', 'square'], initial: 'circular' },
                        { name: 'initials', kind: 'text', initial: 'JD' },
                    ]}
                    render={(v) => (
                        <Avatar variant={v.variant as 'circular'} src={v.content === 'photo' ? PHOTO : undefined} alt={v.content === 'photo' ? 'Jordan Diaz' : undefined}>
                            {v.content === 'initials' ? (v.initials as string) : v.content === 'icon' ? <GroupsRounded /> : undefined}
                        </Avatar>
                    )}
                    code={(v) => {
                        const variant = v.variant !== 'circular' ? ` variant="${v.variant}"` : '';
                        if (v.content === 'photo') return `<Avatar src={person.photoUrl} alt="Jordan Diaz"${variant} />`;
                        if (v.content === 'icon') return `<Avatar${variant}>\n    <GroupsRounded />\n</Avatar>`;
                        if (v.content === 'none') return `<Avatar${variant} />`;
                        return `<Avatar${variant}>${v.initials}</Avatar>`;
                    }}
                />
            </Section>

            <Section title="What it shows">
                <p>
                    Given <code>src</code>, it shows the image once it has loaded. If there is no image, or it fails to load, it falls back to its children (initials or an
                    icon), and with no children to the person glyph. So a broken photo link still leaves a tidy circle.
                </p>
                <States
                    items={[
                        { label: 'photo', node: <Avatar src={PHOTO} alt="Jordan Diaz" /> },
                        { label: 'initials', node: <Avatar>JD</Avatar> },
                        { label: 'icon', node: <Avatar><GroupsRounded /></Avatar> },
                        { label: 'nothing', node: <Avatar /> },
                        { label: 'broken src, initials', node: <Avatar src="data:image/png;base64,broken" alt="Ana Reyes">AR</Avatar> },
                        { label: 'rounded', node: <Avatar variant="rounded">AR</Avatar> },
                        { label: 'square', node: <Avatar variant="square">AR</Avatar> },
                    ]}
                />
            </Section>

            <Section title="Size and colour">
                <p>
                    There is no <code>size</code> prop. Set the width, height and font size with your own class or style. The fallback colours are the tokens{' '}
                    <code>--ez-avatar-fill</code> and <code>--ez-avatar-ink</code>, which a class can override for a person's own colour.
                </p>
                <Example
                    code={`<Avatar style={{ width: 24, height: 24, fontSize: 11 }}>JD</Avatar>
<Avatar>JD</Avatar>
<Avatar style={{ width: 56, height: 56, fontSize: 22 }}>JD</Avatar>

<Avatar style={{ '--ez-avatar-fill': 'var(--ez-accent-soft)', '--ez-avatar-ink': 'var(--ez-accent-ink)' }}>
    JD
</Avatar>`}
                >
                    <Avatar style={{ width: 24, height: 24, fontSize: 11 }}>JD</Avatar>
                    <Avatar>JD</Avatar>
                    <Avatar style={{ width: 56, height: 56, fontSize: 22 }}>JD</Avatar>
                    <Avatar style={{ '--ez-avatar-fill': 'var(--ez-accent-soft)', '--ez-avatar-ink': 'var(--ez-accent-ink, var(--ez-accent))' } as React.CSSProperties}>JD</Avatar>
                </Example>
            </Section>

            <Section title="In each theme">
                <ThemeStrip>
                    <Avatar src={PHOTO} alt="Jordan Diaz" />
                    <Avatar>JD</Avatar>
                    <Avatar variant="rounded">
                        <GroupsRounded />
                    </Avatar>
                </ThemeStrip>
            </Section>

            <Section title="Usage">
                <DoDont
                    items={[
                        {
                            kind: 'do',
                            text: 'Give a photo an alt with the person\'s name, unless the name is written right beside it.',
                            node: <Avatar src={PHOTO} alt="Jordan Diaz" />,
                        },
                        {
                            kind: 'dont',
                            text: 'Put more than two letters in it. Three crowd the circle and stop reading as initials.',
                            node: <Avatar>JDR</Avatar>,
                        },
                    ]}
                />
            </Section>

            <Section title="Props">
                <PropsTable
                    rows={[
                        { name: 'src', type: 'string', description: 'The image. Shown once loaded; on failure the avatar falls back.' },
                        { name: 'alt', type: 'string', description: "The image's text alternative." },
                        { name: 'variant', type: "'circular' | 'rounded' | 'square'", default: "'circular'", description: 'The shape.' },
                        { name: 'children', type: 'ReactNode', description: 'Initials or an icon, shown when there is no image.' },
                        { name: 'className, style', type: 'string, CSSProperties', description: 'On the root: size, colour.' },
                    ]}
                />
            </Section>

            <Section title="Classes">
                <ClassTable
                    rows={[
                        ['ez-avatar', 'The root.'],
                        ['ez-avatar-img', 'The image.'],
                        ['ez-avatar-fallback', 'The person glyph.'],
                    ]}
                />
            </Section>
        </Page>
    );
}
