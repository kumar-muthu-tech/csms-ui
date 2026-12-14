import { NavLink, Navigate, Route, Routes } from 'react-router-dom';
import { USE_API, useApi } from './api.js';
import Dashboard from './pages/Dashboard.jsx';
import ChargePoints from './pages/ChargePoints.jsx';
import ChargePointDetail from './pages/ChargePointDetail.jsx';
import Sessions from './pages/Sessions.jsx';
import Alarms from './pages/Alarms.jsx';
import { LiveMap, Reservations } from './pages/Operate.jsx';
import { Tokens, Users } from './pages/Customers.jsx';
import Tariffs from './pages/Tariffs.jsx';
import { Billing } from './pages/Money.jsx';
import { LoadManagement, Profiles } from './pages/Smart.jsx';
import { Certificates, ConfigTemplates, Diagnostics, Firmware, SecurityEvents } from './pages/Maint.jsx';
import { Audit, Reports } from './pages/Insights.jsx';
import { Integrations, Organizations, Settings } from './pages/AdminPages.jsx';
import States from './pages/States.jsx';
import Login from './pages/Login.jsx';

// Same groups and labels as the design's side menu.
const MENU = [
  ['Operate', [['/', 'Dashboard'], ['/map', 'Live map'], ['/charge-points', 'Charge points'], ['/sessions', 'Sessions'], ['/reservations', 'Reservations'], ['/alarms', 'Alarms', 3]]],
  ['Customers', [['/tokens', 'ID tokens'], ['/users', 'Users & roles']]],
  ['Pricing', [['/tariffs', 'Tariffs'], ['/billing', 'Invoices / CDRs']]],
  ['Smart charging', [['/load-management', 'Load management'], ['/profiles', 'Charging profiles']]],
  ['Maintenance', [['/firmware', 'Firmware'], ['/diagnostics', 'Diagnostics & logs'], ['/config-templates', 'Config templates'], ['/certificates', 'Certificates'], ['/security', 'Security events']]],
  ['Insights', [['/reports', 'Reports'], ['/audit', 'Audit log']]],
  ['Admin', [['/organizations', 'Organizations & sites'], ['/integrations', 'Webhooks & API keys'], ['/settings', 'Settings']]],
];

const Icon = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4" /></svg>;

function Shell() {
  const { data: health, demo } = useApi('/health', { status: 'DOWN', connectedChargePoints: 0 });
  const status = !USE_API ? ['info', 'Prototype · sample data'] : demo ? ['warn', '● API offline · sample data'] : ['ok', `● API up · ${health.connectedChargePoints} CP connected`];
  return (
    <div className="app">
      <aside className="side">
        <div className="brand"><span className="logo"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z" /></svg></span>CSMS Console</div>
        {MENU.map(([g, items]) => (
          <div key={g}>
            <div className="grp">{g}</div>
            {items.map(([to, label, badge]) => (
              <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => 'nav' + (isActive ? ' active' : '')}><Icon /><span>{label}</span>{badge && <span className="badge">{badge}</span>}</NavLink>
            ))}
          </div>
        ))}
        <div className="grp">Design</div>
        <NavLink to="/states" className={({ isActive }) => 'nav' + (isActive ? ' active' : '')}><Icon /><span>Dialogs & states</span></NavLink>
        <NavLink to="/login" className="nav"><Icon /><span>Sign-in page</span></NavLink>
      </aside>
      <div className="main">
        <header className="top">
          <input className="in" aria-label="Global search" placeholder="Search charge point, session, token, user" />
          <span className="sp" />
          <span className={'pill ' + status[0]}>{status[1]}</span>
          <button className="btn s">Acme Charging ▾</button>
          <span className="avatar" aria-label="Signed in as Kumar G">K</span>
        </header>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/map" element={<LiveMap />} />
          <Route path="/charge-points" element={<ChargePoints />} />
          <Route path="/charge-points/:id" element={<ChargePointDetail />} />
          <Route path="/sessions" element={<Sessions />} />
          <Route path="/reservations" element={<Reservations />} />
          <Route path="/alarms" element={<Alarms />} />
          <Route path="/tokens" element={<Tokens />} />
          <Route path="/users" element={<Users />} />
          <Route path="/tariffs" element={<Tariffs />} />
          <Route path="/billing" element={<Billing />} />
          <Route path="/load-management" element={<LoadManagement />} />
          <Route path="/profiles" element={<Profiles />} />
          <Route path="/firmware" element={<Firmware />} />
          <Route path="/diagnostics" element={<Diagnostics />} />
          <Route path="/config-templates" element={<ConfigTemplates />} />
          <Route path="/certificates" element={<Certificates />} />
          <Route path="/security" element={<SecurityEvents />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/audit" element={<Audit />} />
          <Route path="/organizations" element={<Organizations />} />
          <Route path="/integrations" element={<Integrations />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/states" element={<States />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/*" element={<Shell />} />
    </Routes>
  );
}
