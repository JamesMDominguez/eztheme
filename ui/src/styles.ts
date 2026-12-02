/**
 * Every kit stylesheet, for the app's root layout to import ahead of
 * globals.css (app/layout.tsx).
 *
 * That puts the kit's CSS where MUI's Emotion styles sat: before globals.css,
 * so a globals or theme rule wins a specificity tie with the kit as it won one
 * with MUI, and before every other CSS Module, so a call site's own class
 * overrides the kit where its `sx` overrode MUI, whichever chunk loads first.
 * A component imports its own module too; the bundler keeps one copy, here.
 */
import './icons/Icon.module.css';
import './ButtonBase.module.css';
import './Ripple.module.css';
import './Paper.module.css';
import './Drawer.module.css';
import './Text.module.css';
import './Button.module.css';
import './IconButton.module.css';
import './Chip.module.css';
import './Dialog.module.css';
import './Menu.module.css';
import './Checkbox.module.css';
import './Radio.module.css';
import './ControlLabel.module.css';
import './Popover.module.css';
import './Tooltip.module.css';
import './Collapse.module.css';
import './Avatar.module.css';
import './LinearProgress.module.css';
import './Alert.module.css';
import './Badge.module.css';
import './Table.module.css';
import './Card.module.css';
import './Input.module.css';
import './layout.module.css';
// Wave 2 (submissions).
import './Divider.module.css';
import './CircularProgress.module.css';
import './Skeleton.module.css';
// Wave 2 (super-admin).
import './Switch.module.css';
import './Stepper.module.css';
import './Modal.module.css';
// Wave 2 (autocomplete).
import './Autocomplete.module.css';
// The Studio layout's frame.
import './Shell.module.css';
import './NavRail.module.css';
import './Sheet.module.css';
