import { useCallback, useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';

// Menu groups, labels and order are exactly those of the design's "Side menu" board.
// Items that share one board in the design scroll to that board's section (ANCHOR).
// Trimmed to the essentials for a first product. All other routes still work by URL
// (e.g. /map, /reports, /load-management) and can be added back to this list later.
export const MENU = [
  ['Operate', [['/', 'Dashboard'], ['/charge-points', 'Charge points'], ['/sessions', 'Sessions'], ['/alarms', 'Alarms', 3]]],
  ['Customers', [['/tokens', 'ID tokens']]],
  ['Pricing', [['/tariffs', 'Tariffs']]],
  ['Maintenance', [['/firmware', 'Firmware & diagnostics']]],
  ['Admin', [['/users', 'Users & roles'], ['/settings', 'Settings']]],
];
const ANCHOR = { '/reservations': 'reservations', '/billing': 'billing', '/profiles': 'profiles', '/users': 'users', '/firmware': 'firmware', '/diagnostics': 'diagnostics', '/config-templates': 'config-templates', '/certificates': 'certificates', '/security': 'security', '/reports': 'reports', '/audit': 'audit', '/organizations': 'organizations', '/integrations': 'integrations', '/settings': 'settings' };

const PATHS = {
  '/': <><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></>,
  '/charge-points': <><path d="M13 2 4 14h7l-1 8 9-12h-7z" /></>,
  '/sessions': <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  '/alarms': <><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10 21a2 2 0 0 0 4 0" /></>,
  '/tokens': <><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></>,
  '/tariffs': <><path d="M12 2v20" /><path d="M17 6H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></>,
  '/firmware': <><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5z" /></>,
  '/users': <><circle cx="9" cy="8" r="3.5" /><path d="M2 21c0-4 3-6 7-6s7 2 7 6" /><path d="M16 4.5a3.5 3.5 0 0 1 0 7M22 21c0-3-2-5-4.5-5.7" /></>,
  '/settings': <><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" /></>,
};
const Icon = ({ to }) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}>{PATHS[to] || <rect x="4" y="4" width="16" height="16" rx="4" />}</svg>;

function Sidebar({ collapsed }) {
  const cls = ({ isActive }) => 'nav' + (isActive ? ' active' : '');
  const item = (to, label, badge, end = true) => (
    <NavLink key={to} to={to} end={end} className={cls} title={collapsed ? label : undefined} aria-label={label}>
      <Icon to={to} /><span className="lbl" style={{ flex: 1 }}>{label}</span>{badge && <span className="badge">{badge}</span>}
    </NavLink>
  );
  return (
    <aside className={'side' + (collapsed ? ' collapsed' : '')}>
      <div className="brand"><span className="logo"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z" /></svg></span><span className="lbl">CSMS Console</span></div>
      {MENU.map(([group, items]) => (
        <div key={group} style={{ display: 'contents' }}>
          <div className="grp">{group}</div>
          {items.map(([to, label, badge]) => item(to, label, badge))}
        </div>
      ))}
      <div className="grp">Design</div>
      {item('/states', 'Dialogs & states')}
      {item('/design-system', 'Design system')}
      {item('/login', 'Sign-in page')}
      <div className="foot">v1.0 · prototype<br />3 CPs on 1.6, 2 on 2.0.1, 1 on 2.1</div>
    </aside>
  );
}

function Topbar({ collapsed, onToggle }) {
  return (
    <div className="topbar">
      <button className="burger" onClick={onToggle} data-live="1" aria-label={collapsed ? 'Show side menu' : 'Hide side menu'} title={collapsed ? 'Show side menu' : 'Hide side menu'}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg></button>
      <label className="search">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        <input aria-label="Global search" placeholder="Search charge point, session, token, user" />
      </label>
      <span className="sp" />
      <span className="chip">● Live · connected</span>
      <button className="org">Acme Charging ▾</button>
      <button className="bell" aria-label="Notifications, 3 unread"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1C2230" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10 21a2 2 0 0 0 4 0" /></svg><b>3</b></button>
      <span className="me" aria-label="Signed in as Kumar G">K</span>
    </div>
  );
}

export default function Layout() {
  const { pathname } = useLocation();
  const [toasts, setToasts] = useState([]);
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('menuCollapsed') === '1');
  const toggle = () => setCollapsed((c) => { localStorage.setItem('menuCollapsed', c ? '0' : '1'); return !c; });
  const toast = useCallback((msg) => {
    const id = Math.random();
    setToasts((l) => [...l, { id, msg }]);
    setTimeout(() => setToasts((l) => l.filter((t) => t.id !== id)), 3200);
  }, []);

  // Menu items that share a board scroll to their section.
  useEffect(() => {
    const id = ANCHOR[pathname];
    const el = id && document.getElementById(id);
    if (el) el.scrollIntoView({ block: 'start' }); else window.scrollTo(0, 0);
  }, [pathname]);

  // Buttons with no behaviour yet say so (the design is a prototype; backend comes later).
  const onClick = (e) => {
    const b = e.target.closest && e.target.closest('button');
    if (b && !b.disabled && !b.dataset.live) toast(`“${b.textContent.trim().replace(/\s+/g, ' ')}” — not wired to the backend yet`);
  };

  return (
    <div className="app" onClick={onClick}>
      <Sidebar collapsed={collapsed} />
      <div className="col"><Topbar collapsed={collapsed} onToggle={toggle} /><Outlet /></div>
      <div className="toasts" aria-live="polite">{toasts.map((t) => <div key={t.id} className="toast">{t.msg}</div>)}</div>
    </div>
  );
}
