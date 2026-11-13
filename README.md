# @ezinputs/ui — ezinputs' own components

The replacements for MUI, as a workspace package so the app and the other packages (the public form in
`form-react` first) can all use them. The plan, phases and decisions are in `docs/mui-removal-plan.md`.

## Rules

- **Plain React and CSS.** One component per file, with its styles in a CSS Module beside it
  (`Button.tsx` + `Button.module.css`). No MUI, Emotion, `sx` or headless UI library.
  `__tests__/tooling/muiRatchet.test.js` fails if anything here imports `@mui/*`.
- **Native elements first.** `<button>`, `<input>`, `<dialog>`, the Popover API and `:focus-visible`.
  Menus, the combobox and tooltips are our own code, and each ships with a keyboard test: arrow keys,
  type-to-jump, Escape, and focus returning to where it was.
- **Tokens, not values.** Colours come from the `--ez-*` variables (eztheme, published by
  `ThemeTokens`). Spacing, corners, type, row and chip sizes come from the eztheme layout tokens. No hex
  literals.
- **A stable class for stylesheets.** Each component also carries a plain `ez-*` class (`ez-icon`,
  `ez-button`, …), so `globals.css` and the theme personality rules can target it the way they target
  `.Mui*-root` today. While both kinds are on screen, those rules list both: `:is(.MuiSvgIcon-root,
  .ez-icon)`.
- **Nothing changes on screen.** Moving a file off MUI must diff clean with `npm run parity:diff`
  (`scripts/parity/`). A visual change is its own commit with its own reason.

## The MUI list

`still-on-mui.json` (in this folder) lists every file that still imports `@mui/*` (238 when the move started). It only
shrinks. When a file stops importing MUI, take it off the list; the ratchet test fails until you do.
No new file may import MUI.

## Icons

`src/icons/` holds the Material icons the app uses (369), one file each, with the same names as
`@mui/icons-material`:

```tsx
import CloseIcon from '@mui/icons-material/Close';   // before
import CloseIcon from '@ezinputs/ui/icons/Close';     // after
```

They take `fontSize` (`small` | `medium` | `large` | `inherit`), `color` (`primary` | `error` | `warning`
| `success`, which become the `--ez-*` tokens), `htmlColor`, `titleAccess`, `className`, `style` and any
SVG attribute. They don't take `sx`: move those styles into the caller's CSS Module. MUI's
`color="action"` has no token yet; add one when the first caller needs it.

`__tests__/ui/icons.test.tsx` checks every glyph against MUI's. Need an icon that isn't here? Run
`node scripts/codegen/generate-icons.mjs IconName`.

## Building

The app reads `src/` directly through its path aliases (no build step). `npm run build -w @ezinputs/ui`
compiles to `dist/` and copies the CSS Modules beside the compiled files.

## Checking a migration

```sh
npm run e2e:up && npm run e2e:setup                        # throwaway local database
set -a; . ./.env.test.local; set +a; npm run dev            # the app, pointed at it
npm run parity:capture -- --label before                   # on the old code
npm run parity:capture -- --label after                    # on the new code
npm run parity:diff -- before after
```

`--pages` and `--themes` narrow a run (for example `--pages form,builder`).
