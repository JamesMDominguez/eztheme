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

## The kit (stage 2)

What the area sessions move MUI call sites onto (`docs/mui-removal-plan.md`, "Stage 2"). Each component
draws what the MUI component drew in each of the 15 themes, so a migrated call site diffs clean. That is
proven, not assumed: `npm run parity:kit` compares every case on `/kit-compare` (MUI beside kit) element
by element in every theme, overlays opened, driven and closed from the keyboard (56 cases × 15 themes,
identical).

Import each from its own path: `import { Button } from '@ezinputs/ui/Button'`.

### How it gets the theme

The kit's CSS is static, so the theme values it needs are CSS variables, published on `<html>` by
`ThemeTokens` (`app/components/ThemeTokens.tsx`) from the live MUI theme: tenant branding, the UI font
and photo glass included. `packages/form-react/src/kitTokens.ts` builds them (re-exported from
`app/lib/theme/kitTokens.ts`):

| Tokens | What |
|---|---|
| `--ez-type-<variant>-family/-weight/-size/-line/-tracking/-case` | `theme.typography[variant]`: body1, body2, caption, subtitle1/2, overline, h1–h6, button. Tracking only where MUI sets it (it does only for its default Roboto); otherwise the kit inherits, as MUI did. |
| `--ez-<colour>`, `--ez-<colour>-strong`, `--ez-on-<colour>` | palette main / dark / contrastText: accent (primary), secondary, danger, warning, info, success |
| `--ez-text-disabled`, `--ez-action-*`, `--ez-action-*-opacity` | palette.text.disabled, palette.action (opacities as percentages for `color-mix()`) |
| `--ez-shadow-<n>`, `--ez-paper-overlay-<n>` | theme.shadows, the dark-mode elevation wash |
| `--ez-button-*`, `--ez-paper-*`, `--ez-input-*` | the theme's own `styleOverrides` for MuiButton, MuiPaper, MuiOutlinedInput. Present only while the theme sets them; a theme switch removes stale ones. `__tests__/theme/kitTokens.test.ts` fails if a theme overrides a key the kit doesn't carry. |
| `--ez-chip-*`, `--ez-tooltip-*`, `--ez-cta-ink-*`, `--ez-m3-ink` | constants MUI or the app's recipes pick in JS by mode or by contrast |
| `--ez-switch-checked-disabled`, `--ez-segment-track`, `--ez-segment-hover`, `--ez-type-subheader-size` | form-react's: M3Switch's checked-and-disabled base, the totals editors' segmented control washes (by mode), ListSubheader's `pxToRem(14)` (MenuSubheader) |

**Where ThemeTokens does not run: the public form.** Admin, portal and super-admin mount ThemeTokens.
`/form/[slug]` has no ThemeTokens and no ThemeProvider, so its MUI components drew with MUI's
*default* theme (the form paints itself through explicit colours from its own tokens, never through the
MUI theme). The form renderer therefore publishes the tokens itself, on `.ncfr-root`
(`form-react/src/kitScope.ts`, `useFormKitTokens()`), for the theme its MUI components drew with: the
compatibility layer's theme in context (`@ezinputs/ui/mui/themeBridge`, the one place code off the MUI
API reads it). On `/form` that is the default theme; in the builder's canvas and preview, the portal
and the submission review it is that surface's own theme, so the tokens on the form root equal the ones
on `<html>` and nothing inside the form changes. Overlays portal out of the root, so the renderer also
wraps the form in `TokenScope` (`@ezinputs/ui/TokenScope`): Dialog, Menu (and Select's list), Popover
and Tooltip put the scope's tokens on their portal root. A surface with a theme of its own does the
same: `<div style={tokens}><TokenScope tokens={tokens}>…`.

Palette names the kit doesn't publish (`--ez-text`, `--ez-text-muted`, `--ez-border`, `--ez-surface`,
from ThemeTokens) are therefore absent on `/form`: write them with MUI's default theme as the fallback
(`var(--ez-text-muted, rgba(0, 0, 0, 0.6))`, `var(--ez-surface, #fff)`), which is exactly what the
form's MUI components drew there. Paper does (`var(--ez-surface, rgb(255, 255, 255))`).

