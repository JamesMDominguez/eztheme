/**
 * Nested CSS text → flat rules. A port of stylis 4.2 (MIT, Sultan Tarimo) —
 * its tokenizer, parser and serializer, kept verbatim — plus the two plugins
 * Emotion's cache always runs, `compat` and `removeLabel` (from @emotion/cache
 * 11.14, MIT). The prefixer is left out: the app targets current browsers, and
 * every prefixed declaration it wrote came before the standard one, which wins.
 */

export interface Element {
    value: string;
    root: Element | null;
    parent: Element | null;
    type: string;
    props: string[] | string;
    children: Element[] | string;
    line: number;
    column: number;
    length: number;
    return: string;
}

export const COMMENT = 'comm';
export const RULESET = 'rule';
export const DECLARATION = 'decl';
export const IMPORT = '@import';
export const KEYFRAMES = '@keyframes';
export const LAYER = '@layer';

// ---------------------------------------------------------------- Utility

const abs = Math.abs;
const from = String.fromCharCode;
const trim = (value: string) => value.trim();
const replace = (value: string, pattern: string | RegExp, replacement: string) => value.replace(pattern, replacement);
const indexof = (value: string, search: string) => value.indexOf(search);
const charat = (value: string, index: number) => value.charCodeAt(index) | 0;
const substr = (value: string, begin: number, end?: number) => value.slice(begin, end);
const strlen = (value: string) => value.length;
const sizeof = (value: unknown[]) => value.length;
function append<T>(value: T, array: T[]): T {
    array.push(value);
    return value;
}

// ---------------------------------------------------------------- Tokenizer

let line = 1;
let column = 1;
let length = 0;
let position = 0;
let character = 0;
let characters = '';

function node(value: string, root: Element | null, parent: Element | null, type: string, props: any, children: any, len: number): Element {
    return { value, root, parent, type, props, children, line, column, length: len, return: '' };
}

export function char(): number {
    return character;
}

export function prev(): number {
    character = position > 0 ? charat(characters, --position) : 0;
    if ((column--, character === 10)) (column = 1), line--;
    return character;
}

export function next(): number {
    character = position < length ? charat(characters, position++) : 0;
    if ((column++, character === 10)) (column = 1), line++;
    return character;
}

export function peek(): number {
    return charat(characters, position);
}

export function caret(): number {
    return position;
}

export function slice(begin: number, end: number): string {
    return substr(characters, begin, end);
}

export function getPosition(): number {
    return position;
}

export function token(type: number): number {
    switch (type) {
        // \0 \t \n \r \s whitespace token
        case 0: case 9: case 10: case 13: case 32:
            return 5;
        // ! + , / > @ ~ isolate token
        case 33: case 43: case 44: case 47: case 62: case 64: case 126:
        // ; { } breakpoint token
        case 59: case 123: case 125:
            return 4;
        // : accompanied token
        case 58:
            return 3;
        // " ' ( [ opening delimit token
        case 34: case 39: case 40: case 91:
            return 2;
        // ) ] closing delimit token
        case 41: case 93:
            return 1;
    }
    return 0;
}

export function alloc(value: string): any[] {
    line = column = 1;
    length = strlen((characters = value));
    position = 0;
    return [];
}

export function dealloc<T>(value: T): T {
    characters = '';
    return value;
}

export function delimit(type: number): string {
    return trim(slice(position - 1, delimiter(type === 91 ? type + 2 : type === 40 ? type + 1 : type)));
}

function whitespace(type: number): string {
    while ((character = peek())) {
        if (character < 33) next();
        else break;
    }
    return token(type) > 2 || token(character) > 3 ? '' : ' ';
}

function escaping(index: number, count: number): string {
    while (--count && next()) {
        // not 0-9 A-F a-f
        if (character < 48 || character > 102 || (character > 57 && character < 65) || (character > 70 && character < 97)) break;
    }
    return slice(index, caret() + (count < 6 && peek() == 32 && next() == 32 ? 1 : 0));
}

function delimiter(type: number): number {
    while (next()) {
        switch (character) {
            // ] ) " '
            case type:
                return position;
            // " '
            case 34: case 39:
                if (type !== 34 && type !== 39) delimiter(character);
                break;
            // (
            case 40:
                if (type === 41) delimiter(type);
                break;
            // \
            case 92:
                next();
                break;
        }
    }
    return position;
}

function commenter(type: number, index: number): string {
    while (next()) {
        // //
        if (type + character === 47 + 10) break;
        // /*
        else if (type + character === 42 + 42 && peek() === 47) break;
    }
    return `/*${slice(index, position - 1)}*${from(type === 47 ? type : next())}`;
}

export function identifier(index: number): string {
    while (!token(peek())) next();
    return slice(index, position);
}

// ---------------------------------------------------------------- Parser

