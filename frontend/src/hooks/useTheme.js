import { useSyncExternalStore } from 'react';
import { getTheme, subscribeTheme, toggleTheme } from '../utils/theme';

export function useTheme() {
  const theme = useSyncExternalStore(subscribeTheme, getTheme);
  return { theme, isDark: theme === 'dark', toggle: toggleTheme };
}