'use client';
/**
 * The React half of the style engine: the cache and theme contexts, the
 * element that inserts a block, `styled` and `Global`. Ported from
 * @emotion/react 11.14 and @emotion/styled 11.14 (MIT, Emotion team).
 *
 * Insertion happens in useInsertionEffect, before layout, as Emotion's did.
 * A class handed to another styled element is merged into that element's own
 * block, so an element still carries one generated class.
 */
import * as React from 'react';
import { createCache, getRegisteredStyles, insertStyles, isBrowser, registerStyles, type StyleCache } from './cache';
import { serializeStyles } from './serialize';
import { StyleSheet, STYLE_ATTRIBUTE } from './sheet';
import isPropValid from './isPropValid';

// In the browser the default cache exists from the start (and moves any
// server-rendered tags into <head>); on the server each render makes its own.
export const CacheContext = React.createContext<StyleCache | null>(isBrowser ? createCache({ key: 'css' }) : null);

export const CacheProvider = CacheContext.Provider;

/** The theme every styled element reads (MUI's ThemeProvider fills it). */
export const ThemeContext = React.createContext<any>({});

/**
 * Render with the cache in context. Server-side with no registry there is
 * none: the first styled element makes one and provides it to everything
 * below, so a block repeated in the subtree is written once (as Emotion's
 * withEmotionCache did).
 */
export function withStyleCache(render: (cache: StyleCache) => React.ReactNode): React.ReactNode {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const cache = React.useContext(CacheContext);
    if (cache === null) {
        const serverCache = createCache({ key: 'css' });
        return <CacheProvider value={serverCache}>{render(serverCache)}</CacheProvider>;
    }
    return render(cache);
}

const useInsertionEffect: typeof React.useLayoutEffect = (React as any)['useInsertion' + 'Effect'] || React.useLayoutEffect;

function Insertion({ cache, serialized, isStringTag }: { cache: StyleCache; serialized: ReturnType<typeof serializeStyles>; isStringTag: boolean }) {
    registerStyles(cache, serialized, isStringTag);
    // On the server, insertion happens now; with no registry collecting the
    // rules, they are rendered here, beside the element.
    const rules = isBrowser ? undefined : insertStyles(cache, serialized, isStringTag);
    useInsertionEffect(() => {
        insertStyles(cache, serialized, isStringTag);
    });
    if (!isBrowser && rules !== undefined) {
        let serializedNames = serialized.name;
        let next = serialized.next;
        while (next !== undefined) {
            serializedNames += ` ${next.name}`;
            next = next.next;
        }
        return <style {...{ [STYLE_ATTRIBUTE]: `${cache.key} ${serializedNames}` }} dangerouslySetInnerHTML={{ __html: rules }} nonce={cache.sheet.nonce} />;
    }
    return null;
}

// ---------------------------------------------------------------- styled

export type ShouldForwardProp = (prop: string) => boolean;

export interface StyledOptions {
    label?: string;
    shouldForwardProp?: ShouldForwardProp;
    target?: string;
}

const testOmitPropsOnStringTag = isPropValid;
const testOmitPropsOnComponent = (key: string) => key !== 'theme';

function getDefaultShouldForwardProp(tag: any): ShouldForwardProp {
    return typeof tag === 'string' && tag.charCodeAt(0) > 96 ? testOmitPropsOnStringTag : testOmitPropsOnComponent;
}

function composeShouldForwardProps(tag: any, options: StyledOptions | undefined, isReal: boolean): ShouldForwardProp | undefined {
    let shouldForwardProp: ShouldForwardProp | undefined;
    if (options) {
        const optionsShouldForwardProp = options.shouldForwardProp;
        shouldForwardProp = tag.__emotion_forwardProp && optionsShouldForwardProp
            ? (propName: string) => tag.__emotion_forwardProp(propName) && optionsShouldForwardProp(propName)
            : optionsShouldForwardProp;
    }
    if (typeof shouldForwardProp !== 'function' && isReal) shouldForwardProp = tag.__emotion_forwardProp;
    return shouldForwardProp;
}

