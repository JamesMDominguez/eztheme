/**
 * Style objects, arrays, functions and template strings → one CSS text block
 * and a name. Ported from @emotion/serialize 1.3 (MIT, Emotion team), kept
 * line for line so a block serializes to the same text and the same name as
 * it did under Emotion.
 */
import hashString from './hash';
import unitless from './unitless';

export interface SerializedStyles {
    name: string;
    styles: string;
    next?: SerializedStyles;
}

export interface Keyframes extends SerializedStyles {
    anim: 1;
    toString(): string;
}

export type Registered = Record<string, string>;

const hyphenateRegex = /[A-Z]|^ms/g;
const animationRegex = /_EMO_([^_]+?)_([^]*?)_EMO_/g;

const isCustomProperty = (property: string) => property.charCodeAt(1) === 45;
const isProcessableValue = (value: unknown) => value != null && typeof value !== 'boolean';

const styleNameCache: Record<string, string> = {};
function processStyleName(styleName: string): string {
    let out = styleNameCache[styleName];
    if (out === undefined) {
        out = isCustomProperty(styleName) ? styleName : styleName.replace(hyphenateRegex, '-$&').toLowerCase();
        styleNameCache[styleName] = out;
    }
    return out;
}

// The keyframes met while serializing, chained through `next`.
let cursor: SerializedStyles | undefined;

function processStyleValue(key: string, value: any): any {
    switch (key) {
        case 'animation':
        case 'animationName':
            if (typeof value === 'string') {
                return value.replace(animationRegex, (_match, p1, p2) => {
                    cursor = { name: p1, styles: p2, next: cursor };
                    return p1;
                });
            }
    }
    if (unitless[key] !== 1 && !isCustomProperty(key) && typeof value === 'number' && value !== 0) {
        return `${value}px`;
    }
    return value;
}

function handleInterpolation(mergedProps: any, registered: Registered | undefined, interpolation: any): string {
    if (interpolation == null) return '';
    if (interpolation.__emotion_styles !== undefined) return interpolation;

    switch (typeof interpolation) {
        case 'boolean':
            return '';
        case 'object': {
            if (interpolation.anim === 1) {
                cursor = { name: interpolation.name, styles: interpolation.styles, next: cursor };
                return interpolation.name;
            }
            if (interpolation.styles !== undefined) {
                let next = interpolation.next;
                while (next !== undefined) {
                    cursor = { name: next.name, styles: next.styles, next: cursor };
                    next = next.next;
                }
                return `${interpolation.styles};`;
            }
            return createStringFromObject(mergedProps, registered, interpolation);
        }
        case 'function': {
            if (mergedProps !== undefined) {
                const previousCursor = cursor;
                const result = interpolation(mergedProps);
                cursor = previousCursor;
                return handleInterpolation(mergedProps, registered, result);
            }
            break;
        }
    }

    const asString = interpolation as string;
    if (registered == null) return asString;
    const cached = registered[asString];
    return cached !== undefined ? cached : asString;
}

function createStringFromObject(mergedProps: any, registered: Registered | undefined, obj: any): string {
    let string = '';
    if (Array.isArray(obj)) {
        for (let i = 0; i < obj.length; i++) string += `${handleInterpolation(mergedProps, registered, obj[i])};`;
        return string;
    }
    for (const key in obj) {
        const value = obj[key];
        if (typeof value !== 'object') {
            if (registered != null && registered[value] !== undefined) {
                string += `${key}{${registered[value]}}`;
            } else if (isProcessableValue(value)) {
                string += `${processStyleName(key)}:${processStyleValue(key, value)};`;
            }
        } else if (Array.isArray(value) && typeof value[0] === 'string' && (registered == null || registered[value[0]] === undefined)) {
            for (let i = 0; i < value.length; i++) {
                if (isProcessableValue(value[i])) string += `${processStyleName(key)}:${processStyleValue(key, value[i])};`;
            }
        } else {
            const interpolated = handleInterpolation(mergedProps, registered, value);
            switch (key) {
                case 'animation':
                case 'animationName':
                    string += `${processStyleName(key)}:${interpolated};`;
                    break;
                default:
                    string += `${key}{${interpolated}}`;
            }
        }
    }
    return string;
}

const labelPattern = /label:\s*([^\s;{]+)\s*(;|$)/g;

export function serializeStyles(args: any[], registered?: Registered, mergedProps?: any): SerializedStyles {
    if (args.length === 1 && typeof args[0] === 'object' && args[0] !== null && args[0].styles !== undefined) {
        return args[0];
    }
    let stringMode = true;
    let styles = '';
    cursor = undefined;
    const strings = args[0];
    if (strings == null || strings.raw === undefined) {
        stringMode = false;
        styles += handleInterpolation(mergedProps, registered, strings);
    } else {
        styles += strings[0];
    }
    for (let i = 1; i < args.length; i++) {
        styles += handleInterpolation(mergedProps, registered, args[i]);
        if (stringMode) styles += strings[i];
    }
    labelPattern.lastIndex = 0;
    let identifierName = '';
    let match: RegExpExecArray | null;
    while ((match = labelPattern.exec(styles)) !== null) identifierName += `-${match[1]}`;
    const name = hashString(styles) + identifierName;
    return { name, styles, next: cursor };
}

/** Emotion's `css`: serialize now, interpolate later. */
export function css(...args: any[]): SerializedStyles {
    return serializeStyles(args);
}

/** Emotion's `keyframes`: a named animation that inserts itself where used. */
export function keyframes(...args: any[]): Keyframes {
    const insertable = css(...args);
    const name = `animation-${insertable.name}`;
    return {
        name,
        styles: `@keyframes ${name}{${insertable.styles}}`,
        anim: 1,
        toString() {
            return `_EMO_${this.name}_${this.styles}_EMO_`;
        },
    };
}
