'use client';
/**
 * OutlinedInput, TextField's default variant, with its NotchedOutline (the
 * fieldset whose legend opens a gap for the floating label). Ported from
 * @mui/material 5.18 OutlinedInput and OutlinedInput/NotchedOutline (MIT, MUI
 * team). Lean: InputBase's props plus `label` and `notched`, which TextField
 * passes. Not ported: `components`, `slots`, `inputComponent` as public
 * props. The CSS is MUI's in full.
 */
import * as React from 'react';
import { formControlState, useFormControl } from './FormControlContext';
import InputBase, { inputBaseClasses, InputBaseComponent, inputOverridesResolver, InputBaseRoot, rootOverridesResolver, type InputBaseProps } from './InputBase';
import { rootShouldForwardProp, styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';

export function getOutlinedInputUtilityClass(slot: string) {
    return generateUtilityClass('MuiOutlinedInput', slot);
}

export const outlinedInputClasses = { ...inputBaseClasses, ...generateUtilityClasses('MuiOutlinedInput', ['root', 'notchedOutline', 'input']) };

export interface OutlinedInputProps extends InputBaseProps {
    label?: React.ReactNode;
    notched?: boolean;
}

// NotchedOutline (internal in MUI too)

const NotchedOutlineFieldset = styled('fieldset', {
    name: 'MuiNotchedOutlined',
    shouldForwardProp: rootShouldForwardProp,
})({
    textAlign: 'left',
    position: 'absolute',
    bottom: 0,
    right: 0,
    top: -5,
    left: 0,
    margin: 0,
    padding: '0 8px',
    pointerEvents: 'none',
    borderRadius: 'inherit',
    borderStyle: 'solid',
    borderWidth: 1,
    overflow: 'hidden',
    minWidth: '0%',
});

const NotchedOutlineLegend = styled('legend', {
    name: 'MuiNotchedOutlined',
    shouldForwardProp: rootShouldForwardProp,
})(({ ownerState, theme }: any) => ({
    float: 'unset', // Fix conflict with bootstrap
    width: 'auto', // Fix conflict with bootstrap
    overflow: 'hidden',
    ...(!ownerState.withLabel && {
        padding: 0,
        lineHeight: '11px', // sync with `height` in `legend` styles
        transition: theme.transitions.create('width', { duration: 150, easing: theme.transitions.easing.easeOut }),
    }),
    ...(ownerState.withLabel && {
        display: 'block', // Fix conflict with normalize.css and sanitize.css
        padding: 0,
        height: 11, // sync with `lineHeight` in `legend` styles
        fontSize: '0.75em',
        visibility: 'hidden',
        maxWidth: 0.01,
        transition: theme.transitions.create('max-width', { duration: 50, easing: theme.transitions.easing.easeOut }),
        whiteSpace: 'nowrap',
        '& > span': {
            paddingLeft: 5,
            paddingRight: 5,
            display: 'inline-block',
            opacity: 0,
            visibility: 'visible',
        },
        ...(ownerState.notched && {
            maxWidth: '100%',
            transition: theme.transitions.create('max-width', { duration: 100, easing: theme.transitions.easing.easeOut, delay: 50 }),
        }),
    }),
}));

function NotchedOutline(props: { className?: string; label?: React.ReactNode; notched: boolean; ownerState?: any; [prop: string]: any }) {
    const { children: _children, classes: _classes, className, label, notched, ...other } = props;
    const withLabel = label != null && label !== '';
    const ownerState = { ...props, notched, withLabel };
    return (
        <NotchedOutlineFieldset aria-hidden className={className} ownerState={ownerState} {...other}>
            <NotchedOutlineLegend ownerState={ownerState}>
                {withLabel ? (
                    <span>{label}</span>
                ) : (
                    // notranslate: Google Translate mishandles the zero-width space.
                    <span className="notranslate">{'​'}</span>
                )}
            </NotchedOutlineLegend>
        </NotchedOutlineFieldset>
    );
}

// OutlinedInput

const useUtilityClasses = (ownerState: any) => {
    const { classes } = ownerState;
    const slots = { root: ['root'], notchedOutline: ['notchedOutline'], input: ['input'] };
    const composedClasses = composeClasses(slots, getOutlinedInputUtilityClass, classes);
    return { ...classes, ...composedClasses };
};

const OutlinedInputRoot = styled(InputBaseRoot, {
    shouldForwardProp: (prop: string) => rootShouldForwardProp(prop) || prop === 'classes',
    name: 'MuiOutlinedInput',
    slot: 'Root',
    overridesResolver: rootOverridesResolver,
})(({ theme, ownerState }: any) => {
    const borderColor = theme.palette.mode === 'light' ? 'rgba(0, 0, 0, 0.23)' : 'rgba(255, 255, 255, 0.23)';
    return {
        position: 'relative',
        borderRadius: (theme.vars || theme).shape.borderRadius,
        [`&:hover .${outlinedInputClasses.notchedOutline}`]: { borderColor: (theme.vars || theme).palette.text.primary },
        // Reset on touch devices, it doesn't add specificity
        '@media (hover: none)': {
            [`&:hover .${outlinedInputClasses.notchedOutline}`]: {
                borderColor: theme.vars ? `rgba(${theme.vars.palette.common.onBackgroundChannel} / 0.23)` : borderColor,
            },
        },
        [`&.${outlinedInputClasses.focused} .${outlinedInputClasses.notchedOutline}`]: {
            borderColor: (theme.vars || theme).palette[ownerState.color].main,
            borderWidth: 2,
        },
        [`&.${outlinedInputClasses.error} .${outlinedInputClasses.notchedOutline}`]: { borderColor: (theme.vars || theme).palette.error.main },
        [`&.${outlinedInputClasses.disabled} .${outlinedInputClasses.notchedOutline}`]: { borderColor: (theme.vars || theme).palette.action.disabled },
        ...(ownerState.startAdornment && { paddingLeft: 14 }),
        ...(ownerState.endAdornment && { paddingRight: 14 }),
        ...(ownerState.multiline && {
            padding: '16.5px 14px',
            ...(ownerState.size === 'small' && { padding: '8.5px 14px' }),
        }),
    };
});

const NotchedOutlineRoot = styled(NotchedOutline, {
    name: 'MuiOutlinedInput',
    slot: 'NotchedOutline',
    overridesResolver: (_props: any, styles: any) => styles.notchedOutline,
})(({ theme }: any) => {
    const borderColor = theme.palette.mode === 'light' ? 'rgba(0, 0, 0, 0.23)' : 'rgba(255, 255, 255, 0.23)';
    return { borderColor: theme.vars ? `rgba(${theme.vars.palette.common.onBackgroundChannel} / 0.23)` : borderColor };
});

const OutlinedInputInput = styled(InputBaseComponent, {
    name: 'MuiOutlinedInput',
    slot: 'Input',
    overridesResolver: inputOverridesResolver,
})(({ theme, ownerState }: any) => ({
    padding: '16.5px 14px',
    ...(!theme.vars && {
        '&:-webkit-autofill': {
            WebkitBoxShadow: theme.palette.mode === 'light' ? null : '0 0 0 100px #266798 inset',
            WebkitTextFillColor: theme.palette.mode === 'light' ? null : '#fff',
            caretColor: theme.palette.mode === 'light' ? null : '#fff',
            borderRadius: 'inherit',
        },
    }),
    ...(theme.vars && {
        '&:-webkit-autofill': { borderRadius: 'inherit' },
        [theme.getColorSchemeSelector('dark')]: {
            '&:-webkit-autofill': { WebkitBoxShadow: '0 0 0 100px #266798 inset', WebkitTextFillColor: '#fff', caretColor: '#fff' },
        },
    }),
    ...(ownerState.size === 'small' && { padding: '8.5px 14px' }),
    ...(ownerState.multiline && { padding: 0 }),
    ...(ownerState.startAdornment && { paddingLeft: 0 }),
    ...(ownerState.endAdornment && { paddingRight: 0 }),
}));

const OutlinedInput = React.forwardRef<HTMLDivElement, OutlinedInputProps>(function OutlinedInput(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiOutlinedInput' });
    const { fullWidth = false, label, multiline = false, notched, type = 'text', ...other } = props;
    const classes = useUtilityClasses(props);
    const muiFormControl = useFormControl();
    const fcs = formControlState({ props, muiFormControl, states: ['color', 'disabled', 'error', 'focused', 'hiddenLabel', 'size', 'required'] });
    const ownerState = {
        ...props,
        color: fcs.color || 'primary',
        disabled: fcs.disabled,
        error: fcs.error,
        focused: fcs.focused,
        formControl: muiFormControl,
        fullWidth,
        hiddenLabel: fcs.hiddenLabel,
        multiline,
        size: fcs.size,
        type,
    };
    return (
        <InputBase
            slots={{ root: OutlinedInputRoot, input: OutlinedInputInput }}
            renderSuffix={(state) => (
                <NotchedOutlineRoot
                    ownerState={ownerState}
                    className={classes.notchedOutline}
                    label={label != null && label !== '' && fcs.required ? <React.Fragment>{label}{' '}{'*'}</React.Fragment> : label}
                    notched={typeof notched !== 'undefined' ? notched : Boolean(state.startAdornment || state.filled || state.focused)}
                />
            )}
            fullWidth={fullWidth}
            inputComponent="input"
            multiline={multiline}
            ref={ref}
            type={type}
            {...other}
            classes={{ ...classes, notchedOutline: null }}
        />
    );
}) as React.ForwardRefExoticComponent<OutlinedInputProps & React.RefAttributes<HTMLDivElement>> & { muiName: string };

OutlinedInput.muiName = 'Input';

export default OutlinedInput;
