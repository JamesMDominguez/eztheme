'use client';
/**
 * Stepper, Step, StepConnector, StepLabel, StepIcon and StepContent. Ported
 * from @mui/material 5.18 (MIT, MUI team), lean: what ezinputs uses — a
 * Stepper's `orientation`, a Step's `active`/`completed`, StepLabel children,
 * StepContent children, `sx` — with MUI's DOM, classes, CSS, connectors and
 * StepContent's Collapse. Not ported: `activeStep`-driven linear state beyond
 * MUI's default, `alternativeLabel`, `nonLinear`, a custom `connector`,
 * StepLabel's `error`/`optional`/`icon`/`StepIconComponent`/`slotProps`,
 * StepContent's `TransitionComponent`/`TransitionProps`/`transitionDuration`.
 */
import * as React from 'react';
import { CheckCircleIcon, WarningIcon } from './internalIcons';
import SvgIcon from './SvgIcon';
import { styled } from './styles/material';
import { useDefaultProps } from './system/theming';
import { capitalize, clsx, composeClasses, generateUtilityClass, generateUtilityClasses } from './system/utils';
import { Collapse } from './transitions';
import type { SxProps } from './types';

type Common = { className?: string; classes?: Record<string, string>; sx?: SxProps; style?: React.CSSProperties; children?: React.ReactNode; [dataOrAria: `data-${string}` | `aria-${string}`]: any };
type Orientation = 'horizontal' | 'vertical';

const StepperContext = React.createContext<any>({});
const StepContext = React.createContext<any>({});

export const stepperClasses = generateUtilityClasses('MuiStepper', ['root', 'horizontal', 'vertical', 'nonLinear', 'alternativeLabel']);
export const stepClasses = generateUtilityClasses('MuiStep', ['root', 'horizontal', 'vertical', 'alternativeLabel', 'completed']);
export const stepConnectorClasses = generateUtilityClasses('MuiStepConnector', ['root', 'horizontal', 'vertical', 'alternativeLabel', 'active', 'completed', 'disabled', 'line', 'lineHorizontal', 'lineVertical']);
export const stepLabelClasses = generateUtilityClasses('MuiStepLabel', ['root', 'horizontal', 'vertical', 'label', 'active', 'completed', 'error', 'disabled', 'iconContainer', 'alternativeLabel', 'labelContainer']);
export const stepIconClasses = generateUtilityClasses('MuiStepIcon', ['root', 'active', 'completed', 'error', 'text']);
export const stepContentClasses = generateUtilityClasses('MuiStepContent', ['root', 'last', 'transition']);

// ---------------------------------------------------------------- StepConnector

const StepConnectorRoot = styled('div', {
    name: 'MuiStepConnector',
    slot: 'Root',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [styles.root, styles[ownerState.orientation], ownerState.alternativeLabel && styles.alternativeLabel, ownerState.completed && styles.completed];
    },
})(({ ownerState }: any) => ({
    flex: '1 1 auto',
    ...(ownerState.orientation === 'vertical' && { marginLeft: 12 }),
}));

const StepConnectorLine = styled('span', {
    name: 'MuiStepConnector',
    slot: 'Line',
    overridesResolver: (props, styles) => [styles.line, styles[`line${capitalize(props.ownerState.orientation)}`]],
})(({ ownerState, theme }: any) => ({
    display: 'block',
    borderColor: theme.palette.mode === 'light' ? theme.palette.grey[400] : theme.palette.grey[600],
    ...(ownerState.orientation === 'horizontal' && { borderTopStyle: 'solid', borderTopWidth: 1 }),
    ...(ownerState.orientation === 'vertical' && { borderLeftStyle: 'solid', borderLeftWidth: 1, minHeight: 24 }),
}));

