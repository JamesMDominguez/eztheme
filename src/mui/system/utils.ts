/**
 * Small helpers the theme and components share. Ported from @mui/utils 5.17
 * (MIT, MUI team) and clsx 2.1 (MIT, Luke Edwards).
 */
import * as React from 'react';

export function isPlainObject(item: unknown): item is Record<string, any> {
    if (typeof item !== 'object' || item === null) return false;
    const prototype = Object.getPrototypeOf(item);
    return (prototype === null || prototype === Object.prototype || Object.getPrototypeOf(prototype) === null)
        && !(Symbol.toStringTag in item)
        && !(Symbol.iterator in item);
}

function deepClone(source: any): any {
    if (React.isValidElement(source) || !isPlainObject(source)) return source;
    const output: Record<string, any> = {};
    Object.keys(source).forEach((key) => {
        output[key] = deepClone(source[key]);
    });
    return output;
}

export interface DeepmergeOptions {
    clone?: boolean;
}

export function deepmerge<T = any>(target: T, source: unknown, options: DeepmergeOptions = { clone: true }): T {
    const output: any = options.clone ? { ...target } : target;
    if (isPlainObject(target) && isPlainObject(source)) {
        Object.keys(source).forEach((key) => {
            if (React.isValidElement(source[key])) {
                output[key] = source[key];
            } else if (isPlainObject(source[key]) && Object.prototype.hasOwnProperty.call(target, key) && isPlainObject((target as any)[key])) {
                output[key] = deepmerge((target as any)[key], source[key], options);
            } else if (options.clone) {
                output[key] = isPlainObject(source[key]) ? deepClone(source[key]) : source[key];
            } else {
                output[key] = source[key];
            }
        });
    }
    return output;
}

export function capitalize(string: string): string {
    if (typeof string !== 'string') throw new Error('MUI: `capitalize(string)` expects a string argument.');
    return string.charAt(0).toUpperCase() + string.slice(1);
}

export function resolveProps<T extends Record<string, any>>(defaultProps: Record<string, any>, props: T): T {
    const output: Record<string, any> = { ...props };
    Object.keys(defaultProps).forEach((propName) => {
        if (propName.toString().match(/^(components|slots)$/)) {
            output[propName] = { ...defaultProps[propName], ...output[propName] };
        } else if (propName.toString().match(/^(componentsProps|slotProps)$/)) {
            const defaultSlotProps = defaultProps[propName] || {};
            const slotProps = props[propName];
            output[propName] = {};
            if (!slotProps || !Object.keys(slotProps)) {
                output[propName] = defaultSlotProps;
            } else if (!defaultSlotProps || !Object.keys(defaultSlotProps)) {
                output[propName] = slotProps;
            } else {
                output[propName] = { ...slotProps };
                Object.keys(defaultSlotProps).forEach((slotPropName) => {
                    output[propName][slotPropName] = resolveProps(defaultSlotProps[slotPropName], slotProps[slotPropName]);
                });
            }
        } else if (output[propName] === undefined) {
            output[propName] = defaultProps[propName];
        }
    });
    return output as T;
}

// ---------------------------------------------------------------- clsx

function toVal(mix: any): string {
    let k: any;
    let y: string;
    let str = '';
    if (typeof mix === 'string' || typeof mix === 'number') {
        str += mix;
    } else if (typeof mix === 'object') {
        if (Array.isArray(mix)) {
            const len = mix.length;
            for (k = 0; k < len; k++) {
                if (mix[k] && (y = toVal(mix[k]))) {
                    if (str) str += ' ';
                    str += y;
                }
            }
        } else {
            for (y in mix) {
                if (mix[y]) {
                    if (str) str += ' ';
                    str += y;
                }
            }
        }
    }
    return str;
}

export function clsx(...args: any[]): string {
    let i = 0;
    let tmp: any;
    let x: string;
    let str = '';
    const len = args.length;
    for (; i < len; i++) {
        if ((tmp = args[i]) && (x = toVal(tmp))) {
            if (str) str += ' ';
            str += x;
        }
    }
    return str;
}

// ---------------------------------------------------------------- class names

const defaultGenerator = (componentName: string) => componentName;
let generate = defaultGenerator;

/** MUI's ClassNameGenerator: the hook that could rename `Mui*` classes (unused here). */
export const ClassNameGenerator = {
    configure(generator: (componentName: string) => string) {
        generate = generator;
    },
    generate(componentName: string) {
        return generate(componentName);
    },
    reset() {
        generate = defaultGenerator;
    },
};

export const globalStateClasses: Record<string, string> = {
    active: 'active',
    checked: 'checked',
    completed: 'completed',
    disabled: 'disabled',
    error: 'error',
    expanded: 'expanded',
    focused: 'focused',
    focusVisible: 'focusVisible',
    open: 'open',
    readOnly: 'readOnly',
    required: 'required',
    selected: 'selected',
};

/** `MuiPaper` + `root` → `MuiPaper-root`; a state (`selected`) → `Mui-selected`. */
export function generateUtilityClass(componentName: string, slot: string, globalStatePrefix = 'Mui'): string {
    const globalStateClass = globalStateClasses[slot];
    return globalStateClass ? `${globalStatePrefix}-${globalStateClass}` : `${ClassNameGenerator.generate(componentName)}-${slot}`;
}

export function isGlobalState(slot: string): boolean {
    return globalStateClasses[slot] !== undefined;
}

export function generateUtilityClasses<T extends string>(componentName: string, slots: T[], globalStatePrefix = 'Mui'): Record<T, string> {
    const result = {} as Record<T, string>;
    slots.forEach((slot) => {
        result[slot] = generateUtilityClass(componentName, slot, globalStatePrefix);
    });
    return result;
}

export function composeClasses<K extends string>(
    slots: Record<K, ReadonlyArray<string | false | undefined | null>>,
    getUtilityClass: (slot: string) => string,
    classes?: Record<string, string> | undefined,
): Record<K, string> {
    const output = {} as Record<K, string>;
    (Object.keys(slots) as K[]).forEach((slot) => {
        output[slot] = slots[slot]
            .reduce<string[]>((acc, key) => {
                if (key) {
                    const utilityClass = getUtilityClass(key);
                    if (utilityClass !== '') acc.push(utilityClass);
                    if (classes && classes[key]) acc.push(classes[key]);
                }
                return acc;
            }, [])
            .join(' ');
    });
    return output;
}
