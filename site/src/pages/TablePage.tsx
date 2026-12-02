import * as React from 'react';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@ezinputs/ui/Table';
import { Chip } from '@ezinputs/ui/Chip';
import { Page, Section, Example, Playground, ThemeStrip, DoDont, PropsTable, ClassTable } from '../docs/blocks';

const ROWS = [
    { name: 'Ana Reyes', form: 'Inload Fall 2026', hours: 17.5, status: 'Approved' },
    { name: 'Jordan Diaz', form: 'Comptime', hours: 4, status: 'Pending' },
    { name: 'Mina Kato', form: 'Inload Fall 2026', hours: 16, status: 'Returned' },
];

const STATUS: Record<string, 'success' | 'warning' | 'info'> = { Approved: 'success', Pending: 'info', Returned: 'warning' };

function Submissions({ size = 'medium', outlined = true }: { size?: 'small' | 'medium'; outlined?: boolean }) {
    return (
        <TableContainer paper={outlined ? 'outlined' : undefined} style={{ width: '100%' }}>
            <Table size={size} aria-label="Submissions">
                <TableHead>
                    <TableRow>
                        <TableCell>Name</TableCell>
                        <TableCell>Form</TableCell>
                        <TableCell align="right">Hours</TableCell>
                        <TableCell>Status</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {ROWS.map((r) => (
                        <TableRow key={r.name}>
                            <TableCell>{r.name}</TableCell>
                            <TableCell>{r.form}</TableCell>
                            <TableCell align="right">{r.hours}</TableCell>
                            <TableCell>
                                <Chip label={r.status} color={STATUS[r.status]} size="small" />
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    );
}

export default function TablePage() {
    return (
        <Page
            title="Table"
            lede="A table lays out records in rows and the same fields in columns, so people can compare down a column. The parts are the HTML table elements with the kit's spacing, rules and head style."
            importLine="import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@ezinputs/ui/Table';"
        >
            <Section title="Try it">
                <Playground
                    knobs={[
                        { name: 'size', kind: 'enum', options: ['medium', 'small'], initial: 'medium' },
                        { name: 'outlined', kind: 'bool', initial: true },
                    ]}
                    render={(v) => <Submissions size={v.size as 'medium'} outlined={v.outlined as boolean} />}
                    code={(v) => `<TableContainer${v.outlined ? ' paper="outlined"' : ''}>
    <Table${v.size !== 'medium' ? ` size="${v.size}"` : ''} aria-label="Submissions">
        <TableHead>
            <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Form</TableCell>
                <TableCell align="right">Hours</TableCell>
                <TableCell>Status</TableCell>
            </TableRow>
        </TableHead>
        <TableBody>
            {rows.map((r) => (
                <TableRow key={r.id}>
                    <TableCell>{r.name}</TableCell>
                    <TableCell>{r.form}</TableCell>
                    <TableCell align="right">{r.hours}</TableCell>
                    <TableCell><Chip label={r.status} size="small" /></TableCell>
                </TableRow>
            ))}
        </TableBody>
    </Table>
</TableContainer>`}
                />
            </Section>

            <Section title="The parts">
                <ul>
                    <li>
                        <code>TableContainer</code>: a div that scrolls sideways when the table is wider than the page. <code>paper="outlined"</code> draws it as a flat
                        outlined surface.
                    </li>
                    <li>
                        <code>Table</code>: the <code>table</code>. <code>size="small"</code> tightens the cell padding for dense data.
                    </li>
                    <li>
                        <code>TableHead</code>, <code>TableBody</code>, <code>TableRow</code>: <code>thead</code>, <code>tbody</code>, <code>tr</code>.
                    </li>
                    <li>
                        <code>TableCell</code>: a <code>th scope="col"</code> inside a <code>TableHead</code>, a <code>td</code> anywhere else. <code>align</code> sets
                        its text alignment.
                    </li>
                </ul>
            </Section>

            <Section title="Numbers">
                <p>
                    Right-align numbers, and their heading with them, so the units line up. The kit sets digits in the body font, so give a numbers column{' '}
                    <code>font-variant-numeric: tabular-nums</code> if the digits should line up exactly.
                </p>
                <Example
                    code={`<TableCell align="right">Hours</TableCell>
…
<TableCell align="right" style={{ fontVariantNumeric: 'tabular-nums' }}>17.5</TableCell>`}
                >
                    <TableContainer paper="outlined" style={{ width: 280 }}>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>Week</TableCell>
                                    <TableCell align="right">Hours</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {[
                                    ['Week 1', '17.5'],
                                    ['Week 2', '8'],
                                    ['Week 3', '112.25'],
                                ].map(([w, h]) => (
                                    <TableRow key={w}>
                                        <TableCell>{w}</TableCell>
                                        <TableCell align="right" style={{ fontVariantNumeric: 'tabular-nums' }}>
                                            {h}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Example>
            </Section>

            <Section title="In each theme">
                <ThemeStrip>
                    <TableContainer paper="outlined" style={{ width: '100%' }}>
                        <Table size="small">
                            <TableHead>
                                <TableRow>
                                    <TableCell>Name</TableCell>
                                    <TableCell align="right">Hours</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {ROWS.slice(0, 2).map((r) => (
                                    <TableRow key={r.name}>
                                        <TableCell>{r.name}</TableCell>
                                        <TableCell align="right">{r.hours}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </ThemeStrip>
            </Section>

            <Section title="Usage">
                <DoDont
                    items={[
                        {
                            kind: 'do',
                            text: 'Name the table with aria-label or a caption, so a screen reader can tell tables apart.',
                            node: <code>{'<Table aria-label="Submissions">'}</code>,
                        },
                        {
                            kind: 'dont',
                            text: 'Use a table to lay out a page. A table is for data; use CSS grid for layout.',
                            node: <code>{'<Table><TableRow><TableCell><Sidebar />…'}</code>,
                        },
                    ]}
                />
            </Section>

            <Section title="Props">
                <PropsTable
                    rows={[
                        { name: 'Table size', type: "'small' | 'medium'", default: "'medium'", description: 'Cell padding: 6px 16px or 16px.' },
                        { name: 'TableCell align', type: "'inherit' | 'left' | 'center' | 'right' | 'justify'", default: "'inherit'", description: 'Text alignment.' },
                        { name: 'TableContainer paper', type: "'outlined'", description: 'Draws the container as a flat outlined surface.' },
                        { name: 'className, style', type: 'string, CSSProperties', description: 'On each part, with any attribute of its element.' },
                    ]}
                />
                <p className="d-muted" style={{ marginTop: 12 }}>
                    The rule between rows is <code>--ez-table-rule</code>.
                </p>
            </Section>

            <Section title="Classes">
                <ClassTable
                    rows={[
                        ['ez-table-container', 'The scroll box.'],
                        ['ez-table', 'The table.'],
                        ['ez-table-head, ez-table-body, ez-table-row', 'thead, tbody, tr.'],
                        ['ez-table-cell', 'A cell; ez-table-cell-head in the head.'],
                    ]}
                />
            </Section>
        </Page>
    );
}
