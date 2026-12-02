import * as React from 'react';

/** The look on the page, for pages that read the live token values. */
export const ThemeIdContext = React.createContext<string>('light');
export const useThemeId = () => React.useContext(ThemeIdContext);
