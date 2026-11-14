/**
 * A theme's palette: each intent completed with light, dark and a readable
 * contrastText, over the light or dark base. Ported from @mui/material 5.18
 * styles/createPalette.js (MIT, MUI team).
 */
import { darken, getContrastRatio, lighten } from '../../color';
import { deepmerge } from '../system/utils';
import { blue, common, green, grey, lightBlue, orange, purple, red } from './colors';

export const light = {
    text: { primary: 'rgba(0, 0, 0, 0.87)', secondary: 'rgba(0, 0, 0, 0.6)', disabled: 'rgba(0, 0, 0, 0.38)' },
    divider: 'rgba(0, 0, 0, 0.12)',
    background: { paper: common.white, default: common.white },
    action: {
        active: 'rgba(0, 0, 0, 0.54)',
        hover: 'rgba(0, 0, 0, 0.04)',
        hoverOpacity: 0.04,
        selected: 'rgba(0, 0, 0, 0.08)',
        selectedOpacity: 0.08,
        disabled: 'rgba(0, 0, 0, 0.26)',
        disabledBackground: 'rgba(0, 0, 0, 0.12)',
        disabledOpacity: 0.38,
        focus: 'rgba(0, 0, 0, 0.12)',
        focusOpacity: 0.12,
        activatedOpacity: 0.12,
    },
};

export const dark = {
    text: { primary: common.white, secondary: 'rgba(255, 255, 255, 0.7)', disabled: 'rgba(255, 255, 255, 0.5)', icon: 'rgba(255, 255, 255, 0.5)' },
    divider: 'rgba(255, 255, 255, 0.12)',
    background: { paper: '#121212', default: '#121212' },
    action: {
        active: common.white,
        hover: 'rgba(255, 255, 255, 0.08)',
        hoverOpacity: 0.08,
        selected: 'rgba(255, 255, 255, 0.16)',
        selectedOpacity: 0.16,
        disabled: 'rgba(255, 255, 255, 0.3)',
        disabledBackground: 'rgba(255, 255, 255, 0.12)',
        disabledOpacity: 0.38,
        focus: 'rgba(255, 255, 255, 0.12)',
        focusOpacity: 0.12,
        activatedOpacity: 0.24,
    },
};

function addLightOrDark(intent: any, direction: 'light' | 'dark', shade: string | number, tonalOffset: any) {
    const tonalOffsetLight = tonalOffset.light || tonalOffset;
    const tonalOffsetDark = tonalOffset.dark || tonalOffset * 1.5;
    if (!intent[direction]) {
        if (Object.prototype.hasOwnProperty.call(intent, shade)) intent[direction] = intent[shade];
        else if (direction === 'light') intent.light = lighten(intent.main, tonalOffsetLight);
        else if (direction === 'dark') intent.dark = darken(intent.main, tonalOffsetDark);
    }
}

const defaults = (mode: string, darkSet: any, lightSet: any) => (mode === 'dark' ? darkSet : lightSet);
const getDefaultPrimary = (mode = 'light') => defaults(mode, { main: blue[200], light: blue[50], dark: blue[400] }, { main: blue[700], light: blue[400], dark: blue[800] });
const getDefaultSecondary = (mode = 'light') => defaults(mode, { main: purple[200], light: purple[50], dark: purple[400] }, { main: purple[500], light: purple[300], dark: purple[700] });
const getDefaultError = (mode = 'light') => defaults(mode, { main: red[500], light: red[300], dark: red[700] }, { main: red[700], light: red[400], dark: red[800] });
const getDefaultInfo = (mode = 'light') => defaults(mode, { main: lightBlue[400], light: lightBlue[300], dark: lightBlue[700] }, { main: lightBlue[700], light: lightBlue[500], dark: lightBlue[900] });
const getDefaultSuccess = (mode = 'light') => defaults(mode, { main: green[400], light: green[300], dark: green[700] }, { main: green[800], light: green[500], dark: green[900] });
const getDefaultWarning = (mode = 'light') => defaults(mode, { main: orange[400], light: orange[300], dark: orange[700] }, { main: '#ed6c02', light: orange[500], dark: orange[900] });

export default function createPalette(palette: any): any {
    const { mode = 'light', contrastThreshold = 3, tonalOffset = 0.2, ...other } = palette;
    const primary = palette.primary || getDefaultPrimary(mode);
    const secondary = palette.secondary || getDefaultSecondary(mode);
    const error = palette.error || getDefaultError(mode);
    const info = palette.info || getDefaultInfo(mode);
    const success = palette.success || getDefaultSuccess(mode);
    const warning = palette.warning || getDefaultWarning(mode);

    function getContrastText(background: string) {
        const contrastText = getContrastRatio(background, dark.text.primary) >= contrastThreshold ? dark.text.primary : light.text.primary;
        if (process.env.NODE_ENV !== 'production') {
            const contrast = getContrastRatio(background, contrastText);
            if (contrast < 3) {
                console.error([
                    `MUI: The contrast ratio of ${contrast}:1 for ${contrastText} on ${background}`,
                    'falls below the WCAG recommended absolute minimum contrast ratio of 3:1.',
                    'https://www.w3.org/TR/2008/REC-WCAG20-20081211/#visual-audio-contrast-contrast',
                ].join('\n'));
            }
        }
        return contrastText;
    }

    const augmentColor = ({ color, name, mainShade = 500, lightShade = 300, darkShade = 700 }: { color: any; name?: string; mainShade?: string | number; lightShade?: string | number; darkShade?: string | number }) => {
        color = { ...color };
        if (!color.main && color[mainShade]) color.main = color[mainShade];
        if (!Object.prototype.hasOwnProperty.call(color, 'main')) {
            throw new Error(`MUI: The color${name ? ` (${name})` : ''} provided to augmentColor(color) is invalid.\nThe color object needs to have a \`main\` property or a \`${mainShade}\` property.`);
        }
        if (typeof color.main !== 'string') {
            throw new Error(`MUI: The color${name ? ` (${name})` : ''} provided to augmentColor(color) is invalid.\n\`color.main\` should be a string, but \`${JSON.stringify(color.main)}\` was provided instead.`);
        }
        addLightOrDark(color, 'light', lightShade, tonalOffset);
        addLightOrDark(color, 'dark', darkShade, tonalOffset);
        if (!color.contrastText) color.contrastText = getContrastText(color.main);
        return color;
    };

    const modes: Record<string, any> = { dark, light };
    if (process.env.NODE_ENV !== 'production' && !modes[mode]) console.error(`MUI: The palette mode \`${mode}\` is not supported.`);

    return deepmerge(
        {
            common: { ...common },
            mode,
            primary: augmentColor({ color: primary, name: 'primary' }),
            secondary: augmentColor({ color: secondary, name: 'secondary', mainShade: 'A400', lightShade: 'A200', darkShade: 'A700' }),
            error: augmentColor({ color: error, name: 'error' }),
            warning: augmentColor({ color: warning, name: 'warning' }),
            info: augmentColor({ color: info, name: 'info' }),
            success: augmentColor({ color: success, name: 'success' }),
            grey,
            contrastThreshold,
            getContrastText,
            augmentColor,
            tonalOffset,
            ...modes[mode],
        },
        other,
    );
}
