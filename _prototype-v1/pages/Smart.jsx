import { useState } from 'react';
import { Bars, Card, Field, Modal, PageHeader, Pill, Table, useToast } from '../ui.jsx';

export function LoadManagement() {
  const toast = useToast();
  const [limit, setLimit] = useState(125);
  const [enabled, setEnabled] = useState(true);
  const used = 91, free = Math.max(0, limit - used);
  return (
    <div className="page">
      <PageHeader title="Load management" sub="Keep each site under its grid-connection limit" />
      <div className="grid g32" style={{ alignItems: 'start' }}>
        <Card title="MG Road Hub" right={<Pill kind={enabled ? 'ok' : ''}>{enabled ? '● Enabled' : 'Disabled'}</Pill>}>
          <label style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}><input type="checkbox" checked={enabled} onChange={() => setEnabled(!enabled)} /> Enable load management for this site</label>
          <Field label="Site grid limit (A per phase)"><input className="in" type="number" value={limit} onChange={(e) => setLimit(+e.target.value)} /></Field>
          <Field label="Strategy"><select className="in"><option>Equal share</option><option>First come, first served</option><option>Priority by token group</option><option>Dynamic from grid meter</option></select></Field>
          <Field label="Fallback current if the CSMS link is lost (A)"><input className="in" defaultValue="6" /></Field>
          <p style={{ fontSize: 12, color: '#5B6478', lineHeight: 1.5 }}>Applying sends a ChargingStationMaxProfile to each charge point on this site and a TxProfile per active session.</p>
          <div className="row" style={{ justifyContent: 'flex-end' }}><button className="btn">Discard</button><button className="btn p" onClick={() => toast('Load management applied to 2 charge points', 'ok')}>Apply to site</button></div>
        </Card>
        <Card title={`Live allocation · ${limit} A limit`}>
          <div style={{ display: 'flex', height: 22, borderRadius: 6, overflow: 'hidden' }}><span style={{ flex: 31, background: '#0F766E' }} /><span style={{ flex: 60, background: '#14B8A6' }} /><span style={{ flex: free, background: '#E8ECF1' }} /></div>
          <div className="row" style={{ justifyContent: 'space-between', fontSize: 12, color: '#5B6478', margin: '6px 0 12px' }}><span>{used} A in use</span><span>{free} A free</span></div>
          <div className="card flush"><Table rows={[{ id: 1, c: 'BLR-MG-001', a: '32 A', u: '31 A' }, { id: 2, c: 'BLR-MG-002', a: '63 A', u: '60 A' }]} cols={[{ h: 'Charge point', cell: (r) => r.c }, { h: 'Allocated', cell: (r) => r.a }, { h: 'Using', cell: (r) => r.u }, { h: 'Status', cell: () => <Pill kind="ok">Applied</Pill> }]} /></div>
        </Card>
      </div>
    </div>
  );
}

export function Profiles() {
  const toast = useToast();
  const [apply, setApply] = useState(null);
  const rows = [{ id: 1, n: 'Night cheap rate', p: 'TxDefaultProfile', s: 'Daily: 16 A 06–22, 32 A 22–06', a: '6 charge points' }, { id: 2, n: 'Site cap 100 kW', p: 'ChargingStationMaxProfile', s: 'Absolute 100 kW', a: '3 charge points' }, { id: 3, n: 'Eco mode', p: 'TxProfile', s: 'Relative 7 kW', a: '—' }];
  return (
    <div className="page">
      <PageHeader title="Charging profiles" sub="Reusable smart-charging templates applied to many charge points"><button className="btn p">+ New template</button></PageHeader>
      <Card flush>
        <Table rows={rows} cols={[{ h: 'Template', cell: (r) => <b>{r.n}</b> }, { h: 'Purpose', cell: (r) => r.p }, { h: 'Schedule', cell: (r) => r.s }, { h: 'Applied to', cell: (r) => r.a }, { h: '', r: true, cell: (r) => <button className="btn s" onClick={() => setApply(r)}>Apply…</button> }]} />
      </Card>
      <div className="grid g2" style={{ alignItems: 'start' }}>
        <Card title="Schedule editor · Night cheap rate (A)"><Bars highlightLast={false} data={[['00', 32], ['03', 32], ['06', 16], ['09', 16], ['12', 16], ['15', 16], ['18', 16], ['22', 32]]} /></Card>
        <Card title="How applying works"><p style={{ lineHeight: 1.6, marginTop: 0 }}>Choose targets: all charge points on a site, a hand-picked list, or a tag. The result lists accepted, rejected and offline charge points; offline ones retry when they reconnect.</p></Card>
      </div>
      {apply && (
        <Modal title={`Apply “${apply.n}”`} sub="Sends SetChargingProfile to each target" onClose={() => setApply(null)} onSubmit={() => { setApply(null); toast('Template applied to 6 charge points', 'ok'); }} submitLabel="Apply to 6 charge points">
          <Field label="Targets"><select className="in"><option>All charge points on selected sites</option><option>Pick charge points…</option><option>By tag</option></select></Field>
          <Field label="Sites"><select className="in"><option>MG Road Hub</option><option>Whitefield Tech Park</option></select></Field>
        </Modal>
      )}
    </div>
  );
}
