/**
 * @vitest-environment node
 *
 * What an app can import from the built package: every component and its CSS
 * Modules (apps import `@ezinputs/ui/layout.module.css` directly), and the
 * package.json.
 */
import { describe, it, expect } from 'vitest';
import pkg from '../package.json';

describe('package exports', () => {
    // Node picks the longer matching pattern, so .css never falls to './*' (which adds .js).
    it('maps a .css path to the stylesheet itself', () => expect(pkg.exports['./*.css']).toBe('./dist/*.css'));

    it('exposes package.json', () => expect(pkg.exports['./package.json']).toBe('./package.json'));
});
