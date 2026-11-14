/**
 * The type scale: h1–h6, subtitles, body, button, caption, overline, built
 * from the theme's font and size. Ported from @mui/material 5.18
 * styles/createTypography.js (MIT, MUI team).
 */
import { deepmerge } from '../system/utils';

function round(value: number) {
    return Math.round(value * 1e5) / 1e5;
}

const caseAllCaps = { textTransform: 'uppercase' };
const defaultFontFamily = '"Roboto", "Helvetica", "Arial", sans-serif';

export default function createTypography(palette: any, typography: any): any {
    const {
        fontFamily = defaultFontFamily,
        fontSize = 14,
        fontWeightLight = 300,
        fontWeightRegular = 400,
        fontWeightMedium = 500,
        fontWeightBold = 700,
        htmlFontSize = 16,
        allVariants,
        pxToRem: pxToRem2,
        ...other
    } = typeof typography === 'function' ? typography(palette) : typography;

    if (process.env.NODE_ENV !== 'production') {
        if (typeof fontSize !== 'number') console.error('MUI: `fontSize` is required to be a number.');
        if (typeof htmlFontSize !== 'number') console.error('MUI: `htmlFontSize` is required to be a number.');
    }

    const coef = fontSize / 14;
    const pxToRem = pxToRem2 || ((size: number) => `${(size / htmlFontSize) * coef}rem`);
    const buildVariant = (fontWeight: number, size: number, lineHeight: number, letterSpacing: number, casing?: object) => ({
        fontFamily,
        fontWeight,
        fontSize: pxToRem(size),
        lineHeight,
        ...(fontFamily === defaultFontFamily ? { letterSpacing: `${round(letterSpacing / size)}em` } : {}),
        ...casing,
        ...allVariants,
    });

    const variants = {
        h1: buildVariant(fontWeightLight, 96, 1.167, -1.5),
        h2: buildVariant(fontWeightLight, 60, 1.2, -0.5),
        h3: buildVariant(fontWeightRegular, 48, 1.167, 0),
        h4: buildVariant(fontWeightRegular, 34, 1.235, 0.25),
        h5: buildVariant(fontWeightRegular, 24, 1.334, 0),
        h6: buildVariant(fontWeightMedium, 20, 1.6, 0.15),
        subtitle1: buildVariant(fontWeightRegular, 16, 1.75, 0.15),
        subtitle2: buildVariant(fontWeightMedium, 14, 1.57, 0.1),
        body1: buildVariant(fontWeightRegular, 16, 1.5, 0.15),
        body2: buildVariant(fontWeightRegular, 14, 1.43, 0.15),
        button: buildVariant(fontWeightMedium, 14, 1.75, 0.4, caseAllCaps),
        caption: buildVariant(fontWeightRegular, 12, 1.66, 0.4),
        overline: buildVariant(fontWeightRegular, 12, 2.66, 1, caseAllCaps),
        inherit: { fontFamily: 'inherit', fontWeight: 'inherit', fontSize: 'inherit', lineHeight: 'inherit', letterSpacing: 'inherit' },
    };

    return deepmerge(
        { htmlFontSize, pxToRem, fontFamily, fontSize, fontWeightLight, fontWeightRegular, fontWeightMedium, fontWeightBold, ...variants },
        other,
        { clone: false },
    );
}