export const StepConnector = React.forwardRef<HTMLDivElement, Common>(function StepConnector(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiStepConnector' });
    const { className, ...other } = props;
    const { alternativeLabel, orientation = 'horizontal' } = React.useContext(StepperContext);
    const { active, disabled, completed } = React.useContext(StepContext);
    const ownerState = { ...props, alternativeLabel, orientation, active, completed, disabled };
    const classes = composeClasses(
        {
            root: ['root', orientation, alternativeLabel && 'alternativeLabel', active && 'active', completed && 'completed', disabled && 'disabled'],
            line: ['line', `line${capitalize(orientation)}`],
        },
        (slot) => generateUtilityClass('MuiStepConnector', slot),
        props.classes,
    );
    return (
        <StepConnectorRoot className={clsx(classes.root, className)} ref={ref} ownerState={ownerState} {...other}>
            <StepConnectorLine className={classes.line} ownerState={ownerState} />
        </StepConnectorRoot>
    );
});

// ---------------------------------------------------------------- Stepper

const StepperRoot = styled('div', {
    name: 'MuiStepper',
    slot: 'Root',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [styles.root, styles[ownerState.orientation], ownerState.alternativeLabel && styles.alternativeLabel, ownerState.nonLinear && styles.nonLinear];
    },
})(({ ownerState }: any) => ({
    display: 'flex',
    ...(ownerState.orientation === 'horizontal' && { flexDirection: 'row', alignItems: 'center' }),
    ...(ownerState.orientation === 'vertical' && { flexDirection: 'column' }),
}));

const defaultConnector = <StepConnector />;

export interface StepperProps extends Common {
    orientation?: Orientation;
    activeStep?: number;
}

export const Stepper = React.forwardRef<HTMLDivElement, StepperProps>(function Stepper(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiStepper' });
    const { activeStep = 0, children, className, orientation = 'horizontal', ...other } = props;
    const ownerState = { ...props, nonLinear: false, alternativeLabel: false, orientation, component: 'div' };
    const classes = composeClasses({ root: ['root', orientation] }, (slot) => generateUtilityClass('MuiStepper', slot), props.classes);
    const childrenArray = React.Children.toArray(children).filter(Boolean) as React.ReactElement<any>[];
    const steps = childrenArray.map((step, index) => React.cloneElement(step, { index, last: index + 1 === childrenArray.length, ...step.props }));
    const contextValue = React.useMemo(
        () => ({ activeStep, alternativeLabel: false, connector: defaultConnector, nonLinear: false, orientation }),
        [activeStep, orientation],
    );
    return (
        <StepperContext.Provider value={contextValue}>
            <StepperRoot as="div" ownerState={ownerState} className={clsx(classes.root, className)} ref={ref} {...other}>
                {steps}
            </StepperRoot>
        </StepperContext.Provider>
    );
});

// ---------------------------------------------------------------- Step

const StepRoot = styled('div', {
    name: 'MuiStep',
    slot: 'Root',
    overridesResolver: (props, styles) => {
        const { ownerState } = props;
        return [styles.root, styles[ownerState.orientation], ownerState.alternativeLabel && styles.alternativeLabel, ownerState.completed && styles.completed];
    },
})(({ ownerState }: any) => ({
    ...(ownerState.orientation === 'horizontal' && { paddingLeft: 8, paddingRight: 8 }),
}));

export interface StepProps extends Common {
    active?: boolean;
    completed?: boolean;
    disabled?: boolean;
    index?: number;
    last?: boolean;
}

export const Step = React.forwardRef<HTMLDivElement, StepProps>(function Step(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiStep' });
    const { active: activeProp, children, className, completed: completedProp, disabled: disabledProp, index = 0, last, ...other } = props;
    const { activeStep, connector, alternativeLabel, orientation } = React.useContext(StepperContext);
    let [active = false, completed = false, disabled = false] = [activeProp, completedProp, disabledProp];
    if (activeStep === index) active = activeProp !== undefined ? activeProp : true;
    else if (activeStep > index) completed = completedProp !== undefined ? completedProp : true;
    else if (activeStep < index) disabled = disabledProp !== undefined ? disabledProp : true;
    const expanded = false;
    const contextValue = React.useMemo(() => ({ index, last, expanded, icon: index + 1, active, completed, disabled }), [index, last, expanded, active, completed, disabled]);
    const ownerState = { ...props, active, orientation, alternativeLabel, completed, disabled, expanded, component: 'div' };
    const classes = composeClasses(
        { root: ['root', orientation, alternativeLabel && 'alternativeLabel', completed && 'completed'] },
        (slot) => generateUtilityClass('MuiStep', slot),
        props.classes,
    );
    const newChildren = (
        <StepRoot as="div" className={clsx(classes.root, className)} ref={ref} ownerState={ownerState} {...other}>
            {connector && alternativeLabel && index !== 0 ? connector : null}
            {children}
        </StepRoot>
    );
    return (
        <StepContext.Provider value={contextValue}>
            {connector && !alternativeLabel && index !== 0 ? (
                <>
                    {connector}
                    {newChildren}
                </>
            ) : newChildren}
        </StepContext.Provider>
    );
});

