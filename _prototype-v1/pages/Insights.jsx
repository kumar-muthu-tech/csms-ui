import { Bars, Card, PageHeader, Table, useToast } from '../ui.jsx';

export function Reports() {
  const toast = useToast();
  return (
    <div className="page">
      <PageHeader title="Reports" sub="Energy, utilization and revenue">
        <button className="btn" onClick={() => toast('CSV export started', 'ok')}>Export CSV</button><button className="btn" onClick={() => toast('XLSX export started', 'ok')}>Export XLSX</button>
      </PageHeader>
      <div className="row">
        <input className="in auto" type="date" aria-label="From" defaultValue="2026-12-01" /><input className="in auto" type="date" aria-label="To" defaultValue="2026-12-13" />
        <select className="in auto" aria-label="Group by"><option>By site</option><option>By day</option><option>By charge point</option><option>By user</option></select>
      </div>
      <div className="grid g2" style={{ alignItems: 'start' }}>
        <Card title="Energy by site (kWh)"><Bars highlightLast={false} data={[['MG', 410], ['KOR', 280], ['HSR', 190], ['WF', 520], ['IND', 90]]} /></Card>
        <Card title="Utilization (%)"><Bars highlightLast={false} data={[['MG', 38], ['KOR', 22], ['HSR', 12], ['WF', 55], ['IND', 18]]} /></Card>
      </div>
      <Card flush title="Revenue by site">
        <Table rows={[{ id: 1, s: 'Whitefield Tech Park', k: 520, r: 7800 }, { id: 2, s: 'MG Road Hub', k: 410, r: 6150 }, { id: 3, s: 'Koramangala Mall', k: 280, r: 4200 }]} cols={[{ h: 'Site', cell: (r) => r.s }, { h: 'Energy', r: true, cell: (r) => r.k + ' kWh' }, { h: 'Revenue', r: true, cell: (r) => '₹' + r.r.toLocaleString('en-IN') }]} />
      </Card>
    </div>
  );
}

export function Audit() {
  return (
    <div className="page">
      <PageHeader title="Audit log" sub="Every remote command and configuration change, with who did it" />
      <div className="row"><input className="in auto" type="date" aria-label="From" /><input className="in auto" placeholder="User" aria-label="User" /></div>
      <Card flush>
        <Table rows={[{ id: 1, t: '14:10', u: 'kumar', a: 'Remote start', g: 'BLR-MG-001' }, { id: 2, t: '13:40', u: 'priya', a: 'Reset', g: 'BLR-MG-002' }, { id: 3, t: '11:02', u: 'kumar', a: 'Update tariff', g: 'Standard AC' }, { id: 4, t: '09:30', u: 'ravi', a: 'Register token', g: 'RFID-9000' }]}
          cols={[{ h: 'Time', cell: (r) => r.t }, { h: 'User', cell: (r) => r.u }, { h: 'Action', cell: (r) => r.a }, { h: 'Target', cell: (r) => r.g }]} />
      </Card>
    </div>
  );
}
