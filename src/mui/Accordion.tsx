'use client';
/**
 * Accordion, AccordionSummary and AccordionDetails. Ported from @mui/material
 * 5.18 (MIT, MUI team), lean: what ezinputs uses — an uncontrolled Accordion
 * with `defaultExpanded`, `disableGutters`, `elevation`, `sx`; a summary with
 * `expandIcon`; details with `sx` — with MUI's DOM, classes, CSS and Collapse.
 * Not ported: controlled `expanded`/`onChange`, `square`, `disabled`,
 * `slots`/`slotProps`, `TransitionComponent`/`TransitionProps`.
 */
import * as React from 'react';
import ButtonBase from './ButtonBase';
import Paper from './Paper';
import { styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import { Collapse } from './transitions';
import { useSlot } from './utils';
import type { SxProps } from './types';

type Common = { className?: string; classes?: Record<string, string>; sx?: SxProps; style?: React.CSSProperties; children?: React.ReactNode; [dataOrAria: `data-${string}` | `aria-${string}`]: any };

const AccordionContext = React.createContext<any>({});

export const accordionClasses = generateUtilityClasses('MuiAccordion', ['root', 'rounded', 'expanded', 'disabled', 'gutters', 'region']);
export const accordionSummaryClasses = generateUtilityClasses('MuiAccordionSummary', ['root', 'expanded', 'focusVisible', 'disabled', 'gutters', 'contentGutters', 'content', 'expandIconWrapper']);
export const accordionDetailsClasses = generateUtilityClasses('MuiAccordionDetails', ['root']);

// ---------------------------------------------------------------- Accordion

const AccordionRoot = styled(Paper, {
    name: 'MuiAccordion',
    slot: 'Root',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [{ [`& .${accordionClasses.region}`]: styles.region }, styles.root, !ownerState.square && styles.rounded, !ownerState.disableGutters && styles.gutters];
    },
})(
    ({ theme }: any) => {
        const transition = { duration: theme.transitions.duration.shortest };
        return {
            position: 'relative',
            transition: theme.transitions.create(['margin'], transition),
            overflowAnchor: 'none',
            '&::before': {
                position: 'absolute',
                left: 0,
                top: -1,
                right: 0,
                height: 1,
                content: '""',
                opacity: 1,
                backgroundColor: theme.palette.divider,
                transition: theme.transitions.create(['opacity', 'background-color'], transition),
            },
            '&:first-of-type': { '&::before': { display: 'none' } },
            [`&.${accordionClasses.expanded}`]: {
                '&::before': { opacity: 0 },
                '&:first-of-type': { marginTop: 0 },
                '&:last-of-type': { marginBottom: 0 },
                '& + &': { '&::before': { display: 'none' } },
            },
            [`&.${accordionClasses.disabled}`]: { backgroundColor: theme.palette.action.disabledBackground },
        };
    },
    ({ theme }: any) => ({
        variants: [
            {
                props: (props: any) => !props.square,
                style: {
                    borderRadius: 0,
                    '&:first-of-type': { borderTopLeftRadius: theme.shape.borderRadius, borderTopRightRadius: theme.shape.borderRadius },
                    '&:last-of-type': {
                        borderBottomLeftRadius: theme.shape.borderRadius,
                        borderBottomRightRadius: theme.shape.borderRadius,
                        '@supports (-ms-ime-align: auto)': { borderBottomLeftRadius: 0, borderBottomRightRadius: 0 },
                    },
                },
            },
            { props: (props: any) => !props.disableGutters, style: { [`&.${accordionClasses.expanded}`]: { margin: '16px 0' } } },
        ],
    }),
);

const transitionForwardedProps = { slots: { transition: undefined }, slotProps: { transition: undefined } };

export interface AccordionProps extends Common {
    defaultExpanded?: boolean;
    disableGutters?: boolean;
    elevation?: number;
}

export const Accordion = React.forwardRef<HTMLDivElement, AccordionProps>(function Accordion(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiAccordion' });
    const { children: childrenProp, className, defaultExpanded = false, disableGutters = false, ...other } = props;
    const [expanded, setExpanded] = React.useState(defaultExpanded);
    const handleChange = React.useCallback(() => setExpanded((open) => !open), []);
    const [summary, ...children] = React.Children.toArray(childrenProp) as React.ReactElement<any>[];
    const disabled = false;
    const contextValue = React.useMemo(() => ({ expanded, disabled, disableGutters, toggle: handleChange }), [expanded, disabled, disableGutters, handleChange]);
    const ownerState = { ...props, square: false, disabled, disableGutters, expanded };
    const classes = composeClasses(
        { root: ['root', 'rounded', expanded && 'expanded', !disableGutters && 'gutters'], region: ['region'] },
        (slot) => generateUtilityClass('MuiAccordion', slot),
        props.classes,
    );
    const [TransitionSlot, transitionProps] = useSlot('transition', { elementType: Collapse, externalForwardedProps: transitionForwardedProps, ownerState });
    return (
        <AccordionRoot className={clsx(classes.root, className)} ref={ref} ownerState={ownerState} square={false} {...other}>
            <AccordionContext.Provider value={contextValue}>{summary}</AccordionContext.Provider>
            <TransitionSlot in={expanded} timeout="auto" {...transitionProps}>
                <div aria-labelledby={summary.props.id} id={summary.props['aria-controls']} role="region" className={classes.region}>
                    {children}
                </div>
            </TransitionSlot>
        </AccordionRoot>
    );
});

