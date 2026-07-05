// App.jsx
// Defines the route table. DashboardLayout wraps every page so the sidebar
// and topbar stay mounted while only the <Outlet /> content swaps out —
// this avoids the sidebar re-rendering/flickering on every navigation.

import { Routes, Route } from 'react-router-dom';
import DashboardLayout from './components/layout/DashboardLayout';
import Home from './pages/Home';
import History from './pages/History';
import Settings from './pages/Settings';

function App() {
  return (
    <Routes>
      <Route element={<DashboardLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/history" element={<History />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}

export default App;
