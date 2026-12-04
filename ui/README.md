# @ezinputs/ui — ezinputs' own components

React components for ezinputs and James's other apps, built on eztheme's `--ez-*` tokens (the package
one folder up). It was written inside the ezinputs app to replace MUI (the record of that is
`docs/mui-removal-plan.md` there) and moved here in December 2026 so other apps can install it.

Paths below that start `app/` or `packages/` are in the ezinputs app, which is still the main user.

## Rules

- **Plain React and CSS.** One component per file, with its styles in a CSS Module beside it
  (`Button.tsx` + `Button.module.css`). No MUI, Emotion, `sx` or headless UI library.
  `__tests__/tooling/noMui.test.js` fails if any file imports MUI or Emotion.
- **Native elements first.** `<button>`, `<input>`, `<dialog>`, the Popover API and `:focus-visible`.
  Menus, the combobox and tooltips are our own code, and each ships with a keyboard test: arrow keys,
  type-to-jump, Escape, and focus returning to where it was.
- **Tokens, not values.** Colours come from the `--ez-*` variables (eztheme, published by
  `ThemeTokens`). Spacing, corners, type, row and chip sizes come from the eztheme layout tokens. No hex
  literals.
- **A stable class for stylesheets.** Each component also carries a plain `ez-*` class (`ez-icon`,
  `ez-button`, …), so `globals.css` and the theme personality rules can target it.
- **A change to a component is checked on screen** before it is released, with the ezinputs app's
  `npm run parity:diff` (see "Checking a visual change"). A visual change is its own commit with its own
  reason.

## The kit

Many components were written to draw what the MUI component of the same name drew in each of the 15
themes, so "as MUI did" in a source comment says where a behaviour or value came from.

Import each from its own path: `import { Button } from '@ezinputs/ui/Button'`.

### How it gets the theme

The theme is plain data, a `ResolvedTheme` built under `src/theme` (the app's is built by
`app/lib/theme/resolveTheme.ts`) and put in context by `AppThemeProvider`
(`@ezinputs/ui/theme/AppTheme`). The kit's CSS is static, so the values it needs are CSS variables,
published on `<html>` by `ThemeTokens` (`app/components/ThemeTokens.tsx`) from that theme: tenant
branding, the UI font and photo glass included. `packages/form-react/src/kitTokens.ts` builds the kit's
(re-exported from `app/lib/theme/kitTokens.ts`):

| Tokens | What |
|---|---|
| `--ez-type-<variant>-family/-weight/-size/-line/-tracking/-case` | `theme.typography[variant]`: body1, body2, caption, subtitle1/2, overline, h1–h6, button. Tracking only where the theme sets it (the default Roboto does); otherwise the kit inherits. |
| `--ez-<colour>`, `--ez-<colour>-strong`, `--ez-on-<colour>` | palette main / dark / contrastText: accent (primary), secondary, danger, warning, info, success |
| `--ez-text-disabled`, `--ez-action-*`, `--ez-action-*-opacity` | palette.text.disabled, palette.action (opacities as percentages for `color-mix()`) |
| `--ez-shadow-<n>`, `--ez-paper-overlay-<n>` | theme.shadows, the dark-mode elevation wash |
| `--ez-button-*`, `--ez-paper-*`, `--ez-input-*` | the theme's own `styleOverrides` for buttons, papers and outlined inputs (the theme data keys them `MuiButton`, `MuiPaper`, `MuiOutlinedInput`). Present only while the theme sets them; a theme switch removes stale ones. `__tests__/theme/kitTokens.test.ts` fails if a theme overrides a key the kit doesn't carry. |
| `--ez-chip-*`, `--ez-tooltip-*`, `--ez-cta-ink-*`, `--ez-m3-ink` | constants picked in JS by mode or by contrast |
| `--ez-switch-checked-disabled`, `--ez-segment-track`, `--ez-segment-hover`, `--ez-type-subheader-size` | form-react's: M3Switch's checked-and-disabled base, the totals editors' segmented control washes (by mode), MenuSubheader's size |

Code that needs concrete values in JS (colour maths: `alpha()` cannot take a CSS variable) reads the
theme with `useResolvedTheme()` from `@ezinputs/form-react/kitScope` (the surface's theme, or the
default where none is mounted), or `useSurfacePalette()` there for the palette alone.

