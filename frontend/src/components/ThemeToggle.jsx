import React, { useState, useEffect } from 'react';

/**
 * Self-contained light/dark theme switch.
 * Reads the initial value from the <html data-theme> attribute that the
 * inline script in index.html sets before paint, then keeps the attribute
 * and localStorage in sync on every toggle.
 */
export default function ThemeToggle({ className = '' }) {
  const [theme, setTheme] = useState(
    () => document.documentElement.getAttribute('data-theme') || 'light'
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('theme', theme); } catch { /* ignore */ }
  }, [theme]);

  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      className={`theme-toggle ${className}`.trim()}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-label="Toggle color theme"
    >
      {isDark ? '☀️' : '🌙'}
    </button>
  );
}
