import { useMemo, useState } from 'react';
import { useApi } from '../api.js';
import { demoTariffs } from '../demo.js';
import { Card, Field, PageHeader, Pill, Table } from '../ui.jsx';

export default function Tariffs() {
  const { data, demo } = useApi('/tariffs', demoTariffs, (d) => d);
  const [sel, setSel] = useState(0);
  const [kwh, setKwh] = useState(20);
  const [mins, setMins] = useState(75);
  const t = data[sel] || demoTariffs[0];
  const price = t.price ?? 15;

  const sim = useMemo(() => {
    const energy = kwh * price, idleMin = Math.max(0, mins - 45), idle = idleMin * 2, fee = 5;
    const sub = energy + idle + fee, gst = sub * 0.18;
    return { energy, idleMin, idle, fee, gst, total: sub + gst };
  }, [kwh, mins, price]);
  const f = (n) => '₹' + n.toFixed(2);

  return (
    <div className="page">
      <PageHeader title="Tariffs" sub="Price rules assigned to sites, charge points or token groups" demo={demo}><button className="btn p">+ New tariff</button></PageHeader>
      <div className="grid g3">
        {data.map((x, i) => (
          <div key={x.id} className="card" style={{ cursor: 'pointer', border: i === sel ? '2px solid #0F766E' : undefined }} onClick={() => setSel(i)}>
            <div className="row" style={{ justifyContent: 'space-between' }}><b>{x.name}</b><Pill kind="info">{x.sites ?? 0} sites</Pill></div>
            <div style={{ fontSize: 30, fontWeight: 700, margin: '8px 0' }}>₹{x.price?.toFixed(2)} <span style={{ fontSize: 14, color: '#5B6478', fontWeight: 500 }}>/ kWh</span></div>
            <div style={{ fontSize: 13, color: '#5B6478' }}>{x.note}</div>
          </div>
        ))}
      </div>

      <div className="grid g32" style={{ alignItems: 'start' }}>
        <Card title={`Edit tariff · ${t.name}`}>
          <div className="grid g3"><Field label="Name"><input className="in" defaultValue={t.name} key={t.id} /></Field><Field label="Currency"><select className="in"><option>INR</option></select></Field><Field label="Tax rate (%)"><input className="in" defaultValue="18" /></Field></div>
          <div className="lbl" style={{ margin: '14px 0 6px' }}>Pricing elements</div>
          <div className="card flush"><Table rows={[{ id: 1, c: 'Energy', p: `₹${price.toFixed(2)} / kWh`, w: 'Always' }, { id: 2, c: 'Parking time', p: '₹2.00 / min', w: 'After 15 min idle' }, { id: 3, c: 'Flat fee', p: '₹5.00', w: 'Per session' }]} cols={[{ h: 'Component', cell: (r) => r.c }, { h: 'Price', cell: (r) => r.p }, { h: 'When', cell: (r) => r.w }]} /></div>
          <div className="row" style={{ justifyContent: 'flex-end', marginTop: 14 }}><button className="btn">Discard</button><button className="btn p">Save new version</button></div>
        </Card>
        <Card title="Price simulator">
          <div className="grid g2"><Field label="Energy (kWh)"><input className="in" type="number" value={kwh} onChange={(e) => setKwh(+e.target.value)} /></Field><Field label="Duration (min)"><input className="in" type="number" value={mins} onChange={(e) => setMins(+e.target.value)} /></Field></div>
          <div className="mono" style={{ background: '#F4F6F9', borderRadius: 8, padding: 12, marginTop: 12, lineHeight: 1.9 }}>
            Energy {kwh} × ₹{price.toFixed(2)} ... {f(sim.energy)}<br />
            Idle {sim.idleMin} min × ₹2 ..... {f(sim.idle)}<br />
            Session fee ........... {f(sim.fee)}<br />
            GST 18% ............... {f(sim.gst)}<br />
            <b>Total ................ {f(sim.total)}</b>
          </div>
        </Card>
      </div>

      <Card flush title="Invoices and charge detail records" right={<button className="btn s">Export CDRs</button>}>
        <Table rows={[{ id: 'CDR-9921', s: '13 Dec 14:02', k: 12.4, t: 186, tok: 'RFID-8841' }, { id: 'CDR-9920', s: '13 Dec 11:10', k: 18.2, t: 273, tok: 'RFID-7001' }, { id: 'CDR-9919', s: '13 Dec 10:05', k: 7.1, t: 106.5, tok: 'APP-u0457' }]} cols={[{ h: 'CDR', cell: (r) => r.id }, { h: 'Start', cell: (r) => r.s }, { h: 'kWh', r: true, cell: (r) => r.k }, { h: 'Total', r: true, cell: (r) => '₹' + r.t.toFixed(2) }, { h: 'Token', cell: (r) => r.tok }, { h: 'Receipt', r: true, cell: () => <a href="#pdf">PDF</a> }]} />
      </Card>
    </div>
  );
}
