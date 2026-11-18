'use client';
/**
 * Stepper, Step, StepLabel, StepContent: MUI's vertical Stepper
 * (@mui/material 5.18, MIT), drawn as MUI drew it. A numbered circle per
 * step, the step's label beside it, the content under it behind the rule
 * that runs down to the next step, and a connector line between steps.
 *
 * Vertical only, with the active/completed/disabled logic MUI derives from
 * `activeStep` (default 0) and each Step's own `active` / `completed`. A step's
 * content shows while the step is active. It is drawn open (MUI's Collapse at
 * rest) and not animated: what the app passes never changes which steps are
 * active.
 *
 * Classes: `ez-stepper`, `ez-step`, `ez-step-connector`, `ez-step-label`
 * (+ `ez-step-label-text` for MUI's `.MuiStepLabel-label`), `ez-step-icon`,
 * `ez-step-content`, with `ez-active`, `ez-completed`, `ez-disabled`. MUI → kit:
 * `<Stepper orientation="vertical">` → `<Stepper>`; `sx` → className, and a rule
 * on `.ez-step-label-text` where it reached into `.MuiStepLabel-label`.
 */
import * as React from 'react';
import { cx } from './cx';
import styles from './Stepper.module.css';

interface StepState { index: number; last: boolean; active: boolean; completed: boolean; disabled: boolean }
const StepperContext = React.createContext<{ activeStep: number }>({ activeStep: 0 });
const StepContext = React.createContext<StepState>({ index: 0, last: false, active: false, completed: false, disabled: false });

type Common = React.HTMLAttributes<HTMLDivElement> & { [data: `data-${string}`]: any };

export interface StepperProps extends Common {
    activeStep?: number;
}

export function Stepper({ activeStep = 0, className, children, ...other }: StepperProps) {
    const steps = React.Children.toArray(children).filter(Boolean) as React.ReactElement<StepProps>[];
    const value = React.useMemo(() => ({ activeStep }), [activeStep]);
    return (
        <StepperContext.Provider value={value}>
            <div className={cx('ez-stepper', styles.stepper, className)} {...other}>
                {steps.map((step, index) => React.cloneElement(step, { index, last: index + 1 === steps.length, ...step.props }))}
            </div>
        </StepperContext.Provider>
    );
}

export interface StepProps extends Common {
    active?: boolean;
    completed?: boolean;
    disabled?: boolean;
    /** Set by Stepper. */
    index?: number;
    /** Set by Stepper. */
    last?: boolean;
}

export function Step({ active: activeProp, completed: completedProp, disabled: disabledProp, index = 0, last = false, className, children, ...other }: StepProps) {
    const { activeStep } = React.useContext(StepperContext);
    let active = activeProp ?? false;
    let completed = completedProp ?? false;
    let disabled = disabledProp ?? false;
    if (activeStep === index) active = activeProp ?? true;
    else if (activeStep > index) completed = completedProp ?? true;
    else disabled = disabledProp ?? true;
    const state = React.useMemo(() => ({ index, last, active, completed, disabled }), [index, last, active, completed, disabled]);
    return (
        <StepContext.Provider value={state}>
            {index !== 0 ? (
                <div className={cx('ez-step-connector', styles.connector)}>
                    <span className={styles.line} />
                </div>
            ) : null}
            <div className={cx('ez-step', completed && 'ez-completed', className)} {...other}>
                {children}
            </div>
        </StepContext.Provider>
    );
}

export function StepLabel({ className, children, ...other }: React.HTMLAttributes<HTMLSpanElement>) {
    const { index, active, completed, disabled } = React.useContext(StepContext);
    const states = cx(active && 'ez-active', completed && 'ez-completed', disabled && 'ez-disabled');
    return (
        <span className={cx('ez-step-label', styles.label, disabled && styles.labelDisabled, states, className)} {...other}>
            <span className={styles.iconContainer}>
                <svg className={cx('ez-step-icon', styles.icon, (active || completed) && styles.iconOn)} focusable="false" aria-hidden="true" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="12" />
                    <text className={styles.iconText} x="12" y="12" textAnchor="middle" dominantBaseline="central">{index + 1}</text>
                </svg>
            </span>
            <span className={styles.labelContainer}>
                <span className={cx('ez-step-label-text', styles.labelText, (active || completed) && styles.labelTextOn, states)}>{children}</span>
            </span>
        </span>
    );
}

export function StepContent({ className, children, ...other }: Common) {
    const { last, active } = React.useContext(StepContext);
    return (
        <div className={cx('ez-step-content', styles.content, last && styles.contentLast, className)} {...other}>
            {active ? (
                <div className={styles.collapse} style={{ minHeight: '0px' }}>
                    <div className={styles.collapseWrapper}>
                        <div className={styles.collapseInner}>{children}</div>
                    </div>
                </div>
            ) : null}
        </div>
    );
}

export default Stepper;
