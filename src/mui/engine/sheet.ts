/**
 * The `<style>` tags a cache writes into. Ported from @emotion/sheet 1.4 (MIT,
 * Emotion team), behaviour for behaviour: in production every rule goes into
 * one tag through `insertRule` (a rule the browser rejects is dropped, as
 * before); in development each rule gets its own tag, so devtools can edit it.
 * With `prepend`, the first tag goes to the very start of its container and
 * the rest follow it, which keeps `globals.css` (linked later in `<head>`)
 * winning every tie.
 */

/** The attribute that marks a tag as ours, and names the blocks it holds. */
export const STYLE_ATTRIBUTE = 'data-ez-css';

export interface StyleSheetOptions {
    key: string;
    container: Node;
    nonce?: string;
    speedy?: boolean;
    prepend?: boolean;
    insertionPoint?: HTMLElement;
}

const isDevelopment = process.env.NODE_ENV !== 'production';

function sheetForTag(tag: HTMLStyleElement): CSSStyleSheet {
    if (tag.sheet) return tag.sheet;
    // A tag only gains its sheet once it is in the document; find it there.
    for (let i = 0; i < document.styleSheets.length; i++) {
        if (document.styleSheets[i].ownerNode === tag) return document.styleSheets[i];
    }
    return undefined as unknown as CSSStyleSheet;
}

function createStyleElement(options: { key: string; nonce?: string }): HTMLStyleElement {
    const tag = document.createElement('style');
    tag.setAttribute(STYLE_ATTRIBUTE, options.key);
    if (options.nonce !== undefined) tag.setAttribute('nonce', options.nonce);
    tag.appendChild(document.createTextNode(''));
    tag.setAttribute('data-s', '');
    return tag;
}

export class StyleSheet {
    isSpeedy: boolean;
    ctr = 0;
    tags: HTMLStyleElement[] = [];
    container: Node;
    key: string;
    nonce?: string;
    prepend?: boolean;
    insertionPoint?: HTMLElement;
    before: Node | null = null;

    constructor(options: StyleSheetOptions) {
        this.isSpeedy = options.speedy === undefined ? !isDevelopment : options.speedy;
        this.nonce = options.nonce;
        this.key = options.key;
        this.container = options.container;
        this.prepend = options.prepend;
        this.insertionPoint = options.insertionPoint;
    }

    private insertTag = (tag: HTMLStyleElement) => {
        let before: Node | null;
        if (this.tags.length === 0) {
            if (this.insertionPoint) before = this.insertionPoint.nextSibling;
            else if (this.prepend) before = this.container.firstChild;
            else before = this.before;
        } else {
            before = this.tags[this.tags.length - 1].nextSibling;
        }
        this.container.insertBefore(tag, before);
        this.tags.push(tag);
    };

    hydrate(nodes: HTMLStyleElement[]) {
        nodes.forEach(this.insertTag);
    }

    insert(rule: string) {
        if (this.ctr % (this.isSpeedy ? 65000 : 1) === 0) this.insertTag(createStyleElement(this));
        const tag = this.tags[this.tags.length - 1];
        if (this.isSpeedy) {
            const sheet = sheetForTag(tag);
            try {
                sheet.insertRule(rule, sheet.cssRules.length);
            } catch {
                // A rule this browser can't parse (a vendor pseudo-class, say)
                // is dropped, as Emotion dropped it.
            }
        } else {
            tag.appendChild(document.createTextNode(rule));
        }
        this.ctr++;
    }

    flush() {
        this.tags.forEach((tag) => tag.parentNode?.removeChild(tag));
        this.tags = [];
        this.ctr = 0;
    }
}
