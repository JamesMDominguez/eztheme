/**
 * The compatibility layer: `@mui/material`'s API, implemented here, emitting
 * the same DOM and `Mui*` classes so the theme CSS keeps applying. This is the
 * foundation (theme, `sx`, `styled`, the layout primitives); the controls and
 * overlays join it next. See docs/mui-removal-plan.md, "The route now".
 */
export { default as Box, boxClasses } from './Box';
export type { BoxProps } from './Box';
export { default as Container, containerClasses } from './Container';
export { default as Divider, dividerClasses, getDividerUtilityClass } from './Divider';
export { default as Grid, gridClasses, getGridUtilityClass } from './Grid';
export { default as Paper, paperClasses, getPaperUtilityClass } from './Paper';
export { default as Stack } from './Stack';
export { default as Typography, typographyClasses, getTypographyUtilityClass } from './Typography';
export { default as useMediaQuery } from './useMediaQuery';
export { default as GlobalStyles } from './GlobalStyles';
export * from './styles';
export { generateUtilityClass, generateUtilityClasses, composeClasses, capitalize, deepmerge, clsx } from './system/utils';
export { default as ButtonBase, buttonBaseClasses, getButtonBaseUtilityClass, touchRippleClasses } from './ButtonBase';
export { default as SvgIcon, svgIconClasses, getSvgIconUtilityClass, createSvgIcon } from './SvgIcon';
export type { SvgIconProps } from './SvgIcon';
export { Fade, Grow, Collapse, Slide, collapseClasses, getCollapseUtilityClass } from './transitions';
export { default as IconButton, iconButtonClasses, getIconButtonUtilityClass } from './IconButton';
export * from './groups/inputs';
export * from './groups/overlays';
export * from './groups/display';
export * from './groups/select';