Authoring chrome that hands concrete theme colours to colour maths (`alpha()` cannot take a CSS
variable) reads them with `useSurfacePalette()` (form-react/kitScope), the same bridge.

**Stylesheet order.** `app/layout.tsx` imports `@ezinputs/ui/styles` ahead of `globals.css`, which puts
every kit stylesheet where Emotion's styles sat. So:
- a `globals.css` / theme rule wins a specificity tie with the kit, as it did with MUI;
- a call site's own CSS Module (always later) overrides the kit wherever its `sx` overrode MUI.

The kit holds its selectors to MUI's specificity for the same reason: a variant, size or colour is one
class (extra conditions go in `:where()`), a state is two (`.contained:hover`). Adding a kit stylesheet
means adding it to `src/styles.ts`.

### Stable classes, and the theme rules

Every `globals.css` rule for a replaced MUI class lists the kit's class beside it, at the same
specificity: `:is(.MuiButton-root, .ez-button)`. `__tests__/ui/kitRules.test.js` holds it.

| MUI | kit |
|---|---|
| `.MuiTypography-root`, `-caption` … | `.ez-text`, `.ez-text-<variant>` |
| `.MuiButtonBase-root` | `.ez-button-base` (Button, IconButton, a clickable Chip, MenuItem) |
| `.MuiButton-root`, `.MuiButton-contained`, `-startIcon`, `-endIcon` | `.ez-button`, `.ez-button-<variant>`, `.ez-button-start-icon`, `.ez-button-end-icon` |
| `.MuiIconButton-root` | `.ez-icon-button` |
| `.MuiChip-root`, `-label`, `-icon`, `-deleteIcon` | `.ez-chip`, `.ez-chip-label`, `.ez-chip-icon`, `.ez-chip-delete-icon` |
| `.MuiPaper-root` (a dialog's or menu's) | `.ez-paper` |
| `.MuiDialog-paper`, `-paperFullScreen` | `.ez-dialog-paper`, `.ez-dialog-paper-fullscreen` (and `.ez-dialog`, `.ez-dialog-title`, `.ez-dialog-content`, `.ez-dialog-actions`) |
| `.MuiMenu-root`, `.MuiMenu-paper` / `.MuiPopover-paper`, `.MuiMenuItem-root` | `.ez-menu`, `.ez-menu-paper`, `.ez-menu-item` (`.ez-menu-list`, `.ez-menu-divider`) |
| `.MuiTooltip-tooltip` | `.ez-tooltip` (`.ez-tooltip-popper`, `.ez-tooltip-arrow`) |
| `.MuiInputBase-root`, `.MuiOutlinedInput-root`, `.MuiInput-root`, `-notchedOutline` | `.ez-input`, `.ez-input-outlined`, `.ez-input-standard`, `.ez-input-outline` (`.ez-text-field`, `.ez-input-element`, `.ez-input-adornment`) |
| `.Mui-focused`, `.Mui-error`, `.Mui-disabled` on a field | `.ez-focused`, `.ez-error`, `.ez-disabled` |
| `.MuiSelect-select`, `-icon` | `.ez-select-display`, `.ez-select-icon` (root `.ez-select`) |

A parent's `sx` that reaches into a child (`'& .MuiButton-startIcon'`) becomes a rule on the kit class
in the parent's module (`.bar :global(.ez-button-start-icon)`).

### The components

Props are only what the app passes (measured from the 225 files, "faithful and lean"). `sx` is never a
prop: it becomes a class in the call site's CSS Module, passed as `className`.

**Text** — Typography. `variant` (body1 default, body2, caption, subtitle1, subtitle2, overline,
h1–h6, inherit) renders Typography's element for it (p, h1–h6, `h6` for subtitles, span for
caption/overline); `as` overrides it. `type` lays a form-core TYPE role over the variant
(`displayMedium` … `overline`), exactly as `sx={{ ...TYPE.x }}` did. `tone`: default, muted, disabled,
accent, danger, warning, success. `align`, `noWrap`, `gutterBottom`. `role` is ARIA's (that is why the
type prop is not called role).

