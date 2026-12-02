/**
 * The kit's usePagination windows pages exactly as MUI's did, for every page of
 * every count up to 30, with and without sibling pages. The hash is of those
 * windows, taken while the two still agreed item for item.
 */
import { renderHook } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { usePagination as kitHook } from '@ezinputs/ui/usePagination';
import { createHash } from 'crypto';

const MUI_WINDOWS = '10c939e915d964463b618799ee3d4dbf5411b8842d708663c2ee091928e2534f';

const shape = (items: Array<{ type: string; page: number | null; selected: boolean; disabled: boolean }>) =>
    items.map(({ type, page, selected, disabled }) => ({ type, page, selected, disabled }));

describe('kit usePagination', () => {
    it('windows every page as MUI did', () => {
        const windows: unknown[] = [];
        for (let count = 1; count <= 30; count += 1) {
            for (let page = 1; page <= count; page += 1) {
                for (const siblingCount of [0, 1, 2]) {
                    windows.push(shape(renderHook(() => kitHook({ count, page, siblingCount })).result.current.items));
                }
            }
        }
        expect(createHash('sha256').update(JSON.stringify(windows)).digest('hex')).toBe(MUI_WINDOWS);
    });

    it('reports the page a click asks for', () => {
        const seen: number[] = [];
        const { result } = renderHook(() => kitHook({ count: 5, page: 3, onChange: (_e, p) => seen.push(p) }));
        for (const item of result.current.items) item.onClick({} as never);
        expect(seen).toEqual([2, 1, 2, 3, 4, 5, 4]);
    });
});
