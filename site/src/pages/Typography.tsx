import * as React from 'react';
import { Text, type TextType, type TextVariant } from '@ezinputs/ui/Text';
import { Page, Section, Code, PropsTable } from '../docs/blocks';
import { useThemeId } from '../theme/ThemeIdContext';

const VARIANTS: Array<{ variant: TextVariant | 'button'; use: string; sample: string }> = [
    { variant: 'h1', use: 'Rare. A marketing page title.', sample: 'Fall term' },
    { variant: 'h2', use: 'Rare.', sample: 'Fall term' },
    { variant: 'h3', use: 'A large figure.', sample: '38.5 hours' },
    { variant: 'h4', use: 'A page title.', sample: 'Your submissions' },
    { variant: 'h5', use: 'A section title.', sample: 'Pending review' },
    { variant: 'h6', use: 'A dialog or card title.', sample: 'Delete this form?' },
    { variant: 'subtitle1', use: 'A row title.', sample: 'Counselor inload, spring' },
    { variant: 'subtitle2', use: 'A small heading.', sample: 'Submitted 3 days ago' },
    { variant: 'body1', use: 'Body text. The default.', sample: 'Your form was sent to the review team. You will get an email when they decide.' },
    { variant: 'body2', use: 'Dense body text: tables, menus, dialogs.', sample: 'Your form was sent to the review team. You will get an email when they decide.' },
    { variant: 'button', use: 'Button labels.', sample: 'Save draft' },
    { variant: 'caption', use: 'A note under a field.', sample: 'Use the email you sign in with.' },
    { variant: 'overline', use: 'A label above a group.', sample: 'Workload' },
];

const TYPES: Array<{ type: TextType; use: string }> = [
    { type: 'displayMedium', use: 'A dashboard figure.' },
    { type: 'displaySmall', use: 'A smaller figure.' },
    { type: 'headlineSmall', use: 'A page heading in the app\'s dense screens.' },
    { type: 'titleLarge', use: 'A card title.' },
    { type: 'titleMedium', use: 'A row title.' },
    { type: 'titleSmall', use: 'A group title.' },
    { type: 'bodyMedium', use: 'Dense body text.' },
    { type: 'bodySmall', use: 'Meta text.' },
    { type: 'labelLarge', use: 'A label on a control.' },
    { type: 'labelMedium', use: 'A chip.' },
    { type: 'labelSmall', use: 'A badge.' },
    { type: 'overline', use: 'A section eyebrow.' },
];

function useTypeValues(): Record<string, Record<string, string>> {
    const themeId = useThemeId();
    const [values, setValues] = React.useState<Record<string, Record<string, string>>>({});
    React.useEffect(() => {
        const cs = getComputedStyle(document.documentElement);
        const get = (n: string) => cs.getPropertyValue(n).trim();
        setValues(
            Object.fromEntries(
                VARIANTS.map(({ variant }) => [
                    variant,
                    {
                        family: get(`--ez-type-${variant}-family`),
                        weight: get(`--ez-type-${variant}-weight`),
                        size: get(`--ez-type-${variant}-size`),
                        line: get(`--ez-type-${variant}-line`),
                    },
                ]),
            ),
        );
    }, [themeId]);
    return values;
}

// Text has no button variant: Button draws its label from these tokens itself.
const BUTTON_TYPE: React.CSSProperties = {
    fontFamily: 'var(--ez-type-button-family)',
    fontWeight: 'var(--ez-type-button-weight)' as unknown as number,
    fontSize: 'var(--ez-type-button-size)',
    lineHeight: 'var(--ez-type-button-line)',
    letterSpacing: 'var(--ez-type-button-tracking)',
    textTransform: 'var(--ez-type-button-case, none)' as React.CSSProperties['textTransform'],
};

const remToPx = (v?: string) => {
    if (!v) return '';
    const m = /^([\d.]+)rem$/.exec(v);
    return m ? `${Math.round(parseFloat(m[1]) * 16 * 10) / 10}px` : v;
};

