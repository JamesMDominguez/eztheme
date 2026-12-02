/**
 * The kit Checkbox's `indeterminate` (a select-all with some rows ticked):
 * MUI's dash box in the checked colour, over a native checkbox that keeps its
 * own `checked`.
 */
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import * as React from 'react';
import { Checkbox } from '../src/Checkbox';

const drawn = (el: HTMLElement) => el.parentElement!.querySelector('svg')!.getAttribute('data-testid');

describe('kit Checkbox indeterminate', () => {
    it('draws the dash box and marks root and input', () => {
        render(<Checkbox indeterminate checked={false} onChange={() => {}} />);
        const input = screen.getByRole('checkbox') as HTMLInputElement;
        expect(drawn(input)).toBe('IndeterminateCheckBoxIcon');
        expect(input.getAttribute('data-indeterminate')).toBe('true');
        expect(input.parentElement!.className).toContain('ez-indeterminate');
        expect(input.checked).toBe(false);
    });

    it('draws the plain boxes without it', () => {
        const { rerender } = render(<Checkbox checked={false} onChange={() => {}} />);
        const input = screen.getByRole('checkbox');
        expect(drawn(input)).toBe('CheckBoxOutlineBlankIcon');
        expect(input.hasAttribute('data-indeterminate')).toBe(false);
        rerender(<Checkbox checked onChange={() => {}} />);
        expect(drawn(input)).toBe('CheckBoxIcon');
    });

    it('still reports a click, and hands onClick to the root', () => {
        const onChange = vi.fn();
        const row = vi.fn();
        render(
            <div onClick={row}>
                <Checkbox indeterminate checked={false} onChange={onChange} onClick={(e) => e.stopPropagation()} />
            </div>,
        );
        fireEvent.click(screen.getByRole('checkbox'));
        expect(onChange).toHaveBeenCalledTimes(1);
        expect(row).not.toHaveBeenCalled();
    });
});
