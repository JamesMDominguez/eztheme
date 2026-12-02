// A small working app frame for the Layout pages: the kit's Shell, NavRail
// and Sheet, not fixed to the window, in a box of its own height.

import * as React from 'react';
import { Shell } from '@ezinputs/ui/Shell';
import { NavRail, NavRailItem } from '@ezinputs/ui/NavRail';
import { Sheet } from '@ezinputs/ui/Sheet';
import { Text } from '@ezinputs/ui/Text';
import HomeRounded from '@ezinputs/ui/icons/HomeRounded';
import InboxRounded from '@ezinputs/ui/icons/InboxRounded';
import DescriptionRounded from '@ezinputs/ui/icons/DescriptionRounded';
import SettingsRounded from '@ezinputs/ui/icons/SettingsRounded';

export const DEMO_ITEMS = [
    { label: 'Home', Icon: HomeRounded },
    { label: 'Inbox', Icon: InboxRounded },
    { label: 'Forms', Icon: DescriptionRounded },
    { label: 'Setup', Icon: SettingsRounded },
];

export function DemoRail({ align = 'center', open, onOpen }: { align?: 'center' | 'start'; open: string; onOpen: (label: string) => void }) {
    return (
        <NavRail aria-label="Demo" align={align}>
            {DEMO_ITEMS.map(({ label, Icon }) => (
                <NavRailItem key={label} icon={<Icon />} label={label} selected={open === label} onClick={() => onOpen(label)} />
            ))}
        </NavRail>
    );
}

export function DemoApp({
    height = 380,
    align = 'center',
    withNav = true,
    withBar = true,
    padded = true,
}: {
    height?: number;
    align?: 'center' | 'start';
    withNav?: boolean;
    withBar?: boolean;
    padded?: boolean;
}) {
    const [open, setOpen] = React.useState('Home');
    return (
        <div style={{ width: '100%', height, borderRadius: 14, overflow: 'hidden', display: 'grid' }}>
            <Shell
                fixed={false}
                style={{ minHeight: 0, height: '100%' }}
                bar={withBar ? <b style={{ fontSize: 18 }}>Northside College</b> : undefined}
                nav={withNav ? <DemoRail align={align} open={open} onOpen={setOpen} /> : undefined}
            >
                <Sheet padded={padded}>
                    <Text variant="h5" as="h3" style={{ margin: 0 }}>
                        {open}
                    </Text>
                    <Text variant="body2" tone="muted" style={{ marginTop: 8 }}>
                        The page for {open}. Press another rail item to open it.
                    </Text>
                </Sheet>
            </Shell>
        </div>
    );
}
