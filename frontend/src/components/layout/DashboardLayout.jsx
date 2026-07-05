// components/layout/DashboardLayout.jsx
//
// The shared shell for every page: sidebar (fixed on desktop, a slide-in
// drawer on mobile) + topbar + a content area that owns its own scroll.
// `<Outlet />` is React Router's placeholder for whichever child route is
// currently active (Home, History, Settings).

import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const pageTitles = {
  '/': 'Home',
  '/history': 'Download History',
  '/settings': 'Settings',
};

export default function DashboardLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  // Close the mobile drawer automatically on navigation, so it doesn't stay
  // open over the new page after tapping a link (belt-and-suspenders on top
  // of Sidebar's own onClick={onClose} on each NavLink).
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const title = pageTitles[location.pathname] || 'YT Downloader';

  return (
    <div className="min-h-screen bg-paper dark:bg-ink">
      <Sidebar isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />

      {/* lg:ml-64 matches the sidebar's fixed width on desktop; on mobile
          the sidebar is an overlay drawer, so content takes full width. */}
      <div className="lg:ml-64 flex flex-col min-h-screen">
        <Topbar title={title} onMenuClick={() => setMobileMenuOpen(true)} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
