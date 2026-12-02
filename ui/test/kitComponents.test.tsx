/**
 * The kit's controls: the element each renders, its stable `ez-*` classes
 * (what globals.css and the theme rules target), and the behaviour MUI's had.
 * The look is proven against MUI per theme by scripts/parity/kit-compare.mjs.
 */
import { describe, it, expect } from 'vitest';
import * as React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { Text, TEXT_ELEMENT } from '@ezinputs/ui/Text';
import { Button } from '@ezinputs/ui/Button';
import { IconButton } from '@ezinputs/ui/IconButton';
import { Chip } from '@ezinputs/ui/Chip';
import { TextField } from '@ezinputs/ui/TextField';
import { stack } from '@ezinputs/ui/layout';
import AddIcon from '@ezinputs/ui/icons/Add';

describe('Text', () => {
    it('renders the element Typography chose for each variant, and `as` overrides it', () => {
        const { container } = render(
            <>
                {(Object.keys(TEXT_ELEMENT) as Array<keyof typeof TEXT_ELEMENT>).map((v) => <Text key={v} variant={v}>{v}</Text>)}
                <Text variant="caption" as="div">div caption</Text>
            </>,
        );
        expect(container.querySelector('.ez-text-body1')?.tagName).toBe('P');
        expect(container.querySelector('.ez-text-subtitle2')?.tagName).toBe('H6');
        expect(container.querySelector('.ez-text-caption')?.tagName).toBe('SPAN');
        expect(container.querySelector('.ez-text-h3')?.tagName).toBe('H3');
        expect(screen.getByText('div caption').tagName).toBe('DIV');
    });

    it('defaults to body1 in a <p>, as Typography does, and passes ARIA through', () => {
        render(<Text role="alert">Saved</Text>);
        const el = screen.getByRole('alert');
        expect(el.tagName).toBe('P');
        expect(el.className).toContain('ez-text');
        expect(el.className).toContain('ez-text-body1');
    });
});

describe('Button and IconButton', () => {
    it('are native buttons of type button with their ez classes, or links with href', () => {
        render(
            <>
                <Button variant="contained">Save</Button>
                <Button href="/share/login">Sign in</Button>
                <IconButton aria-label="Close"><AddIcon /></IconButton>
            </>,
        );
        const save = screen.getByText('Save');
        expect(save.tagName).toBe('BUTTON');
        expect(save.getAttribute('type')).toBe('button');
        expect(save.className).toMatch(/\bez-button\b/);
        expect(save.className).toMatch(/\bez-button-contained\b/);
        expect(save.className).toMatch(/\bez-button-base\b/);
        const link = screen.getByText('Sign in');
        expect(link.tagName).toBe('A');
        expect(link.getAttribute('href')).toBe('/share/login');
        expect(screen.getByLabelText('Close').className).toMatch(/\bez-icon-button\b/);
    });

    it('wraps icons in their slots and draws the ripple span once mounted, not when disabled', () => {
        render(<><Button startIcon={<AddIcon />} endIcon={<AddIcon />}>Add</Button><Button disabled>Off</Button></>);
        const add = screen.getByText('Add').closest('button') as HTMLElement;
        expect(add.querySelector('.ez-button-start-icon svg')).toBeTruthy();
        expect(add.querySelector('.ez-button-end-icon svg')).toBeTruthy();
        expect(add.lastElementChild?.tagName).toBe('SPAN');
        const off = screen.getByText('Off');
        expect((off as HTMLButtonElement).disabled).toBe(true);
        expect(off.querySelector('span')).toBeNull();
    });

    it('a button rendered as a span answers Enter and Space like a button', () => {
        const clicks: string[] = [];
        render(<Button as="span" onClick={() => clicks.push('x')}>Pick</Button>);
        const el = screen.getByRole('button');
        fireEvent.keyDown(el, { key: 'Enter' });
        fireEvent.keyUp(el, { key: ' ' });
        expect(clicks).toEqual(['x', 'x']);
    });
});

