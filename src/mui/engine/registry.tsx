'use client';
/**
 * Server rendering for the style engine, in place of ThemeRegistry's Emotion
 * cache: styles used while the server renders are collected and written into
 * the HTML as `<style data-ez-css="mui <name> …">`, which the browser cache
 * adopts on load (moving the tags to the start of <head>, `prepend` as
 * before), so the first paint is styled and nothing is inserted twice.
 *
 * The package doesn't depend on Next, so the app passes Next's hook in:
 *
 *   import { useServerInsertedHTML } from 'next/navigation';
 *   <StyleRegistry useServerInsertedHTML={useServerInsertedHTML}>{children}</StyleRegistry>
 */
import * as React from 'react';
import { createCache, type CacheOptions, type StyleCache } from './cache';
import { CacheProvider } from './react';
import { STYLE_ATTRIBUTE } from './sheet';

type UseServerInsertedHTML = (callback: () => React.ReactNode) => void;

export interface StyleRegistryProps {
    children: React.ReactNode;
    useServerInsertedHTML: UseServerInsertedHTML;
    /** Defaults to `{ key: 'mui', prepend: true }`, as ThemeRegistry had. */
    options?: CacheOptions;
}

/** A cache that records which blocks it inserted since the last flush. */
export function createRegistryCache(options: CacheOptions = { key: 'mui', prepend: true }): { cache: StyleCache; flush: () => string[] } {
    const cache = createCache(options);
    cache.compat = true;
    const previousInsert = cache.insert;
    let inserted: string[] = [];
    cache.insert = (selector, serialized, sheet, shouldCache) => {
        if (cache.inserted[serialized.name] === undefined) inserted.push(serialized.name);
        return previousInsert(selector, serialized, sheet, shouldCache);
    };
    const flush = () => {
        const names = inserted;
        inserted = [];
        return names;
    };
    return { cache, flush };
}

export function StyleRegistry({ children, useServerInsertedHTML, options }: StyleRegistryProps) {
    const [{ cache, flush }] = React.useState(() => createRegistryCache(options));

    useServerInsertedHTML(() => {
        const names = flush();
        if (names.length === 0) return null;
        let styles = '';
        for (const name of names) {
            const rules = cache.inserted[name];
            if (typeof rules === 'string') styles += rules;
        }
        return <style {...{ [STYLE_ATTRIBUTE]: `${cache.key} ${names.join(' ')}` }} dangerouslySetInnerHTML={{ __html: styles }} />;
    });

    return <CacheProvider value={cache}>{children}</CacheProvider>;
}
