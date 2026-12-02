/**
 * The kit's Autocomplete and its keyboard (README, "Rules": each
 * menu, list and combobox ships with a keyboard test).
 *
 * Driven the way a person drives it: the combobox's ARIA, ArrowDown / ArrowUp
 * (opening, moving, wrapping), Home / End, typing to filter, Enter, Escape,
 * Backspace taking the last tag off, a freeSolo entry, the clear and open
 * buttons. What it draws is proven against MUI in a browser by
 * scripts/parity/kit-compare.mjs; this is the behaviour.
 */
import { describe, it, expect, vi } from 'vitest';
import * as React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { Autocomplete } from '@ezinputs/ui/Autocomplete';
import { TextField } from '@ezinputs/ui/TextField';

const OPTIONS = ['Housing', 'Financial aid', 'Advising', 'Library'];
const key = (target: Element, k: string) => fireEvent.keyDown(target, { key: k });
const type = (input: HTMLElement, text: string) => fireEvent.change(input, { target: { value: text } });

function Field(props: Record<string, any>) {
    return (
        <Autocomplete
            options={OPTIONS}
            renderInput={(params) => <TextField {...params} placeholder="Choose" inputProps={{ ...params.inputProps, 'aria-label': 'Topic' }} />}
            {...props}
        />
    );
}
const combo = () => screen.getByRole('combobox') as HTMLInputElement;
const options = () => screen.queryAllByRole('option');
const active = () => {
    const id = combo().getAttribute('aria-activedescendant');
    return id ? document.getElementById(id)?.textContent : null;
};

describe('Autocomplete: ARIA', () => {
    it('is a combobox, closed, with no active descendant', () => {
        render(<Field />);
        expect(combo().getAttribute('aria-expanded')).toBe('false');
        expect(combo().getAttribute('aria-autocomplete')).toBe('list');
        expect(combo().getAttribute('aria-activedescendant')).toBeNull();
        expect(screen.queryByRole('listbox')).toBeNull();
    });

    it('opens a listbox of options, controlled by the combobox, and names the highlighted one', () => {
        render(<Field />);
        key(combo(), 'ArrowDown');
        const listbox = screen.getByRole('listbox');
        expect(combo().getAttribute('aria-expanded')).toBe('true');
        expect(combo().getAttribute('aria-controls')).toBe(listbox.id);
        expect(options().map((o) => o.textContent)).toEqual(OPTIONS);
        expect(options().every((o) => o.getAttribute('aria-selected') === 'false')).toBe(true);
        key(combo(), 'ArrowDown');
        const highlighted = options()[0];
        expect(combo().getAttribute('aria-activedescendant')).toBe(highlighted.id);
        expect(highlighted.hasAttribute('data-focused')).toBe(true);
        expect(highlighted.hasAttribute('data-focus-visible')).toBe(true);
    });

    it('marks the chosen option aria-selected and keeps focus in the input', () => {
        render(<Field value="Advising" onChange={() => undefined} />);
        act(() => combo().focus());
        key(combo(), 'ArrowDown');
        expect(options().filter((o) => o.getAttribute('aria-selected') === 'true').map((o) => o.textContent)).toEqual(['Advising']);
        expect(document.activeElement).toBe(combo());
    });
});

describe('Autocomplete: focus', () => {
    it('draws the field focused while the input has focus, and not after', () => {
        render(<Field />);
        const field = () => document.querySelector('.ez-input') as HTMLElement;
        expect(field().classList.contains('ez-focused')).toBe(false);
        act(() => combo().focus());
        expect(field().classList.contains('ez-focused')).toBe(true);
        expect(document.querySelector('.ez-autocomplete-focused')).toBeTruthy();
        act(() => combo().blur());
        expect(field().classList.contains('ez-focused')).toBe(false);
    });
});

