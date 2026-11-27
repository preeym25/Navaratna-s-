import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const ThemeContext = createContext(null);
const STORAGE_KEY = 'navaratnas_theme';

/**
 * Get initial theme preference safely
 */
const getInitialPreference = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark' || saved === 'system') {
      return saved;
    }
  } catch {
    // localStorage might be unavailable or restricted
  }
  return 'system';
};

/**
 * ThemeProvider Component
 * Manages user theme choice (light, dark, system), persists to localStorage,
 * and updates document data-theme attribute with seamless OS change detection.
 */
export function ThemeProvider({ children }) {
  const [themePreference, setThemePreference] = useState(getInitialPreference);
  const [systemIsDark, setSystemIsDark] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  // Listen to OS system color-scheme changes
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e) => {
      setSystemIsDark(e.matches);
    };

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    } else if (mediaQuery.addListener) {
      mediaQuery.addListener(handleChange);
      return () => mediaQuery.removeListener(handleChange);
    }
  }, []);

  // Compute effective active theme (always either 'light' or 'dark')
  const effectiveTheme = themePreference === 'system'
    ? (systemIsDark ? 'dark' : 'light')
    : themePreference;

  // Apply effective theme to <html> element and persist preference
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', effectiveTheme);
    try {
      localStorage.setItem(STORAGE_KEY, themePreference);
    } catch {
      // Ignore storage write errors
    }
  }, [effectiveTheme, themePreference]);

  // Set explicit theme preference: 'light' | 'dark' | 'system'
  const setTheme = useCallback((preference) => {
    if (preference === 'light' || preference === 'dark' || preference === 'system') {
      setThemePreference(preference);
    }
  }, []);

  // Direct toggle between light and dark
  const toggleTheme = useCallback(() => {
    setThemePreference((current) => {
      // If currently resolving to dark (explicitly or via system), switch to light
      if (current === 'dark' || (current === 'system' && systemIsDark)) {
        return 'light';
      }
      // Otherwise switch to dark
      return 'dark';
    });
  }, [systemIsDark]);

  const value = {
    themePreference,
    effectiveTheme,
    setTheme,
    toggleTheme,
    isDark: effectiveTheme === 'dark'
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

/**
 * Custom hook to consume ThemeContext
 */
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
