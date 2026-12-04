import * as React from 'react';
import { Page, Section, Example } from '../docs/blocks';

export default function OtherAppsPage() {
    return (
        <Page
            title="Other apps"
            lede="How an app outside ezInputs takes ezInputs' look from the kit: the theme sheet, the fonts, the rail and the bar. Chess Coach and Photo Studio are built this way, so one kit release keeps them the same."
        >
            <Section title="The theme">
                <p>
                    <code>@ezinputs/ui/themes/ezinputs.css</code> is ezInputs as ezinputs.com shows it: eztheme's Light and Dark app themes, the brand's gold accent
                    (<code>--ez-accent-ink</code> is the accent as text and icons), the Studio surfaces under eztheme studio.css's short names (<code>--bg</code>,{' '}
                    <code>--sheet</code>, <code>--card</code>, <code>--row</code>), Inter and Newsreader by name (<code>--sans</code>, <code>--serif</code>), the 64px
                    bar height, and every kit variable the theme blocks leave unset. It is built from eztheme's own themes, so it cannot drift from them.
                </p>
                <Example
                    code={`import '@ezinputs/ui/styles';
import '@ezinputs/ui/themes/ezinputs.css';
import '@ezinputs/ui/appBar.css';

<html data-ez-look="m3" data-eztheme="light">   <!-- or "dark"; follow the app's Appearance setting -->`}
                >
                    <span className="d-muted">Load it after eztheme studio.css if the app uses it.</span>
                </Example>
            </Section>

            <Section title="The fonts">
                <p>
                    The theme names the fonts; the app bundles them, so they work offline. With Vite, set <code>base: './'</code> so the font files are found beside
                    the stylesheet, and serve <code>.woff2</code> as <code>font/woff2</code>.
                </p>
                <Example
                    code={`npm install @fontsource-variable/inter @fontsource-variable/newsreader

import '@fontsource-variable/inter';
import '@fontsource-variable/newsreader';
import '@fontsource-variable/newsreader/wght-italic.css';`}
                >
                    <span className="d-muted">Both are under the SIL Open Font License; list them in the app's notices.</span>
                </Example>
            </Section>

            <Section title="The rail and the bar">
                <p>
                    Mount the kit's <code>NavRail</code> with the kit's Material icons at their default size and no overrides: its items are ezInputs' rail as
                    measured. Put the top bar's classes from <code>appBar.css</code> on the app's own header markup (see App bar).
                </p>
            </Section>

            <Section title="Icons on plain-JS pages">
                <p>A page that writes HTML strings draws the same icons with <code>iconMarkup</code>:</p>
                <Example
                    code={`import { iconMarkup } from '@ezinputs/ui/iconMarkup';
import RefreshRounded from '@ezinputs/ui/icons/RefreshRounded';

button.innerHTML = iconMarkup(RefreshRounded);`}
                >
                    <span className="d-muted">The same SVG and classes the component renders.</span>
                </Example>
            </Section>

            <Section title="Updating">
                <p>
                    The apps bundle the kit, so a kit change reaches them with a release, a version bump in each app and a rebuild. Because the look lives in the
                    kit, that one release keeps every app the same.
                </p>
            </Section>
        </Page>
    );
}
