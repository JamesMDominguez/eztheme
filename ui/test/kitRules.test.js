/**
 * The kit keeps the README rules, and the theme rules reach it.
 *
 *   - Plain React and CSS Modules: no sx, no MUI, no hex literals.
 *   - Each kit component carries its stable ez-* class.
 *   (How globals.css and form-core's TYPE meet the kit is checked in the app.)
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const KIT = ['Text', 'Button', 'IconButton', 'Chip', 'Dialog', 'Menu', 'Tooltip', 'Select', 'TextField', 'ButtonBase', 'Shell', 'NavRail', 'Sheet'];
const fileSource = (name) => fs.readFileSync(path.join(root, 'src', `${name}.tsx`), 'utf8');
const kitFile = (name) => name;
const css = (name) => fs.readFileSync(path.join(root, `src/${name}.module.css`), 'utf8');

describe('kit rules', () => {
    it.each(KIT)('%s is plain React: no sx, no MUI, no hex', (name) => {
        const code = fileSource(kitFile(name)).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
        expect(code).not.toMatch(/['"]@mui\//);
        expect(code).not.toMatch(/\bsx=/);
        expect(code).not.toMatch(/['"]\.\/mui\//);
        expect(code).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    });

    it('the kit stylesheets carry no hex literals', () => {
        for (const f of fs.readdirSync(path.join(root, 'src')).filter((x) => x.endsWith('.module.css'))) {
            const text = fs.readFileSync(path.join(root, 'src', f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
            expect([f, text.match(/#[0-9a-fA-F]{3,8}\b/g)]).toEqual([f, null]);
        }
    });

    it.each([
        ['Text', 'ez-text'], ['Button', 'ez-button'], ['IconButton', 'ez-icon-button'], ['Chip', 'ez-chip'],
        ['Dialog', 'ez-dialog-paper'], ['Menu', 'ez-menu-item'], ['Tooltip', 'ez-tooltip'], ['Select', 'ez-select'],
        ['TextField', 'ez-text-field'], ['ButtonBase', 'ez-button-base'], ['Radio', 'ez-radio'], ['Drawer', 'ez-drawer-paper'],
        ['Shell', 'ez-shell'], ['NavRail', 'ez-nav-rail-item'], ['Sheet', 'ez-sheet'],
    ])('%s renders its stable %s class', (name, cls) => {
        expect(fileSource(kitFile(name))).toContain(`'${cls}'`);
    });
});
