import type { ReactNode } from 'react';

import { ThemeContext } from './theme.js';
import { use } from 'react';

export const Panel = ({ children }: { children: ReactNode }) => (
    <panel theme={use(ThemeContext)}>{children}</panel>
);
