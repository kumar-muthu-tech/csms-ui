import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApi } from '../api.js';
import { demoCps, demoReservations } from '../demo.js';
import { Card, Dots, Field, Modal, PageHeader, Pill, StatusPill, Table, useToast } from '../ui.jsx';

const pinColor = { Available: '#15803D', Preparing: '#2563EB', Charging: '#0E7490', Faulted: '#B91C1C', Unavailable: '#6B7280' };
const pos = { 'BLR-MG-001': [40, 60], 'BLR-MG-002': [45, 62], 'BLR-KOR-014': [60, 30], 'BLR-WF-007': [80, 70], 'BLR-HSR-003': [50, 85], 'BLR-IND-021': [25, 45] };

export function LiveMap() {
  const nav = useNavigate();
  const { data, demo } = useApi('/charge-points?pageSize=500', demoCps, (d) => d.items);
  const [status, setStatus] = useState('');
  const list = data.filter((c) => !status || (c.connectors || []).includes(status));
  return (
    <div className="page">
      <PageHeader title="Live map" sub="Charge points on a map, colored by status" demo={demo} />
      <div className="row">
        <select className="in auto" aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option><option>Available</option><option>Charging</option><option>Faulted</option></select>
        <select className="in auto" aria-label="Site"><option>All sites</option></select>
      </div>
      <div className="grid g21" style={{ alignItems: 'start' }}>
        <div style={{ position: 'relative', height: 440, borderRadius: 12, overflow: 'hidden', border: '1px solid #E4E7EE', background: '#DFECEB', backgroundImage: 'linear-gradient(#C9DFDC 1px,transparent 1px),linear-gradient(90deg,#C9DFDC 1px,transparent 1px)', backgroundSize: '40px 40px' }} role="img" aria-label="Map of charge points">
          {list.map((c) => {
            const [x, y] = pos[c.id] || [50, 50];
            const st = c.connectionStatus === 'offline' ? 'Unavailable' : (c.connectors || ['Available'])[0];
            return <button key={c.id} title={`${c.id} · ${st}`} onClick={() => nav('/charge-points/' + c.id)} style={{ position: 'absolute', left: x + '%', top: y + '%', width: 30, height: 30, borderRadius: '50% 50% 50% 0', transform: 'rotate(-45deg)', border: 0, background: pinColor[st], color: '#fff', fontWeight: 700, fontSize: 11, cursor: 'pointer', boxShadow: '0 2px 6px rgba(0,0,0,.3)' }}><span style={{ display: 'inline-block', transform: 'rotate(45deg)' }}>{(c.connectors || []).length}</span></button>;
          })}
        </div>
        <Card title="Sites">
          {list.map((c) => <div key={c.id} className="alarm" style={{ alignItems: 'center' }}><div style={{ flex: 1 }}><b>{c.siteId}</b><div style={{ fontSize: 12, color: '#5B6478' }}>{c.id} · {c.kw ?? 0} kW</div></div><Dots list={c.connectors || []} /></div>)}
        </Card>
      </div>
      <div style={{ fontSize: 12, color: '#5B6478' }}>Map tiles (for example Leaflet with OpenStreetMap) plug in here; pins already use each site's coordinates.</div>
    </div>
  );
}

export function Reservations() {
  const toast = useToast();
  const { data, demo } = useApi('/reservations', demoReservations);
  const [adding, setAdding] = useState(false);
  const kind = { Reserved: 'res', Used: 'ok', Expired: '' };
  return (
    <div className="page">
      <PageHeader title="Reservations" sub="Reserve a connector for a driver until a set time" demo={demo}><button className="btn p" onClick={() => setAdding(true)}>+ New reservation</button></PageHeader>
      <Card flush>
        <Table rows={data} empty="No reservations" cols={[
          { h: '#', cell: (r) => r.id }, { h: 'Charge point · EVSE', cell: (r) => `${r.cp} · ${r.evse}` }, { h: 'Token', cell: (r) => r.token }, { h: 'Expires', cell: (r) => r.expires },
          { h: 'Status', cell: (r) => <Pill kind={kind[r.status]}>{r.status}</Pill> },
          { h: '', r: true, cell: (r) => r.status === 'Reserved' && <button className="btn s d" onClick={() => toast(`Reservation ${r.id} cancelled`, 'ok')}>Cancel</button> },
        ]} />
      </Card>
      {adding && (
        <Modal title="New reservation" sub="Sends ReserveNow to the charge point" onClose={() => setAdding(false)} onSubmit={() => { setAdding(false); toast('Reservation queued', 'ok'); }} submitLabel="Reserve">
          <Field label="Charge point"><select className="in">{demoCps.map((c) => <option key={c.id}>{c.id}</option>)}</select></Field>
          <Field label="EVSE"><input className="in" type="number" min="1" defaultValue="1" /></Field>
          <Field label="ID token"><input className="in" required defaultValue="APP-u1932" /></Field>
          <Field label="Expires at"><input className="in" type="time" defaultValue="16:00" /></Field>
        </Modal>
      )}
    </div>
  );
}