export function compile(value: string): Element[] {
    return dealloc(parse('', null, null, null, [''], (value = alloc(value) as any), 0, [0], value as any));
}

function parse(value: string, root: Element | null, parent: Element | null, rule: any, rules: string[], rulesets: any, pseudo: number, points: number[], declarations: any): Element[] {
    let index = 0;
    let offset = 0;
    let len = pseudo;
    let atrule = 0;
    let property = 0;
    let previous = 0;
    let variable = 1;
    let scanning = 1;
    let ampersand = 1;
    let chr = 0;
    let type = '';
    let props: any = rules;
    let children: any = rulesets;
    let reference = rule;
    let chars = type;

    while (scanning) {
        switch (((previous = chr), (chr = next()))) {
            // (
            case 40:
                if (previous != 108 && charat(chars, len - 1) == 58) {
                    if (indexof((chars += replace(delimit(chr), '&', '&\f')), '&\f') != -1) ampersand = -1;
                    break;
                }
            // " ' [
            case 34: case 39: case 91:
                chars += delimit(chr);
                break;
            // \t \n \r \s
            case 9: case 10: case 13: case 32:
                chars += whitespace(previous);
                break;
            // \
            case 92:
                chars += escaping(caret() - 1, 7);
                continue;
            // /
            case 47:
                switch (peek()) {
                    case 42: case 47:
                        append(comment(commenter(next(), caret()), root, parent), declarations);
                        break;
                    default:
                        chars += '/';
                }
                break;
            // {
            case 123 * variable:
                points[index++] = strlen(chars) * ampersand;
            // } ; \0
            case 125 * variable: case 59: case 0:
                switch (chr) {
                    // \0 }
                    case 0: case 125:
                        scanning = 0;
                    // ;
                    case 59 + offset:
                        if (ampersand == -1) chars = replace(chars, /\f/g, '');
                        if (property > 0 && strlen(chars) - len) {
                            append(
                                property > 32
                                    ? declaration(`${chars};`, rule, parent, len - 1)
                                    : declaration(`${replace(chars, ' ', '')};`, rule, parent, len - 2),
                                declarations,
                            );
                        }
                        break;
                    // @ ;
                    case 59:
                        chars += ';';
                    // { rule/at-rule
                    default:
                        append((reference = ruleset(chars, root, parent, index, offset, rules, points, type, (props = []), (children = []), len)), rulesets);
                        if (chr === 123) {
                            if (offset === 0) {
                                parse(chars, root, reference, reference, props, rulesets, len, points, children);
                            } else {
                                switch (atrule === 99 && charat(chars, 3) === 110 ? 100 : atrule) {
                                    // d l m s
                                    case 100: case 108: case 109: case 115:
                                        parse(
                                            value,
                                            reference,
                                            reference,
                                            rule && append(ruleset(value, reference, reference, 0, 0, rules, points, type, rules, (props = []), len), children),
                                            rules,
                                            children,
                                            len,
                                            points,
                                            rule ? props : children,
                                        );
                                        break;
                                    default:
                                        parse(chars, reference, reference, reference, [''], children, 0, points, children);
                                }
                            }
                        }
                }
                index = offset = property = 0;
                variable = ampersand = 1;
                type = chars = '';
                len = pseudo;
                break;
            // :
            case 58:
                len = 1 + strlen(chars);
                property = previous;
            default:
                if (variable < 1) {
                    if (chr == 123) --variable;
                    else if (chr == 125 && variable++ == 0 && prev() == 125) continue;
                }
                switch (((chars += from(chr)), chr * variable)) {
                    // &
                    case 38:
                        ampersand = offset > 0 ? 1 : ((chars += '\f'), -1);
                        break;
                    // ,
                    case 44:
                        points[index++] = (strlen(chars) - 1) * ampersand;
                        ampersand = 1;
                        break;
                    // @
                    case 64:
                        // -
                        if (peek() === 45) chars += delimit(next());
                        atrule = peek();
                        offset = len = strlen((type = chars += identifier(caret())));
                        chr++;
                        break;
                    // -
                    case 45:
                        if (previous === 45 && strlen(chars) == 2) variable = 0;
                }
        }
    }
    return rulesets;
}

function ruleset(value: string, root: Element | null, parent: Element | null, index: number, offset: number, rules: string[], points: number[], type: string, props: string[], children: any, len: number): Element {
    let post = offset - 1;
    const rule = offset === 0 ? rules : [''];
    const size = sizeof(rule);
    for (let i = 0, j = 0, k = 0; i < index; ++i) {
        for (let x = 0, y = substr(value, post + 1, (post = abs((j = points[i])))), z = value; x < size; ++x) {
            if ((z = trim(j > 0 ? `${rule[x]} ${y}` : replace(y, /&\f/g, rule[x])))) props[k++] = z;
        }
    }
    return node(value, root, parent, offset === 0 ? RULESET : type, props, children, len);
}

