'use client';
/**
 * The toast queue: SnackbarProvider, and useSnackbar's `enqueueSnackbar` /
 * `closeSnackbar`.
 *
 *   - `maxSnack` toasts show at once. One more retires the oldest that does
 *     not persist (the oldest of all when every one persists) and waits for it
 *     to leave. A toast asked to close while still sliding in finishes first.
 *   - `persist` waits to be closed; otherwise `autoHideDuration` (the call's,
 *     then the provider's, then 5000; null never times out).
 *   - `preventDuplicate` drops a toast whose message (or `key`, when given)
 *     is already showing or waiting.
 *   - `closeSnackbar(key)` closes one, showing or waiting; with no key it
 *     closes all that are showing.
 *
 * A toast always arrives by Slide (`slideDirection` says which way), and
 * `Components` draws a variant; without one it is SnackbarContent.
 */
import * as React from 'react';
import {
    Snackbar, SnackbarContent, SnackbarStack,
    type SlideDirection, type SnackbarAnchorOrigin,
} from './Snackbar';

export type SnackbarKey = string | number;
export type SnackbarMessage = React.ReactNode;
export type VariantType = 'default' | 'success' | 'error' | 'warning' | 'info';
export type SnackbarAction = React.ReactNode | ((key: SnackbarKey) => React.ReactNode);

export interface OptionsObject {
    key?: SnackbarKey;
    variant?: VariantType;
    autoHideDuration?: number | null;
    persist?: boolean;
    preventDuplicate?: boolean;
    action?: SnackbarAction;
}

export interface SnackbarContextValue {
    enqueueSnackbar: (message: SnackbarMessage, options?: OptionsObject) => SnackbarKey;
    closeSnackbar: (key?: SnackbarKey) => void;
}

/** What a `Components` entry is handed. It must forward its ref to its root. */
export interface SnackbarContentComponentProps {
    id: SnackbarKey;
    message: SnackbarMessage;
    variant: VariantType;
    persist: boolean;
    action?: SnackbarAction;
}

export interface SnackbarProviderProps {
    children?: React.ReactNode;
    /** Default 3. */
    maxSnack?: number;
    /** Default bottom left. */
    anchorOrigin?: SnackbarAnchorOrigin;
    autoHideDuration?: number | null;
    preventDuplicate?: boolean;
    /** The way a toast travels as it arrives. Default: away from its anchored edge. */
    slideDirection?: SlideDirection;
    /** Milliseconds. Default { enter: 225, exit: 195 }. */
    transitionDuration?: { enter: number; exit: number };
    Components?: Partial<Record<VariantType, React.ComponentType<any>>>;
}

interface Snack {
    id: SnackbarKey;
    message: SnackbarMessage;
    variant: VariantType;
    persist: boolean;
    autoHideDuration?: number | null;
    action?: SnackbarAction;
    open: boolean;
    entered: boolean;
    /** Closed before it had finished entering. */
    requestClose: boolean;
}

interface Queue {
    snacks: Snack[];
    queue: Snack[];
}

const close = (snack: Snack): Snack => (snack.entered ? { ...snack, open: false } : { ...snack, requestClose: true });

function showNext(state: Queue): Queue {
    if (!state.queue.length) return state;
    const [next, ...queue] = state.queue;
    return { snacks: [...state.snacks, next], queue };
}

/** Make room: one toast leaves at a time. */
function dismissOldest(state: Queue, maxSnack: number): Queue {
    if (state.snacks.some((s) => !s.open || s.requestClose)) return state;
    const allPersist = state.snacks.filter((s) => s.persist).length === maxSnack;
    const oldest = state.snacks.find((s) => allPersist || !s.persist);
    return { ...state, snacks: state.snacks.map((s) => (s === oldest ? close(s) : s)) };
}

const makeRoomOrShow = (state: Queue, maxSnack: number) => (
    state.snacks.length >= maxSnack ? dismissOldest(state, maxSnack) : showNext(state)
);

const isDuration = (value: unknown): value is number | null => typeof value === 'number' || value === null;