describe('Autocomplete: keyboard', () => {
    it('ArrowDown opens, then moves down; ArrowUp moves up and wraps past the top', () => {
        render(<Field />);
        key(combo(), 'ArrowDown');
        expect(active()).toBeNull();
        key(combo(), 'ArrowDown');
        expect(active()).toBe('Housing');
        key(combo(), 'ArrowDown');
        expect(active()).toBe('Financial aid');
        key(combo(), 'ArrowUp');
        expect(active()).toBe('Housing');
        key(combo(), 'ArrowUp');
        expect(active()).toBe('Library');
        key(combo(), 'ArrowDown');
        expect(active()).toBe('Housing');
    });

    it('ArrowUp on a closed field opens it', () => {
        render(<Field />);
        key(combo(), 'ArrowUp');
        expect(screen.getByRole('listbox')).toBeTruthy();
    });

    it('Home and End jump to the first and last option', () => {
        render(<Field />);
        key(combo(), 'ArrowDown');
        key(combo(), 'End');
        expect(active()).toBe('Library');
        key(combo(), 'Home');
        expect(active()).toBe('Housing');
    });

    it('typing filters the options and opens the list', () => {
        render(<Field />);
        type(combo(), 'a');
        expect(options().map((o) => o.textContent)).toEqual(['Financial aid', 'Advising', 'Library']);
        type(combo(), 'adv');
        expect(options().map((o) => o.textContent)).toEqual(['Advising']);
        type(combo(), 'zzz');
        expect(options()).toHaveLength(0);
        expect(screen.getByText('No options')).toBeTruthy();
    });

    it('Enter chooses the highlighted option: onChange, its label in the input, list closed', () => {
        const onChange = vi.fn<(...args: any[]) => void>();
        render(<Field onChange={onChange} />);
        key(combo(), 'ArrowDown');
        key(combo(), 'ArrowDown');
        key(combo(), 'ArrowDown');
        key(combo(), 'Enter');
        expect(onChange).toHaveBeenCalledTimes(1);
        expect(onChange.mock.calls[0][1]).toBe('Financial aid');
        expect(onChange.mock.calls[0][2]).toBe('selectOption');
        expect(combo().value).toBe('Financial aid');
        expect(screen.queryByRole('listbox')).toBeNull();
    });

    it('Enter with nothing highlighted chooses nothing', () => {
        const onChange = vi.fn();
        render(<Field onChange={onChange} />);
        key(combo(), 'ArrowDown');
        key(combo(), 'Enter');
        expect(onChange).not.toHaveBeenCalled();
    });

    it('Escape closes the list, and does not reach a parent that closes on it', () => {
        const parent = vi.fn<(...args: any[]) => void>();
        render(<div onKeyDown={parent}><Field /></div>);
        key(combo(), 'ArrowDown');
        parent.mockClear();
        key(combo(), 'Escape');
        expect(screen.queryByRole('listbox')).toBeNull();
        expect(parent).not.toHaveBeenCalled();
    });

    it('Escape on a closed field clears it when clearOnEscape', () => {
        const onChange = vi.fn<(...args: any[]) => void>();
        render(<Field clearOnEscape onChange={onChange} />);
        key(combo(), 'ArrowDown');
        key(combo(), 'ArrowDown');
        key(combo(), 'Enter');
        expect(combo().value).toBe('Housing');
        key(combo(), 'Escape');
        expect(combo().value).toBe('');
        expect(onChange.mock.calls[onChange.mock.calls.length - 1][1]).toBeNull();
        expect(onChange.mock.calls[onChange.mock.calls.length - 1][2]).toBe('clear');
    });

    it('a click on an option chooses it', () => {
        const onChange = vi.fn<(...args: any[]) => void>();
        render(<Field onChange={onChange} />);
        key(combo(), 'ArrowDown');
        fireEvent.click(screen.getByRole('option', { name: 'Library' }));
        expect(onChange.mock.calls[0][1]).toBe('Library');
        expect(combo().value).toBe('Library');
    });

    it('the open button toggles the list, and the clear button empties a chosen value', () => {
        const onChange = vi.fn<(...args: any[]) => void>();
        render(<Field onChange={onChange} />);
        fireEvent.click(screen.getByRole('button', { name: 'Open' }));
        expect(screen.getByRole('listbox')).toBeTruthy();
        fireEvent.click(screen.getByRole('button', { name: 'Close' }));
        expect(screen.queryByRole('listbox')).toBeNull();
        key(combo(), 'ArrowDown');
        key(combo(), 'ArrowDown');
        key(combo(), 'Enter');
        fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
        expect(combo().value).toBe('');
        expect(onChange.mock.calls[onChange.mock.calls.length - 1][1]).toBeNull();
    });
});

