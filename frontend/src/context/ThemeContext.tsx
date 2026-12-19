import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { tokenStorage } from '@/common/storage/tokenStorage';
import type { ThemeMode } from '@/common/types/common.types';

interface ThemeContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>(() => tokenStorage.getTheme());

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    tokenStorage.setTheme(theme);
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