**Where ThemeTokens does not run: the public form.** Admin, portal and super-admin mount ThemeTokens.
`/form/[slug]` has no ThemeTokens and no provider (the form paints itself with its own tokens). The form
renderer therefore publishes the kit tokens itself, on `.ncfr-root` (`form-react/src/kitScope.ts`,
`useFormKitTokens()`). On `/form` they come from the default theme (`createTheme()`); in the builder's
canvas and preview, the portal and the submission review they come from that surface's theme, so they
equal the ones on `<html>`. Overlays portal out of the root, so the renderer also wraps the form in
`TokenScope` (`@ezinputs/ui/TokenScope`): Dialog, Menu (and Select's list), Popover and Tooltip put the
scope's tokens on their portal root. A surface with a theme of its own does the same:
`<div style={tokens}><TokenScope tokens={tokens}>…`.

Palette names the kit doesn't publish (`--ez-text`, `--ez-text-muted`, `--ez-border`, `--ez-surface`,
from ThemeTokens) are therefore absent on `/form`: write them with the default theme's value as the
fallback (`var(--ez-text-muted, rgba(0, 0, 0, 0.6))`, `var(--ez-surface, #fff)`).

**Stylesheet order.** `app/layout.tsx` imports `@ezinputs/ui/styles` ahead of `globals.css`, so a
`globals.css` / theme rule wins a specificity tie with the kit, and a call site's own CSS Module (always
later) overrides it. The button sheets (ButtonBase, Button, IconButton and the icons') also sit in the
cascade layers `@layer ez-reset, ez-kit` (`ez-reset` holds ButtonBase's reset): unlayered CSS beats
layered CSS whatever its specificity or the order production loads chunks in, so a caller's class always
wins on them. Inside the kit a variant, size or colour is one class (extra conditions go in `:where()`),
a state is two (`.contained:hover`). Adding a kit stylesheet means adding it to `src/styles.ts`.

### Stable classes, and the theme rules

`globals.css` and the theme personality rules target the kit by its `ez-*` classes
(`__tests__/ui/kitRules.test.js` holds this).

| What | Classes |
|---|---|
| Text | `.ez-text`, `.ez-text-<variant>` |
| Anything on ButtonBase (Button, IconButton, a clickable Chip, MenuItem) | `.ez-button-base` |
| Button, IconButton | `.ez-button`, `.ez-button-<variant>`, `.ez-button-start-icon`, `.ez-button-end-icon`, `.ez-icon-button` |
| Chip | `.ez-chip`, `.ez-chip-selected`, `.ez-chip-label`, `.ez-chip-icon`, `.ez-chip-delete-icon` |
| A dialog's or menu's paper | `.ez-paper` |
| Dialog | `.ez-dialog`, `.ez-dialog-paper`, `.ez-dialog-paper-fullscreen`, `.ez-dialog-title`, `.ez-dialog-content`, `.ez-dialog-actions` |
| Menu | `.ez-menu`, `.ez-menu-paper`, `.ez-menu-list`, `.ez-menu-item`, `.ez-menu-divider` |
| Tooltip | `.ez-tooltip`, `.ez-tooltip-popper`, `.ez-tooltip-arrow` |
| Fields | `.ez-input`, `.ez-input-outlined`, `.ez-input-standard`, `.ez-input-outline`, `.ez-text-field`, `.ez-input-element`, `.ez-input-adornment` |
| A field's state | `.ez-focused`, `.ez-error`, `.ez-disabled` |
| Select | `.ez-select`, `.ez-select-display`, `.ez-select-icon` |

A parent that styles a child's part writes a rule on the kit class in its own module
(`.bar :global(.ez-button-start-icon)`).

### The components

Props are only what the app passes ("faithful and lean"). There is no `sx` prop: a call site styles a
component with a class from its own CSS Module, passed as `className`.

**Text** — Typography. `variant` (body1 default, body2, caption, subtitle1, subtitle2, overline,
h1–h6, inherit) renders Typography's element for it (p, h1–h6, `h6` for subtitles, span for
caption/overline); `as` overrides it. `type` lays a form-core TYPE role over the variant
(`displayMedium` … `overline`). `tone`: default, muted, disabled,
accent, danger, warning, success. `align`, `noWrap`, `gutterBottom`. `role` is ARIA's (that is why the
type prop is not called role).