describe('Autocomplete: multiple', () => {
    function Tags({ onChange }: { onChange?: (value: string[]) => void }) {
        const [value, setValue] = React.useState<string[]>(['Housing', 'Library']);
        return <Field multiple value={value} onChange={(_e: unknown, next: string[]) => { setValue(next); onChange?.(next); }} />;
    }

    it('shows the value as tags', () => {
        render(<Tags />);
        expect(document.querySelectorAll('.ez-autocomplete-tag')).toHaveLength(2);
        expect(screen.getByText('Library')).toBeTruthy();
    });

    it('Backspace in the empty input removes the last tag', () => {
        const onChange = vi.fn<(value: string[]) => void>();
        render(<Tags onChange={onChange} />);
        act(() => combo().focus());
        key(combo(), 'Backspace');
        expect(onChange).toHaveBeenLastCalledWith(['Housing']);
        expect(document.querySelectorAll('.ez-autocomplete-tag')).toHaveLength(1);
        key(combo(), 'Backspace');
        expect(onChange).toHaveBeenLastCalledWith([]);
    });

    it('Backspace with text in the input leaves the tags', () => {
        const onChange = vi.fn();
        render(<Tags onChange={onChange} />);
        type(combo(), 'ad');
        key(combo(), 'Backspace');
        expect(onChange).not.toHaveBeenCalled();
    });

    it('choosing an option adds a tag and keeps the input empty; choosing a chosen one removes it', () => {
        const onChange = vi.fn<(value: string[]) => void>();
        render(<Tags onChange={onChange} />);
        key(combo(), 'ArrowDown');
        fireEvent.click(screen.getByRole('option', { name: 'Advising' }));
        expect(onChange).toHaveBeenLastCalledWith(['Housing', 'Library', 'Advising']);
        expect(combo().value).toBe('');
        key(combo(), 'ArrowDown');
        fireEvent.click(screen.getByRole('option', { name: 'Housing' }));
        expect(onChange).toHaveBeenLastCalledWith(['Library', 'Advising']);
    });

    it('a tag delete icon removes it', () => {
        const onChange = vi.fn<(value: string[]) => void>();
        render(<Tags onChange={onChange} />);
        fireEvent.click(document.querySelector('.ez-autocomplete-tag .ez-chip-delete-icon') as Element);
        expect(onChange).toHaveBeenLastCalledWith(['Library']);
    });
});

describe('Autocomplete: freeSolo', () => {
    it('Enter with typed text that is no option creates it', () => {
        const onChange = vi.fn<(...args: any[]) => void>();
        render(<Field freeSolo onChange={onChange} />);
        type(combo(), 'Inload');
        key(combo(), 'Enter');
        expect(onChange.mock.calls[0][1]).toBe('Inload');
        expect(onChange.mock.calls[0][2]).toBe('createOption');
    });

    it('has no open button unless forcePopupIcon, and no list when nothing matches', () => {
        const { unmount } = render(<Field freeSolo />);
        expect(screen.queryByRole('button', { name: 'Open' })).toBeNull();
        unmount();
        render(<Field freeSolo forcePopupIcon />);
        expect(screen.getByRole('button', { name: 'Open' })).toBeTruthy();
        type(combo(), 'zzz');
        expect(screen.queryByText('No options')).toBeNull();
        expect(document.querySelector('.ez-autocomplete-paper')).toBeNull();
    });

    it('reports typing through onInputChange with a reason', () => {
        const onInputChange = vi.fn();
        render(<Field freeSolo onInputChange={onInputChange} />);
        type(combo(), 'x');
        expect(onInputChange).toHaveBeenCalledWith(expect.anything(), 'x', 'input');
    });
});
