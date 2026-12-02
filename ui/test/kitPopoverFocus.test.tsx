/**
 * Popover's focus opt-outs (MUI's disableAutoFocus / disableEnforceFocus):
 * by default focus moves into the paper and Tab wraps there; with the
 * opt-outs focus stays on what had it and Tab is not held.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import * as React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { Popover } from '@ezinputs/ui/Popover';
import { Modal } from '@ezinputs/ui/Modal';

beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(document, 'hasFocus').mockReturnValue(true);
});
afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
});

function Harness(props: { disableAutoFocus?: boolean; disableEnforceFocus?: boolean }) {
    const [anchor, setAnchor] = React.useState<HTMLElement | null>(null);
    return (
        <>
            <input aria-label="search" ref={(el) => { if (el && !anchor) setAnchor(el); }} />
            <Popover open={Boolean(anchor)} anchorEl={anchor} onClose={() => {}} {...props}>
                <button type="button">first</button>
                <button type="button">last</button>
            </Popover>
        </>
    );
}

const open = async (props: React.ComponentProps<typeof Harness>) => {
    const view = render(<Harness {...props} />);
    const input = screen.getByLabelText('search');
    act(() => { input.focus(); });
    await act(async () => { vi.advanceTimersByTime(50); });
    return { view, input };
};

describe('Popover focus', () => {
    it('by default moves focus into the paper and wraps Tab', async () => {
        const { input } = await open({});
        expect(document.activeElement).not.toBe(input);
        const paper = document.querySelector('.ez-popover-paper') as HTMLElement;
        expect(paper.contains(document.activeElement)).toBe(true);
        act(() => { screen.getByText('last').focus(); });
        const wrapped = fireEvent.keyDown(screen.getByText('last'), { key: 'Tab' });
        expect(wrapped).toBe(false);
        expect(document.activeElement).toBe(screen.getByText('first'));
    });

    it('with the opt-outs leaves focus where it was and does not trap Tab', async () => {
        const { input } = await open({ disableAutoFocus: true, disableEnforceFocus: true });
        expect(document.activeElement).toBe(input);
        act(() => { screen.getByText('last').focus(); });
        const proceeds = fireEvent.keyDown(screen.getByText('last'), { key: 'Tab' });
        expect(proceeds).toBe(true);
        // Focus leaving the paper is not pulled back.
        act(() => { input.focus(); });
        expect(document.activeElement).toBe(input);
    });
});

describe('Popover focus on close', () => {
    function Closable(props: { disableRestoreFocus?: boolean }) {
        const [anchor, setAnchor] = React.useState<HTMLElement | null>(null);
        const [shown, setShown] = React.useState(true);
        return (
            <>
                <input aria-label="before" ref={(el) => { if (el && !anchor) setAnchor(el); }} />
                <input aria-label="elsewhere" />
                <button type="button" onClick={() => setShown(false)}>close</button>
                {/* The opt-out falls away in the closing render, as it does when
                    a caller derives it from the state closing clears. */}
                <Popover open={shown && Boolean(anchor)} anchorEl={anchor} onClose={() => setShown(false)} disableAutoFocus disableEnforceFocus disableRestoreFocus={shown && props.disableRestoreFocus} />
            </>
        );
    }

    const run = async (disableRestoreFocus: boolean) => {
        render(<Closable disableRestoreFocus={disableRestoreFocus} />);
        await act(async () => { vi.advanceTimersByTime(50); });
        act(() => { screen.getByLabelText('elsewhere').focus(); });
        fireEvent.click(screen.getByText('close'));
        await act(async () => { vi.advanceTimersByTime(1000); });
    };

    it('by default returns focus to what had it when it opened', async () => {
        render(<input aria-label="held" />);
        act(() => { screen.getByLabelText('held').focus(); });
        await run(false);
        expect(document.activeElement).toBe(screen.getByLabelText('held'));
    });

    it('with disableRestoreFocus leaves focus where it is', async () => {
        render(<input aria-label="held" />);
        act(() => { screen.getByLabelText('held').focus(); });
        await run(true);
        expect(document.activeElement).toBe(screen.getByLabelText('elsewhere'));
    });
});

describe('Modal focus on close', () => {
    function Panel() {
        const [open, setOpen] = React.useState(false);
        return (
            <>
                <button type="button" onClick={() => setOpen(true)}>open panel</button>
                <Modal open={open} onClose={() => setOpen(false)}>
                    <div>
                        {/* React focuses this during the commit, before the overlay's effect runs. */}
                        <input aria-label="panel search" autoFocus />
                        <button type="button" onClick={() => setOpen(false)}>close panel</button>
                    </div>
                </Modal>
            </>
        );
    }

    it('returns focus to the opener even when a child autofocuses', async () => {
        render(<Panel />);
        await act(async () => { vi.advanceTimersByTime(50); });
        const opener = screen.getByText('open panel');
        act(() => { opener.focus(); });
        fireEvent.click(opener);
        await act(async () => { vi.advanceTimersByTime(50); });
        expect(document.activeElement).toBe(screen.getByLabelText('panel search'));
        fireEvent.click(screen.getByText('close panel'));
        await act(async () => { vi.advanceTimersByTime(1000); });
        expect(document.activeElement).toBe(opener);
    });
});
