import { useState } from 'react';
import { runCommand, useApi } from '../api.js';
import { demoTx } from '../demo.js';
import { Bars, Card, PageHeader, Pill, Table, useToast } from '../ui.jsx';

const kind = { active: 'chg', completed: 'ok', faulted: 'bad' };
const label = { active: 'Charging', completed: 'Completed', faulted: 'Faulted' };

export default function Sessions() {
  const toast = useToast();
  const [status, setStatus] = useState('');
  const { data, demo, reload } = useApi('/transactions?pageSize=200' + (status ? '&status=' + status : ''), demoTx.filter((t) => !status || t.status === status), (d) => d.items);
  const [sel, setSel] = useState(null);
  const cur = sel ? data.find((t) => t.id === sel) : data[0];
  const kwh = (t) => ((t.energyWh ?? 0) / 1000).toFixed(1);
  const total = data.reduce((a, t) => a + (t.energyWh ?? 0), 0) / 1000;

  return (
    <div className="page">
      <PageHeader title="Sessions" sub="OCPP 1.6 transactions and 2.x TransactionEvents in one list" demo={demo}><button className="btn">Export CSV</button></PageHeader>
      <div className="row">
        <select className="in auto" aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option><option value="active">Active</option><option value="completed">Completed</option><option value="faulted">Faulted</option></select>
        <input className="in auto" placeholder="Token or user" style={{ width: 200 }} aria-label="Token or user" />
        <span className="sp" /><span style={{ fontSize: 13, color: '#5B6478' }}>{data.length} sessions · {total.toFixed(1)} kWh</span>
      </div>

      <div className="grid g32" style={{ alignItems: 'start' }}>
        <Card flush>
          <Table rows={data} onRow={(t) => setSel(t.id)} empty="No sessions yet" cols={[
            { h: 'Session', cell: (t) => <b>#{t.id}</b> }, { h: 'Charge point · EVSE', cell: (t) => `${t.chargePointId} · ${t.evseId ?? t.connectorId ?? '—'}` },
            { h: 'Token', cell: (t) => t.idToken }, { h: 'Energy', r: true, cell: (t) => kwh(t) + ' kWh' },
            { h: 'Status', cell: (t) => <Pill kind={kind[t.status]}>{label[t.status] || t.status}</Pill> },
          ]} />
        </Card>

        {cur ? (
          <Card>
            <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div><div style={{ fontSize: 18, fontWeight: 700 }}>Session #{cur.id}</div><div style={{ fontSize: 13, color: '#5B6478' }}>{cur.chargePointId} · EVSE {cur.evseId ?? cur.connectorId} · {cur.idToken}</div></div>
              {cur.status === 'active' && <button className="btn s d" onClick={async () => { await runCommand(toast, `Stop session #${cur.id}`, `/transactions/${cur.id}/stop`); reload(); }}>Stop session</button>}
            </div>
            <div className="grid g2" style={{ margin: '14px 0' }}>
              <Card><div className="lbl">Energy</div><div style={{ fontSize: 22, fontWeight: 700 }}>{kwh(cur)} kWh</div></Card>
              <Card><div className="lbl">Cost so far</div><div style={{ fontSize: 22, fontWeight: 700 }}>{cur.cost != null ? '₹' + cur.cost : '—'}</div></Card>
              <Card><div className="lbl">Started</div><div style={{ fontSize: 22, fontWeight: 700 }}>{(cur.startTime || '').slice(-8, -3) || cur.startTime || '—'}</div></Card>
              <Card><div className="lbl">Stop reason</div><div style={{ fontSize: 22, fontWeight: 700 }}>{cur.stopReason || '—'}</div></Card>
            </div>
            <div className="lbl">Power (kW)</div>
            <Bars data={[['0', 6.8], ['10', 7.1], ['20', 7.2], ['30', 7.2], ['40', 7.1], ['50', 6.9]]} highlightLast={false} />
          </Card>
        ) : <Card>Select a session</Card>}
      </div>

    </div>
  );
}
