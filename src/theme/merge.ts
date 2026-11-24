/**
 * The deep merge the theme builders use: plain objects merge key by key,
 * everything else (arrays, strings, functions) is replaced by the source's.
 * Ported from @mui/utils 5.17 deepmerge (MIT, MUI team), without the React
 * element check: theme data holds no elements.
 */
export function isPlainObject(item: unknown): item is Record<string, any> {
    if (typeof item !== 'object' || item === null) return false;
    const prototype = Object.getPrototypeOf(item);
    return (prototype === null || prototype === Object.prototype || Object.getPrototypeOf(prototype) === null)
        && !(Symbol.toStringTag in item)
        && !(Symbol.iterator in item);
}

function deepClone(source: any): any {
    if (!isPlainObject(source)) return source;
    const output: Record<string, any> = {};
    Object.keys(source).forEach((key) => {
        output[key] = deepClone(source[key]);
    });
    return output;
}

export function deepmerge<T = any>(target: T, source: unknown, options: { clone?: boolean } = { clone: true }): T {
    const output: any = options.clone ? { ...target } : target;
    if (isPlainObject(target) && isPlainObject(source)) {
        Object.keys(source).forEach((key) => {
            if (isPlainObject(source[key]) && Object.prototype.hasOwnProperty.call(target, key) && isPlainObject((target as any)[key])) {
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
