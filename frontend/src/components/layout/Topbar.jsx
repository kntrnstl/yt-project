// components/layout/Topbar.jsx
//
// Sticky top bar. On mobile (below lg), shows a hamburger button that opens
// the Sidebar drawer; that button is hidden on large screens where the
// sidebar is always visible.

import { Sun, Moon, Menu } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export default function Topbar({ title, onMenuClick }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-10 h-16 flex items-center justify-between px-4 sm:px-6 border-b border-paper-border dark:border-ink-border bg-paper-surface/80 dark:bg-ink-surface/80 backdrop-blur">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="lg:hidden -ml-1 p-2 rounded-lg text-gray-500 hover:text-accent hover:bg-accent-soft dark:text-gray-400 dark:hover:bg-accent/10 transition-colors"
          aria-label="Open menu"
        >
          <Menu size={20} />
        </button>
        <h1 className="font-display font-semibold tracking-tight text-lg text-ink dark:text-paper">
          {title}
        </h1>
      </div>

      <button
        onClick={toggleTheme}
        aria-label="Toggle theme"
        className="p-2 rounded-lg text-gray-500 hover:text-accent hover:bg-accent-soft dark:text-gray-400 dark:hover:bg-accent/10 transition-colors"
      >
        {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
      </button>
    </header>
  );
}