// ---------------------------------------------------------------- StepIcon

const StepIconRoot = styled(SvgIcon, { name: 'MuiStepIcon', slot: 'Root', overridesResolver: (_props, styles) => styles.root })(({ theme }: any) => ({
    display: 'block',
    transition: theme.transitions.create('color', { duration: theme.transitions.duration.shortest }),
    color: theme.palette.text.disabled,
    [`&.${stepIconClasses.completed}`]: { color: theme.palette.primary.main },
    [`&.${stepIconClasses.active}`]: { color: theme.palette.primary.main },
    [`&.${stepIconClasses.error}`]: { color: theme.palette.error.main },
}));

const StepIconText = styled('text', { name: 'MuiStepIcon', slot: 'Text', overridesResolver: (_props, styles) => styles.text })(({ theme }: any) => ({
    fill: theme.palette.primary.contrastText,
    fontSize: theme.typography.caption.fontSize,
    fontFamily: theme.typography.fontFamily,
}));

export const StepIcon = React.forwardRef<SVGSVGElement, { active?: boolean; completed?: boolean; error?: boolean; icon?: React.ReactNode; className?: string; classes?: Record<string, string> }>(function StepIcon(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiStepIcon' });
    const { active = false, className: classNameProp, completed = false, error = false, icon, ...other } = props;
    const ownerState = { ...props, active, completed, error };
    const classes = composeClasses({ root: ['root', active && 'active', completed && 'completed', error && 'error'], text: ['text'] }, (slot) => generateUtilityClass('MuiStepIcon', slot), props.classes);
    if (typeof icon === 'number' || typeof icon === 'string') {
        const className = clsx(classNameProp, classes.root);
        if (error) return <StepIconRoot as={WarningIcon} className={className} ref={ref} ownerState={ownerState} {...other} />;
        if (completed) return <StepIconRoot as={CheckCircleIcon} className={className} ref={ref} ownerState={ownerState} {...other} />;
        return (
            <StepIconRoot className={className} ref={ref} ownerState={ownerState} {...other}>
                <circle cx="12" cy="12" r="12" />
                <StepIconText className={classes.text} x="12" y="12" textAnchor="middle" dominantBaseline="central" ownerState={ownerState}>
                    {icon}
                </StepIconText>
            </StepIconRoot>
        );
    }
    return icon as any;
});

// ---------------------------------------------------------------- StepLabel

const StepLabelRoot = styled('span', {
    name: 'MuiStepLabel',
    slot: 'Root',
    overridesResolver: (props, styles) => [styles.root, styles[props.ownerState.orientation]],
})(({ ownerState }: any) => ({
    display: 'flex',
    alignItems: 'center',
    [`&.${stepLabelClasses.alternativeLabel}`]: { flexDirection: 'column' },
    [`&.${stepLabelClasses.disabled}`]: { cursor: 'default' },
    ...(ownerState.orientation === 'vertical' && { textAlign: 'left', padding: '8px 0' }),
}));

const StepLabelLabel = styled('span', { name: 'MuiStepLabel', slot: 'Label', overridesResolver: (_props, styles) => styles.label })(({ theme }: any) => ({
    ...theme.typography.body2,
    display: 'block',
    transition: theme.transitions.create('color', { duration: theme.transitions.duration.shortest }),
    [`&.${stepLabelClasses.active}`]: { color: theme.palette.text.primary, fontWeight: 500 },
    [`&.${stepLabelClasses.completed}`]: { color: theme.palette.text.primary, fontWeight: 500 },
    [`&.${stepLabelClasses.alternativeLabel}`]: { marginTop: 16 },
    [`&.${stepLabelClasses.error}`]: { color: theme.palette.error.main },
}));

