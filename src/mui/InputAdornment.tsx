'use client';
/**
 * InputAdornment. Ported from @mui/material 5.18 InputAdornment (MIT, MUI
 * team): the icon or text at the start or end of an input. A string child
 * is drawn as secondary Typography; a start adornment carries a zero-width
 * space. Lean: `position` and `sx`. Not ported: `component`,
 * `disablePointerEvents`, `disableTypography`, an explicit `variant` (it
 * comes from the FormControl). The CSS is MUI's in full.
 */
import * as React from 'react';
import FormControlContext, { useFormControl } from './FormControlContext';
import { styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { capitalize, clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import Typography from './Typography';
import type { SxProps } from './types';

export function getInputAdornmentUtilityClass(slot: string) {
    return generateUtilityClass('MuiInputAdornment', slot);
}

export const inputAdornmentClasses = generateUtilityClasses('MuiInputAdornment', [
    'root', 'filled', 'standard', 'outlined', 'positionStart', 'positionEnd', 'disablePointerEvents', 'hiddenLabel', 'sizeSmall',
]);

export interface InputAdornmentProps extends React.HTMLAttributes<HTMLDivElement> {
    position: 'start' | 'end';
    classes?: Record<string, string>;
    sx?: SxProps;
}

const overridesResolver = (props: any, styles: any) => {
    const { ownerState } = props;
    return [
        styles.root,
        styles[`position${capitalize(ownerState.position)}`],
        ownerState.disablePointerEvents === true && styles.disablePointerEvents,
        styles[ownerState.variant],
    ];
};

const useUtilityClasses = (ownerState: any) => {
    const { classes, disablePointerEvents, hiddenLabel, position, size, variant } = ownerState;
    const slots = {
        root: ['root', disablePointerEvents && 'disablePointerEvents', position && `position${capitalize(position)}`, variant, hiddenLabel && 'hiddenLabel', size && `size${capitalize(size)}`],
    };
    return composeClasses(slots, getInputAdornmentUtilityClass, classes);
};

const InputAdornmentRoot = styled('div', {
    name: 'MuiInputAdornment',
    slot: 'Root',
    overridesResolver,
})(({ theme, ownerState }: any) => ({
    display: 'flex',
    height: '0.01em', // Fix IE11 flexbox alignment. To remove at some point.
    maxHeight: '2em',
    alignItems: 'center',
    whiteSpace: 'nowrap',
    color: (theme.vars || theme).palette.action.active,
    ...(ownerState.variant === 'filled' && {
        [`&.${inputAdornmentClasses.positionStart}&:not(.${inputAdornmentClasses.hiddenLabel})`]: { marginTop: 16 },
    }),
    ...(ownerState.position === 'start' && { marginRight: 8 }),
    ...(ownerState.position === 'end' && { marginLeft: 8 }),
    ...(ownerState.disablePointerEvents === true && { pointerEvents: 'none' }),
}));

const InputAdornment = React.forwardRef<HTMLDivElement, InputAdornmentProps>(function InputAdornment(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiInputAdornment' });
    const { children, className, position, ...other } = props;
    const component = 'div';
    const disablePointerEvents = false;
    const muiFormControl: Record<string, any> = useFormControl() || {};
    const variant = muiFormControl ? muiFormControl.variant : undefined;
    const ownerState = { ...props, hiddenLabel: muiFormControl.hiddenLabel, size: muiFormControl.size, disablePointerEvents, position, variant };
    const classes = useUtilityClasses(ownerState);
    return (
        <FormControlContext.Provider value={null}>
            <InputAdornmentRoot as={component} ownerState={ownerState} className={clsx(classes.root, className)} ref={ref} {...other}>
                {typeof children === 'string' ? (
                    <Typography color="text.secondary">{children}</Typography>
                ) : (
                    <React.Fragment>
                        {position === 'start' ? (
                            // notranslate: Google Translate mishandles the zero-width space.
                            <span className="notranslate">{'​'}</span>
                        ) : null}
                        {children}
                    </React.Fragment>
                )}
            </InputAdornmentRoot>
        </FormControlContext.Provider>
    );
});

export default InputAdornment;
