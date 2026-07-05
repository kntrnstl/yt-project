// components/layout/Sidebar.jsx
//
// On large screens (lg+), this renders as a permanently visible fixed
// sidebar, same as before. On smaller screens, it becomes a slide-in drawer
// controlled by `isOpen`/`onClose` (lifted up to DashboardLayout, since both
// Topbar's hamburger button and this drawer need to share that state).

import { NavLink } from 'react-router-dom';
import { Home, History, Settings, Disc3, X } from 'lucide-react';

const navItems = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/history', label: 'History', icon: History },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {/* Backdrop — mobile only. Clicking it closes the drawer, same as the X button. */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-ink/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-screen w-64 z-40 flex flex-col border-r border-paper-border dark:border-ink-border bg-paper-surface dark:bg-ink-surface transition-transform duration-200 ease-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        <div className="flex items-center justify-between px-6 h-16 border-b border-paper-border dark:border-ink-border">
          <div className="flex items-center gap-2.5">
            <Disc3 className="text-accent" size={26} strokeWidth={2} />
            <span className="font-display font-semibold text-[1.05rem] tracking-tight text-ink dark:text-paper">
              YT Downloader
            </span>
          </div>
          {/* Close button only makes sense on mobile, where the drawer overlays content */}
          <button
            onClick={onClose}
            className="lg:hidden p-1 text-gray-400 hover:text-ink dark:hover:text-paper transition-colors"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose} // tapping a link closes the drawer on mobile
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors border-l-2 ${
                  isActive
                    ? 'border-accent bg-accent-soft text-ink dark:bg-accent/10 dark:text-accent'
                    : 'border-transparent text-gray-600 hover:bg-paper dark:text-gray-400 dark:hover:bg-ink'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={18} className={isActive ? 'text-accent' : ''} />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="px-6 py-4 text-xs text-gray-400 dark:text-gray-600 border-t border-paper-border dark:border-ink-border">
          Personal use only
        </div>
      </aside>
    </>
  );
}
