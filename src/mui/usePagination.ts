'use client';
/**
 * usePagination: the page-item windowing (first/previous, boundaries,
 * siblings, ellipses, next/last) behind ListPagination. Ported from
 * @mui/material 5.18 usePagination (MIT, MUI team), unchanged in behaviour.
 */
import type * as React from 'react';
import { useControlled } from './utils';

export interface UsePaginationProps {
    boundaryCount?: number;
    componentName?: string;
    count?: number;
    defaultPage?: number;
    disabled?: boolean;
    hideNextButton?: boolean;
    hidePrevButton?: boolean;
    onChange?: (event: React.ChangeEvent<unknown> | React.MouseEvent, page: number) => void;
    page?: number;
    showFirstButton?: boolean;
    showLastButton?: boolean;
    siblingCount?: number;
    [other: string]: any;
}

export interface UsePaginationItem {
    onClick: (event: React.MouseEvent) => void;
    type: 'page' | 'first' | 'last' | 'next' | 'previous' | 'start-ellipsis' | 'end-ellipsis';
    page: number | null;
    selected: boolean;
    disabled: boolean;
    'aria-current'?: 'true';
}

export default function usePagination(props: UsePaginationProps = {}): { items: UsePaginationItem[]; [other: string]: any } {
    const {
        boundaryCount = 1,
        componentName = 'usePagination',
        count = 1,
        defaultPage = 1,
        disabled = false,
        hideNextButton = false,
        hidePrevButton = false,
        onChange: handleChange,
        page: pageProp,
        showFirstButton = false,
        showLastButton = false,
        siblingCount = 1,
        ...other
    } = props;
    const [page, setPageState] = useControlled({ controlled: pageProp, default: defaultPage, name: componentName, state: 'page' });

    const handleClick = (event: React.MouseEvent, value: number | null) => {
        if (!pageProp) setPageState(value as number);
        if (handleChange) handleChange(event, value as number);
    };

    const range = (start: number, end: number) => Array.from({ length: end - start + 1 }, (_, i) => start + i);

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
            case 'first':
                return 1;
            case 'previous':
                return page - 1;
            case 'next':
                return page + 1;
            case 'last':
                return count;
            default:
                return null;
        }
    };

    const items: UsePaginationItem[] = itemList.map((item) => (typeof item === 'number'
        ? {
            onClick: (event: React.MouseEvent) => handleClick(event, item),
            type: 'page' as const,
            page: item,
            selected: item === page,
            disabled,
            'aria-current': item === page ? ('true' as const) : undefined,
        }
        : {
            onClick: (event: React.MouseEvent) => handleClick(event, buttonPage(item)),
            type: item as UsePaginationItem['type'],
            page: buttonPage(item),
            selected: false,
            disabled: disabled || (item.indexOf('ellipsis') === -1 && (item === 'next' || item === 'last' ? page >= count : page <= 1)),
        }));

    return { items, ...other };
}
