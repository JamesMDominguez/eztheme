'use client';
/**
 * Divider. Ported from @mui/material 5.18 Divider (MIT, MUI team): an `hr`
 * (or a `div` with a text wrapper when it has children), horizontal or
 * vertical, with the same classes and styles.
 */
import * as React from 'react';
import { alpha } from '../color';
import { useDefaultProps } from './system/theming';
import { clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import { styled } from './styles/material';
import type { DivProps, StyledComponent } from './types';

export function getDividerUtilityClass(slot: string) {
    return generateUtilityClass('MuiDivider', slot);
}

export const dividerClasses = generateUtilityClasses('MuiDivider', [
    'root', 'absolute', 'fullWidth', 'inset', 'middle', 'flexItem', 'light', 'vertical', 'withChildren', 'withChildrenVertical',
    'textAlignRight', 'textAlignLeft', 'wrapper', 'wrapperVertical',
]);

const useUtilityClasses = (ownerState: any) => {
    const { absolute, children, classes, flexItem, light, orientation, textAlign, variant } = ownerState;
    const slots = {
        root: [
            'root', absolute && 'absolute', variant, light && 'light', orientation === 'vertical' && 'vertical', flexItem && 'flexItem',
            children && 'withChildren', children && orientation === 'vertical' && 'withChildrenVertical',
            textAlign === 'right' && orientation !== 'vertical' && 'textAlignRight', textAlign === 'left' && orientation !== 'vertical' && 'textAlignLeft',
        ],
        wrapper: ['wrapper', orientation === 'vertical' && 'wrapperVertical'],
    };
    return composeClasses(slots, getDividerUtilityClass, classes);
};

const DividerRoot = styled('div', {
    name: 'MuiDivider',
    slot: 'Root',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [
            styles.root,
            ownerState.absolute && styles.absolute,
            styles[ownerState.variant],
            ownerState.light && styles.light,
            ownerState.orientation === 'vertical' && styles.vertical,
            ownerState.flexItem && styles.flexItem,
            ownerState.children && styles.withChildren,
            ownerState.children && ownerState.orientation === 'vertical' && styles.withChildrenVertical,
            ownerState.textAlign === 'right' && ownerState.orientation !== 'vertical' && styles.textAlignRight,
            ownerState.textAlign === 'left' && ownerState.orientation !== 'vertical' && styles.textAlignLeft,
        ];
    },
})(
    ({ theme, ownerState }: any) => ({
        margin: 0,
        flexShrink: 0,
        borderWidth: 0,
        borderStyle: 'solid',
        borderColor: (theme.vars || theme).palette.divider,
        borderBottomWidth: 'thin',
        ...(ownerState.absolute && { position: 'absolute', bottom: 0, left: 0, width: '100%' }),
        ...(ownerState.light && { borderColor: theme.vars ? `rgba(${theme.vars.palette.dividerChannel} / 0.08)` : alpha(theme.palette.divider, 0.08) }),
        ...(ownerState.variant === 'inset' && { marginLeft: 72 }),
        ...(ownerState.variant === 'middle' && ownerState.orientation === 'horizontal' && { marginLeft: theme.spacing(2), marginRight: theme.spacing(2) }),
        ...(ownerState.variant === 'middle' && ownerState.orientation === 'vertical' && { marginTop: theme.spacing(1), marginBottom: theme.spacing(1) }),
        ...(ownerState.orientation === 'vertical' && { height: '100%', borderBottomWidth: 0, borderRightWidth: 'thin' }),
        ...(ownerState.flexItem && { alignSelf: 'stretch', height: 'auto' }),
    }),
    ({ ownerState }: any) => ({
        ...(ownerState.children && {
            display: 'flex',
            whiteSpace: 'nowrap',
            textAlign: 'center',
            border: 0,
            borderTopStyle: 'solid',
            borderLeftStyle: 'solid',
            '&::before, &::after': { content: '""', alignSelf: 'center' },
        }),
    }),
    ({ theme, ownerState }: any) => ({
        ...(ownerState.children && ownerState.orientation !== 'vertical' && {
            '&::before, &::after': { width: '100%', borderTop: `thin solid ${(theme.vars || theme).palette.divider}`, borderTopStyle: 'inherit' },
        }),
    }),
    ({ theme, ownerState }: any) => ({
        ...(ownerState.children && ownerState.orientation === 'vertical' && {
            flexDirection: 'column',
            '&::before, &::after': { height: '100%', borderLeft: `thin solid ${(theme.vars || theme).palette.divider}`, borderLeftStyle: 'inherit' },
        }),
    }),
    ({ ownerState }: any) => ({
        ...(ownerState.textAlign === 'right' && ownerState.orientation !== 'vertical' && { '&::before': { width: '90%' }, '&::after': { width: '10%' } }),
        ...(ownerState.textAlign === 'left' && ownerState.orientation !== 'vertical' && { '&::before': { width: '10%' }, '&::after': { width: '90%' } }),
    }),
);

const DividerWrapper = styled('span', {
    name: 'MuiDivider',
    slot: 'Wrapper',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [styles.wrapper, ownerState.orientation === 'vertical' && styles.wrapperVertical];
    },
})(({ theme, ownerState }: any) => ({
    display: 'inline-block',
    paddingLeft: `calc(${theme.spacing(1)} * 1.2)`,
    paddingRight: `calc(${theme.spacing(1)} * 1.2)`,
    ...(ownerState.orientation === 'vertical' && {
        paddingTop: `calc(${theme.spacing(1)} * 1.2)`,
        paddingBottom: `calc(${theme.spacing(1)} * 1.2)`,
    }),
}));

export type DividerProps = DivProps;

const Divider = React.forwardRef<any, DividerProps>(function Divider(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiDivider' });
    const {
        absolute = false,
        children,
        className,
        component = children ? 'div' : 'hr',
        flexItem = false,
        light = false,
        orientation = 'horizontal',
        role = component !== 'hr' ? 'separator' : undefined,
        textAlign = 'center',
        variant = 'fullWidth',
        ...other
    } = props;
    const ownerState = { ...props, absolute, component, flexItem, light, orientation, role, textAlign, variant };
    const classes = useUtilityClasses(ownerState);
    return (
        <DividerRoot as={component} className={clsx(classes.root, className)} role={role} ref={ref} ownerState={ownerState} {...other}>
            {children ? (
                <DividerWrapper className={classes.wrapper} ownerState={ownerState}>
                    {children}
                </DividerWrapper>
            ) : null}
        </DividerRoot>
    );
}) as any as StyledComponent<DividerProps>;

Divider.muiSkipListHighlight = true;

export default Divider;