const StepLabelIconContainer = styled('span', { name: 'MuiStepLabel', slot: 'IconContainer', overridesResolver: (_props, styles) => styles.iconContainer })(() => ({
    flexShrink: 0,
    display: 'flex',
    paddingRight: 8,
    [`&.${stepLabelClasses.alternativeLabel}`]: { paddingRight: 0 },
}));

const StepLabelLabelContainer = styled('span', { name: 'MuiStepLabel', slot: 'LabelContainer', overridesResolver: (_props, styles) => styles.labelContainer })(({ theme }: any) => ({
    width: '100%',
    color: theme.palette.text.secondary,
    [`&.${stepLabelClasses.alternativeLabel}`]: { textAlign: 'center' },
}));

export const StepLabel = React.forwardRef<HTMLSpanElement, Common>(function StepLabel(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiStepLabel' });
    const { children, className, ...other } = props;
    const { alternativeLabel, orientation } = React.useContext(StepperContext);
    const { active, disabled, completed, icon } = React.useContext(StepContext);
    const error = false;
    const ownerState = { ...props, active, alternativeLabel, completed, disabled, error, orientation };
    const classes = composeClasses(
        {
            root: ['root', orientation, disabled && 'disabled', alternativeLabel && 'alternativeLabel'],
            label: ['label', active && 'active', completed && 'completed', disabled && 'disabled', alternativeLabel && 'alternativeLabel'],
            iconContainer: ['iconContainer', active && 'active', completed && 'completed', disabled && 'disabled', alternativeLabel && 'alternativeLabel'],
            labelContainer: ['labelContainer', alternativeLabel && 'alternativeLabel'],
        },
        (slot) => generateUtilityClass('MuiStepLabel', slot),
        props.classes,
    );
    return (
        <StepLabelRoot className={clsx(classes.root, className)} ref={ref} ownerState={ownerState} {...other}>
            {icon ? (
                <StepLabelIconContainer className={classes.iconContainer} ownerState={ownerState}>
                    <StepIcon completed={completed} active={active} error={error} icon={icon} />
                </StepLabelIconContainer>
            ) : null}
            <StepLabelLabelContainer className={classes.labelContainer} ownerState={ownerState}>
                {children ? (
                    <StepLabelLabel ownerState={ownerState} className={clsx(classes.label, undefined)}>
                        {children}
                    </StepLabelLabel>
                ) : null}
                {undefined}
            </StepLabelLabelContainer>
        </StepLabelRoot>
    );
});

// ---------------------------------------------------------------- StepContent

const StepContentRoot = styled('div', {
    name: 'MuiStepContent',
    slot: 'Root',
    overridesResolver: (props, styles) => [styles.root, props.ownerState.last && styles.last],
})(({ ownerState, theme }: any) => ({
    marginLeft: 12,
    paddingLeft: 8 + 12,
    paddingRight: 8,
    borderLeft: `1px solid ${theme.palette.mode === 'light' ? theme.palette.grey[400] : theme.palette.grey[600]}`,
    ...(ownerState.last && { borderLeft: 'none' }),
}));

const StepContentTransition = styled(Collapse, { name: 'MuiStepContent', slot: 'Transition', overridesResolver: (_props, styles) => styles.transition })({});

export const StepContent = React.forwardRef<HTMLDivElement, Common>(function StepContent(inProps, ref) {
    const props = useDefaultProps({ props: inProps, name: 'MuiStepContent' });
    const { children, className, ...other } = props;
    const { active, last, expanded } = React.useContext(StepContext);
    const ownerState = { ...props, last };
    const classes = composeClasses({ root: ['root', last && 'last'], transition: ['transition'] }, (slot) => generateUtilityClass('MuiStepContent', slot), props.classes);
    return (
        <StepContentRoot className={clsx(classes.root, className)} ref={ref} ownerState={ownerState} {...other}>
            <StepContentTransition as={Collapse} in={active || expanded} className={classes.transition} ownerState={ownerState} timeout="auto" unmountOnExit>
                {children}
            </StepContentTransition>
        </StepContentRoot>
    );
});

export default Stepper;