| MUI | kit |
|---|---|
| `<Typography variant="body2">` | `<Text variant="body2">` |
| `component="span"` | `as="span"` |
| `color="text.secondary"` / `"textSecondary"` | `tone="muted"` |
| `color="error"` / `"error.main"`, `"primary.main"`, `"success.main"`, `"warning.main"`, `"text.disabled"` | `tone="danger"`, `"accent"`, `"success"`, `"warning"`, `"disabled"` |
| `sx={{ ...TYPE.titleSmall, … }}` | `type="titleSmall" className={styles.x}` |

**Button** — `variant` text / outlined / contained, `color` primary / secondary / error / warning /
info / success / inherit (inherit: text and outlined), `size` small / medium, `startIcon`, `endIcon`,
`disableElevation`, `fullWidth`, `disabled`, `type`, `href` (an `<a>`), `target`, `rel`, `as` (`span`,
`div`). A native `<button type="button">` with MUI's ripple and focus ripple. `className="ez-bare-button"`
keeps working. `component="a"` → `href`; `component="span"` → `as="span"`.

**IconButton** — `size` small / medium, `color` default / inherit / primary / … / success, `edge`
start / end, `disabled`, `href`. Centred ripple. Wrap an icon from `@ezinputs/ui/icons/*`.

**Chip** — `label`, `size`, `variant` filled / outlined, `color` default / primary / secondary / error /
warning / info / success, `icon` (gets the chip's icon class and grey unless it has a colour),
`onClick` (clickable: a role=button div with the ripple), `onDelete` (the cancel icon, Backspace /
Delete), `deleteIcon`, `disabled`.

**Dialog** — `open`, `onClose(event, 'backdropClick' | 'escapeKeyDown')`, `maxWidth` xs / sm (default)
/ md / lg / xl / false, `fullWidth`, `fullScreen`, `paperClassName`, `paperStyle`, `paperProps`,
`aria-labelledby` (default: the DialogTitle), `disableScrollLock`. Pieces `DialogTitle` (h2 in the h6
type), `DialogContent` (`dividers`), `DialogContentText`, `DialogActions`. A `<dialog>` element shown
non-modally with the modality supplied by `overlay.ts` (focus held inside, Tab wraps, Escape, scroll
lock, focus returned): the browser's modal top layer would cover the compatibility layer's menus,
tooltips and snackbars while both are on screen. Switch to `showModal()` at the last wave.
`PaperProps={{ sx }}` → `paperClassName`; `PaperProps.style` → `paperStyle`. A dialog's page parity shows
one expected difference: its layer is a `dialog` element, not a `div` (styles and boxes identical).

**Menu, MenuItem, MenuDivider** — Menu: `open`, `anchorEl`, `onClose(event, 'backdropClick' |
'escapeKeyDown' | 'tabKeyDown')`, `anchorOrigin` (default bottom-left), `transformOrigin` (top-left),
`elevation` (8), `paperClassName`, `paperStyle`, `listClassName`, `listProps`, `onClick`,
`disableScrollLock`, `autoFocus`, `variant` selectedMenu / menu. Keyboard: focus on the selected (or
first) item on open; ArrowUp / ArrowDown wrap; Home / End; type-to-jump; Escape, Tab, click outside
close; focus back to the trigger. MenuItem: `selected`, `disabled`, `value` (for Select), `onClick`,
`icon` (with it, the children sit in ListItemText's slot), `textClassName` (ListItemText's
`primaryTypographyProps`). `slotProps.paper` / `PaperProps` `{ sx, elevation }` → `paperClassName`,
`elevation`; `MenuListProps` → `listProps`; `<ListItemIcon>X</ListItemIcon><ListItemText>Y</ListItemText>`
→ `<MenuItem icon={X}>Y</MenuItem>`; `<Divider />` → `<MenuDivider />`.

**Tooltip** — `title`, `placement` top / bottom (default) / left / right, `arrow`, `enterDelay` (100),
`disableHoverListener`, `tooltipClassName` (`componentsProps.tooltip.sx`). Hover, keyboard focus or a
long press; Escape closes; a string title names the child (`aria-label`), as MUI's did. The child is one
element that takes a ref.

**Select** — `value`, `onChange(event)` with `event.target.value` (as MUI's), MenuItem children,
`variant` outlined / standard, `size`, `fullWidth`, `displayEmpty`, `renderValue`, `multiple`,
`disabled`, `error`, `disableUnderline`, `name`, `aria-label`, `menuProps` { `paperClassName`,
`paperStyle`, `listClassName`, `anchorOrigin`, `transformOrigin`, `elevation` }, `displayClassName`.
Keyboard: Space / Enter / arrows open on the chosen option; arrows don't wrap; type-to-jump; Enter
chooses; Escape / Tab / click outside close; focus back to the field. `MenuProps={{ PaperProps: { sx } }}`
→ `menuProps.paperClassName`; `inputProps={{ 'aria-label' }}` → `aria-label`. `TextField select` → Select.

**TextField** — `value`, `onChange`, `placeholder`, `type`, `variant` outlined / standard, `size`,
`fullWidth`, `multiline` with `minRows` / `maxRows` (grows, as TextareaAutosize did) or `rows`,
`label` (the notched outline), `helperText`, `required`, `error`, `disabled`, `startAdornment` /
`endAdornment` (a string is set as secondary text), `disableUnderline`, `inputRef`, `inputProps`
(attributes on the input), `inputRootClassName`, `autoFocus`, `autoComplete`, `inputMode`, the focus /
key handlers. `InputProps.startAdornment: <InputAdornment position="start">X</InputAdornment>` →
`startAdornment={X}`; `InputProps.sx` → `inputRootClassName`; `hiddenLabel` goes (it does nothing for
these variants).

Added in wave 1 (form-react), each with its `/kit-compare` cases:

**Popover** (`@ezinputs/ui/Popover`) — `open`, `onClose(event, 'backdropClick' | 'escapeKeyDown')`,
`anchorEl` with `anchorOrigin` (default top-left, as MUI's), or `anchorPosition` `{ top, left }` (MUI's
`anchorReference="anchorPosition"`), `transformOrigin`, `elevation` (8), `className` (the layer: a
root `sx` z-index), `paperClassName`, `paperStyle`, `paperProps` (handlers), `disableScrollLock`,
`container`, `aria-label`. Focus moves into the paper and Tab wraps there; Escape and a click outside
close; focus returns. Classes `ez-popover`, `ez-popover-paper` (globals.css lists it beside
`.MuiPopover-paper`), `ez-paper`. `slotProps.paper.sx` → `paperClassName`.

**Menu** gains `container` (where the layer is portalled) and **MenuSubheader** — a group heading in
a Menu or a Select's list (MUI's `ListSubheader`: sticky, 48px, never focused or chosen; class
`ez-menu-subheader`). `<ListSubheader sx={x}>` → `<MenuSubheader className={x}>`. MUI's Select cloned a
subheader as an option (a click on it chose `undefined`); the kit's is a plain `li`.

**Checkbox** (`@ezinputs/ui/Checkbox`) — `checked` / `defaultChecked`, `onChange(event, checked)`,
`disabled`, `size` small / medium, `name`, `value`, `inputProps`, `inputRef`, `className`, `style`.
MUI's on SwitchBase: the round 9px-padded ButtonBase span with a transparent native checkbox over the
box icon and the centred ripple (ButtonBase's focus ripple answers the focused input inside it).
Classes `ez-checkbox`, `ez-checked`, `ez-disabled`. `sx={{ '&.Mui-checked': … }}` → a rule on
`.x:global(.ez-checked)`.

**Paper** (`@ezinputs/ui/Paper`) — `elevation` (default 1), `square`, `as`, `className`: the classes
Dialog, Menu and Popover draw their papers with (the theme's surface, corner, elevation shadow and
dark wash, and its MuiPaper overrides). `<Paper elevation={0} sx={x}>` → `<Paper elevation={0}
className={x}>`.

**TokenScope** (`@ezinputs/ui/TokenScope`) — see "Where ThemeTokens does not run" above.

Added in wave 2 (people + portal), each with its `/kit-compare` cases:

**Avatar** (`@ezinputs/ui/Avatar`) — `src`, `alt`, `variant` circular (default) / rounded / square,
children (initials), `className`, `style`. MUI's: 40px, the image once it loads, else the children, else
the person glyph; the default grey (`--ez-avatar-fill` / `--ez-avatar-ink`, kit tokens) when there is no
image. Classes `ez-avatar` (globals.css lists it beside `.MuiAvatar-root`), `ez-avatar-img`,
`ez-avatar-fallback`. `sx` → `className`.

**Collapse** (`@ezinputs/ui/Collapse`) — vertical: `in`, `timeout` (300, or `'auto'`), `easing` (one, or
`{ enter, exit }`), `unmountOnExit`, `onExited`, `className`. MUI's root / wrapper / inner, driven on the
element's style as MUI's Transition did; mounted open it starts entered. Works as a child of
react-transition-group's `TransitionGroup` (takes its `in` / `onExited`). Classes `ez-collapse`
(+ `ez-collapse-entered`), `ez-collapse-wrapper`, `ez-collapse-wrapper-inner`.

**Fade** (`@ezinputs/ui/Fade`) — `in`, `timeout` (225 in / 195 out), `appear` (true). Opacity on its one
child's style, `visibility: hidden` once out; nothing unmounts.

**Alert** (`@ezinputs/ui/Alert`) — `severity` error / warning / info / success (default), `variant`
standard / outlined, `icon` (false drops it), `onClose` (the small close button). A flat Paper in body2;
the inks MUI computed from the palette's light shade are kit tokens `--ez-alert-<colour>-ink / -bg / -edge`.
Classes `ez-alert` (globals.css lists it beside `.MuiAlert-root`), `ez-alert-icon`, `-message`, `-action`.

**LinearProgress** (`@ezinputs/ui/LinearProgress`) — `variant` indeterminate (default) / determinate with
`value`; primary only. Track `--ez-progress-track` (kit token). Classes `ez-linear-progress`,
`ez-linear-progress-bar` (`'& .MuiLinearProgress-bar'` → `.x :global(.ez-linear-progress-bar)`).

**Badge** (`@ezinputs/ui/Badge`) — `badgeContent`, `color` (default / a palette colour), `max` (99),
`badgeClassName` (`'& .MuiBadge-badge'`). Standard, top-right; hides at 0 keeping its last count.

**InputBase** (`@ezinputs/ui/InputBase`) — the bare input: `value`, `onChange`, `placeholder`, `type`,
`autoFocus`, `disabled`, `fullWidth`, `inputProps`, `inputRef`, focus / key / click handlers, `className`.
Classes `ez-input` (+ `ez-focused`), `ez-input-element` — the TextField root's, so the theme rules reach it.

**Table** (`@ezinputs/ui/Table`: Table, TableHead, TableBody, TableRow, TableCell, TableContainer) —
Table `size`, TableCell `align`; a head cell is `th scope="col"`. TableContainer `paper="outlined"` is MUI's
`component={Paper} variant="outlined"`. Cell rule `--ez-table-rule` (or the theme's MuiTableCell
borderColor, `--ez-table-rule-override`).

**Card** (`@ezinputs/ui/Card`: Card, CardContent) — `variant` elevation / outlined; the theme's MuiCard
override over its MuiPaper one (`--ez-card-override-*`; `--ez-card-shadow` is an older app variable, not this). Class `ez-card` (beside `.MuiCard-root` in globals.css).

**List** (`@ezinputs/ui/List`: List, ListItem, ListItemButton, ListItemIcon, ListItemText) — the
navigation list: List `as` ul / div / nav and `disablePadding`; ListItem `disablePadding`; ListItemButton
(on ButtonBase) `selected`, `disableGutters`; ListItemText `primary`, `secondary`, `primaryClassName` /
`secondaryClassName` (MUI's `primaryTypographyProps.sx`). Each `ez-list*` class sits beside its Mui* class
in globals.css. Not carried: dense, divider, flex-start alignment, secondary actions.

**Checkbox** gains `icon` / `checkedIcon` (MUI's): drawn in place of the box. MUI handed a custom icon
`fontSize`, which a Box took as `font-size: medium`; a call site's icon class says so if it matters.

Added in wave 2 (super-admin), each with its `/kit-compare` cases (`app/kit-compare/SuperAdminCases.tsx`):

**Switch** (`@ezinputs/ui/Switch`) — MUI's own default Switch, not form-react's M3Switch: `checked` /
`defaultChecked`, `onChange(event, checked)`, `disabled`, `size` small / medium, `name`, `value`,
`inputProps`, `inputRef`, `className` / `style` on the root. Classes `ez-switch`, `ez-switch-base`
(globals.css lists it beside `.MuiSwitch-switchBase`), `ez-checked`, `ez-disabled`, `ez-switch-thumb`,
`ez-switch-track`. An `sx` that recoloured `.MuiSwitch-switchBase.Mui-checked` (and its track) sets
`--ez-switch-on` on the root. Mode constants: `--ez-switch-thumb*`, `--ez-switch-track*`.

**Stepper, Step, StepLabel, StepContent** (`@ezinputs/ui/Stepper`) — MUI's vertical Stepper, with its
active / completed / disabled logic from `activeStep` and each Step's props. An active step's content is
drawn open (Collapse at rest), not animated. `<Stepper orientation="vertical">` → `<Stepper>`;
`'& .MuiStepLabel-label'` → a rule on `.ez-step-label-text`. The rule's grey is `--ez-step-line`.

**Modal, Backdrop** (`@ezinputs/ui/Modal`) — MUI's Modal with its Backdrop slot: a fixed layer at
z-index 1300 with a fading scrim (black at 50%) under one child that the caller places itself. Modality comes
from overlay.ts as Dialog's does. `open`, `onClose(event, 'backdropClick' | 'escapeKeyDown')`, `exitMs`
(`closeAfterTransition`), `backdropMs` and `backdropClassName` (`slotProps.backdrop` `timeout` / `sx`).
The child (or a `Fade`'s child) gets the ref and `tabIndex={-1}`; `<Fade in={open}>` around it fades it, as in MUI.
Classes `ez-modal`, `ez-backdrop`.

Added in wave 2 (submissions), cases in `app/kit-compare/SubmissionsCases.tsx`:

**ControlLabel, RadioGroup, FormGroup, Fieldset** (`@ezinputs/ui/ControlLabel`) — MUI's `FormControlLabel`
(`control`, `label`, `value`, `checked`, `onChange`, `name`, `disabled`; a label that isn't a Text is set in
one; always `end` placement), `RadioGroup` (`value` / `defaultValue`, `onChange(event, value)`, `name`,
`row`; the Radios inside read it, so `Radio` now takes `value` / `name` / `checked` from the group when it
sets none), `FormGroup` (the wrapping flex column) and `Fieldset` (`FormControl component="fieldset"`).
Classes `ez-control-label`, `ez-control-label-text`, `ez-form-group`, `ez-radio-group`, `ez-fieldset`; no
theme rule hits them, so globals.css is unchanged. `sx` → `className`.

**Autocomplete** (`@ezinputs/ui/Autocomplete`, with `useAutocomplete` and `createFilterOptions`) — MUI's
combobox on the kit TextField: `options`, `value`, `inputValue`, `onInputChange`, `onChange(event, value,
reason)`, `getOptionLabel`, `isOptionEqualToValue`, `filterOptions`, `multiple` (Chip tags; Backspace takes
the last off), `freeSolo`, `forcePopupIcon`, `fullWidth`, `size`, `blurOnSelect`, `clearOnEscape`,
`noOptionsText`, `renderInput`, `renderOption`, `renderTags`, `paperClassName`. `renderInput(params)` is
`<TextField {...params} />`: the params carry `inputRef`, `inputRootRef`, `inputRootClassName`,
`startContent` (the tags) and `endContent` (the buttons) for the TextField's matching props. The list is
a Paper in a portal under the field, not a Popover (that would take focus); the highlighted option is the
input's `aria-activedescendant`, with `data-focused` on it. Classes `ez-autocomplete`, `-input-root`,
`-input`, `-tag`, `-clear-indicator`, `-popup-indicator`, `-paper`, `-listbox`, `-no-options`, `-option`.
No `globals.css` rule names Autocomplete, so none was widened. Cases in `app/kit-compare/AutocompleteCases.tsx`.
TextField gained `startContent`, `endContent` and `inputRootRef` for it.

**form-react's own controls**, not kit components but drawn as MUI drew them: `M3Switch` (native
elements, `style` replaces its `sx`; classes `ez-switch`, `ez-switch-base`, `ez-switch-thumb`,
`ez-switch-track`; globals.css lists `.ez-switch` beside `.MuiSwitch-root`), and dialogKit's
`DialogHead` (`className` replaces `sx`), `CloseButton`, `SectionLabel`, `DialogField`,
`RefusedAction`.

### Layout: Box and Stack become classes

There is no Box or Stack. The element they rendered stays (a `div`, or what `component` said), and the
`sx` / system props become a class in the file's CSS Module, `Name.module.css` beside it.

- **Box** → the element, with a class. `<Box sx={{ px: 3.5, pb: 3 }}>` → `<div className={styles.body}>`
  with `.body { padding-left: 28px; padding-right: 28px; padding-bottom: 24px; }`. MUI spacing is 8px a
  step; `borderRadius: 2` is `calc(2 * var(--ez-shape-radius, 4px))`; palette names are tokens
  (`'divider'` → `var(--ez-border)`, `'text.secondary'` → `var(--ez-text-muted)`, `'background.paper'`
  → `var(--ez-surface)`). Breakpoints are `@media (min-width: 600px)` (sm), 900 (md), 1200 (lg), 1536 (xl).
- **Stack** spaced its children with **margins**, not `gap`, and parity sees margins. Use the classes from
  `@ezinputs/ui/layout`: `stack.column` / `stack.row` for a Stack without `spacing`, `stack.spacedColumn`
  / `stack.spacedRow` for one with it, and set `--ez-stack-space` in your class. `gap` or `useFlexGap`
  means plain `gap` on `stack.column` / `stack.row`.
- A value only JS knows (a computed colour, a prop) goes in as a custom property on `style` and the class
  reads it; a recipe the app shares goes in `packages/form-react/src/recipes.module.css` (below).
  A value only one element knows (a block's position on a grid) can stay inline on `style`.
- Keyframes from `globals.css` must be named through a variable (`--_enter: ez-content-in; animation:
  var(--_enter) …`): a CSS Module renames any keyframes it names directly.

Worked example, `features/people/DeleteUserDialog.tsx`:

```tsx
// before
<Stack direction="row" spacing={1} alignItems="center"
       sx={{ px: 3.5, py: 2, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'var(--ez-surface-low)' }}>
    <Box sx={{ flex: 1 }} />
    <Button onClick={onClose} sx={softButtonSx}>Cancel</Button>
    <Button onClick={onConfirm} sx={primaryCtaSx(danger, 40)}>Delete</Button>
</Stack>

// after
<div className={cx(stack.spacedRow, styles.footer)}>
    <div className={styles.spacer} />
    <Button onClick={onClose} className={recipes.soft}>Cancel</Button>
    <Button onClick={onConfirm} className={cx(recipes.cta, recipes.ctaDanger)}>Delete</Button>
</div>
```

```css
/* DeleteUserDialog.module.css */
.footer {
    --ez-stack-space: 8px;          /* spacing={1} */
    align-items: center;
    padding: 16px 28px;
    border-top: 1px solid var(--ez-border);
    background-color: var(--ez-surface-low);
}
.spacer { flex: 1; }
```

### Recipes

The app's shared sx recipes have class versions in `packages/form-react/src/recipes.module.css`
(`@ezinputs/form-react/recipes.module.css`; it moved from `app/lib/theme/` in wave 1, because form-react
cannot import `app/` and its dialogs need the recipes too), value for value: `cta` (+ `ctaDanger`) for
`primaryCtaSx(accent | error, 40)` — another accent sets `--_cta-accent` / `--_cta-ink` on the button —,
`soft` for `softButtonSx`, `tonal` for `tonalButtonSx(primary)`, `icon` for `iconButtonSx(primary)`,
`dialogPaper` for `dialogPaperSx`, and dialogKit's: `dialogBody` / `dialogBodyStack` / `flushTop`
(`dialogBodySx`, `dialogBodyStackSx`, `pt: 0`), `dialogFooter`, `dangerText`, `field` (`makeFieldSx` /
`FIELD_SX` on a TextField, or on the `formControl` (+ `formControlFull`) wrapper a MUI FormControl drew
around a Select; another accent sets `--_field-accent` / `--_field-ring`), `selectPaper` / `selectList`
(`SELECT_MENU_PROPS`, as dialogKit's `selectMenuProps` for the kit Select), `menuItem` (`MENU_ITEM_SX`).
The colours they computed in JS are kit tokens. Add the next recipe there when its first call site moves;
delete the TS recipe when its last one has. A rule that changes a recipe's value in a call site's own
module is doubled (`.x.x`), so it comes after the recipe whichever stylesheet loads first, as the sx
merged after it.

### The list kit (`app/components/listkit`)

listkit components take `className` / `style`; the `sx` path is legacy and goes when its last caller
moves. A shell, ListPage, StackedCard, the toolbar pieces or ExpressiveSectionHeader given `sx` (or
`hoverSx`) draws through its `*.legacy.tsx` sibling, the old MUI code, exactly as before; both props
are `@deprecated`. The sx recipes have class twins exported beside them from `expressive.tsx`:
`rowStateClass`, `expressiveRowClass` (it carries the row state), `expressiveSectionClass`; and
FilterFacets exports `filterPopoverPaperClass` beside `filterPopoverPaperSx`. A shell's `hoverSx`
becomes `.yourRow:hover …` in the class you pass.

### Moving a file (the area sessions' checklist)

1. Swap each MUI component for the kit's (the mappings above), `@mui/icons-material/X` for
   `@ezinputs/ui/icons/X` (its `sx={{ fontSize }}` → `size`, `color` stays), `useTheme` reads for tokens,
   `alpha(x, a)` for `color-mix(in srgb, x a%, transparent)` on an opaque colour.
2. Every `sx` becomes a class in the file's CSS Module.
3. Take the file off `still-on-mui.json` (the ratchet fails until you do).
4. Tests that asserted on the file's `sx` text read its module now: `componentSource('Name')` includes
   the `.module.css` the component imports. jsdom applies no CSS Modules, so a test that read
   `getComputedStyle` reads the rule text instead (see `__tests__/people/peopleSelectionToolbar.test.jsx`).
5. Parity: the pages that draw the file, 4 themes while iterating, all 15 before merging. Page parity
   measures a page at rest; a dialog, menu or toolbar needs a scripted state (open it, then measure), or
   its kit component's case on `/kit-compare`. `scripts/parity/states.mjs` holds the scripted states
   (form-react's dialogs, popovers and lists; the People dialogs on dialogKit): it opens each by role and
   name, then measures the whole page as capture.mjs does, so `parity:diff` compares two runs. Capture
   "before" from a server on the base commit (a second worktree on another port, `--base`) and the
   tree you work in is never set aside; `--fixtures` makes the editable drafts the builder states need.
6. A kit prop value nobody passed before: add the case to `app/kit-compare/KitCompare.tsx` and run
   `npm run parity:kit` (all 15 themes) before using it. A control a file draws itself (form-react's
   M3Switch) can be held to its MUI self the same way: keep the MUI version under
   `app/kit-compare/legacy/` and compare the two.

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
