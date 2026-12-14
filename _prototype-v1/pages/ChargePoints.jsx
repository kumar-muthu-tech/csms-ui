import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, useApi } from '../api.js';
import { demoCps } from '../demo.js';
import { Card, ConnPill, Dots, EmptyState, Field, Modal, PageHeader, Table, useToast, VersionPill } from '../ui.jsx';
import { runCommand } from '../api.js';

export default function ChargePoints() {
  const nav = useNavigate();
  const toast = useToast();
  const { data, demo, reload } = useApi('/charge-points?pageSize=500', demoCps, (d) => d.items);
  const [q, setQ] = useState('');
  const [ver, setVer] = useState('');
  const [conn, setConn] = useState('');
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ id: '', siteId: 'site-1', ocppVersion: '1.6', securityProfile: 1 });
  const [created, setCreated] = useState(null);
  const [picked, setPicked] = useState([]);
  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const rows = data.filter((c) =>
    (!q || (c.id + (c.siteId || '') + (c.vendor || '')).toLowerCase().includes(q.toLowerCase())) &&
    (!ver || c.ocppVersion === ver) && (!conn || c.connectionStatus === conn));

  const create = async () => {
    try {
      const r = await api('/charge-points', { method: 'POST', body: { ...form, securityProfile: +form.securityProfile } });
      setCreated(r); setAdding(false); reload();
    } catch (e) { toast('Could not add: ' + e.message, 'bad'); }
  };

  return (
    <div className="page">
      <PageHeader title="Charge points" sub={`${data.length} charge points · ${data.filter((c) => c.connectionStatus === 'online').length} online`} demo={demo}>
        <button className="btn">Import CSV</button>
        <button className="btn p" onClick={() => setAdding(true)}>+ Add charge point</button>
      </PageHeader>

      {created && (
        <div className="card" style={{ borderColor: '#BFE3DE', background: '#E6F4F2' }}>
          <b>{created.id} created.</b> Point the charge point at <span className="mono">{created.wsUrl}</span>
          <button className="btn s" style={{ marginLeft: 12 }} onClick={() => setCreated(null)}>Dismiss</button>
        </div>
      )}

      <div className="row">
        <input className="in auto" style={{ width: 300 }} aria-label="Search" placeholder="Search ID, site, vendor" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="in auto" aria-label="OCPP version" value={ver} onChange={(e) => setVer(e.target.value)}><option value="">All OCPP versions</option><option>1.6</option><option>2.0.1</option><option>2.1</option></select>
        <select className="in auto" aria-label="Connection" value={conn} onChange={(e) => setConn(e.target.value)}><option value="">All connections</option><option value="online">Online</option><option value="offline">Offline</option></select>
        <span className="sp" /><span style={{ color: '#5B6478', fontSize: 13 }}>Showing {rows.length} of {data.length}</span>
      </div>

      {picked.length > 0 && (
        <div className="row" style={{ background: '#E6F4F2', border: '1px solid #BFE3DE', borderRadius: 10, padding: '10px 14px' }}>
          <b>{picked.length} selected</b><span style={{ color: '#5B6478' }}>Bulk actions</span>
          <button className="btn s" onClick={() => runCommand(toast, `Reset ${picked.length} charge points`, '/commands/bulk-reset', { ids: picked })}>Reset</button>
          <button className="btn s" onClick={() => toast('Change availability for ' + picked.length + ' charge points')}>Change availability</button>
          <button className="btn s" onClick={() => toast('Config template applied to ' + picked.length + ' charge points', 'ok')}>Apply config template</button>
          <button className="btn s" onClick={() => toast('Firmware update scheduled for ' + picked.length + ' charge points', 'ok')}>Schedule firmware</button>
          <span className="sp" /><a href="#clear" onClick={(e) => { e.preventDefault(); setPicked([]); }}>Clear selection</a>
        </div>
      )}

      {data.length === 0 ? (
        <Card><EmptyState title="No charge points yet" text="Add one manually or import a CSV. Charge points connect to wss://csms.example.com/ocpp/<version>/<id>." action={<><button className="btn p" onClick={() => setAdding(true)}>+ Add charge point</button> <button className="btn">Import CSV</button></>} /></Card>
      ) : (
      <Card flush>
        <Table
          rows={rows}
          onRow={(c) => nav('/charge-points/' + encodeURIComponent(c.id))}
          empty="No charge points match. Add one, or let a charge point connect and approve it here."
          cols={[
            { h: '', w: 40, cell: (c) => <input type="checkbox" aria-label={'Select ' + c.id} style={{ width: 'auto' }} checked={picked.includes(c.id)} onClick={(e) => e.stopPropagation()} onChange={() => toggle(c.id)} /> },
            { h: 'Charge point', cell: (c) => <b style={{ color: '#0F766E' }}>{c.id}</b> },
            { h: 'Site', cell: (c) => c.siteId || '—' },
            { h: 'OCPP', cell: (c) => <VersionPill v={c.ocppVersion} /> },
            { h: 'Connection', cell: (c) => <ConnPill s={c.connectionStatus} /> },
            { h: 'Connectors', cell: (c) => <Dots list={c.connectors || []} /> },
            { h: 'Vendor · model', cell: (c) => [c.vendor, c.model].filter(Boolean).join(' · ') || '—' },
            { h: 'Firmware', cell: (c) => c.firmwareVersion || '—' },
            { h: 'Power', r: true, cell: (c) => (c.kw ?? 0) + ' kW' },
          ]}
        />
      </Card>
      )}

      {adding && (
        <Modal title="Add charge point" sub="Registers the charge point so its first BootNotification is accepted." onClose={() => setAdding(false)} onSubmit={create} submitLabel="Add">
          <Field label="Charge point ID"><input className="in" required value={form.id} onChange={(e) => setForm({ ...form, id: e.target.value })} placeholder="BLR-NEW-001" /></Field>
          <Field label="Site"><input className="in" required value={form.siteId} onChange={(e) => setForm({ ...form, siteId: e.target.value })} /></Field>
          <Field label="OCPP version"><select className="in" value={form.ocppVersion} onChange={(e) => setForm({ ...form, ocppVersion: e.target.value })}><option>1.6</option><option>2.0.1</option><option>2.1</option></select></Field>
          <Field label="Security profile"><select className="in" value={form.securityProfile} onChange={(e) => setForm({ ...form, securityProfile: e.target.value })}><option value="1">1 · Basic auth</option><option value="2">2 · TLS + Basic auth</option><option value="3">3 · TLS + client certificate</option></select></Field>
        </Modal>
      )}
    </div>
  );
}