const firstFamily = (v?: string) => (v ? v.split(',')[0].replace(/['"]/g, '') : '');

const CODE = `import { Text } from '@ezinputs/ui/Text';

<Text variant="h6">Delete this form?</Text>
<Text variant="body2" tone="muted">Its submissions stay in the archive.</Text>`;

const TOKENS = `/* A class of your own in the h6 style */
.cardTitle {
    font-family: var(--ez-type-h6-family);
    font-weight: var(--ez-type-h6-weight);
    font-size: var(--ez-type-h6-size);
    line-height: var(--ez-type-h6-line);
}`;

export default function Typography() {
    const values = useTypeValues();
    return (
        <Page
            title="Typography"
            lede="One type scale per theme, read from --ez-type-<variant>-* tokens. A theme sets the face (Inter for Light and Dark, Georgia for Retro, a pixel font for Retro Game); the sizes and weights follow Material's scale."
            importLine="import { Text } from '@ezinputs/ui/Text';"
        >
            <Section title="The scale">
                <p>
                    Each variant is drawn here by the kit's <code>Text</code> component in the current theme. The column on the left shows what the tokens hold right now.
                </p>
                {VARIANTS.map(({ variant, use, sample }) => {
                    const v = values[variant] || {};
                    return (
                        <div className="d-type-row" key={variant}>
                            <div className="meta">
                                <b>{variant}</b>
                                <span>{use}</span>
                                <code>
                                    {remToPx(v.size)} / {v.line} · {v.weight}
                                </code>
                                <code>{firstFamily(v.family)}</code>
                            </div>
                            {variant === 'button' ? (
                                <span className="d-type-sample" style={BUTTON_TYPE}>
                                    {sample}
                                </span>
                            ) : (
                                <Text variant={variant} className="d-type-sample" noWrap={variant !== 'body1' && variant !== 'body2'}>
                                    {sample}
                                </Text>
                            )}
                        </div>
                    );
                })}
            </Section>

            <Section title="Using it">
                <p>
                    Reach for <code>Text</code> with a <code>variant</code>. It renders the right element for each (an <code>h1</code>–<code>h6</code>, a <code>p</code>, a{' '}
                    <code>span</code> for caption and overline); <code>as</code> changes the element without changing the look.
                </p>
                <Code code={CODE} />
                <p>Or read the tokens in your own CSS Module:</p>
                <Code code={TOKENS} />
            </Section>

            <Section title="The app's type roles">
                <p>
                    The ezinputs app also has a fixed set of roles for its dense screens, set with <code>type</code> on top of a variant. They keep the theme's face but use
                    fixed sizes, so they look the same in every theme.
                </p>
                {TYPES.map(({ type, use }) => (
                    <div className="d-type-row" key={type}>
                        <div className="meta">
                            <b>{type}</b>
                            <span>{use}</span>
                        </div>
                        <Text type={type} className="d-type-sample" noWrap>
                            Counselor inload, spring term
                        </Text>
                    </div>
                ))}
            </Section>

            <Section title="Props">
                <PropsTable
                    rows={[
                        { name: 'variant', type: "'body1' | 'body2' | 'caption' | 'subtitle1' | 'subtitle2' | 'overline' | 'h1'…'h6' | 'inherit'", default: "'body1'", description: 'The style from the type scale, and the element it renders.' },
                        { name: 'type', type: "'displayMedium' | … | 'overline'", description: 'One of the app\'s fixed type roles, laid over the variant.' },
                        { name: 'tone', type: "'default' | 'muted' | 'disabled' | 'accent' | 'danger' | 'warning' | 'success'", default: "'default'", description: 'The text colour, by meaning.' },
                        { name: 'as', type: 'element name', description: 'Render another element with the same look.' },
                        { name: 'align', type: "'left' | 'center' | 'right' | 'justify'", description: 'Text alignment.' },
                        { name: 'noWrap', type: 'boolean', default: 'false', description: 'One line, cut with an ellipsis.' },
                        { name: 'gutterBottom', type: 'boolean', default: 'false', description: 'A 0.35em margin under it.' },
                    ]}
                />
            </Section>
        </Page>
    );
}
