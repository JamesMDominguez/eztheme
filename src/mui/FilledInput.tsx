'use client';
/**
 * FilledInput, TextField's filled variant. Ported from @mui/material 5.18
 * FilledInput (MIT, MUI team). The app doesn't draw a filled field today; it
 * is here so TextField's variant table is whole. Lean: InputBase's props plus
 * `disableUnderline` and `hiddenLabel`. Not ported: `components`/
 * `componentsProps`, `slots`/`slotProps`, `inputComponent`. The CSS is
 * MUI's in full.
 */
import * as React from 'react';
import InputBase, { inputBaseClasses, InputBaseComponent, inputOverridesResolver, InputBaseRoot, rootOverridesResolver, type InputBaseProps } from './InputBase';
import { rootShouldForwardProp, styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';

export function getFilledInputUtilityClass(slot: string) {
    return generateUtilityClass('MuiFilledInput', slot);
}

export const filledInputClasses = { ...inputBaseClasses, ...generateUtilityClasses('MuiFilledInput', ['root', 'underline', 'input']) };

export interface FilledInputProps extends InputBaseProps {
    disableUnderline?: boolean;
    hiddenLabel?: boolean;
}

const useUtilityClasses = (ownerState: any) => {
    const { classes, disableUnderline } = ownerState;
    const slots = { root: ['root', !disableUnderline && 'underline'], input: ['input'] };
    const composedClasses = composeClasses(slots, getFilledInputUtilityClass, classes);
    return { ...classes, ...composedClasses };
};

const FilledInputRoot = styled(InputBaseRoot, {
    shouldForwardProp: (prop: string) => rootShouldForwardProp(prop) || prop === 'classes',
    name: 'MuiFilledInput',
    slot: 'Root',
    overridesResolver: (props: any, styles: any) => [...rootOverridesResolver(props, styles), !props.ownerState.disableUnderline && styles.underline],
})(({ theme, ownerState }: any) => {
    const light = theme.palette.mode === 'light';
    const bottomLineColor = light ? 'rgba(0, 0, 0, 0.42)' : 'rgba(255, 255, 255, 0.7)';
    const backgroundColor = light ? 'rgba(0, 0, 0, 0.06)' : 'rgba(255, 255, 255, 0.09)';
    const hoverBackground = light ? 'rgba(0, 0, 0, 0.09)' : 'rgba(255, 255, 255, 0.13)';
    const disabledBackground = light ? 'rgba(0, 0, 0, 0.12)' : 'rgba(255, 255, 255, 0.12)';
    return {
        position: 'relative',
        backgroundColor: theme.vars ? theme.vars.palette.FilledInput.bg : backgroundColor,
        borderTopLeftRadius: (theme.vars || theme).shape.borderRadius,
        borderTopRightRadius: (theme.vars || theme).shape.borderRadius,
        transition: theme.transitions.create('background-color', { duration: theme.transitions.duration.shorter, easing: theme.transitions.easing.easeOut }),
        '&:hover': {
            backgroundColor: theme.vars ? theme.vars.palette.FilledInput.hoverBg : hoverBackground,
            // Reset on touch devices, it doesn't add specificity
            '@media (hover: none)': { backgroundColor: theme.vars ? theme.vars.palette.FilledInput.bg : backgroundColor },
        },
        [`&.${filledInputClasses.focused}`]: { backgroundColor: theme.vars ? theme.vars.palette.FilledInput.bg : backgroundColor },
        [`&.${filledInputClasses.disabled}`]: { backgroundColor: theme.vars ? theme.vars.palette.FilledInput.disabledBg : disabledBackground },
        ...(!ownerState.disableUnderline && {
            '&::after': {
                borderBottom: `2px solid ${(theme.vars || theme).palette[ownerState.color || 'primary']?.main}`,
                left: 0,
                bottom: 0,
                content: '""',
                position: 'absolute',
                right: 0,
                transform: 'scaleX(0)',
                transition: theme.transitions.create('transform', { duration: theme.transitions.duration.shorter, easing: theme.transitions.easing.easeOut }),
                pointerEvents: 'none', // Transparent to the hover style.
            },
            [`&.${filledInputClasses.focused}:after`]: {
                // translateX(0) works around a Safari transform scale bug.
                transform: 'scaleX(1) translateX(0)',
            },
            [`&.${filledInputClasses.error}`]: {
                '&::before, &::after': { borderBottomColor: (theme.vars || theme).palette.error.main },
            },
            '&::before': {
                borderBottom: `1px solid ${theme.vars ? `rgba(${theme.vars.palette.common.onBackgroundChannel} / ${theme.vars.opacity.inputUnderline})` : bottomLineColor}`,
                left: 0,
                bottom: 0,
                content: '"\\00a0"',
                position: 'absolute',
                right: 0,
                transition: theme.transitions.create('border-bottom-color', { duration: theme.transitions.duration.shorter }),
                pointerEvents: 'none', // Transparent to the hover style.
            },
            [`&:hover:not(.${filledInputClasses.disabled}, .${filledInputClasses.error}):before`]: {
                borderBottom: `1px solid ${(theme.vars || theme).palette.text.primary}`,
            },
            [`&.${filledInputClasses.disabled}:before`]: { borderBottomStyle: 'dotted' },
        }),
        ...(ownerState.startAdornment && { paddingLeft: 12 }),
        ...(ownerState.endAdornment && { paddingRight: 12 }),
        ...(ownerState.multiline && {
            padding: '25px 12px 8px',
            ...(ownerState.size === 'small' && { paddingTop: 21, paddingBottom: 4 }),
            ...(ownerState.hiddenLabel && { paddingTop: 16, paddingBottom: 17 }),
            ...(ownerState.hiddenLabel && ownerState.size === 'small' && { paddingTop: 8, paddingBottom: 9 }),
        }),
    };
});

const FilledInputInput = styled(InputBaseComponent, {
    name: 'MuiFilledInput',
    slot: 'Input',
    overridesResolver: inputOverridesResolver,
})(({ theme, ownerState }: any) => ({
    paddingTop: 25,
    paddingRight: 12,
    paddingBottom: 8,
    paddingLeft: 12,
    ...(!theme.vars && {
        '&:-webkit-autofill': {
            WebkitBoxShadow: theme.palette.mode === 'light' ? null : '0 0 0 100px #266798 inset',
            WebkitTextFillColor: theme.palette.mode === 'light' ? null : '#fff',
            caretColor: theme.palette.mode === 'light' ? null : '#fff',
            borderTopLeftRadius: 'inherit',
            borderTopRightRadius: 'inherit',
        },
    }),
    ...(theme.vars && {
        '&:-webkit-autofill': { borderTopLeftRadius: 'inherit', borderTopRightRadius: 'inherit' },
        [theme.getColorSchemeSelector('dark')]: {
            '&:-webkit-autofill': { WebkitBoxShadow: '0 0 0 100px #266798 inset', WebkitTextFillColor: '#fff', caretColor: '#fff' },
        },
    }),
    ...(ownerState.size === 'small' && { paddingTop: 21, paddingBottom: 4 }),
    ...(ownerState.hiddenLabel && { paddingTop: 16, paddingBottom: 17 }),
    ...(ownerState.startAdornment && { paddingLeft: 0 }),
    ...(ownerState.endAdornment && { paddingRight: 0 }),
    ...(ownerState.hiddenLabel && ownerState.size === 'small' && { paddingTop: 8, paddingBottom: 9 }),
    ...(ownerState.multiline && { paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 }),
}));

const FilledInput = React.forwardRef<HTMLDivElement, FilledInputProps>(function FilledInput(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiFilledInput' });
    const { fullWidth = false, hiddenLabel: _hiddenLabel, multiline = false, type = 'text', ...other } = props;
    // hiddenLabel reaches the styles through ownerState only, as in MUI.
    const ownerState = { ...props, fullWidth, inputComponent: 'input', multiline, type };
    const classes = useUtilityClasses(props);
    return (
        <InputBase
            slots={{ root: FilledInputRoot, input: FilledInputInput }}
            slotProps={{ root: { ownerState }, input: { ownerState } }}
            fullWidth={fullWidth}
            inputComponent="input"
            multiline={multiline}
            ref={ref}
            type={type}
            {...other}
            classes={classes}
        />
    );
}) as React.ForwardRefExoticComponent<FilledInputProps & React.RefAttributes<HTMLDivElement>> & { muiName: string };

FilledInput.muiName = 'Input';

export default FilledInput;
