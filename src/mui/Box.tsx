'use client';
/**
 * Box: a `div` (or `component`) that takes `sx` and the system props.
 * Ported from @mui/system 5.18 createBox.js and @mui/material 5.18 Box (MIT,
 * MUI team). Renders `MuiBox-root` and one generated class, as before.
 */
import * as React from 'react';
import { createEmotionStyled } from './engine/react';
import styleFunctionSx, { extendSxProp } from './system/styleFunctionSx';
import { useSystemTheme } from './system/theming';
import { ClassNameGenerator, clsx, generateUtilityClasses } from './system/utils';
import { createTheme } from './styles/createTheme';
import { THEME_ID } from './styles/material';
import type { DivProps, StyledComponent } from './types';

export const boxClasses = generateUtilityClasses('MuiBox', ['root']);

const defaultTheme = createTheme();

const BoxRoot = createEmotionStyled('div', { shouldForwardProp: (prop) => prop !== 'theme' && prop !== 'sx' && prop !== 'as' })(styleFunctionSx);

export type BoxProps = DivProps;

const Box = React.forwardRef<any, BoxProps>(function Box(inProps, ref) {
    const theme = useSystemTheme(defaultTheme);
    const { className, component = 'div', ...other } = extendSxProp(inProps);
    return (
        <BoxRoot
            as={component}
            ref={ref}
            className={clsx(className, ClassNameGenerator.generate(boxClasses.root))}
            theme={theme[THEME_ID] || theme}
            {...other}
        />
    );
}) as any as StyledComponent<BoxProps>;

export default Box;
