import { useApi } from '../api.js';
import { demoCdrs } from '../demo.js';
import { Card, PageHeader, Table, useToast } from '../ui.jsx';

export function Billing() {
  const toast = useToast();
  const { data, demo } = useApi('/reports/cdr', demoCdrs);
  const total = data.reduce((a, r) => a + r.total, 0);
  return (
    <div className="page">
      <PageHeader title="Invoices / CDRs" sub="Charge detail records for billing and roaming" demo={demo}>
        <input className="in auto" type="date" aria-label="From" defaultValue="2026-12-01" /><input className="in auto" type="date" aria-label="To" defaultValue="2026-12-13" />
        <button className="btn p" onClick={() => toast('Export started — you will get a download link', 'ok')}>Export CDRs</button>
      </PageHeader>
      <div className="grid g3">
        <Card><div className="kpi"><div className="lbl">Records</div><div className="v">{data.length}</div></div></Card>
        <Card><div className="kpi"><div className="lbl">Energy</div><div className="v">{data.reduce((a, r) => a + r.kwh, 0).toFixed(1)} kWh</div></div></Card>
        <Card><div className="kpi"><div className="lbl">Billed total</div><div className="v">₹{total.toFixed(2)}</div></div></Card>
      </div>
      <Card flush>
        <Table rows={data} cols={[
          { h: 'CDR', cell: (r) => <b>{r.id}</b> }, { h: 'Start', cell: (r) => r.start }, { h: 'kWh', r: true, cell: (r) => r.kwh }, { h: 'Total', r: true, cell: (r) => '₹' + r.total.toFixed(2) },
          { h: 'Token', cell: (r) => r.token }, { h: 'Receipt', r: true, cell: () => <a href="#pdf" onClick={(e) => { e.preventDefault(); toast('Receipt PDF would download here'); }}>PDF</a> },
        ]} />
      </Card>
    </div>
  );
}