**Button** — `variant` text / outlined / contained / tonal (a soft fill of the colour, dark ink; ezInputs'
secondary action), `color` primary / secondary / error / warning /
info / success / inherit (inherit: text and outlined), `size` small / medium, `startIcon`, `endIcon`,
`disableElevation`, `fullWidth`, `disabled`, `type`, `href` (an `<a>`), `target`, `rel`, `as` (`span`,
`div`). A native `<button type="button">` with a ripple and focus ripple. `className="ez-bare-button"`
drops the kit's look.

**IconButton** — `size` small / medium, `color` default / inherit / primary / … / success, `edge`
start / end, `disabled`, `href`. Centred ripple. Wrap an icon from `@ezinputs/ui/icons/*`.

**Chip** — `label`, `size`, `variant` filled / outlined, `color` default / primary / secondary / error /
warning / info / success, `icon` (gets the chip's icon class and grey unless it has a colour),
`onClick` (clickable: a role=button div with the ripple), `onDelete` (the cancel icon, Backspace /
Delete), `deleteIcon`, `disabled`, `selected` (a filter chip: with `onClick` it sets `aria-pressed`,
and when true shows a leading check and a tonal fill).

**Dialog** — `open`, `onClose(event, 'backdropClick' | 'escapeKeyDown')`, `maxWidth` xs / sm (default)
/ md / lg / xl / false, `fullWidth`, `fullScreen`, `paperClassName`, `paperStyle`, `paperProps`,
`aria-labelledby` (default: the DialogTitle), `disableScrollLock`. Pieces `DialogTitle` (h2 in the h6
type) or `DialogHead` (`icon` in a 44px tile or your own `tile`, `title`, `subtitle`, `tone` primary /
danger / neutral, `action`, `onClose` for a round close, `closeLabel`; the head ezInputs' dialogs open
with, and it labels the dialog too), `DialogContent` (`dividers`), `DialogContentText`, `DialogActions`. A `<dialog>` element shown
non-modally with the modality supplied by `overlay.ts` (focus held inside, Tab wraps, Escape, scroll
lock, focus returned), and stacks by z-index: the browser's modal top layer would cover anything outside
it, such as a snackbar.

**Menu, MenuItem, MenuDivider** — Menu: `open`, `anchorEl`, `onClose(event, 'backdropClick' |
'escapeKeyDown' | 'tabKeyDown')`, `anchorOrigin` (default bottom-left), `transformOrigin` (top-left),
`elevation` (8), `paperClassName`, `paperStyle`, `listClassName`, `listProps`, `onClick`,
`disableScrollLock`, `autoFocus`, `variant` selectedMenu / menu. Keyboard: focus on the selected (or
first) item on open; ArrowUp / ArrowDown wrap; Home / End; type-to-jump; Escape, Tab, click outside
close; focus back to the trigger. MenuItem: `selected`, `disabled`, `value` (for Select), `onClick`,
`icon` (with it, the children sit in a text slot), `textClassName` (that slot).

**Tooltip** — `title`, `placement` top / bottom (default) / left / right, `arrow`, `enterDelay` (100),
`disableHoverListener`, `tooltipClassName`. Hover, keyboard focus or a
long press; Escape closes; a string title names the child (`aria-label`). The child is one
element that takes a ref.

**Select** — `value`, `onChange(event)` with `event.target.value`, MenuItem children,
`variant` outlined / standard, `size`, `fullWidth`, `displayEmpty`, `renderValue`, `multiple`,
`disabled`, `error`, `disableUnderline`, `name`, `aria-label`, `menuProps` { `paperClassName`,
`paperStyle`, `listClassName`, `anchorOrigin`, `transformOrigin`, `elevation` }, `displayClassName`.
Keyboard: Space / Enter / arrows open on the chosen option; arrows don't wrap; type-to-jump; Enter
chooses; Escape / Tab / click outside close; focus back to the field.

**TextField** — `value`, `onChange`, `placeholder`, `type`, `variant` outlined / standard, `size`,
`fullWidth`, `multiline` with `minRows` / `maxRows` (grows) or `rows`,
`label` (the notched outline), `helperText`, `required`, `error`, `disabled`, `startAdornment` /
`endAdornment` (a string is set as secondary text), `disableUnderline`, `inputRef`, `inputProps`
(attributes on the input), `inputRootClassName`, `autoFocus`, `autoComplete`, `inputMode`, the focus /
key handlers.

**Popover** (`@ezinputs/ui/Popover`) — `open`, `onClose(event, 'backdropClick' | 'escapeKeyDown')`,
`anchorEl` with `anchorOrigin` (default top-left), or `anchorPosition` `{ top, left }`,
`transformOrigin`, `elevation` (8), `className` (the layer, for a z-index), `paperClassName`,
`paperStyle`, `paperProps` (handlers), `disableScrollLock`,
`container`, `aria-label`. Focus moves into the paper and Tab wraps there; Escape and a click outside
close; focus returns. Classes `ez-popover`, `ez-popover-paper`, `ez-paper`.

**Menu** also takes `container` (where the layer is portalled), and has **MenuSubheader**: a group
heading in a Menu or a Select's list (a sticky 48px `li`, never focused or chosen; class
`ez-menu-subheader`).