export function createEmotionStyled(tag: any, options?: StyledOptions) {
    const isReal = tag.__emotion_real === tag;
    const baseTag = (isReal && tag.__emotion_base) || tag;
    let identifierName: string | undefined;
    let targetClassName: string | undefined;
    if (options !== undefined) {
        identifierName = options.label;
        targetClassName = options.target;
    }
    const shouldForwardProp = composeShouldForwardProps(tag, options, isReal);
    const defaultShouldForwardProp = shouldForwardProp || getDefaultShouldForwardProp(baseTag);
    const shouldUseAs = !defaultShouldForwardProp('as');

    return function createStyledComponent(...args: any[]): any {
        const styles: any[] = isReal && tag.__emotion_styles !== undefined ? tag.__emotion_styles.slice(0) : [];
        if (identifierName !== undefined) styles.push(`label:${identifierName};`);
        if (args[0] == null || args[0].raw === undefined) {
            styles.push(...args);
        } else {
            const templateStringsArr = args[0];
            styles.push(templateStringsArr[0]);
            for (let i = 1; i < args.length; i++) styles.push(args[i], templateStringsArr[i]);
        }

        const Styled: any = React.forwardRef(function Styled(props: any, ref: any) {
            const contextTheme = React.useContext(ThemeContext);
            // The ref is only handed on as the element's `ref` prop, never read.
            // eslint-disable-next-line react-hooks/refs
            return withStyleCache((cache) => renderStyled(cache, props, ref, contextTheme));
        });

        function renderStyled(cache: StyleCache, props: any, ref: any, contextTheme: any) {
            const FinalTag = (shouldUseAs && props.as) || baseTag;
            let className = '';
            const classInterpolations: string[] = [];
            let mergedProps = props;
            if (props.theme == null) {
                mergedProps = {};
                for (const key in props) mergedProps[key] = props[key];
                mergedProps.theme = contextTheme;
            }
            if (typeof props.className === 'string') {
                className = getRegisteredStyles(cache.registered, classInterpolations, props.className);
            } else if (props.className != null) {
                className = `${props.className} `;
            }
            const serialized = serializeStyles(styles.concat(classInterpolations), cache.registered, mergedProps);
            className += `${cache.key}-${serialized.name}`;
            if (targetClassName !== undefined) className += ` ${targetClassName}`;

            const finalShouldForwardProp = shouldUseAs && shouldForwardProp === undefined ? getDefaultShouldForwardProp(FinalTag) : defaultShouldForwardProp;
            const newProps: any = {};
            for (const key in props) {
                if (shouldUseAs && key === 'as') continue;
                if (finalShouldForwardProp(key)) newProps[key] = props[key];
            }
            newProps.className = className;
            if (ref) newProps.ref = ref;

            return (
                <>
                    <Insertion cache={cache} serialized={serialized} isStringTag={typeof FinalTag === 'string'} />
                    <FinalTag {...newProps} />
                </>
            );
        }

        Styled.displayName = identifierName !== undefined
            ? identifierName
            : `Styled(${typeof baseTag === 'string' ? baseTag : baseTag.displayName || baseTag.name || 'Component'})`;
        Styled.defaultProps = tag.defaultProps;
        Styled.__emotion_real = Styled;
        Styled.__emotion_base = baseTag;
        Styled.__emotion_styles = styles;
        Styled.__emotion_forwardProp = shouldForwardProp;
        Object.defineProperty(Styled, 'toString', {
            value() {
                return targetClassName === undefined ? 'NO_COMPONENT_SELECTOR' : `.${targetClassName}`;
            },
        });
        Styled.withComponent = (nextTag: any, nextOptions?: StyledOptions) => {
            const newStyled = createEmotionStyled(nextTag, { ...options, ...nextOptions, shouldForwardProp: composeShouldForwardProps(Styled, nextOptions, true) });
            return newStyled(...styles);
        };
        return Styled;
    };
}

// ---------------------------------------------------------------- Global

/**
 * Styles for the whole document. They live in a sheet of their own, placed
 * before the cache's first tag, and leave with the component.
 */
export function Global({ styles }: { styles: any }) {
    const theme = React.useContext(ThemeContext);
    return withStyleCache((cache) => <GlobalWithCache cache={cache} styles={styles} theme={theme} />);
}

function GlobalWithCache({ cache, styles, theme }: { cache: StyleCache; styles: any; theme: any }) {
    const serialized = serializeStyles([styles], undefined, theme);
    const sheetRef = React.useRef<[StyleSheet, boolean] | null>(null);

    if (!isBrowser) {
        // Server: the registry (compat) collects it; otherwise render it here.
        let serializedNames = serialized.name;
        let serializedStyles = serialized.styles;
        let next = serialized.next;
        while (next !== undefined) {
            serializedNames += ` ${next.name}`;
            serializedStyles += next.styles;
            next = next.next;
        }
        const shouldCache = cache.compat === true;
        const rules = cache.insert('', { name: serializedNames, styles: serializedStyles }, cache.sheet, shouldCache);
        if (shouldCache) return null;
        return <style {...{ [STYLE_ATTRIBUTE]: `${cache.key}-global ${serializedNames}` }} dangerouslySetInnerHTML={{ __html: rules as string }} nonce={cache.sheet.nonce} />;
    }

    // eslint-disable-next-line react-hooks/rules-of-hooks
    useInsertionEffect(() => {
        const key = `${cache.key}-global`;
        const sheet = new StyleSheet({ key, nonce: cache.sheet.nonce, container: cache.sheet.container, speedy: cache.sheet.isSpeedy });
        let rehydrating = false;
        const node = document.querySelector<HTMLStyleElement>(`style[${STYLE_ATTRIBUTE}="${key} ${serialized.name}"]`);
        if (cache.sheet.tags.length) sheet.before = cache.sheet.tags[0];
        if (node !== null) {
            rehydrating = true;
            node.setAttribute(STYLE_ATTRIBUTE, key);
            sheet.hydrate([node]);
        }
        sheetRef.current = [sheet, rehydrating];
        return () => {
            sheet.flush();
        };
    }, [cache]);

    // eslint-disable-next-line react-hooks/rules-of-hooks
    useInsertionEffect(() => {
        const current = sheetRef.current!;
        const [sheet, rehydrating] = current;
        if (rehydrating) {
            current[1] = false;
            return;
        }
        if (serialized.next !== undefined) insertStyles(cache, serialized.next, true);
        if (sheet.tags.length) {
            sheet.before = sheet.tags[sheet.tags.length - 1].nextElementSibling;
            sheet.flush();
        }
        cache.insert('', serialized, sheet, false);
    }, [cache, serialized.name]);

    return null;
}
