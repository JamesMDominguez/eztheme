/**
 * The shapes a ShapeBadge can wear, apart from the component so a build
 * script can read them without React (scripts/generate-shape-tokens.mjs).
 * The geometry, the identity set and the hashing are the `shapemorph`
 * library's; this keeps the badge's own choices: which shapes, and which
 * one each turns into under the pointer.
 */

import { alignOutline, IDENTITY, isFlat, pathFrom, pathFromFlat, REST, samplePoints, shapeForKey as libraryShapeForKey, shapes } from 'shapemorph';
import type { Shape } from 'shapemorph';

/** The large burst a hero card wears in its corner. */
export const BURST: Shape = shapes.burst;
/** The eight-point cookie: Material's badge shape, softer than the burst. */
export const COOKIE: Shape = shapes.cookie;

/**
 * Material 3 Expressive's shape library, by name. The identity set below
 * leaves out the spiky ones (burst, boom) and the ones a glyph can't sit in
 * (triangle, semicircle): a spike behind a 16px icon reads as a warning, and a
 * half-disc has no centre to hold one.
 */
const NAMES = [
    'circle', 'square', 'slanted', 'arch', 'semicircle', 'oval', 'pill', 'triangle', 'fan', 'diamond',
    'clamshell', 'pentagon', 'gem', 'verySunny', 'arrow', 'ghost', 'bun', 'heart', 'boom', 'softBoom',
    'puffyDiamond', 'pixelCircle', 'pixelTriangle', 'cookie', 'cookie4', 'cookie6', 'cookie7', 'cookie9',
    'cookie12', 'sunny', 'clover', 'clover8', 'flower', 'puffy', 'softBurst', 'burst',
] as const;
export type ShapeName = (typeof NAMES)[number];
export const SHAPE_LIBRARY = Object.fromEntries(NAMES.map((n) => [n, shapes[n]])) as Record<ShapeName, Shape>;

/** The shapes a record's badge may take, in the order the hash walks them. */
export const IDENTITY_SHAPES = IDENTITY as ReadonlyArray<ShapeName>;

/** Deterministic: the same key (a form's title, a person's id) always lands on the same shape. */
export function shapeForKey(key: string | null | undefined): ShapeName {
    return libraryShapeForKey(key, 0, IDENTITY_SHAPES);
}

/**
 * The key's shape, then the set walked on from there: a run of rows that all
 * belong to one record start on its shape and step through the rest, so they
 * read as siblings rather than copies. Offset 0 is `shapeForKey(key)`.
 */
export function shapeForKeyAt(key: string | null | undefined, offset: number): ShapeName {
    return libraryShapeForKey(key, offset, IDENTITY_SHAPES);
}

/**
 * What a badge turns into under the pointer: a soft shape to a cut one and a
 * cut one to a soft one, so the change reads. Four, because each is a whole
 * outline in the stylesheet (--ez-shape-<name> in ShapeBadge.module.css).
 */
export const BADGE_PARTNERS: ReadonlyArray<ShapeName> = ['gem', 'pentagon', 'flower', 'puffy'];

/** The badge's box: 100 units across, scaled by its width. */
export const BADGE_RADIUS = 50;

/**
 * The path a badge draws, and each outline it can morph to: sampled at the
 * same number of points, running the same way round from due east, so every
 * one has the same run of commands and CSS can interpolate `d` between them.
 */
export function badgeOutline(shape: Shape, radius: number = BADGE_RADIUS): string {
    const points = alignOutline(samplePoints(shape, radius));
    return isFlat(shape) ? pathFromFlat(points) : pathFrom(points);
}

/** The soft square a selected badge settles on. */
export const badgeRestOutline = (radius: number = BADGE_RADIUS): string => badgeOutline(REST, radius);

/** A badge's partner, or nothing for a pixel shape, whose straight lines have nothing to morph with. */
export function badgePartner(name: ShapeName): ShapeName | undefined {
    const shape = SHAPE_LIBRARY[name];
    if (!shape || isFlat(shape)) return undefined;
    const soft = shape.kind === 'lobed' || shape.kind === 'harmonic';
    const pick = NAMES.indexOf(name) % 2;
    return BADGE_PARTNERS[(soft ? 0 : 2) + pick];
}

/** The path for a shape held still, centred on the origin. */
export function pathForShape(shape: Shape, radius: number): string {
    const points = samplePoints(shape, radius);
    return isFlat(shape) ? pathFromFlat(points) : pathFrom(points);
}