**Checkbox** (`@ezinputs/ui/Checkbox`) — `checked` / `defaultChecked`, `onChange(event, checked)`,
`disabled`, `size` small / medium, `name`, `value`, `inputProps`, `inputRef`, `className`, `style`.
The round 9px-padded ButtonBase span with a transparent native checkbox over the
box icon and the centred ripple (ButtonBase's focus ripple answers the focused input inside it).
Classes `ez-checkbox`, `ez-checked`, `ez-disabled`; style the checked state with a rule on
`.x:global(.ez-checked)`.

**Paper** (`@ezinputs/ui/Paper`) — `elevation` (default 1), `square`, `as`, `className`: the classes
Dialog, Menu and Popover draw their papers with (the theme's surface, corner, elevation shadow and
dark wash, and its paper overrides).

**TokenScope** (`@ezinputs/ui/TokenScope`) — see "Where ThemeTokens does not run" above.

**Avatar** (`@ezinputs/ui/Avatar`) — `src`, `alt`, `variant` circular (default) / rounded / square,
children (initials), `className`, `style`. 40px: the image once it loads, else the children, else
the person glyph; the default grey (`--ez-avatar-fill` / `--ez-avatar-ink`, kit tokens) when there is no
image. Classes `ez-avatar`, `ez-avatar-img`, `ez-avatar-fallback`.

**Collapse** (`@ezinputs/ui/Collapse`) — vertical: `in`, `timeout` (300, or `'auto'`), `easing` (one, or
`{ enter, exit }`), `unmountOnExit`, `onExited`, `className`. A root, wrapper and inner element, driven on
the element's style; mounted open it starts entered. Classes `ez-collapse`
(+ `ez-collapse-entered`), `ez-collapse-wrapper`, `ez-collapse-wrapper-inner`.

**Fade** (`@ezinputs/ui/Fade`) — `in`, `timeout` (225 in / 195 out), `appear` (true). Opacity on its one
child's style, `visibility: hidden` once out; nothing unmounts.

**Alert** (`@ezinputs/ui/Alert`) — `severity` error / warning / info / success (default), `variant`
standard / outlined, `icon` (false drops it), `onClose` (the small close button). A flat Paper in body2;
the inks are kit tokens `--ez-alert-<colour>-ink / -bg / -edge`.
Classes `ez-alert`, `ez-alert-icon`, `-message`, `-action`.

**LinearProgress** (`@ezinputs/ui/LinearProgress`) — `variant` indeterminate (default) / determinate with
`value`; primary only. Track `--ez-progress-track` (kit token). Classes `ez-linear-progress`,
`ez-linear-progress-bar`.

**Badge** (`@ezinputs/ui/Badge`) — `badgeContent`, `color` (default / a palette colour), `max` (99),
`badgeClassName`. Standard, top-right; hides at 0 keeping its last count.

**InputBase** (`@ezinputs/ui/InputBase`) — the bare input: `value`, `onChange`, `placeholder`, `type`,
`autoFocus`, `disabled`, `fullWidth`, `inputProps`, `inputRef`, focus / key / click handlers, `className`.
Classes `ez-input` (+ `ez-focused`), `ez-input-element` — the TextField root's, so the theme rules reach it.

**Table** (`@ezinputs/ui/Table`: Table, TableHead, TableBody, TableRow, TableCell, TableContainer) —
Table `size`, TableCell `align`; a head cell is `th scope="col"`. TableContainer `paper="outlined"` draws
it on an outlined paper. Cell rule `--ez-table-rule` (or the theme's table-cell border colour,
`--ez-table-rule-override`).

**Card** (`@ezinputs/ui/Card`: Card, CardContent) — `variant` elevation / outlined; the theme's card
override over its paper one (`--ez-card-override-*`; `--ez-card-shadow` is an older app variable, not
this). Class `ez-card`.

**List** (`@ezinputs/ui/List`: List, ListItem, ListItemButton, ListItemIcon, ListItemText) — the
navigation list: List `as` ul / div / nav and `disablePadding`; ListItem `disablePadding`; ListItemButton
(on ButtonBase) `selected`, `disableGutters`; ListItemText `primary`, `secondary`, `primaryClassName` /
`secondaryClassName`. Classes `ez-list*`. Not carried: dense, divider, flex-start alignment, secondary
actions.

**Checkbox** also takes `icon` / `checkedIcon`, drawn in place of the box; the call site's icon class
sizes it.

**Switch** (`@ezinputs/ui/Switch`) — MUI's switch, or form-react's M3Switch in the M3 look: `checked` /
`defaultChecked`, `onChange(event, checked)`, `disabled`, `size` small / medium, `name`, `value`,
`inputProps`, `inputRef`, `className` / `style` on the root. Classes `ez-switch`, `ez-switch-base`,
`ez-checked`, `ez-disabled`, `ez-switch-thumb`, `ez-switch-track`. To recolour the checked state, set
`--ez-switch-on` on the root. Mode constants: `--ez-switch-thumb*`, `--ez-switch-track*`.

**Stepper, Step, StepLabel, StepContent** (`@ezinputs/ui/Stepper`) — a vertical stepper: active /
completed / disabled come from `activeStep` and each Step's props. An active step's content is drawn open
(Collapse at rest), not animated. The label's class is `ez-step-label-text`; the rule's grey is
`--ez-step-line`.

**Modal, Backdrop** (`@ezinputs/ui/Modal`) — a fixed layer at
z-index 1300 with a fading scrim (black at 50%) under one child that the caller places itself. Modality comes
from overlay.ts as Dialog's does. `open`, `onClose(event, 'backdropClick' | 'escapeKeyDown')`, `exitMs`
`backdropMs` and `backdropClassName`.
The child (or a `Fade`'s child) gets the ref and `tabIndex={-1}`; `<Fade in={open}>` around it fades it.
Classes `ez-modal`, `ez-backdrop`.

**ControlLabel, RadioGroup, FormGroup, Fieldset** (`@ezinputs/ui/ControlLabel`) — a labelled control
(`control`, `label`, `value`, `checked`, `onChange`, `name`, `disabled`; a label that isn't a Text is set in
one; always `end` placement), `RadioGroup` (`value` / `defaultValue`, `onChange(event, value)`, `name`,
`row`; the Radios inside read it, so `Radio` now takes `value` / `name` / `checked` from the group when it
sets none), `FormGroup` (the wrapping flex column) and `Fieldset`.
Classes `ez-control-label`, `ez-control-label-text`, `ez-form-group`, `ez-radio-group`, `ez-fieldset`.

**Autocomplete** (`@ezinputs/ui/Autocomplete`, with `useAutocomplete` and `createFilterOptions`) — a
combobox on the kit TextField: `options`, `value`, `inputValue`, `onInputChange`, `onChange(event, value,
reason)`, `getOptionLabel`, `isOptionEqualToValue`, `filterOptions`, `multiple` (Chip tags; Backspace takes
the last off), `freeSolo`, `forcePopupIcon`, `fullWidth`, `size`, `blurOnSelect`, `clearOnEscape`,
`noOptionsText`, `renderInput`, `renderOption`, `renderTags`, `paperClassName`. `renderInput(params)` is
`<TextField {...params} />`: the params carry `inputRef`, `inputRootRef`, `inputRootClassName`,
`startContent` (the tags) and `endContent` (the buttons) for the TextField's matching props. The list is
a Paper in a portal under the field, not a Popover (that would take focus); the highlighted option is the
input's `aria-activedescendant`, with `data-focused` on it. Classes `ez-autocomplete`, `-input-root`,
`-input`, `-tag`, `-clear-indicator`, `-popup-indicator`, `-paper`, `-listbox`, `-no-options`, `-option`.
TextField's `startContent`, `endContent` and `inputRootRef` are there for it.

**Shell, NavRail, NavRailItem, Sheet** (`@ezinputs/ui/Shell`, `@ezinputs/ui/NavRail`, `@ezinputs/ui/Sheet`) —
an app's frame in eztheme's Studio layout, as Photo Studio draws it: a top bar, a navigation rail and the
page on a rounded sheet. Sizes come from the layout tokens (`applyLayout('studio')` in eztheme:
`--ez-bar-height`, `--ez-rail-column`, `--ez-rail-indicator-*`, `--ez-rail-label-size`, the corners,
`--ez-page-pad-y` / `-x`), with the Studio values as fallbacks.
`Shell`: `bar` (the bar's row), `nav` (a NavRail), children (a Sheet), `fixed` (default true: fill the
window and let only the Sheet scroll). It sets `--ez-sheet-bg` (the surface) for the Sheet and the rail's
open tab together; override it on the Shell to change both. `NavRail`: `aria-label`, `align` center
(default, centred on the window) / start. Switching items slides one tab (`ez-nav-rail-tab`) to the new
one, leading edge first (260ms, the far edge 520ms); without layout, on a phone or with reduced motion
the open item paints its own tab. Items are ezInputs' rail: a 24px icon in a 32px slot over an 11px/600 label,
4px above and below, muted until open; the open one is 700 with its icon in `--ez-accent-ink`. Give them the
kit's filled or Rounded Material icons at their default size, as ezInputs does. `NavRailItem`: `icon`, `label` (about 11 characters fit),
`selected` (`aria-current="page"`, drawn as a tab that joins the Sheet), `href` (a link) or `onClick` (a
button), `disabled`. `Sheet`: `as` main (default) / div / section, `padded` (default true); in a fixed
Shell it is what scrolls, so a router scrolls its ref to the top. Gap to the window `--ez-sheet-inset`
(18px). Below 900px the rail becomes a row under the bar. Classes `ez-shell`, `ez-shell-bar`,
`ez-shell-nav`, `ez-nav-rail`, `ez-nav-rail-item` (+ `ez-selected`, `ez-disabled`), `ez-nav-rail-icon`,
`ez-nav-rail-label`, `ez-sheet`.

```tsx
<Shell bar={<Brand />} nav={
    <NavRail aria-label="Sections">
        <NavRailItem icon={<HomeRounded />} label="Home" href="#/" selected />
        <NavRailItem icon={<PaletteRounded />} label="Styles" href="#/styles" />
    </NavRail>
}>
    <Sheet>…</Sheet>
</Shell>
```

**form-react's own controls**, not kit components: `M3Switch` (native elements; classes `ez-switch`,
`ez-switch-base`, `ez-switch-thumb`, `ez-switch-track`), and dialogKit's `DialogHead`, `CloseButton`,
`SectionLabel`, `DialogField`, `RefusedAction`.

### Layout: plain elements and classes

There is no Box or Stack component. Write the element (a `div`, or the semantic one) and style it with a
class in the component's CSS Module, `Name.module.css` beside `Name.tsx`.

- Colours are tokens: `var(--ez-border)`, `var(--ez-text-muted)`, `var(--ez-surface)`,
  `var(--ez-surface-low)`. Spacing steps are 8px by convention; a corner in theme units is
  `calc(2 * var(--ez-shape-radius, 4px))`. Breakpoints are `@media (min-width: 600px)` (sm), 900 (md),
  1200 (lg), 1536 (xl); in JS, `useMediaQuery` from `@ezinputs/ui/useMediaQuery`.
- For a row or column, `@ezinputs/ui/layout` has `stack.column` / `stack.row` (use `gap`) and
  `stack.spacedColumn` / `stack.spacedRow`, which space children with margins: set `--ez-stack-space` in
  your class.
- A value only JS knows (a computed colour, a prop) goes in as a custom property on `style` and the class
  reads it. A value only one element knows (a block's position on a grid) can stay inline on `style`.
- Keyframes from `globals.css` must be named through a variable (`--_enter: ez-content-in; animation:
  var(--_enter) …`): a CSS Module renames any keyframes it names directly.

Worked example, `features/people/DeleteUserDialog.tsx`:

```tsx
<div className={cx(stack.spacedRow, styles.footer)}>
    <div className={styles.spacer} />
    <Button onClick={onClose} className={recipes.soft}>Cancel</Button>
    <Button onClick={onConfirm} className={cx(recipes.cta, recipes.ctaDanger)}>Delete</Button>
</div>
```

```css
/* DeleteUserDialog.module.css */
.footer {
    --ez-stack-space: 8px;
    align-items: center;
    padding: 16px 28px;
    border-top: 1px solid var(--ez-border);
    background-color: var(--ez-surface-low);
}
.spacer { flex: 1; }
```

### Recipes

The app's shared looks are classes in `packages/form-react/src/recipes.module.css`
(`@ezinputs/form-react/recipes.module.css`; it lives in form-react because that package cannot import
`app/` and its dialogs need them too): `cta` (+ `ctaDanger`; another accent sets `--_cta-accent` /
`--_cta-ink` on the button), `soft`, `tonal`, `icon`, `dialogPaper`, and the dialog set: `dialogBody` /
`dialogBodyStack` / `flushTop`, `dialogFooter`, `dangerText`, `field` (on a TextField, or on the
`formControl` (+ `formControlFull`) wrapper around a Select; another accent sets `--_field-accent` /
`--_field-ring`), `selectPaper` / `selectList` (or dialogKit's `selectMenuProps` for the kit Select),
`menuItem`. A call site that changes a recipe's value in its own module doubles the class (`.x.x`), so it
wins whichever stylesheet loads first.

Some of the style objects these came from still sit in TypeScript (`m3Buttons.ts`, `ctaFill.ts`,
`dialogKit.tsx`). New code uses the classes.

### The list kit (`app/components/listkit`)

listkit components take `className` / `style`. The class recipes are exported from `expressive.tsx`:
`rowStateClass`, `expressiveRowClass` (it carries the row state), `expressiveSectionClass`; and
FilterFacets exports `filterPopoverPaperClass`. The object-shaped twins beside them are `@deprecated`.

**ShapeBadge, HeroBurst** (`@ezinputs/ui/ShapeBadge`) — a glyph on one of Material 3 Expressive's
shapes: `fill`, `size` (32), `shape` (cookie), `children`. `shapeForKey(key)` / `shapeForKeyAt(key, i)`
pick a shape per record. Inside a link or button it morphs to its partner on hover and settles on the
soft square when selected, in CSS (`d`); `data-ez-shape-still` on `<html>` holds it still. The outlines
are tokens in `ShapeBadge.module.css`, written by `npx tsx scripts/generate-shape-tokens.mjs`. Needs
`shapemorph`, the kit's one optional peer dependency (installed from its GitHub release).

### The M3 look

The components draw MUI's look by default. Put `data-ez-look="m3"` on `<html>` (or `<body>`) and Button,
Dialog, TextField / Select fields, the Menu / Select dropdown, Switch and Chip take ezInputs' Material 3 look instead: 40px pill buttons with
sentence-case labels and state layers, 28px dialog corners with one soft shadow and 28px insets, 44px fields with 12px corners and a soft
focus ring, a
12px dropdown with a hairline and rounded rows, a 52×32 switch whose thumb grows and takes a check when on, and 8px-cornered chips. Dialogs and menus are portalled to `<body>`, so the
attribute has to sit there or above. Every rule is under `:where([data-ez-look="m3"])`, so an app that
doesn't set it sees no change.

### ezInputs' theme, for other apps

`@ezinputs/ui/themes/ezinputs.css` is ezInputs' look as ezinputs.com shows it, for an app outside ezinputs
(Chess Coach, Photo Studio) that wants to look the same: eztheme's Light and Dark app themes, the brand's
gold accent (`--ez-accent-ink` is the accent as text), the Studio surfaces under eztheme studio.css's short
names (`--bg`, `--sheet`, `--card`, `--row`), Inter and Newsreader by name (`--sans`, `--serif`; the app
bundles the fonts), and every kit variable the theme blocks leave unset. Load it after studio.css, set
`data-eztheme="light|dark"` and `data-ez-look="m3"` on `<html>`. `scripts/build-theme.mjs` builds it from
`dist/themes.css` and `src/themes/ezinputs.brand.css`, so a theme change reaches it on the next release.

### ezInputs' top bar, for plain-HTML shells

`@ezinputs/ui/appBar.css` is ezinputs.com's admin bar as plain classes an app's own markup wears:
`ez-app-bar` (64px, `--ez-bar-height`, which the theme sets and the NavRail reads), `ez-app-bar-brand` with
`ez-app-bar-logo` (22px name, 34px logo), `ez-app-bar-search` with `ez-app-bar-input` (a 48px pill on the
surface-container tone, 13px/500 text), and `ez-app-bar-actions` holding `ez-app-bar-action` buttons (bare
40px circles, 20px icons at the text colour's 70%, 4px apart). In the ez-kit layer, so an app's unlayered
element rules (`button { color: inherit }`) beat it: skip `[class*="ez-"]` in them.

## Icons

`src/icons/` holds the app's Material icons (Google, Apache-2.0), one file each:

```tsx
import CloseIcon from '@ezinputs/ui/icons/Close';
```

They take `fontSize` (`small` | `medium` | `large` | `inherit`), `color` (`primary` | `error` | `warning`
| `success`, which become the `--ez-*` tokens), `htmlColor`, `titleAccess`, `className`, `style` and any
SVG attribute.

Pages that are plain JavaScript writing HTML use `iconMarkup` for the same SVG as a string:

```js
import { iconMarkup } from '@ezinputs/ui/iconMarkup';
import RefreshRounded from '@ezinputs/ui/icons/RefreshRounded';
button.innerHTML = iconMarkup(RefreshRounded);
```

### Adding an icon

```sh
npm run icons:add -- SearchRounded
```

This writes `src/icons/SearchRounded.tsx` from `@material-design-icons/svg` (a pinned devDependency,
Apache-2.0). There is no index to update: each icon is imported by its own path. A name is the glyph in
PascalCase (find it at <https://fonts.google.com/icons?icon.set=Material+Icons>) plus its style: nothing
for filled, or `Outlined`, `Rounded`, `Sharp`, `TwoTone`. A leading number is spelled out (`FourK`).
You can name several at once. An icon already here is left alone unless you pass `--force`: most were
first drawn from MUI, whose path data is written differently for the same shapes, so don't redraw them
without a reason.

A form icon also goes in the ezinputs app's `form-icon-catalog.ts`; once a release with the icon is
installed there, run `node scripts/codegen/generate-form-icon-paths.mjs` in the app.

## Building

```sh
npm install          # at the eztheme repo root: ui is a workspace
npm test -w ui       # Vitest, jsdom
npm run typecheck -w ui
npm run build -w ui  # CommonJS in dist/, ES modules in dist/esm/, the CSS Modules once, in dist/
```

The package ships `dist/` and `src/`. Bundlers take the ES-module build (`import`), Node and Jest the
CommonJS one (`require`). Both import the same stylesheet files, so an app that also imports
`@ezinputs/ui/layout.module.css` directly gets one copy. A Next.js app lists the kit in
`transpilePackages`, because it imports CSS Modules; Vite needs nothing extra.

## Releasing

Apps install a release tarball attached to a GitHub release, so no npm account or token is needed:

1. Bump `version` in `ui/package.json` and commit.
2. `npm run pack -w ui` writes `releases/ezinputs-ui-<version>.tgz` (git-ignored).
3. Tag `ui-v<version>`, push the tag, and attach the tarball to a GitHub release of that tag:
   `gh release create ui-v<version> releases/ezinputs-ui-<version>.tgz --title "@ezinputs/ui <version>"`.
4. In an app: `npm install https://github.com/JamesMDominguez/eztheme/releases/download/ui-v<version>/ezinputs-ui-<version>.tgz`.

To try a change in an app before releasing, `npm run pack -w ui` and install the tarball by its file
path, then put the release URL back.

## Checking a visual change

In the ezinputs app, with the candidate installed from a local tarball:

```sh
npm run e2e:up && npm run e2e:setup                        # throwaway local database
set -a; . ./.env.test.local; set +a; npm run dev            # the app, pointed at it
npm run parity:capture -- --label before                   # on the old code
npm run parity:capture -- --label after                    # on the new code
npm run parity:diff -- before after
```

`--pages` and `--themes` narrow a run (for example `--pages form,builder`).

**Toasts** (`@ezinputs/ui/toast`) — `SnackbarProvider` (`maxSnack` 3, `anchorOrigin`, `autoHideDuration`
5000, `preventDuplicate`, `slideDirection`, `transitionDuration`, `Components` per variant) and
`useSnackbar()`: `enqueueSnackbar(message, { key, variant, autoHideDuration, persist,
preventDuplicate, action })` returns the key, `closeSnackbar(key?)`. `@ezinputs/ui/Snackbar` is one toast
(timer, slide, collapse), the `role="status"` stack and the plain content. A `Components` entry gets
`id`, `message`, `variant`, `persist`, `action` and must forward its ref to its root. Classes
`ez-snackbar-stack`, `ez-snackbar`, `ez-snackbar-content`. In the app, call `useToast` (errors wait).
