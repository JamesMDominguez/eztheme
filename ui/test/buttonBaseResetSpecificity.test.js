const fs = require('fs');
const path = require('path');

// A kit button's own styles must lose to any class a caller layers on it — a
// recipe (.cta, .tonal), SegmentedControl's .tab, a page's class — whatever
// order production loads the CSS chunks in. (That globals.css declares the
// same layer order is checked in the app.) They tied on specificity, and in
// production the recipes and .tab load BEFORE Button.module.css, with the
// ButtonBase reset after both: "New contact" on People rendered as bare text,
// and the role segments took the accent colour and Button's small padding.
// (Paths are the subject: these are the kit's button sheets and the global one.)
const read = (rel) => fs.readFileSync(path.join(__dirname, '..', rel), 'utf8');
// Icon too: Button sizes the icons inside it (18px small, 20px medium) with
// rules that only win while Icon's own .medium (1.5rem) shares the layer —
// unlayered, Icon beat every layered Button rule and button icons drew at 24px.
const KIT = ['src/ButtonBase.module.css', 'src/Button.module.css', 'src/IconButton.module.css', 'src/icons/Icon.module.css'];

describe('the kit button sheets', () => {
    it.each(KIT)('%s sits in the ez-kit layer, with the layer order declared first', (file) => {
        const css = read(file);
        const order = css.indexOf('@layer ez-reset, ez-kit;');
        expect(order).toBeGreaterThanOrEqual(0);
        expect(css.indexOf('@layer ez-kit {')).toBeGreaterThan(order);
        // Every rule is inside the block: nothing before it but comments and the order line.
        const before = css.slice(0, css.indexOf('@layer ez-kit {')).replace(/\/\*[\s\S]*?\*\//g, '').replace('@layer ez-reset, ez-kit;', '');
        expect(before.trim()).toBe('');
        expect(css.trimEnd().endsWith('}')).toBe(true);
    });

    it('keeps the ButtonBase reset at zero specificity inside the layer', () => {
        // Button and the reset share the layer, and their chunks still load in
        // either order: :where lets Button's single-class rules win regardless.
        const css = read('src/ButtonBase.module.css');
        expect(css).toMatch(/^:where\(\.root\) \{[^}]*background-color: transparent;[^}]*padding: 0;/m);
        expect(css).toMatch(/@media print \{\s*:where\(\.root\) \{/);
        const bare = css.match(/^\s*\.root\s*\{[^}]*\}/gm) || [];
        bare.forEach((rule) => expect(rule).not.toMatch(/background|padding|border-radius|border:|margin|color:/));
    });
});
