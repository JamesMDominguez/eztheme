import * as React from 'react';
import '@ezinputs/ui/appBar.css';
import SearchRounded from '@ezinputs/ui/icons/SearchRounded';
import DarkModeRounded from '@ezinputs/ui/icons/DarkModeRounded';
import RefreshRounded from '@ezinputs/ui/icons/RefreshRounded';
import VolumeUpRounded from '@ezinputs/ui/icons/VolumeUpRounded';
import { Page, Section, Example, ClassTable } from '../docs/blocks';
import photoStudioLogo from '../assets/photo-studio-logo.svg';
import chessCoachLogo from '../assets/chess-coach-logo.svg';

// The bar as an app's own markup wears it, on the ground colour.
function Bar({ search = true }: { search?: boolean }) {
    return (
        <div style={{ width: '100%', background: 'var(--ez-surface-muted, var(--ez-bg))', borderRadius: 12 }}>
            <header className="ez-app-bar">
                <div className="ez-app-bar-brand">
                    <img className="ez-app-bar-logo" src={search ? photoStudioLogo : chessCoachLogo} alt="" />
                    {search ? 'Photo Studio' : 'Chess Coach'}
                </div>
                {search ? (
                    <label className="ez-app-bar-search">
                        <SearchRounded />
                        <input className="ez-app-bar-input" type="search" placeholder="Search photos, groups or clients…" aria-label="Search" />
                    </label>
                ) : (
                    <span style={{ flex: 1 }} />
                )}
                <div className="ez-app-bar-actions">
                    {!search && (
                        <button className="ez-app-bar-action" type="button" aria-label="Voice">
                            <VolumeUpRounded />
                        </button>
                    )}
                    <button className="ez-app-bar-action" type="button" aria-label="Appearance">
                        <DarkModeRounded />
                    </button>
                    <button className="ez-app-bar-action" type="button" aria-label="Refresh">
                        <RefreshRounded />
                    </button>
                </div>
            </header>
        </div>
    );
}

export default function AppBarPage() {
    return (
        <Page
            title="App bar"
            lede="ezInputs' top bar for apps whose shell is plain HTML: the name, a search pill and round icon buttons, as plain classes your own markup wears. Chess Coach and Photo Studio use it, so their bars match each other and ezinputs.com."
            importLine="import '@ezinputs/ui/appBar.css';"
        >
            <Section title="With search">
                <Example
                    layout="column"
                    code={`<header class="ez-app-bar">
  <div class="ez-app-bar-brand"><img class="ez-app-bar-logo" src="logo.svg" alt="">Photo Studio</div>
  <label class="ez-app-bar-search">
    <svg>…</svg>
    <input class="ez-app-bar-input" type="search" placeholder="Search…">
  </label>
  <div class="ez-app-bar-actions">
    <button class="ez-app-bar-action" aria-label="Appearance">…</button>
    <button class="ez-app-bar-action" aria-label="Refresh">…</button>
  </div>
</header>`}
                >
                    <Bar />
                </Example>
            </Section>

            <Section title="Without search">
                <p>An app with nothing to search leaves the middle empty, or puts its own page controls there (Chess Coach shows the open game's title).</p>
                <Example layout="column">
                    <Bar search={false} />
                </Example>
            </Section>

            <Section title="Sizes">
                <p>
                    Measured from ezinputs.com's admin bar. The bar is 64px tall (<code>--ez-bar-height</code>, which the ezInputs theme sets and the NavRail reads
                    to centre its items on the window). The name is 22px next to a 34px logo. The search pill is 48px on the surface-container tone, its text
                    13px/500. Each action is a bare 40px circle with a 20px icon in the text colour at 70%, 4px apart, and a pill of the current colour on hover.
                </p>
                <p>
                    Draw the icons with the kit's: in a React app the icon components; on a plain-JS page <code>iconMarkup</code> (see Other apps).
                </p>
            </Section>

            <Section title="With an app's own CSS">
                <p>
                    The classes sit in the kit's <code>ez-kit</code> layer, so an app's unlayered rules beat them. Element rules such as{' '}
                    <code>{'button { color: inherit }'}</code> or <code>{'input { font: inherit }'}</code> will repaint the bar unless they skip kit parts:
                </p>
                <Example code={`button:not([class*="ez-"]), select, input:not([class*="ez-"]) { font: inherit; color: inherit; }`}>
                    <span className="d-muted">That is why the search input carries ez-app-bar-input.</span>
                </Example>
            </Section>

            <Section title="Classes">
                <ClassTable
                    rows={[
                        ['ez-app-bar', 'The bar: a 64px row.'],
                        ['ez-app-bar-brand', 'The name, 22px, beside the logo.'],
                        ['ez-app-bar-logo', 'The 34px logo.'],
                        ['ez-app-bar-search', 'The 48px search pill (a label around the icon and the input).'],
                        ['ez-app-bar-input', 'The search input, 13px/500.'],
                        ['ez-app-bar-actions', 'The row of actions, 4px apart.'],
                        ['ez-app-bar-action', 'One 40px round icon button.'],
                    ]}
                />
            </Section>
        </Page>
    );
}
