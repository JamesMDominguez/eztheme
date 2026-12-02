/**
 * ControlLabel, RadioGroup, FormGroup, Fieldset (src/ControlLabel.tsx):
 * a label names its control, a RadioGroup hands its Radios the value, name and
 * onChange, and a controlled group follows its value.
 */
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import * as React from 'react';
import { ControlLabel, RadioGroup, FormGroup, Fieldset } from '../src/ControlLabel';
import { Radio } from '../src/Radio';
import { Checkbox } from '../src/Checkbox';

describe('ControlLabel', () => {
    it('names its radio by the label and lets the group choose', () => {
        const onChange = vi.fn();
        render(
            <RadioGroup defaultValue="a" onChange={onChange} name="scope">
                <ControlLabel value="a" label="Pending" control={<Radio />} />
                <ControlLabel value="b" label="Reviewed" control={<Radio />} />
            </RadioGroup>,
        );
        const a = screen.getByRole('radio', { name: 'Pending' }) as HTMLInputElement;
        const b = screen.getByRole('radio', { name: 'Reviewed' }) as HTMLInputElement;
        expect(a.checked).toBe(true);
        expect(b.name).toBe('scope');
        fireEvent.click(b);
        expect(onChange).toHaveBeenCalledWith(expect.anything(), 'b');
        expect(b.checked).toBe(true);
        expect(a.checked).toBe(false);
    });

    it('follows a controlled value', () => {
        const { rerender } = render(
            <RadioGroup value="a">
                <ControlLabel value="a" label="One" control={<Radio />} />
                <ControlLabel value="b" label="Two" control={<Radio />} />
            </RadioGroup>,
        );
        rerender(
            <RadioGroup value="b">
                <ControlLabel value="a" label="One" control={<Radio />} />
                <ControlLabel value="b" label="Two" control={<Radio />} />
            </RadioGroup>,
        );
        expect((screen.getByRole('radio', { name: 'Two' }) as HTMLInputElement).checked).toBe(true);
    });

    it('hands a disabled label to its control and keeps the control’s own checked', () => {
        const onChange = vi.fn();
        render(
            <Fieldset>
                <FormGroup>
                    <ControlLabel label="Include metadata" disabled control={<Checkbox checked onChange={onChange} />} />
                </FormGroup>
            </Fieldset>,
        );
        const box = screen.getByRole('checkbox', { name: 'Include metadata' }) as HTMLInputElement;
        expect(box.checked).toBe(true);
        expect(box.disabled).toBe(true);
    });
});
