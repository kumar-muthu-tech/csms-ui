import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './Layout.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ChargePoints from './pages/ChargePoints.jsx';
import ChargePointDetail from './pages/ChargePointDetail.jsx';
import Sessions from './pages/Sessions.jsx';
import Tariffs from './pages/Tariffs.jsx';
import SmartCharging from './pages/SmartCharging.jsx';
import Customers from './pages/Customers.jsx';
import Maintenance from './pages/Maintenance.jsx';
import Admin from './pages/Admin.jsx';
import States from './pages/States.jsx';
import DesignSystem from './pages/DesignSystem.jsx';

// One page per design board. Menu items that share a board (e.g. Firmware / Diagnostics / Certificates)
// open the same page and scroll to their section.
export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/map" element={<Dashboard />} />
        <Route path="/alarms" element={<Dashboard />} />
        <Route path="/charge-points" element={<ChargePoints />} />
        <Route path="/charge-points/:id" element={<ChargePointDetail />} />
        <Route path="/sessions" element={<Sessions />} />
        <Route path="/reservations" element={<Sessions />} />
        <Route path="/tariffs" element={<Tariffs />} />
        <Route path="/billing" element={<Tariffs />} />
        <Route path="/load-management" element={<SmartCharging />} />
        <Route path="/profiles" element={<SmartCharging />} />
        <Route path="/tokens" element={<Customers />} />
        <Route path="/users" element={<Customers />} />
        {['/firmware', '/diagnostics', '/config-templates', '/certificates', '/security'].map((p) => <Route key={p} path={p} element={<Maintenance />} />)}
        {['/reports', '/audit', '/organizations', '/integrations', '/settings'].map((p) => <Route key={p} path={p} element={<Admin />} />)}
        <Route path="/states" element={<States />} />
        <Route path="/design-system" element={<DesignSystem />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
