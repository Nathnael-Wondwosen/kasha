import { useSyncExternalStore } from 'react';
import { getAppliedTheme, subscribeTheme } from './themeEngine.js';

/** The theme applied to the page right now (published theme, or the admin's draft inside the live preview). */
export const useAppliedTheme = () => useSyncExternalStore(subscribeTheme, getAppliedTheme);
