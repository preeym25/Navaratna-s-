import React, { useState, useRef, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';

/**
 * ThemeToggle Component
 * Provides:
 * 1. A prominent 1-click toggle button to quickly switch between Light and Dark mode.
 * 2. An accessible options menu to choose Light, Dark, or System default.
 */
export default function ThemeToggle() {
  const { themePreference, effectiveTheme, setTheme, toggleTheme, isDark } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  // Handle keyboard escape
  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div className="theme-toggle-wrapper" ref={dropdownRef} onKeyDown={handleKeyDown}>
      {/* Quick 1-Click Toggle Button */}
      <button
        type="button"
        className="theme-quick-btn"
        onClick={toggleTheme}
        aria-label={`Switch to ${isDark ? 'Light' : 'Dark'} mode (Currently ${effectiveTheme})`}
        title={`Click to switch to ${isDark ? 'Light' : 'Dark'} mode`}
        id="theme-quick-toggle-btn"
      >
        <span className="theme-toggle-icon" aria-hidden="true">
          {isDark ? '🌙' : '☀️'}
        </span>
        <span className="theme-toggle-label">
          {isDark ? 'Dark' : 'Light'}
        </span>
      </button>

      {/* Dropdown Menu Arrow / Trigger for 3 Preferences */}
      <button
        type="button"
        className="theme-menu-trigger"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="Select theme preference (Light, Dark, or System)"
        aria-expanded={isOpen}
        aria-haspopup="true"
        title="Theme options (Light, Dark, System)"
      >
        <span style={{ fontSize: '0.65rem' }}>▼</span>
      </button>

      {/* Theme Options Dropdown */}
      {isOpen && (
        <div className="theme-dropdown-menu" role="menu" aria-label="Theme selection menu">
          <button
            type="button"
            role="menuitemradio"
            aria-checked={themePreference === 'light'}
            className={`theme-option-item ${themePreference === 'light' ? 'active' : ''}`}
            onClick={() => {
              setTheme('light');
              setIsOpen(false);
            }}
          >
            <span aria-hidden="true">☀️</span>
            <span>Light Mode</span>
            {themePreference === 'light' && <span className="check-mark">✓</span>}
          </button>

          <button
            type="button"
            role="menuitemradio"
            aria-checked={themePreference === 'dark'}
            className={`theme-option-item ${themePreference === 'dark' ? 'active' : ''}`}
            onClick={() => {
              setTheme('dark');
              setIsOpen(false);
            }}
          >
            <span aria-hidden="true">🌙</span>
            <span>Dark Mode</span>
            {themePreference === 'dark' && <span className="check-mark">✓</span>}
          </button>

          <button
            type="button"
            role="menuitemradio"
            aria-checked={themePreference === 'system'}
            className={`theme-option-item ${themePreference === 'system' ? 'active' : ''}`}
            onClick={() => {
              setTheme('system');
              setIsOpen(false);
            }}
          >
            <span aria-hidden="true">💻</span>
            <span>System Default</span>
            {themePreference === 'system' && <span className="check-mark">✓</span>}
          </button>
        </div>
      )}
    </div>
  );
}
