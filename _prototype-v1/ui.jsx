import { createContext, useCallback, useContext, useState } from 'react';

/* ---------- toasts ---------- */
const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const push = useCallback((msg, kind = 'info') => {
    const id = Math.random();
    setItems((l) => [...l, { id, msg, kind }]);
    setTimeout(() => setItems((l) => l.filter((x) => x.id !== id)), 4500);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="toasts" aria-live="polite">
        {items.map((t) => <div key={t.id} className={'toast ' + (t.kind === 'bad' ? 'bad' : t.kind === 'warn' ? 'warn' : '')}>{t.msg}</div>)}
      </div>
    </ToastCtx.Provider>
  );
}

/* ---------- small pieces ---------- */
export const Pill = ({ kind = '', children }) => <span className={'pill ' + kind}>{children}</span>;

export const StatusPill = ({ s }) => {
  const m = { Available: 'ok', Preparing: 'info', Charging: 'chg', Faulted: 'bad', Unavailable: '', Reserved: 'res', SuspendedEV: 'warn', SuspendedEVSE: 'warn', Occupied: 'info' };
  return <Pill kind={m[s] ?? ''}>{s}</Pill>;
};
const dotColor = { Available: '#15803D', Preparing: '#2563EB', Charging: '#0E7490', Faulted: '#B91C1C', Unavailable: '#6B7280', Reserved: '#6D28D9', SuspendedEV: '#B45309' };
export const Dots = ({ list = [] }) => <>{list.map((s, i) => <span key={i} className="dot" title={s} style={{ background: dotColor[s] || '#6B7280' }}>{i + 1}</span>)}</>;
export const VersionPill = ({ v }) => <Pill kind={v === '1.6' ? 'info' : v === '2.1' ? 'v21' : 'v2'}>{v || '—'}</Pill>;
export const ConnPill = ({ s }) => s === 'online' ? <Pill kind="ok">● Online</Pill> : <Pill kind="bad">○ Offline</Pill>;

export function PageHeader({ title, sub, demo, children }) {
  return (
    <div className="ph">
      <div>
        <h1>{title} {demo && <span className="demo" title="API not reachable or not implemented yet">sample data</span>}</h1>
        {sub && <p>{sub}</p>}
      </div>
      <div className="row">{children}</div>
    </div>
  );
}

export function Card({ title, right, flush, children, style }) {
  return (
    <div className={'card' + (flush ? ' flush' : '')} style={style}>
      {(title || right) && <div className="row" style={{ justifyContent: 'space-between', padding: flush ? '16px 18px 6px' : 0, marginBottom: flush ? 0 : 10 }}><div className="lbl">{title}</div><div className="row">{right}</div></div>}
      {children}
    </div>
  );
}

/** cols: [{ h, w, r, cell: (row) => node }] */
export function Table({ cols, rows, onRow, empty = 'Nothing to show' }) {
  return (
    <table>
      <thead><tr>{cols.map((c, i) => <th key={i} scope="col" className={c.r ? 'r' : ''} style={c.w ? { width: c.w } : undefined}>{c.h}</th>)}</tr></thead>
      <tbody>
        {rows.length === 0 && <tr><td colSpan={cols.length} style={{ textAlign: 'center', color: '#5B6478', padding: 28 }}>{empty}</td></tr>}
        {rows.map((r, i) => (
          <tr key={r.id ?? r.idToken ?? i} className={onRow ? 'click' : ''} onClick={onRow ? () => onRow(r) : undefined}>
            {cols.map((c, j) => <td key={j} className={c.r ? 'r' : ''}>{c.cell(r)}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Modal({ title, sub, onClose, onSubmit, submitLabel = 'Send', danger, children }) {
  return (
    <div className="modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="dlg" role="dialog" aria-modal="true" aria-label={title} onSubmit={(e) => { e.preventDefault(); onSubmit(); }}>
        <h2>{title}</h2>{sub && <div className="sub">{sub}</div>}
        {children}
        <div className="acts"><button type="button" className="btn" onClick={onClose}>Cancel</button><button className={'btn ' + (danger ? 'd' : 'p')} style={danger ? { background: '#B91C1C', color: '#fff', borderColor: '#B91C1C' } : undefined}>{submitLabel}</button></div>
      </form>
    </div>
  );
}

export const Field = ({ label, children }) => <label className="f">{label}{children}</label>;

export function Bars({ data, highlightLast = true }) {
  const max = Math.max(...data.map((d) => d[1]), 1);
  return (
    <>
      <div className="bars">{data.map(([k, v], i) => <div key={k} className={'bar' + (highlightLast && i === data.length - 1 ? ' hl' : '')}><span>{v}</span><i style={{ height: (v / max) * 150 }} /></div>)}</div>
      <div className="barlabels">{data.map(([k]) => <span key={k}>{k}</span>)}</div>
    </>
  );
}

/* ---------- states: empty / loading / error ---------- */
export function EmptyState({ title, text, action }) {
  return (
    <div style={{ textAlign: 'center', padding: '36px 24px' }}>
      <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#E6F4F2', margin: '0 auto 10px', display: 'grid', placeItems: 'center' }}>
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#0F766E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z" /></svg>
      </div>
      <div style={{ fontSize: 18, fontWeight: 700 }}>{title}</div>
      <div style={{ fontSize: 14, color: '#5B6478', margin: '6px auto 16px', maxWidth: 420, lineHeight: 1.5 }}>{text}</div>
      {action}
    </div>
  );
}

export function Skeleton({ rows = 4 }) {
  const bar = { background: 'linear-gradient(90deg,#EEF1F5,#F8FAFB,#EEF1F5)', borderRadius: 6, height: 14, flex: 1 };
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }} aria-busy="true" aria-label="Loading">
      <div style={{ ...bar, flex: 'none', width: '40%', height: 20 }} />
      {Array.from({ length: rows }).map((_, i) => <div key={i} style={{ display: 'flex', gap: 12 }}><div style={bar} /><div style={bar} /><div style={bar} /></div>)}
    </div>
  );
}

export function ErrorState({ title = 'Could not load data', text, onRetry }) {
  return (
    <div style={{ border: '1px solid #F3C4C4', background: '#FEF2F2', borderRadius: 10, padding: 16 }}>
      <div style={{ fontWeight: 700, color: '#B91C1C' }}>{title}</div>
      <div style={{ fontSize: 14, color: '#5B6478', margin: '6px 0 12px', lineHeight: 1.5 }}>{text}</div>
      {onRetry && <button className="btn s" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export function SwitchRow({ label, on = true }) {
  const [v, setV] = useState(on);
  return (
    <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
      <input type="checkbox" checked={v} onChange={() => setV(!v)} style={{ width: 'auto' }} /> {label}
    </label>
  );
}