describe('Chip', () => {
    it('is a plain div when static and a role=button div when clickable', () => {
        const clicks: number[] = [];
        render(<><Chip label="Planned" size="small" /><Chip label="Filter" onClick={() => clicks.push(1)} /></>);
        const planned = screen.getByText('Planned').parentElement as HTMLElement;
        expect(planned.tagName).toBe('DIV');
        expect(planned.className).toMatch(/\bez-chip\b/);
        expect(screen.getByText('Planned').className).toMatch(/\bez-chip-label\b/);
        const filter = screen.getByRole('button');
        fireEvent.click(filter);
        expect(clicks).toEqual([1]);
    });

    it('gives its icon the chip icon class and deletes on Backspace / Delete or the delete icon', () => {
        const deleted: string[] = [];
        render(<Chip label="Tag" icon={<AddIcon />} onDelete={(e) => deleted.push(e.type)} />);
        const chip = screen.getByRole('button');
        expect(chip.querySelector('.ez-chip-icon')).toBeTruthy();
        fireEvent.keyUp(chip, { key: 'Backspace' });
        fireEvent.click(chip.querySelector('.ez-chip-delete-icon') as Element);
        expect(deleted).toEqual(['keyup', 'click']);
    });
});

describe('TextField', () => {
    it('is a form control around the field, input and notched outline; the label is tied to the input', () => {
        render(<TextField label="Name" value="" onChange={() => undefined} helperText="Your full name" required />);
        const input = screen.getByLabelText(/Name/) as HTMLInputElement;
        expect(input.tagName).toBe('INPUT');
        expect(input.closest('.ez-input')?.className).toMatch(/\bez-input-outlined\b/);
        expect(input.closest('.ez-text-field')).toBeTruthy();
        expect(document.querySelector('fieldset.ez-input-outline legend')?.textContent).toBe('Name *');
        expect(input.getAttribute('aria-describedby')).toBe(screen.getByText('Your full name').id);
    });

    it('marks focus and shrinks the label while focused or filled', () => {
        const Harness = () => { const [v, setV] = React.useState(''); return <TextField label="Name" value={v} onChange={(e) => setV(e.target.value)} />; };
        render(<Harness />);
        const input = screen.getByLabelText('Name');
        const label = document.querySelector('label') as HTMLElement;
        expect(label.getAttribute('data-shrink')).toBe('false');
        fireEvent.focus(input);
        expect(input.closest('.ez-input')?.className).toMatch(/\bez-focused\b/);
        expect(label.getAttribute('data-shrink')).toBe('true');
        fireEvent.change(input, { target: { value: 'Ada' } });
        fireEvent.blur(input);
        expect(label.getAttribute('data-shrink')).toBe('true');
    });

    it('multiline is a textarea with its hidden measuring twin; standard has no outline', () => {
        render(<><TextField multiline minRows={3} value="a" onChange={() => undefined} /><TextField variant="standard" value="b" onChange={() => undefined} /></>);
        const areas = document.querySelectorAll('textarea');
        expect(areas.length).toBe(2);
        expect(areas[1].getAttribute('aria-hidden')).toBe('true');
        expect(areas[1].readOnly).toBe(true);
        const standard = screen.getByDisplayValue('b').closest('.ez-input') as HTMLElement;
        expect(standard.className).toMatch(/\bez-input-standard\b/);
        expect(standard.querySelector('fieldset')).toBeNull();
    });

    it('wraps adornments as InputAdornment did', () => {
        render(<TextField value="" onChange={() => undefined} startAdornment={<AddIcon />} endAdornment="kg" />);
        const [start, end] = Array.from(document.querySelectorAll('.ez-input-adornment'));
        expect(start.firstElementChild?.className).toBe('notranslate');
        expect(end.textContent).toBe('kg');
    });
});

describe('layout', () => {
    it('exposes the four Stack classes', () => {
        expect(Object.keys(stack).sort()).toEqual(['column', 'row', 'spacedColumn', 'spacedRow']);
    });
});

// Keep act() imported for the controlled harness above.
void act;
