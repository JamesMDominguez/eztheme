/**
 * The token block scripts/generate-shape-tokens.mjs writes into
 * ShapeBadge.module.css, and that a test compares against the file.
 */
import { BADGE_PARTNERS, SHAPE_LIBRARY, badgeOutline, badgeRestOutline } from './shapeBadgeShapes';

export function shapeTokensBlock(): string {
    const lines = [`    --ez-shape-rest: path("${badgeRestOutline()}");`, ...BADGE_PARTNERS.map((name) => `    --ez-shape-${name}: path("${badgeOutline(SHAPE_LIBRARY[name])}");`)];
    return `.path {\n${lines.join('\n')}\n}\n`;
}
