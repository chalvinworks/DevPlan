import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { getAppSettings, saveAppSettings } from '@/lib/db/projectRepository';
import type { ThemeMode } from '@/types/project';

type ResolvedTheme = 'light' | 'dark';

interface ThemeContextValue {
  theme: ThemeMode;
  resolvedTheme: ResolvedTheme;
  setTheme: (nextTheme: ThemeMode) => void;
}

const THEME_STORAGE_KEY = 'devplan-theme-mode';

const ThemeContext = createContext<ThemeContextValue | null>(null);

function isValidThemeMode(value: string | null): value is ThemeMode {
  return value === 'light' || value === 'dark' || value === 'system';
}

function getInitialThemeMode(): ThemeMode {
  if (typeof window === 'undefined') {
    return 'system';
  }

  const savedValue = window.localStorage.getItem(THEME_STORAGE_KEY);
  return isValidThemeMode(savedValue) ? savedValue : 'system';
}

function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function resolveEffectiveTheme(theme: ThemeMode, systemPrefersDark: boolean): ResolvedTheme {
  if (theme === 'system') {
    return systemPrefersDark ? 'dark' : 'light';
  }

  return theme;
}

function applyThemeClassToDocument(resolvedTheme: ResolvedTheme): void {
  document.documentElement.classList.toggle('dark', resolvedTheme === 'dark');
}

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setThemeState] = useState<ThemeMode>(getInitialThemeMode);
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(getSystemPrefersDark);

  const resolvedTheme = resolveEffectiveTheme(theme, systemPrefersDark);

  useEffect(() => {
    let isMounted = true;

    const hydrateThemeFromIndexedDb = async () => {
      try {
        const storedSettings = await getAppSettings();
        if (isMounted) {
          setThemeState(storedSettings.theme);
        }
      } catch {
        // Fallback tetap memakai preferensi localStorage bila IndexedDB tidak tersedia.
      }
    };

    void hydrateThemeFromIndexedDb();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const handleSystemThemeChange = (event: MediaQueryListEvent) => {
      setSystemPrefersDark(event.matches);
    };

    mediaQuery.addEventListener('change', handleSystemThemeChange);
    return () => {
      mediaQuery.removeEventListener('change', handleSystemThemeChange);
    };
  }, []);

  useEffect(() => {
    applyThemeClassToDocument(resolvedTheme);
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme, resolvedTheme]);

  const setTheme = useCallback((nextTheme: ThemeMode) => {
    setThemeState(nextTheme);

    const persistThemeToIndexedDb = async () => {
      try {
        const currentSettings = await getAppSettings();
        await saveAppSettings({
          ...currentSettings,
          theme: nextTheme,
        });
      } catch {
        // Preferensi tema tetap tersimpan di localStorage jika penulisan IndexedDB gagal.
      }
    };

    void persistThemeToIndexedDb();
  }, []);

  const contextValue = useMemo<ThemeContextValue>(
    () => ({
      theme,
      resolvedTheme,
      setTheme,
    }),
    [theme, resolvedTheme, setTheme]
  );

  return <ThemeContext.Provider value={contextValue}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error('useTheme wajib digunakan di dalam ThemeProvider.');
  }

  return context;
}
