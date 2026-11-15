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

## The compatibility layer (`src/mui/`)

The fast route in `docs/mui-removal-plan.md` ("The route now") makes one deliberate exception to the rules
above. `src/mui/` is our own implementation of the `@mui/material` API the app uses. It takes the same
props, emits the same DOM and the same `Mui*` classes, and keeps the theme CSS working. Once it's complete,
`@mui/material` is aliased to it and MUI and Emotion leave the bundle without the ~225 files being edited.
The rules above still apply to everything outside `src/mui/`.

The foundation is in place:

| Folder / file | What it is | Ported from (MIT, credited in each file) |
|---|---|---|
| `engine/` | The stand-in for Emotion: serializer, hash, stylis compiler, the `<style>` sheet, cache, `styled`, `Global`, and `StyleRegistry` for server rendering | `@emotion/serialize`, `hash`, `unitless`, `is-prop-valid`, `sheet`, `cache`, `react`, `styled`; `stylis` |
| `system/` | `sx`, breakpoints, spacing, the system theme, MUI's `styled` (overrides, variants, `sx`), ThemeProvider, default props, `useMediaQuery`, GlobalStyles | `@mui/system`, `@mui/utils` |
| `styles/` | `createTheme` (palette, typography, transitions, shadows, zIndex, mixins), material's ThemeProvider / `useTheme` / `styled`. `styles/index.ts` mirrors `@mui/material/styles` | `@mui/material/styles` |
| `Box`, `Stack`, `Typography`, `Paper`, `Divider`, `Container`, `Grid` | The layout primitives, one file each, so `@mui/material/<Name>` can alias to `@ezinputs/ui/mui/<Name>` | `@mui/material`, `@mui/system` |
| `index.ts` | `@mui/material`, as far as it goes so far | |

### Step 3: the components

**The shared base is in.** Most components need these pieces, so they're built once:

- `utils/`: ref forking, controlled state, ids, timeouts, focus-visible and slots.
- `transitions/`: a port of react-transition-group, plus Fade, Grow, Collapse and Slide.
- `ButtonBase` with its touch ripple, `IconButton`.
- `SvgIcon`, `createSvgIcon`, and the icons MUI's own components draw (`internalIcons.tsx`).

`__tests__/ui/muiBase.test.tsx` proves them equal to MUI, through ripples, focus and every transition frame.

**Then four groups, each on its own branch:**

| Group | Components | Exports in |
|---|---|---|
| inputs | Button, Fab, InputBase, Input, OutlinedInput, FilledInput, InputLabel, FormLabel, FormControl, FormHelperText, FormControlLabel, FormGroup, InputAdornment, TextField (not its `select` mode), TextareaAutosize, Checkbox, Radio, RadioGroup, Switch | `groups/inputs.ts` |
| overlays and lists | Portal, Modal, Backdrop, Dialog*, Popover, Popper, Menu, MenuList, MenuItem, List, ListItem, ListItemButton, ListItemIcon, ListItemText, ListSubheader, Tooltip, Drawer, ClickAwayListener | `groups/overlays.ts` |
| display | Chip, Avatar, Badge, Alert, Skeleton, CircularProgress, LinearProgress, Table*, Card, CardContent, Stepper, Step, StepLabel, StepContent, Accordion*, BottomNavigation*, CssBaseline, usePagination | `groups/display.ts` |
| select, once those merged | Select (with SelectInput), TextField's `select` mode, Autocomplete, useAutocomplete | `groups/select.ts` |

**Faithful and lean (decided 2026-11-13).** On screen, each component is MUI. In code, it's only what
ezinputs uses:

- **Only the props the app passes.** The table at the end of `docs/mui-removal-plan.md` lists them per
  export; confirm with a grep of `app/`, `features/` and `packages/`. Port those code paths, and leave out
  MUI's options nobody passes (variants, slots, legacy aliases, CSS-variables branches). The component's
  props type lists only what is supported, so at the switch `tsc` reports any use that was missed.
- **For what it does support, the output is identical:** same DOM, classes and CSS, proven by
  `muiCompare`. Every value of every prop the app uses gets a test case.
- **The browser where it gives the same result,** for behaviour such as focus handling, scroll lock or
  `inert`, never where it would change the DOM or computed styles.
- **No dev-only baggage.** No prop-type checks, and no warnings for misuse the app doesn't commit.
- **Later, not now:** the `ez-*` class on every component goes in as one pass at the switch, and anything
  that changes the look (CSS Modules, dropping the ripple) waits until after it.

**How a component is done:**

