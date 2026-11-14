/**
 * The style cache: which blocks are in the page, which class names stand for
 * which styles, and where new rules go. Ported from @emotion/cache 11.14 and
 * @emotion/utils 1.4 (MIT, Emotion team).
 *
 * In the browser a cache adopts the tags the server rendered for it (marked
 * `data-ez-css="<key> <name> <name>…"`), so nothing is inserted twice, and
 * writes new rules through its StyleSheet. On the server it keeps each block's
 * rules in `inserted[name]` for the registry to flush into the HTML (Emotion's
 * "compat" mode, which ThemeRegistry used).
 */
import { StyleSheet, STYLE_ATTRIBUTE } from './sheet';
import { compileRules } from './stylis';
import type { SerializedStyles } from './serialize';

export const isBrowser = typeof document !== 'undefined';

export interface CacheOptions {
    key: string;
    nonce?: string;
    container?: Node;
    speedy?: boolean;
    prepend?: boolean;
    insertionPoint?: HTMLElement;
}

export interface StyleCache {
    key: string;
    sheet: StyleSheet;
    nonce?: string;
    /** name → true once inserted (browser), or name → its rules (server). */
    inserted: Record<string, string | true>;
    /** class name → its styles, for a class handed on to another styled element. */
    registered: Record<string, string>;
    /**
     * Server only. Set (by the registry) when the rules are collected and
     * flushed into the HTML; unset, each element renders its own <style>.
     */
    compat?: boolean;
    insert(selector: string, serialized: SerializedStyles, sheet: StyleSheet, shouldCache: boolean): string | void;
}

export function createCache(options: CacheOptions): StyleCache {
    const { key } = options;
    if (!key) throw new Error('A style cache needs a `key`: it prefixes every class name the cache makes.');

    const inserted: StyleCache['inserted'] = {};

    if (isBrowser) {
        // Server-rendered tags, out of the way of React's hydration: the
        // default cache moves every one of them into <head>, as Emotion's did.
        if (key === 'css') {
            document.querySelectorAll<HTMLStyleElement>(`style[${STYLE_ATTRIBUTE}]:not([data-s])`).forEach((tag) => {
                if ((tag.getAttribute(STYLE_ATTRIBUTE) || '').indexOf(' ') === -1) return;
                document.head.appendChild(tag);
                tag.setAttribute('data-s', '');
            });
        }

        const container = options.container || document.head;
        const nodesToHydrate: HTMLStyleElement[] = [];
        document.querySelectorAll<HTMLStyleElement>(`style[${STYLE_ATTRIBUTE}^="${key} "]`).forEach((tag) => {
            const names = (tag.getAttribute(STYLE_ATTRIBUTE) || '').split(' ');
            for (let i = 1; i < names.length; i++) inserted[names[i]] = true;
            nodesToHydrate.push(tag);
        });

        const cache: StyleCache = {
            key,
            sheet: new StyleSheet({
                key,
                container,
                nonce: options.nonce,
                speedy: options.speedy,
                prepend: options.prepend,
                insertionPoint: options.insertionPoint,
            }),
            nonce: options.nonce,
            inserted,
            registered: {},
            insert(selector, serialized, sheet, shouldCache) {
                const rules = compileRules(selector ? `${selector}{${serialized.styles}}` : serialized.styles);
                for (const rule of rules) sheet.insert(rule);
                if (shouldCache) cache.inserted[serialized.name] = true;
            },
        };
        cache.sheet.hydrate(nodesToHydrate);
        return cache;
    }

    // Server: no document. Rules are kept for the registry to flush.
    const cache: StyleCache = {
        key,
        sheet: new StyleSheet({ key, container: null as unknown as Node, nonce: options.nonce, speedy: options.speedy, prepend: options.prepend }),
        nonce: options.nonce,
        inserted,
        registered: {},
        insert(selector, serialized, _sheet, shouldCache) {
            const rules = compileRules(selector ? `${selector}{${serialized.styles}}` : serialized.styles).join('');
            if (!cache.compat) {
                if (shouldCache) cache.inserted[serialized.name] = true;
                return rules;
            }
            if (shouldCache) cache.inserted[serialized.name] = rules;
            else return rules;
        },
    };
    return cache;
}

/**
 * Split a className into the ones this cache made (their styles are pushed
 * onto `registeredStyles`, to be merged into the new block) and the rest,
 * which are returned to be kept as they are.
 */
export function getRegisteredStyles(registered: Record<string, string>, registeredStyles: string[], classNames: string): string {
    let rawClassName = '';
    classNames.split(' ').forEach((className) => {
        if (registered[className] !== undefined) registeredStyles.push(`${registered[className]};`);
        else if (className) rawClassName += `${className} `;
    });
    return rawClassName;
}

export function registerStyles(cache: StyleCache, serialized: SerializedStyles, isStringTag: boolean) {
    const className = `${cache.key}-${serialized.name}`;
    // Only a class that can reach another styled element needs remembering:
    // one on a component (which may pass it on), or anything a registry serves.
    if ((isStringTag === false || (isBrowser === false && cache.compat !== undefined)) && cache.registered[className] === undefined) {
        cache.registered[className] = serialized.styles;
    }
}

/** Insert a block (and the keyframes it uses) once. On the server, returns its rules. */
export function insertStyles(cache: StyleCache, serialized: SerializedStyles, isStringTag: boolean): string | void {
    registerStyles(cache, serialized, isStringTag);
    const className = `${cache.key}-${serialized.name}`;
    if (cache.inserted[serialized.name] === undefined) {
        let stylesForSSR = '';
        let current: SerializedStyles | undefined = serialized;
        do {
            const maybeStyles = cache.insert(serialized === current ? `.${className}` : '', current, cache.sheet, true);
            if (!isBrowser && maybeStyles !== undefined) stylesForSSR += maybeStyles;
            current = current.next;
        } while (current !== undefined);
        if (!isBrowser && stylesForSSR.length !== 0) return stylesForSSR;
    }
}
