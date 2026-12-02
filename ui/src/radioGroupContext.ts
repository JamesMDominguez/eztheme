'use client';
import * as React from 'react';

/** What a RadioGroup hands the Radios inside it (MUI's RadioGroupContext). */
export interface RadioGroupContextValue {
    name: string | undefined;
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    value: unknown;
}

export const RadioGroupContext = React.createContext<RadioGroupContextValue | undefined>(undefined);

export function useRadioGroup(): RadioGroupContextValue | undefined {
    return React.useContext(RadioGroupContext);
}
