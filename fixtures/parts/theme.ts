import { createContext } from 'react';

export const ThemeContext = createContext('light');

export const query: string = 'index=main | where a < 3 && b > 1';
