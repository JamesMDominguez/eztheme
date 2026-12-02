'use client';
/**
 * ButtonBase: the pressable every kit control is built on (Button,
 * IconButton, a clickable Chip, MenuItem). A native <button type="button">,
 * or an <a> when given `href`, or another element given `as` (which then
 * gets role="button", a tab stop and Enter/Space activation, as MUI's
 * ButtonBase gives it). Draws the press ripple and, on keyboard focus, the
 * focus ripple, the way MUI's ButtonBase does.
 *
 * Classes: `ez-button-base` always; the caller's className.
 */
import * as React from 'react';
import { Ripple, type RippleHandle } from './Ripple';
import { cx } from './cx';
import styles from './ButtonBase.module.css';

type Tag = 'button' | 'a' | 'div' | 'span' | 'li';

export interface ButtonBaseProps extends Omit<React.HTMLAttributes<HTMLElement>, 'color'> {
    /** The element to render. Default `button`, or `a` when `href` is given. */
    as?: Tag;
    href?: string;
    target?: string;
    rel?: string;
    type?: 'button' | 'submit' | 'reset';
    disabled?: boolean;
    /** The ripple grows from the centre, not the press point (IconButton). */
    centerRipple?: boolean;
    /** Show the breathing ripple while keyboard-focused. */
    focusRipple?: boolean;
    disableRipple?: boolean;
    name?: string;
    value?: string | number;
    [dataOrAria: `data-${string}` | `aria-${string}`]: any;
}

const isNativeButton = (tag: Tag, href?: string) => tag === 'button' || (tag === 'a' && Boolean(href));

export const ButtonBase = React.forwardRef<HTMLElement, ButtonBaseProps>(function ButtonBase(props, ref) {
    const {
        as,
        href,
        type,
        disabled = false,
        centerRipple = false,
        focusRipple = false,
        disableRipple = false,
        className,
        children,
        tabIndex = 0,
        onBlur,
        onFocus,
        onKeyDown,
        onKeyUp,
        onMouseDown,
        onMouseUp,
        onMouseLeave,
        onTouchStart,
        onTouchEnd,
        onContextMenu,
        onDragLeave,
        onClick,
        ...other
    } = props;
    const tag: Tag = as || (href ? 'a' : 'button');
    const ripple = React.useRef<RippleHandle | null>(null);
    const node = React.useRef<HTMLElement | null>(null);
    const keyRipple = React.useRef(false);
    // MUI mounts the ripple after hydration; the server's markup has none.
    const [mounted, setMounted] = React.useState(false);
    React.useEffect(() => setMounted(true), []);
    const rippleOn = mounted && !disableRipple && !disabled;

    const setRef = React.useCallback((el: HTMLElement | null) => {
        node.current = el;
        if (typeof ref === 'function') ref(el);
        else if (ref) (ref as React.MutableRefObject<HTMLElement | null>).current = el;
    }, [ref]);

    const focusVisible = () => {
        // Its own focus, or (a Checkbox's switch base, as MUI's ButtonBase read
        // the focused event target) the native input it holds.
        try { return Boolean(node.current?.matches(':focus-visible') || node.current?.querySelector(':scope > input:focus-visible')); } catch { return false; }
    };

    const handleFocus = (event: React.FocusEvent<HTMLElement>) => {
        if (focusRipple && rippleOn && focusVisible()) ripple.current?.pulsate();
        onFocus?.(event);
    };
    const handleBlur = (event: React.FocusEvent<HTMLElement>) => {
        ripple.current?.stop();
        onBlur?.(event);
    };
    const handleKeyDown = (event: React.KeyboardEvent<HTMLElement>) => {
        if (focusRipple && rippleOn && !keyRipple.current && event.key === ' ' && focusVisible()) {
            keyRipple.current = true;
            ripple.current?.stop();
            ripple.current?.start(null, { center: true });
        }
        onKeyDown?.(event);
        // A non-native element answers Enter the way a button does.
        if (event.target === event.currentTarget && !isNativeButton(tag, href) && event.key === 'Enter' && !disabled) {
            event.preventDefault();
            onClick?.(event as unknown as React.MouseEvent<HTMLElement>);
        }
        if (event.target === event.currentTarget && !isNativeButton(tag, href) && event.key === ' ') event.preventDefault();
    };
    const handleKeyUp = (event: React.KeyboardEvent<HTMLElement>) => {
        if (focusRipple && event.key === ' ' && keyRipple.current) {
            keyRipple.current = false;
            ripple.current?.stop();
            if (focusVisible()) ripple.current?.pulsate();
        }
        onKeyUp?.(event);
        if (event.target === event.currentTarget && !isNativeButton(tag, href) && event.key === ' ' && !event.defaultPrevented && !disabled) {
            onClick?.(event as unknown as React.MouseEvent<HTMLElement>);
        }
    };
    const press = (event: React.MouseEvent | React.TouchEvent) => { if (rippleOn) ripple.current?.start(event as any); };
    const release = () => ripple.current?.stop();

    const native: Record<string, any> = {};
    if (tag === 'button') {
        native.type = type ?? 'button';
        native.disabled = disabled;
    } else {
        if (tag === 'a' && href) {
            native.href = href;
        } else {
            native.role = 'button';
        }
        if (disabled) native['aria-disabled'] = true;
    }

    const Element = tag as React.ElementType;
    return (
        <Element
            ref={setRef}
            className={cx('ez-button-base', styles.root, disabled && styles.disabled, className)}
            tabIndex={disabled ? -1 : tabIndex}
            onClick={onClick}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            onKeyUp={handleKeyUp}
            onMouseDown={(e: React.MouseEvent<HTMLElement>) => { press(e); onMouseDown?.(e); }}
            onMouseUp={(e: React.MouseEvent<HTMLElement>) => { release(); onMouseUp?.(e); }}
            onMouseLeave={(e: React.MouseEvent<HTMLElement>) => { release(); onMouseLeave?.(e); }}
            onTouchStart={(e: React.TouchEvent<HTMLElement>) => { press(e); onTouchStart?.(e); }}
            onTouchEnd={(e: React.TouchEvent<HTMLElement>) => { release(); onTouchEnd?.(e); }}
            onContextMenu={(e: React.MouseEvent<HTMLElement>) => { release(); onContextMenu?.(e); }}
            onDragLeave={(e: React.DragEvent<HTMLElement>) => { release(); onDragLeave?.(e); }}
            {...native}
            {...other}
        >
            {children}
            {rippleOn ? <Ripple ref={ripple} center={centerRipple} /> : null}
        </Element>
    );
});

export default ButtonBase;
