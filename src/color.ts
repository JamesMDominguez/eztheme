/**
 * Colour arithmetic, exactly as MUI does it, so code moving off MUI computes
 * the same strings it did: alpha('#2563eb', 0.1) is still
 * 'rgba(37, 99, 235, 0.1)', darken() still truncates channels, and
 * getContrastRatio() still rounds luminance to three places. Prefer a token
 * (`var(--ez-accent-soft)`) or `color-mix()` in new CSS. This is for the
 * places that need the number in JavaScript.
 *
 * Ported from MUI System's colorManipulator (MIT License, Copyright (c) 2014
 * Call-Em-All); __tests__/ui/color.test.ts holds it to MUI's answers over a grid.
 * Like MUI it throws on a CSS variable: `var(--…)` isn't a colour until the
 * browser resolves it.
 */

export interface DecomposedColor {
    type: 'rgb' | 'rgba' | 'hsl' | 'hsla' | 'color';
    /** Numbers, as MUI types them; `any` because the hsl `%` and `color()` `/` forms are written into them in place. */
    values: any[];
    colorSpace?: string;
}

function clamp(value: number, min = 0, max = 1): number {
    if (process.env.NODE_ENV !== 'production' && (value < min || value > max)) {
        console.error(`MUI: The value provided ${value} is out of range [${min}, ${max}].`);
    }
    return Math.max(min, Math.min(max, value));
}

export function hexToRgb(color: string): string {
    const hex = color.slice(1);
    const re = new RegExp(`.{1,${hex.length >= 6 ? 2 : 1}}`, 'g');
    let parts: string[] | null = hex.match(re);
    if (parts && parts[0].length === 1) parts = parts.map((n) => n + n);
    return parts
        ? `rgb${parts.length === 4 ? 'a' : ''}(${parts.map((n, i) => (i < 3 ? parseInt(n, 16) : Math.round((parseInt(n, 16) / 255) * 1000) / 1000)).join(', ')})`
        : '';
}

const intToHex = (n: number) => { const h = n.toString(16); return h.length === 1 ? `0${h}` : h; };

export function decomposeColor(color: string | DecomposedColor): DecomposedColor {
    if (typeof color !== 'string') return color;
    if (color.charAt(0) === '#') return decomposeColor(hexToRgb(color));
    const marker = color.indexOf('(');
    const type = color.substring(0, marker) as DecomposedColor['type'];
    if (!['rgb', 'rgba', 'hsl', 'hsla', 'color'].includes(type)) {
        throw new Error(`MUI: Unsupported \`${color}\` color.\nThe following formats are supported: #nnn, #nnnnnn, rgb(), rgba(), hsl(), hsla(), color().`);
    }
    const body = color.substring(marker + 1, color.length - 1);
    let parts: string[];
    let colorSpace: string | undefined;
    if (type === 'color') {
        parts = body.split(' ');
        colorSpace = parts.shift();
        if (parts.length === 4 && parts[3].charAt(0) === '/') parts[3] = parts[3].slice(1);
        if (!['srgb', 'display-p3', 'a98-rgb', 'prophoto-rgb', 'rec-2020'].includes(colorSpace as string)) {
            throw new Error(`MUI: unsupported \`${colorSpace}\` color space.\nThe following color spaces are supported: srgb, display-p3, a98-rgb, prophoto-rgb, rec-2020.`);
        }
    } else {
        parts = body.split(',');
    }
    return { type, values: parts.map((v) => parseFloat(v)), colorSpace };
}

export function recomposeColor(color: DecomposedColor): string {
    const { type, colorSpace } = color;
    let values: Array<number | string> = color.values;
    if (type.includes('rgb')) values = values.map((n, i) => (i < 3 ? parseInt(String(n), 10) : n));
    else if (type.includes('hsl')) { values = [...values]; values[1] = `${values[1]}%`; values[2] = `${values[2]}%`; }
    const body = type.includes('color') ? `${colorSpace} ${values.join(' ')}` : values.join(', ');
    return `${type}(${body})`;
}

export function rgbToHex(color: string): string {
    if (color.indexOf('#') === 0) return color;
    const { values } = decomposeColor(color);
    return `#${values.map((n, i) => intToHex(i === 3 ? Math.round(255 * Number(n)) : Number(n))).join('')}`;
}

export function hslToRgb(color: string | DecomposedColor): string {
    const c = decomposeColor(color);
    const [h, s0, l0] = c.values.map(Number);
    const s = s0 / 100, l = l0 / 100;
    const a = s * Math.min(l, 1 - l);
    const f = (n: number, k = (n + h / 30) % 12) => l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    const rgb: Array<number | string> = [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)];
    let type: DecomposedColor['type'] = 'rgb';
    if (c.type === 'hsla') { type = 'rgba'; rgb.push(c.values[3]); }
    return recomposeColor({ type, values: rgb });
}

export function getLuminance(color: string): number {
    const c = decomposeColor(color);
    let rgb = (c.type === 'hsl' || c.type === 'hsla' ? decomposeColor(hslToRgb(c)).values : c.values).map(Number);
    rgb = rgb.map((v) => {
        const n = c.type !== 'color' ? v / 255 : v;
        return n <= 0.03928 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
    });
    return Number((0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]).toFixed(3));
}

export function getContrastRatio(foreground: string, background: string): number {
    const a = getLuminance(foreground), b = getLuminance(background);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

export function alpha(color: string, value: number): string {
    const c = { ...decomposeColor(color) };
    c.values = [...c.values];
    const v = clamp(value);
    if (c.type === 'rgb' || c.type === 'hsl') c.type = `${c.type}a` as DecomposedColor['type'];
    c.values[3] = c.type === 'color' ? `/${v}` : v;
    return recomposeColor(c);
}

export function darken(color: string, coefficient: number): string {
    const c = { ...decomposeColor(color) };
    c.values = [...c.values];
    const k = clamp(coefficient);
    if (c.type.includes('hsl')) c.values[2] = Number(c.values[2]) * (1 - k);
    else if (c.type.includes('rgb') || c.type.includes('color')) for (let i = 0; i < 3; i += 1) c.values[i] = Number(c.values[i]) * (1 - k);
    return recomposeColor(c);
}

export function lighten(color: string, coefficient: number): string {
    const c = { ...decomposeColor(color) };
    c.values = [...c.values];
    const k = clamp(coefficient);
    if (c.type.includes('hsl')) c.values[2] = Number(c.values[2]) + (100 - Number(c.values[2])) * k;
    else if (c.type.includes('rgb')) for (let i = 0; i < 3; i += 1) c.values[i] = Number(c.values[i]) + (255 - Number(c.values[i])) * k;
    else if (c.type.includes('color')) for (let i = 0; i < 3; i += 1) c.values[i] = Number(c.values[i]) + (1 - Number(c.values[i])) * k;
    return recomposeColor(c);
}

export function emphasize(color: string, coefficient = 0.15): string {
    return getLuminance(color) > 0.5 ? darken(color, coefficient) : lighten(color, coefficient);
}
