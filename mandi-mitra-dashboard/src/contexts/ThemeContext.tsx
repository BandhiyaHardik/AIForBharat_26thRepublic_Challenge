/**
 * Theme Context Provider
 * Manages theme state and provides theme switching functionality
 */

import React, { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { ThemeMode, ThemeConfig, ThemePreferences } from '../types';
import { getThemeConfig, themeConfigToCSSVariables, getSystemThemePreference } from '../types';

interface ThemeContextType {
  theme: ThemeMode;
  themeConfig: ThemeConfig;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  preferences: ThemePreferences;
  updatePreferences: (preferences: Partial<ThemePreferences>) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

const THEME_STORAGE_KEY = 'mandi-mitra-theme';

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  // Initialize theme from localStorage or system preference
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      if (stored && ['light', 'dark', 'republic-day'].includes(stored)) {
        return stored as ThemeMode;
      }
      return getSystemThemePreference() === 'dark' ? 'dark' : 'republic-day';
    }
    return 'republic-day';
  });

  const [preferences, setPreferences] = useState<ThemePreferences>(() => ({
    mode: theme,
    lastUpdated: new Date(),
  }));

  const themeConfig = getThemeConfig(theme);

  // Apply theme to document
  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }

    const root = document.documentElement;
    const cssVariables = themeConfigToCSSVariables(themeConfig);
    
    // Apply CSS custom properties
    Object.entries(cssVariables).forEach(([property, value]) => {
      root.style.setProperty(property, value);
    });

    // Apply theme class to body
    const themeClassPrefix = 'theme-';
    document.body.classList.forEach((className) => {
      if (className.startsWith(themeClassPrefix)) {
        document.body.classList.remove(className);
      }
    });
    document.body.classList.add(`theme-${theme}`);

    // Apply dark class for dark mode
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    // Store theme preference
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    }
  }, [theme, themeConfig]);

  const setTheme = (newTheme: ThemeMode) => {
    setThemeState(newTheme);
    setPreferences((prev): ThemePreferences => ({
      ...prev,
      mode: newTheme,
      lastUpdated: new Date(),
    }));
  };

  const toggleTheme = () => {
    const themes: ThemeMode[] = ['light', 'dark', 'republic-day'];
    const currentIndex = themes.indexOf(theme);
    const nextIndex = (currentIndex + 1) % themes.length;
    setTheme(themes[nextIndex]);
  };

  const updatePreferences = (newPreferences: Partial<ThemePreferences>) => {
    setPreferences((prev): ThemePreferences => ({
      ...prev,
      ...newPreferences,
      lastUpdated: new Date(),
    }));
  };

  const value: ThemeContextType = {
    theme,
    themeConfig,
    setTheme,
    toggleTheme,
    preferences,
    updatePreferences,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export default ThemeProvider;