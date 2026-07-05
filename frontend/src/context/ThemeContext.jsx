// context/ThemeContext.jsx
//
// Provides `theme` ('light' | 'dark') and `toggleTheme()` to the whole app.
// We store the choice in localStorage so it persists across page reloads,
// and we toggle the `dark` class on <html> because that's what our Tailwind
// `@custom-variant dark` rule in index.css looks for.

import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  // Lazy initializer: only runs once, on first render, instead of on every render.
  const [theme, setTheme] = useState(() => {
    const stored = localStorage.getItem('theme');
    if (stored) return stored;
    // Fall back to the user's OS-level preference if they've never chosen one.
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  // Whenever `theme` changes, sync it to the <html> class and to localStorage.
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  function toggleTheme() {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

// Custom hook so components just call useTheme() instead of importing
// useContext + ThemeContext separately every time.
export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
}