- One file per export at `src/mui/<Name>.tsx`, so `@mui/material/<Name>` can alias to it.
- Ported from MUI 5.18's source, with the credit in the header.
- Template-literal styles are extracted exactly, as `ButtonBase.templates.ts` does, so class names match.
- Tested with `__tests__/helpers/muiCompare.tsx` (`drawBoth`, `step`): same HTML, same CSS, in the four
  compare themes, and through interaction where it has any.
- A group edits only its own files, its `groups/<name>.ts` and its own tests. It doesn't touch `index.ts`,
  the base, or another group's components; a change the base needs is reported back instead.

**Proven equal, not assumed.** `__tests__/ui/mui*.test.*` compare everything against MUI and Emotion,
running in the same test:

- `muiEngine`: serialized text, class names, hashes and compiled rules, identical to Emotion's.
- `muiTheme`: `getAppTheme` built on our `createTheme` against MUI's, for all 15 themes, scaled roundness,
  a chosen font, a brand colour and photo glass. Compared key by key and in order, with every function
  called on sample inputs.
- `muiSx`: every `sx` prop in the codebase (5,049, of which about 3,700 evaluate outside their component)
  under four themes. Same style object, same CSS.
- `muiLayout`: each primitive across a spread of props in four themes. Same HTML (generated class names
  included) and the same inserted CSS. Also covers `styled`, `styled(Paper)`, default props, nested themes
  and GlobalStyles.
- `muiSsr` and `muiHydration`: server output matches Emotion under ThemeRegistry; the browser adopts the
  server's tags at the start of `<head>` (ahead of `globals.css`) and inserts nothing twice. Also
  `useMediaQuery`.

**One difference on purpose:** stylis's vendor prefixer is left out. Every prefixed declaration it wrote
came before the standard one, which current browsers apply, so computed styles are unchanged. The full
parity run at the switch confirms it.

**Server rendering.** At the switch, ThemeRegistry's Emotion cache becomes:

```tsx
import { useServerInsertedHTML } from 'next/navigation';
import { StyleRegistry } from '@ezinputs/ui/mui/registry';
<StyleRegistry useServerInsertedHTML={useServerInsertedHTML}>{children}</StyleRegistry>
```

Its tags are marked `data-ez-css`, not `data-emotion`, so the two engines never adopt each other's styles.

### Step 4: the switch (done)

The app now runs this layer. Its imports didn't change: `@mui/material` and its subpaths, `@mui/icons-material`
and `@mui/utils` resolve here.

| Where | How |
|---|---|
| Next (Turbopack) and `tsc` | `paths` in the root `tsconfig.json`. Next applies them to every file it compiles. |
| Jest, project `app` | Next's SWC transform applies the same `paths`, and `moduleNameMapper` covers files it doesn't transform. |
| Jest, project `ui` (`__tests__/ui`) | Not aliased. These tests compare this layer against the real MUI and Emotion, so `jest.config.js` takes the `@mui` entries out of that project's transform. |

- `src/mui/icons/` is `@mui/icons-material`: each icon the app imports, as `createSvgIcon(glyph, name)` on our
  SvgIcon, so it keeps MUI's classes, `sx`, `fontSize`, `color` and `data-testid`. Run
  `node scripts/codegen/generate-mui-icons.mjs` when the app imports a new one. `__tests__/ui/muiIcons.test.tsx`
  checks each against MUI's.
- `src/mui/muiUtils.ts` is `@mui/utils` (`deepmerge`).
- `src/mui/types.ts` holds the shared prop types (`SxProps`, element props, `StyledComponent`), so the app's
  handlers and `sx` callbacks stay typed.
- `@mui/*` and `@emotion/*` are devDependencies now, kept as the reference for `__tests__/ui` and the icon
  generator. No app code reaches them.

## The MUI list

`still-on-mui.json` (in this folder) lists every file that still imports `@mui/*`: 238 when the move started,
225 at the switch. Since the switch those imports resolve to the compatibility layer, so the list means the
files still written against the MUI API (`sx`, MUI's props, `Mui*` classes), not files that load MUI. It only
shrinks. When a file moves to this package's own components, take it off the list; the ratchet test fails
until you do. No new file may import `@mui/*`.

`form-react` and `builder-react` import `@mui/*` too. Their standalone builds (`npm run build:packages`)
typecheck against this layer's built types (`paths` in their `tsconfig.build.json`), and
`scripts/rewrite-mui-imports.mjs` then points the `@mui/*` imports in their `dist` at `@ezinputs/ui/mui/…`.
Neither package depends on MUI or Emotion.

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