function comment(value: string, root: Element | null, parent: Element | null): Element {
    return node(value, root, parent, COMMENT, from(char()), substr(value, 2, -2), 0);
}

function declaration(value: string, root: Element | null, parent: Element | null, len: number): Element {
    return node(value, root, parent, DECLARATION, substr(value, 0, len), substr(value, len + 1, -1), len);
}

// ---------------------------------------------------------------- Serializer

export type Middleware = (element: Element, index: number, children: Element[], callback: Middleware) => string | void;

export function serialize(children: Element[], callback: Middleware): string {
    let output = '';
    const len = sizeof(children);
    for (let i = 0; i < len; i++) output += callback(children[i], i, children, callback) || '';
    return output;
}

export function stringify(element: Element, _index: number, children: any, callback: Middleware): string {
    switch (element.type) {
        case LAYER:
            if ((element.children as Element[]).length) break;
        case IMPORT: case DECLARATION:
            return (element.return = element.return || element.value);
        case COMMENT:
            return '';
        case KEYFRAMES:
            return (element.return = `${element.value}{${serialize(element.children as Element[], callback)}}`);
        case RULESET:
            element.value = (element.props as string[]).join(',');
    }
    return strlen((children = serialize(element.children as Element[], callback)))
        ? (element.return = `${element.value}{${children}}`)
        : '';
}

export function middleware(collection: Middleware[]): Middleware {
    const len = sizeof(collection);
    return (element, index, children, callback) => {
        let output = '';
        for (let i = 0; i < len; i++) output += collection[i](element, index, children, callback) || '';
        return output;
    };
}

/** Hands each finished top-level rule to `callback`, as Emotion inserts them. */
export function rulesheet(callback: (rule: string) => void): Middleware {
    return (element) => {
        if (!element.root) {
            const rule = element.return;
            if (rule) callback(rule);
        }
    };
}

// ---------------------------------------------------------------- Emotion's plugins

function identifierWithPointTracking(begin: number, points: number[], index: number): string {
    let previous = 0;
    let chr = 0;
    for (;;) {
        previous = chr;
        chr = peek();
        // &\f
        if (previous === 38 && chr === 12) points[index] = 1;
        if (token(chr)) break;
        next();
    }
    return slice(begin, position);
}

function toRules(parsed: string[], points: number[]): string[] {
    let index = -1;
    let chr = 44;
    do {
        switch (token(chr)) {
            case 0:
                if (chr === 38 && peek() === 12) points[index] = 1;
                parsed[index] += identifierWithPointTracking(position - 1, points, index);
                break;
            case 2:
                parsed[index] += delimit(chr);
                break;
            case 4:
                if (chr === 44) {
                    parsed[++index] = peek() === 58 ? '&\f' : '';
                    points[index] = parsed[index].length;
                    break;
                }
            default:
                parsed[index] += from(chr);
        }
    } while ((chr = next()));
    return parsed;
}

const getRules = (value: string, points: number[]) => dealloc(toRules(alloc(value), points));

const fixedElements = new WeakMap<Element, boolean>();

export const compat: Middleware = (element) => {
    if (element.type !== 'rule' || !element.parent || element.length < 1) return;
    const { value } = element;
    let parent: Element | null = element.parent;
    const isImplicitRule = element.column === parent.column && element.line === parent.line;
    while (parent.type !== 'rule') {
        parent = parent.parent;
        if (!parent) return;
    }
    if ((element.props as string[]).length === 1 && value.charCodeAt(0) !== 58 && !fixedElements.get(parent)) return;
    if (isImplicitRule) return;
    fixedElements.set(element, true);
    const points: number[] = [];
    const rules = getRules(value, points);
    const parentRules = parent.props as string[];
    for (let i = 0, k = 0; i < rules.length; i++) {
        for (let j = 0; j < parentRules.length; j++, k++) {
            (element.props as string[])[k] = points[i] ? rules[i].replace(/&\f/g, parentRules[j]) : `${parentRules[j]} ${rules[i]}`;
        }
    }
};

export const removeLabel: Middleware = (element) => {
    if (element.type === 'decl') {
        const { value } = element;
        if (value.charCodeAt(0) === 108 /* l */ && value.charCodeAt(2) === 98 /* b */) {
            element.return = '';
            element.value = '';
        }
    }
};

/** CSS text → the flat rules Emotion would insert, in order. */
export function compileRules(css: string, extraPlugins: Middleware[] = []): string[] {
    const rules: string[] = [];
    const serializer = middleware([compat, removeLabel, ...extraPlugins, stringify, rulesheet((rule) => rules.push(rule))]);
    serialize(compile(css), serializer);
    return rules;
}
