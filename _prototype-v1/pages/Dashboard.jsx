import { Link } from 'react-router-dom';
import { useApi, runCommand } from '../api.js';
import { demoAlarms, demoCps, demoEnergy, demoTx } from '../demo.js';
import { Bars, Card, PageHeader, Pill, Table, useToast } from '../ui.jsx';

export default function Dashboard() {
  const toast = useToast();
  const cps = useApi('/charge-points?pageSize=500', demoCps, (d) => d.items);
  const tx = useApi('/transactions?status=active', demoTx.filter((t) => t.status === 'active'), (d) => d.items);
  const demo = cps.demo;
  const online = cps.data.filter((c) => c.connectionStatus === 'online').length;
  const power = cps.data.reduce((a, c) => a + (c.kw || 0), 0);
  const energyToday = demoEnergy[demoEnergy.length - 1][1];
  const stop = (t) => runCommand(toast, `Stop session #${t.id}`, `/transactions/${t.id}/stop`);

  return (
    <div className="page">
      <PageHeader title="Dashboard" sub="Fleet health at a glance" demo={demo}>
        <button className="btn">All sites ▾</button><button className="btn">Today ▾</button>
      </PageHeader>

      <div className="grid g5">
        <Card><div className="kpi"><div className="lbl">Charge points online</div><div className="v">{online} <span style={{ fontSize: 16, color: '#5B6478', fontWeight: 500 }}>/ {cps.data.length}</span></div><div className="s" style={{ color: online < cps.data.length ? '#B91C1C' : undefined }}>{cps.data.length - online} offline</div></div></Card>
        <Card><div className="kpi"><div className="lbl">Active sessions</div><div className="v">{tx.data.length}</div><div className="s">now charging</div></div></Card>
        <Card><div className="kpi"><div className="lbl">Power now</div><div className="v">{power ? power.toFixed(0) : '—'} kW</div><div className="s">all sites</div></div></Card>
        <Card><div className="kpi"><div className="lbl">Energy today</div><div className="v">{energyToday} kWh</div><div className="s" style={{ color: '#15803D' }}>▲ 8% vs. yesterday</div></div></Card>
        <Card><div className="kpi"><div className="lbl">Revenue today</div><div className="v">₹6,180</div><div className="s">3 open alarms</div></div></Card>
      </div>

      <div className="grid g21">
        <Card title="Energy delivered · last 7 days (kWh)"><Bars data={demoEnergy} /></Card>
        <Card title="Open alarms" right={<Link to="/alarms">View all</Link>}>
          {demoAlarms.map((a) => (
            <div className="alarm" key={a.msg}>
              <Pill kind={a.sev === 'critical' ? 'bad' : a.sev === 'warning' ? 'warn' : 'info'}>{a.sev}</Pill>
              <div><b>{a.msg}</b><div style={{ fontSize: 12, color: '#5B6478' }}>{a.cp} · {a.when}</div></div>
            </div>
          ))}
        </Card>
      </div>

      <Card flush title="Live sessions" right={<Link to="/sessions">Open sessions</Link>}>
        <Table
          rows={tx.data}
          empty="No active sessions"
          cols={[
            { h: 'Session', cell: (t) => '#' + t.id },
            { h: 'Charge point', cell: (t) => <b>{t.chargePointId}</b> },
            { h: 'EVSE', cell: (t) => t.evseId ?? t.connectorId },
            { h: 'Token', cell: (t) => t.idToken },
            { h: 'Started', cell: (t) => (t.startTime || '').slice(-8, -3) || t.startTime },
            { h: 'Energy', cell: (t) => ((t.energyWh ?? 0) / 1000).toFixed(1) + ' kWh' },
            { h: '', r: true, cell: (t) => <button className="btn s d" onClick={() => stop(t)}>Stop</button> },
          ]}
        />
      </Card>
    </div>
  );
}
