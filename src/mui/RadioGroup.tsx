'use client';
/**
 * RadioGroup and useRadioGroup. Ported from @mui/material 5.18 RadioGroup
 * (MIT, MUI team): a FormGroup with role="radiogroup" that gives its Radios
 * a shared name, the selected value and the change handler. Lean: `value`,
 * `onChange`, `name`, `defaultValue`, `row`, `sx`. Not ported: the private
 * `actions` handle.
 */
import * as React from 'react';
import FormGroup from './FormGroup';
import { clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import { useControlled, useForkRef, useId } from './utils';
import type { SxProps } from './types';

export function getRadioGroupUtilityClass(slot: string) {
    return generateUtilityClass('MuiRadioGroup', slot);
}

export const radioGroupClasses = generateUtilityClasses('MuiRadioGroup', ['root', 'row', 'error']);

export interface RadioGroupContextValue {
    name: string | undefined;
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    value: any;
}

const RadioGroupContext = React.createContext<RadioGroupContextValue | undefined>(undefined);
if (process.env.NODE_ENV !== 'production') RadioGroupContext.displayName = 'RadioGroupContext';

export function useRadioGroup(): RadioGroupContextValue | undefined {
    return React.useContext(RadioGroupContext);
}

export interface RadioGroupProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
    value?: any;
    defaultValue?: any;
    onChange?: (event: React.ChangeEvent<HTMLInputElement>, value: string) => void;
    name?: string;
    row?: boolean;
    classes?: Record<string, string>;
    sx?: SxProps;
}

const useUtilityClasses = (props: any) => {
    const { classes, row, error } = props;
    return composeClasses({ root: ['root', row && 'row', error && 'error'] }, getRadioGroupUtilityClass, classes);
};

const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(function RadioGroup(props, ref) {
    const { children, className, defaultValue, name: nameProp, onChange, value: valueProp, ...other } = props;
    const rootRef = React.useRef<HTMLDivElement | null>(null);
    const classes = useUtilityClasses(props);
    const [value, setValueState] = useControlled({ controlled: valueProp, default: defaultValue, name: 'RadioGroup' });
    const handleRef = useForkRef(ref, rootRef);
    const name = useId(nameProp);
    const contextValue = React.useMemo(() => ({
        name,
        onChange(event: React.ChangeEvent<HTMLInputElement>) {
            setValueState(event.target.value);
            if (onChange) onChange(event, event.target.value);
        },
        value,
    }), [name, onChange, setValueState, value]);
    return (
        <RadioGroupContext.Provider value={contextValue}>
            <FormGroup role="radiogroup" ref={handleRef} className={clsx(classes.root, className)} {...other}>
                {children}
            </FormGroup>
        </RadioGroupContext.Provider>
    );
});

export default RadioGroup;
