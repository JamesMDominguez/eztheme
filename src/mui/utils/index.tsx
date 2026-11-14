'use client';
/**
 * The hooks and helpers MUI's components share: ref forking, controlled
 * state, ids, timeouts, focus-visible, slots and their props. Ported from
 * @mui/utils 5.17 and @mui/material 5.18 utils/ (MIT, MUI team), kept to MUI's
 * behaviour so the components built on them behave as MUI's did.
 */
import * as React from 'react';
import { clsx } from '../system/utils';

export { capitalize, deepmerge, clsx, resolveProps, isPlainObject } from '../system/utils';

// ---------------------------------------------------------------- refs

export function setRef<T>(ref: React.Ref<T> | undefined | null, value: T | null) {
    if (typeof ref === 'function') ref(value);
    else if (ref) (ref as React.MutableRefObject<T | null>).current = value;
}

export function useForkRef<T>(...refs: Array<React.Ref<T> | undefined | null>): React.RefCallback<T> | null {
    return React.useMemo(() => {
        if (refs.every((ref) => ref == null)) return null;
        return (instance: T) => {
            refs.forEach((ref) => setRef(ref, instance));
        };
        // The refs themselves are the dependencies, as in MUI.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, refs);
}

/** The `ref` of an element: a prop from React 19, a field before it. */
export function getReactElementRef(element: any): React.Ref<any> | null {
    if (parseInt(React.version, 10) >= 19) return element?.props?.ref || null;
    return element?.ref || null;
}

// ---------------------------------------------------------------- effects and state

export const useEnhancedEffect = typeof window !== 'undefined' ? React.useLayoutEffect : React.useEffect;

export function useEventCallback<Args extends unknown[], R>(fn: (...args: Args) => R): (...args: Args) => R {
    const ref = React.useRef(fn);
    useEnhancedEffect(() => {
        ref.current = fn;
    });
    // A stable function that calls the latest fn; the ref is read when it is called, not now.
    // eslint-disable-next-line react-hooks/refs
    return React.useRef((...args: Args) => (0, ref.current)(...args)).current;
}

export function useControlled<T>({ controlled, default: defaultProp, name, state = 'value' }: { controlled: T | undefined; default: T | undefined; name: string; state?: string }): [T, (newValue: T | ((prev: T) => T)) => void] {
    const { current: isControlled } = React.useRef(controlled !== undefined);
    const [valueState, setValue] = React.useState(defaultProp);
    const value = isControlled ? controlled : valueState;
    if (process.env.NODE_ENV !== 'production') {
        // eslint-disable-next-line react-hooks/rules-of-hooks
        React.useEffect(() => {
            if (isControlled !== (controlled !== undefined)) {
                console.error(`MUI: A component is changing the ${isControlled ? '' : 'un'}controlled ${state} state of ${name} to be ${isControlled ? 'un' : ''}controlled.`);
            }
        }, [state, name, controlled, isControlled]);
    }
    const setValueIfUncontrolled = React.useCallback((newValue: any) => {
        if (!isControlled) setValue(newValue);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    return [value as T, setValueIfUncontrolled];
}

let globalId = 0;
function useGlobalId(idOverride?: string) {
    const [defaultId, setDefaultId] = React.useState(idOverride);
    const id = idOverride || defaultId;
    React.useEffect(() => {
        if (defaultId == null) {
            globalId += 1;
            setDefaultId(`mui-${globalId}`);
        }
    }, [defaultId]);
    return id;
}

const maybeReactUseId: (() => string) | undefined = (React as any)['useId'.toString()];

export function useId(idOverride?: string | null): string | undefined {
    if (maybeReactUseId !== undefined) {
        const reactId = maybeReactUseId();
        return idOverride != null ? idOverride : reactId;
    }
    // eslint-disable-next-line react-hooks/rules-of-hooks
    return useGlobalId(idOverride ?? undefined);
}

export function usePreviousProps<T>(value: T): T | Record<string, never> {
    const ref = React.useRef<T | Record<string, never>>({});
    React.useEffect(() => {
        ref.current = value;
    });
    // eslint-disable-next-line react-hooks/refs
    return ref.current;
}

// ---------------------------------------------------------------- timeouts

export class Timeout {
    currentId: ReturnType<typeof setTimeout> | null = null;

    static create() {
        return new Timeout();
    }

    start(delay: number, fn: () => void) {
        this.clear();
        this.currentId = setTimeout(() => {
            this.currentId = null;
            fn();
        }, delay);
    }

    clear = () => {
        if (this.currentId !== null) {
            clearTimeout(this.currentId);
            this.currentId = null;
        }
    };

    disposeEffect = () => this.clear;
}

const UNINITIALIZED = {};

export function useLazyRef<T>(init: () => T): React.MutableRefObject<T> {
    const ref = React.useRef<T | typeof UNINITIALIZED>(UNINITIALIZED);
    // eslint-disable-next-line react-hooks/refs
    if (ref.current === UNINITIALIZED) ref.current = init();
    return ref as React.MutableRefObject<T>;
}

export function useTimeout(): Timeout {
    const timeout = useLazyRef(Timeout.create).current;
    // eslint-disable-next-line react-hooks/exhaustive-deps
    React.useEffect(timeout.disposeEffect, []);
    return timeout;
}

// ---------------------------------------------------------------- focus-visible

let hadKeyboardEvent = true;
let hadFocusVisibleRecently = false;
const hadFocusVisibleRecentlyTimeout = new Timeout();

const inputTypesWhitelist: Record<string, boolean> = {
    text: true, search: true, url: true, tel: true, email: true, password: true, number: true,
    date: true, month: true, week: true, time: true, datetime: true, 'datetime-local': true,
};

function focusTriggersKeyboardModality(node: any) {
    const { type, tagName } = node;
    if (tagName === 'INPUT' && inputTypesWhitelist[type] && !node.readOnly) return true;
    if (tagName === 'TEXTAREA' && !node.readOnly) return true;
    if (node.isContentEditable) return true;
    return false;
}

function handleKeyDown(event: KeyboardEvent) {
    if (event.metaKey || event.altKey || event.ctrlKey) return;
    hadKeyboardEvent = true;
}

function handlePointerDown() {
    hadKeyboardEvent = false;
}

function handleVisibilityChange(this: Document) {
    if (this.visibilityState === 'hidden' && hadFocusVisibleRecently) hadKeyboardEvent = true;
}

function prepare(doc: Document) {
    doc.addEventListener('keydown', handleKeyDown, true);
    doc.addEventListener('mousedown', handlePointerDown, true);
    doc.addEventListener('pointerdown', handlePointerDown, true);
    doc.addEventListener('touchstart', handlePointerDown, true);
    doc.addEventListener('visibilitychange', handleVisibilityChange, true);
}

export function teardownFocusVisible(doc: Document) {
    doc.removeEventListener('keydown', handleKeyDown, true);
    doc.removeEventListener('mousedown', handlePointerDown, true);
    doc.removeEventListener('pointerdown', handlePointerDown, true);
    doc.removeEventListener('touchstart', handlePointerDown, true);
    doc.removeEventListener('visibilitychange', handleVisibilityChange, true);
}

function isFocusVisible(event: React.FocusEvent) {
    const target = event.target as any;
    try {
        return target.matches(':focus-visible');
    } catch {
        // An old browser without :focus-visible: fall through to the heuristic.
    }
    return hadKeyboardEvent || focusTriggersKeyboardModality(target);
}

export function useIsFocusVisible() {
    const ref = React.useCallback((node: Element | null) => {
        if (node != null) prepare(node.ownerDocument);
    }, []);
    const isFocusVisibleRef = React.useRef(false);
    function handleBlurVisible() {
        if (isFocusVisibleRef.current) {
            hadFocusVisibleRecently = true;
            hadFocusVisibleRecentlyTimeout.start(100, () => {
                hadFocusVisibleRecently = false;
            });
            isFocusVisibleRef.current = false;
            return true;
        }
        return false;
    }
    function handleFocusVisible(event: React.FocusEvent) {
        if (isFocusVisible(event)) {
            isFocusVisibleRef.current = true;
            return true;
        }
        return false;
    }
    return { isFocusVisibleRef, onFocus: handleFocusVisible, onBlur: handleBlurVisible, ref };
}

// ---------------------------------------------------------------- DOM

export function ownerDocument(node: Node | null | undefined): Document {
    return (node && node.ownerDocument) || document;
}

export function ownerWindow(node: Node | null | undefined): Window {
    const doc = ownerDocument(node);
    return doc.defaultView || window;
}

export function getScrollbarSize(doc: Document): number {
    const documentWidth = doc.documentElement.clientWidth;
    return Math.abs(window.innerWidth - documentWidth);
}

export function debounce<T extends (...args: any[]) => any>(func: T, wait = 166): T & { clear: () => void } {
    let timeout: ReturnType<typeof setTimeout>;
    function debounced(this: any, ...args: any[]) {
        const later = () => {
            func.apply(this, args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    }
    debounced.clear = () => {
        clearTimeout(timeout);
    };
    return debounced as unknown as T & { clear: () => void };
}

export function createChainedFunction(...funcs: Array<((...args: any[]) => any) | null | undefined>): (...args: any[]) => void {
    return funcs.reduce<(...args: any[]) => void>((acc, func) => {
        if (func == null) return acc;
        return function chainedFunction(this: any, ...args: any[]) {
            acc.apply(this, args);
            func.apply(this, args);
        };
    }, () => {});
}

export function isMuiElement(element: any, muiNames: readonly string[]): boolean {
    return React.isValidElement(element)
        && muiNames.indexOf((element.type as any).muiName ?? (element.type as any)?._payload?.value?.muiName) !== -1;
}

/** react-is's isFragment, for the components that skip Fragment children. */
export function isFragment(element: any): boolean {
    return React.isValidElement(element) && element.type === React.Fragment;
}

/** Dev-only warning MUI raised for props a component no longer takes. */
export function unsupportedProp(props: Record<string, any>, propName: string, componentName: string, location: string, propFullName: string) {
    if (process.env.NODE_ENV === 'production') return null;
    const propFullNameSafe = propFullName || propName;
    if (typeof props[propName] !== 'undefined') return new Error(`The prop \`${propFullNameSafe}\` is not supported. Please remove it.`);
    return null;
}

// ---------------------------------------------------------------- slots

export function isHostComponent(element: unknown): element is string {
    return typeof element === 'string';
}

export function appendOwnerState(elementType: any, otherProps: Record<string, any>, ownerState: Record<string, any>) {
    if (elementType === undefined || isHostComponent(elementType)) return otherProps;
    return { ...otherProps, ownerState: { ...otherProps.ownerState, ...ownerState } };
}

export function extractEventHandlers(object: Record<string, any> | undefined, excludeKeys: string[] = []) {
    if (object === undefined) return {};
    const result: Record<string, any> = {};
    Object.keys(object)
        .filter((prop) => prop.match(/^on[A-Z]/) && typeof object[prop] === 'function' && !excludeKeys.includes(prop))
        .forEach((prop) => {
            result[prop] = object[prop];
        });
    return result;
}

export function omitEventHandlers(object: Record<string, any> | undefined) {
    if (object === undefined) return {};
    const result: Record<string, any> = {};
    Object.keys(object)
        .filter((prop) => !(prop.match(/^on[A-Z]/) && typeof object[prop] === 'function'))
        .forEach((prop) => {
            result[prop] = object[prop];
        });
    return result;
}

export function resolveComponentProps(componentProps: any, ownerState: any, slotState?: any) {
    if (typeof componentProps === 'function') return componentProps(ownerState, slotState);
    return componentProps;
}

export interface MergeSlotPropsParameters {
    getSlotProps?: (other: Record<string, any>) => Record<string, any>;
    additionalProps?: Record<string, any>;
    externalSlotProps?: Record<string, any>;
    externalForwardedProps?: Record<string, any>;
    className?: string;
}

export function mergeSlotProps(parameters: MergeSlotPropsParameters): { props: Record<string, any>; internalRef: React.Ref<any> | undefined } {
    const { getSlotProps, additionalProps, externalSlotProps, externalForwardedProps, className } = parameters;
    if (!getSlotProps) {
        const joinedClasses = clsx(additionalProps?.className, className, externalForwardedProps?.className, externalSlotProps?.className);
        const mergedStyle = { ...additionalProps?.style, ...externalForwardedProps?.style, ...externalSlotProps?.style };
        const props: Record<string, any> = { ...additionalProps, ...externalForwardedProps, ...externalSlotProps };
        if (joinedClasses.length > 0) props.className = joinedClasses;
        if (Object.keys(mergedStyle).length > 0) props.style = mergedStyle;
        return { props, internalRef: undefined };
    }
    const eventHandlers = extractEventHandlers({ ...externalForwardedProps, ...externalSlotProps });
    const componentsPropsWithoutEventHandlers = omitEventHandlers(externalSlotProps);
    const otherPropsWithoutEventHandlers = omitEventHandlers(externalForwardedProps);
    const internalSlotProps = getSlotProps(eventHandlers);
    const joinedClasses = clsx(internalSlotProps?.className, additionalProps?.className, className, externalForwardedProps?.className, externalSlotProps?.className);
    const mergedStyle = { ...internalSlotProps?.style, ...additionalProps?.style, ...externalForwardedProps?.style, ...externalSlotProps?.style };
    const props: Record<string, any> = { ...internalSlotProps, ...additionalProps, ...otherPropsWithoutEventHandlers, ...componentsPropsWithoutEventHandlers };
    if (joinedClasses.length > 0) props.className = joinedClasses;
    if (Object.keys(mergedStyle).length > 0) props.style = mergedStyle;
    return { props, internalRef: internalSlotProps.ref };
}

export function useSlotProps(parameters: MergeSlotPropsParameters & { elementType: any; externalSlotProps?: any; ownerState: any; skipResolvingSlotProps?: boolean }) {
    const { elementType, externalSlotProps, ownerState, skipResolvingSlotProps = false, ...rest } = parameters;
    const resolvedComponentsProps = skipResolvingSlotProps ? {} : resolveComponentProps(externalSlotProps, ownerState);
    const { props: mergedProps, internalRef } = mergeSlotProps({ ...rest, externalSlotProps: resolvedComponentsProps });
    const ref = useForkRef(internalRef, resolvedComponentsProps?.ref, parameters.additionalProps?.ref);
    return appendOwnerState(elementType, { ...mergedProps, ref }, ownerState);
}

/**
 * Material's useSlot: a slot's element type and props, from the component's
 * `slots`/`slotProps` (and, for the root, its own forwarded props).
 */
export function useSlot(name: string, parameters: {
    className?: string;
    elementType: any;
    ownerState: any;
    externalForwardedProps: any;
    getSlotOwnerState?: (mergedProps: any) => any;
    internalForwardedProps?: any;
    ref?: React.Ref<any>;
    getSlotProps?: MergeSlotPropsParameters['getSlotProps'];
    additionalProps?: Record<string, any>;
}): [any, Record<string, any>] {
    const { className, elementType: initialElementType, ownerState, externalForwardedProps, getSlotOwnerState, internalForwardedProps, ...useSlotPropsParams } = parameters;
    const { component: rootComponent, slots = { [name]: undefined }, slotProps = { [name]: undefined }, ...other } = externalForwardedProps;
    const elementType = slots[name] || initialElementType;
    const resolvedComponentsProps = resolveComponentProps(slotProps[name], ownerState);
    const {
        props: { component: slotComponent, ...mergedProps },
        internalRef,
    } = mergeSlotProps({ className, ...useSlotPropsParams, externalForwardedProps: name === 'root' ? other : undefined, externalSlotProps: resolvedComponentsProps });
    const ref = useForkRef(internalRef, resolvedComponentsProps?.ref, parameters.ref);
    const slotOwnerState = getSlotOwnerState ? getSlotOwnerState(mergedProps) : {};
    const finalOwnerState = { ...ownerState, ...slotOwnerState };
    const LeafComponent = name === 'root' ? slotComponent || rootComponent : slotComponent;
    const props = appendOwnerState(
        elementType,
        {
            ...(name === 'root' && !rootComponent && !slots[name] && internalForwardedProps),
            ...(name !== 'root' && !slots[name] && internalForwardedProps),
            ...mergedProps,
            ...(LeafComponent && { as: LeafComponent }),
            ref,
        },
        finalOwnerState,
    );
    Object.keys(slotOwnerState).forEach((propName) => {
        delete props[propName];
    });
    return [elementType, props];
}

// ---------------------------------------------------------------- RTL

const RtlContext = React.createContext<boolean | undefined>(undefined);

export function RtlProvider({ value, ...props }: { value?: boolean; children?: React.ReactNode }) {
    return <RtlContext.Provider value={value ?? true} {...props} />;
}

/** The app is left-to-right throughout; nothing provides RTL, so this is false. */
export function useRtl(): boolean {
    const value = React.useContext(RtlContext);
    return value ?? false;
}