const SnackbarContext = React.createContext<SnackbarContextValue>({
    // Outside a provider there is nowhere to show a toast.
    enqueueSnackbar: () => '',
    closeSnackbar: () => {},
});

export const useSnackbar = (): SnackbarContextValue => React.useContext(SnackbarContext);

const AWAY: Record<string, SlideDirection> = { right: 'left', left: 'right', bottom: 'up', top: 'down' };

export function SnackbarProvider(props: SnackbarProviderProps) {
    const {
        children,
        maxSnack = 3,
        anchorOrigin = { vertical: 'bottom', horizontal: 'left' },
        slideDirection,
        transitionDuration = { enter: 225, exit: 195 },
        Components = {},
    } = props;
    const [{ snacks }, setState] = React.useState<Queue>({ snacks: [], queue: [] });
    // The settings as of the latest render, so the two calls keep one identity.
    const latest = React.useRef(props);
    latest.current = props;

    const api = React.useMemo<SnackbarContextValue>(() => ({
        enqueueSnackbar(message, options = {}) {
            const settings = latest.current;
            const id = options.key ?? Date.now() + Math.random();
            const persist = Boolean(options.persist);
            const snack: Snack = {
                id,
                message,
                persist,
                variant: options.variant || 'default',
                action: options.action,
                autoHideDuration: persist ? undefined
                    : isDuration(options.autoHideDuration) ? options.autoHideDuration
                        : isDuration(settings.autoHideDuration) ? settings.autoHideDuration : 5000,
                open: true,
                entered: false,
                requestClose: false,
            };
            const unique = options.preventDuplicate ?? settings.preventDuplicate;
            setState((state) => {
                if (unique) {
                    const same = (s: Snack) => (options.key !== undefined ? s.id === id : s.message === message);
                    if (state.snacks.some(same) || state.queue.some(same)) return state;
                }
                return makeRoomOrShow({ ...state, queue: [...state.queue, snack] }, settings.maxSnack ?? 3);
            });
            return id;
        },
        closeSnackbar(key) {
            setState((state) => ({
                snacks: state.snacks.map((s) => (key === undefined || s.id === key ? close(s) : s)),
                queue: state.queue.filter((s) => s.id !== key),
            }));
        },
    }), []);

    const handleEntered = (id: SnackbarKey) => setState((state) => ({
        ...state,
        snacks: state.snacks.map((s) => (
            s.id === id ? { ...s, entered: true, open: s.open && !s.requestClose, requestClose: false } : s
        )),
    }));
    const handleExited = (id: SnackbarKey) => setState((state) => {
        const next = showNext({ ...state, snacks: state.snacks.filter((s) => s.id !== id) });
        return next.queue.length ? dismissOldest(next, latest.current.maxSnack ?? 3) : next;
    });
    const direction = slideDirection
        ?? AWAY[anchorOrigin.horizontal === 'center' ? anchorOrigin.vertical : anchorOrigin.horizontal];

    return (
        <SnackbarContext.Provider value={api}>
            {children}
            <SnackbarStack anchorOrigin={anchorOrigin}>
                {snacks.map((snack) => {
                    const Custom = Components[snack.variant];
                    const action = !Custom && typeof snack.action === 'function' ? snack.action(snack.id) : snack.action;
                    return (
                        <Snackbar
                            key={snack.id}
                            open={snack.open}
                            autoHideDuration={snack.autoHideDuration}
                            direction={direction}
                            transitionDuration={transitionDuration}
                            onTimeout={() => api.closeSnackbar(snack.id)}
                            onEntered={() => handleEntered(snack.id)}
                            onExited={() => handleExited(snack.id)}
                        >
                            {Custom ? (
                                <Custom id={snack.id} message={snack.message} variant={snack.variant} persist={snack.persist} action={action} />
                            ) : (
                                <SnackbarContent message={snack.message} action={action as React.ReactNode} />
                            )}
                        </Snackbar>
                    );
                })}
            </SnackbarStack>
        </SnackbarContext.Provider>
    );
}
