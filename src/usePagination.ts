'use client';
/**
 * usePagination: the page-item windowing (previous / next, boundaries, siblings, ellipses) behind
 * ListPagination, as MUI's hook gave it (@mui/material 5.18, MIT, MUI team). Controlled only: the
 * page is the caller's, and a click reports the page it asks for. __tests__/ui/kitUsePagination
 * holds it to the compatibility layer's port over a sweep of counts and pages.
 */
import type * as React from 'react';

export interface UsePaginationProps {
    count?: number;
    page: number;
    boundaryCount?: number;
    siblingCount?: number;
    disabled?: boolean;
    hideNextButton?: boolean;
    hidePrevButton?: boolean;
    showFirstButton?: boolean;
    showLastButton?: boolean;
    onChange?: (event: React.MouseEvent, page: number) => void;
}

export interface UsePaginationItem {
    onClick: (event: React.MouseEvent) => void;
    type: 'page' | 'first' | 'last' | 'next' | 'previous' | 'start-ellipsis' | 'end-ellipsis';
    page: number | null;
    selected: boolean;
    disabled: boolean;
    'aria-current'?: 'true';
}

const range = (start: number, end: number) => Array.from({ length: end - start + 1 }, (_, i) => start + i);

export function usePagination(props: UsePaginationProps): { items: UsePaginationItem[] } {
    const {
        boundaryCount = 1,
        count = 1,
        disabled = false,
        hideNextButton = false,
        hidePrevButton = false,
        onChange,
        page,
        showFirstButton = false,
        showLastButton = false,
        siblingCount = 1,
    } = props;

    const startPages = range(1, Math.min(boundaryCount, count));
    const endPages = range(Math.max(count - boundaryCount + 1, boundaryCount + 1), count);
    const siblingsStart = Math.max(Math.min(page - siblingCount, count - boundaryCount - siblingCount * 2 - 1), boundaryCount + 2);
    const siblingsEnd = Math.min(Math.max(page + siblingCount, boundaryCount + siblingCount * 2 + 2), endPages.length > 0 ? endPages[0] - 2 : count - 1);

    const itemList: Array<number | string> = [
        ...(showFirstButton ? ['first'] : []),
        ...(hidePrevButton ? [] : ['previous']),
        ...startPages,
        ...(siblingsStart > boundaryCount + 2 ? ['start-ellipsis'] : boundaryCount + 1 < count - boundaryCount ? [boundaryCount + 1] : []),
        ...range(siblingsStart, siblingsEnd),
        ...(siblingsEnd < count - boundaryCount - 1 ? ['end-ellipsis'] : count - boundaryCount > boundaryCount ? [count - boundaryCount] : []),
        ...endPages,
        ...(hideNextButton ? [] : ['next']),
        ...(showLastButton ? ['last'] : []),
    ];

    const buttonPage = (type: string) => {
        switch (type) {
            case 'first': return 1;
            case 'previous': return page - 1;
            case 'next': return page + 1;
            case 'last': return count;
            default: return null;
        }
    };

    const items: UsePaginationItem[] = itemList.map((item) => (typeof item === 'number'
        ? {
            onClick: (event: React.MouseEvent) => onChange?.(event, item),
            type: 'page' as const,
            page: item,
            selected: item === page,
            disabled,
            'aria-current': item === page ? ('true' as const) : undefined,
        }
        : {
            onClick: (event: React.MouseEvent) => onChange?.(event, buttonPage(item) as number),
            type: item as UsePaginationItem['type'],
            page: buttonPage(item),
            selected: false,
            disabled: disabled || (item.indexOf('ellipsis') === -1 && (item === 'next' || item === 'last' ? page >= count : page <= 1)),
        }));

    return { items };
}

export default usePagination;
