import { demoAlarms } from '../demo.js';
import { Card, PageHeader, Pill, Table, useToast } from '../ui.jsx';

export default function Alarms() {
  const toast = useToast();
  return (
    <div className="page">
      <PageHeader title="Alarms" sub="Faults, offline detection and charge point events" demo><button className="btn p">+ New rule</button></PageHeader>
      <div className="grid g21">
        <Card flush title="Open alarms">
          <Table rows={demoAlarms.map((a, i) => ({ ...a, id: i }))} cols={[
            { h: 'Severity', cell: (a) => <Pill kind={a.sev === 'critical' ? 'bad' : a.sev === 'warning' ? 'warn' : 'info'}>{a.sev}</Pill> },
            { h: 'Alarm', cell: (a) => <b>{a.msg}</b> }, { h: 'Charge point', cell: (a) => a.cp }, { h: 'When', cell: (a) => a.when },
            { h: '', r: true, cell: () => <button className="btn s" onClick={() => toast('Acknowledged', 'ok')}>Acknowledge</button> },
          ]} />
        </Card>
        <Card flush title="Alert rules">
          <Table rows={[{ id: 1, r: 'Offline > 15 min', n: 'Email ops' }, { id: 2, r: 'Faulted status', n: 'Email, chat' }, { id: 3, r: 'Meter drift > 5%', n: 'Webhook' }]} cols={[{ h: 'Rule', cell: (r) => r.r }, { h: 'Notify', cell: (r) => r.n }]} />
        </Card>
      </div>
    </div>
  );
}
