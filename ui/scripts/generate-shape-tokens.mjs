// The outlines a ShapeBadge morphs to, written into src/ShapeBadge.module.css
// between the shape-tokens markers: --ez-shape-rest, the soft square a
// selected badge settles on, and the partners a badge turns into under the
// pointer. Each is drawn in the badge's 100-unit box by the same function the
// badge uses, so it has the same commands as every badge and CSS can
// interpolate between them.
//
// Usage: npx tsx scripts/generate-shape-tokens.mjs   (from ui/)

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { shapeTokensBlock } from '../src/shapeBadgeTokens';

const CSS = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'ShapeBadge.module.css');
const START = '/* shape-tokens:start */';
const END = '/* shape-tokens:end */';

const css = readFileSync(CSS, 'utf8');
const from = css.indexOf(START);
const to = css.indexOf(END);
if (from < 0 || to < 0) throw new Error('shape-tokens markers not found in src/ShapeBadge.module.css');
writeFileSync(CSS, css.slice(0, from) + START + '\n' + shapeTokensBlock() + css.slice(to));