// ---------------------------------------------------------------- AccordionSummary

const AccordionSummaryRoot = styled(ButtonBase, { name: 'MuiAccordionSummary', slot: 'Root', overridesResolver: (_props, styles) => styles.root })(({ theme }: any) => {
    const transition = { duration: theme.transitions.duration.shortest };
    return {
        display: 'flex',
        minHeight: 48,
        padding: theme.spacing(0, 2),
        transition: theme.transitions.create(['min-height', 'background-color'], transition),
        [`&.${accordionSummaryClasses.focusVisible}`]: { backgroundColor: theme.palette.action.focus },
        [`&.${accordionSummaryClasses.disabled}`]: { opacity: theme.palette.action.disabledOpacity },
        [`&:hover:not(.${accordionSummaryClasses.disabled})`]: { cursor: 'pointer' },
        variants: [{ props: (props: any) => !props.disableGutters, style: { [`&.${accordionSummaryClasses.expanded}`]: { minHeight: 64 } } }],
    };
});

const AccordionSummaryContent = styled('div', { name: 'MuiAccordionSummary', slot: 'Content', overridesResolver: (_props, styles) => styles.content })(({ theme }: any) => ({
    display: 'flex',
    flexGrow: 1,
    margin: '12px 0',
    variants: [
        {
            props: (props: any) => !props.disableGutters,
            style: { transition: theme.transitions.create(['margin'], { duration: theme.transitions.duration.shortest }), [`&.${accordionSummaryClasses.expanded}`]: { margin: '20px 0' } },
        },
    ],
}));

const AccordionSummaryExpandIconWrapper = styled('div', { name: 'MuiAccordionSummary', slot: 'ExpandIconWrapper', overridesResolver: (_props, styles) => styles.expandIconWrapper })(({ theme }: any) => ({
    display: 'flex',
    color: theme.palette.action.active,
    transform: 'rotate(0deg)',
    transition: theme.transitions.create('transform', { duration: theme.transitions.duration.shortest }),
    [`&.${accordionSummaryClasses.expanded}`]: { transform: 'rotate(180deg)' },
}));

export interface AccordionSummaryProps extends Common {
    expandIcon?: React.ReactNode;
    onClick?: React.MouseEventHandler<HTMLDivElement>;
    id?: string;
    'aria-controls'?: string;
}

export const AccordionSummary = React.forwardRef<HTMLDivElement, AccordionSummaryProps>(function AccordionSummary(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiAccordionSummary' });
    const { children, className, expandIcon, onClick, ...other } = props;
    const { disabled = false, disableGutters, expanded, toggle } = React.useContext(AccordionContext);
    const handleChange = (event: React.MouseEvent<HTMLDivElement>) => {
        if (toggle) toggle(event);
        if (onClick) onClick(event);
    };
    const ownerState = { ...props, expanded, disabled, disableGutters };
    const classes = composeClasses(
        {
            root: ['root', expanded && 'expanded', disabled && 'disabled', !disableGutters && 'gutters'],
            focusVisible: ['focusVisible'],
            content: ['content', expanded && 'expanded', !disableGutters && 'contentGutters'],
            expandIconWrapper: ['expandIconWrapper', expanded && 'expanded'],
        },
        (slot) => generateUtilityClass('MuiAccordionSummary', slot),
        props.classes,
    );
    return (
        <AccordionSummaryRoot
            focusRipple={false}
            disableRipple
            disabled={disabled}
            component="div"
            aria-expanded={expanded}
            className={clsx(classes.root, className)}
            focusVisibleClassName={clsx(classes.focusVisible, undefined)}
            onClick={handleChange}
            ref={ref}
            ownerState={ownerState}
            {...other}
        >
            <AccordionSummaryContent className={classes.content} ownerState={ownerState}>
                {children}
            </AccordionSummaryContent>
            {expandIcon && (
                <AccordionSummaryExpandIconWrapper className={classes.expandIconWrapper} ownerState={ownerState}>
                    {expandIcon}
                </AccordionSummaryExpandIconWrapper>
            )}
        </AccordionSummaryRoot>
    );
});

// ---------------------------------------------------------------- AccordionDetails

const AccordionDetailsRoot = styled('div', { name: 'MuiAccordionDetails', slot: 'Root', overridesResolver: (_props, styles) => styles.root })(({ theme }: any) => ({
    padding: theme.spacing(1, 2, 2),
}));

export const AccordionDetails = React.forwardRef<HTMLDivElement, Common>(function AccordionDetails(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiAccordionDetails' });
    const { className, ...other } = props;
    const classes = composeClasses({ root: ['root'] }, (slot) => generateUtilityClass('MuiAccordionDetails', slot), props.classes);
    return <AccordionDetailsRoot className={clsx(classes.root, className)} ref={ref} ownerState={props} {...other} />;
});

export default Accordion;
