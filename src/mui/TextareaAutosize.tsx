'use client';
/**
 * TextareaAutosize. Ported from @mui/material 5.18 TextareaAutosize (MIT, MUI
 * team): a textarea that grows with its content between `minRows` and
 * `maxRows`, measured on a hidden twin. InputBase draws it for a multiline
 * TextField; nothing in the app renders it directly. Same DOM, same
 * measuring, same resize handling as MUI's.
 */
import * as React from 'react';
import { debounce, ownerWindow, useEnhancedEffect, useEventCallback, useForkRef } from './utils';

export interface TextareaAutosizeProps extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'children' | 'rows'> {
    maxRows?: number | string;
    minRows?: number | string;
}

function getStyleValue(value: string) {
    return parseInt(value, 10) || 0;
}

const styles = {
    shadow: {
        visibility: 'hidden',
        position: 'absolute',
        overflow: 'hidden',
        height: 0,
        top: 0,
        left: 0,
        transform: 'translateZ(0)',
    },
} as const;

interface TextareaStyles {
    outerHeightStyle: number;
    overflowing: boolean;
}

function isEmpty(obj: TextareaStyles) {
    return obj.outerHeightStyle === 0 && !obj.overflowing;
}

const TextareaAutosize = React.forwardRef<HTMLTextAreaElement, TextareaAutosizeProps>(function TextareaAutosize(props, forwardedRef) {
    const { onChange, maxRows, minRows = 1, style, value, ...other } = props;
    const { current: isControlled } = React.useRef(value != null);
    const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);
    const handleRef = useForkRef(forwardedRef, textareaRef);
    const heightRef = React.useRef<number | null>(null);
    const hiddenTextareaRef = React.useRef<HTMLTextAreaElement | null>(null);

    const calculateTextareaStyles = React.useCallback((): TextareaStyles | undefined => {
        const textarea = textareaRef.current;
        const hiddenTextarea = hiddenTextareaRef.current;
        if (!textarea || !hiddenTextarea) return undefined;
        const containerWindow = ownerWindow(textarea);
        const computedStyle = containerWindow.getComputedStyle(textarea);
        // A shrunk, invisible input keeps its height.
        if (computedStyle.width === '0px') return { outerHeightStyle: 0, overflowing: false };
        hiddenTextarea.style.width = computedStyle.width;
        hiddenTextarea.value = textarea.value || props.placeholder || 'x';
        // Some fonts report a different scrollHeight when the last line is empty.
        if (hiddenTextarea.value.slice(-1) === '\n') hiddenTextarea.value += ' ';
        const boxSizing = computedStyle.boxSizing;
        const padding = getStyleValue(computedStyle.paddingBottom) + getStyleValue(computedStyle.paddingTop);
        const border = getStyleValue(computedStyle.borderBottomWidth) + getStyleValue(computedStyle.borderTopWidth);
        const innerHeight = hiddenTextarea.scrollHeight;
        hiddenTextarea.value = 'x';
        const singleRowHeight = hiddenTextarea.scrollHeight;
        let outerHeight = innerHeight;
        if (minRows) outerHeight = Math.max(Number(minRows) * singleRowHeight, outerHeight);
        if (maxRows) outerHeight = Math.min(Number(maxRows) * singleRowHeight, outerHeight);
        outerHeight = Math.max(outerHeight, singleRowHeight);
        const outerHeightStyle = outerHeight + (boxSizing === 'border-box' ? padding + border : 0);
        const overflowing = Math.abs(outerHeight - innerHeight) <= 1;
        return { outerHeightStyle, overflowing };
    }, [maxRows, minRows, props.placeholder]);

    const didHeightChange = useEventCallback(() => {
        const textarea = textareaRef.current;
        const textareaStyles = calculateTextareaStyles();
        if (!textarea || !textareaStyles || isEmpty(textareaStyles)) return false;
        return heightRef.current != null && heightRef.current !== textareaStyles.outerHeightStyle;
    });

    const syncHeight = React.useCallback(() => {
        const textarea = textareaRef.current;
        const textareaStyles = calculateTextareaStyles();
        if (!textarea || !textareaStyles || isEmpty(textareaStyles)) return;
        const outerHeightStyle = textareaStyles.outerHeightStyle;
        if (heightRef.current !== outerHeightStyle) {
            heightRef.current = outerHeightStyle;
            textarea.style.height = `${outerHeightStyle}px`;
        }
        textarea.style.overflow = textareaStyles.overflowing ? 'hidden' : '';
    }, [calculateTextareaStyles]);

    const frameRef = React.useRef(-1);
    useEnhancedEffect(() => {
        const debouncedHandleResize = debounce(syncHeight);
        const textarea = textareaRef?.current;
        if (!textarea) return undefined;
        const containerWindow = ownerWindow(textarea);
        containerWindow.addEventListener('resize', debouncedHandleResize);
        let resizeObserver: ResizeObserver | undefined;
        if (typeof ResizeObserver !== 'undefined') {
            resizeObserver = new ResizeObserver(() => {
                if (didHeightChange()) {
                    // Unobserve while the height changes, and observe again a frame later,
                    // so the observer doesn't report its own loop.
                    resizeObserver!.unobserve(textarea);
                    cancelAnimationFrame(frameRef.current);
                    syncHeight();
                    frameRef.current = requestAnimationFrame(() => {
                        resizeObserver!.observe(textarea);
                    });
                }
            });
            resizeObserver.observe(textarea);
        }
        return () => {
            debouncedHandleResize.clear();
            cancelAnimationFrame(frameRef.current);
            containerWindow.removeEventListener('resize', debouncedHandleResize);
            if (resizeObserver) resizeObserver.disconnect();
        };
    }, [calculateTextareaStyles, syncHeight, didHeightChange]);

    useEnhancedEffect(() => {
        syncHeight();
    });

    const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
        if (!isControlled) syncHeight();
        if (onChange) onChange(event);
    };

    return (
        <React.Fragment>
            <textarea
                value={value}
                onChange={handleChange}
                ref={handleRef}
                // The rows give a sensible first paint before the height is measured.
                rows={minRows as number}
                style={style}
                {...other}
            />
            <textarea
                aria-hidden
                className={props.className}
                readOnly
                ref={hiddenTextareaRef}
                tabIndex={-1}
                style={{ ...styles.shadow, ...style, paddingTop: 0, paddingBottom: 0 }}
            />
        </React.Fragment>
    );
});

export default TextareaAutosize;
