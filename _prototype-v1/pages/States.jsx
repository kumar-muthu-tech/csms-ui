import { useState } from 'react';
import { Card, EmptyState, ErrorState, Field, Modal, PageHeader, Skeleton, useToast } from '../ui.jsx';

// Showcase of the shared dialogs and states, so the whole team sees them in one place.
export default function States() {
  const toast = useToast();
  const [dlg, setDlg] = useState(null);
  return (
    <div className="page">
      <PageHeader title="Dialogs & states" sub="Shared patterns used across the console" />
      <div className="grid g3" style={{ alignItems: 'start' }}>
        <Card title="Dialogs">
          <div className="row"><button className="btn" onClick={() => setDlg('start')}>Remote start</button><button className="btn d" onClick={() => setDlg('reset')}>Reset 2 charge points</button></div>
        </Card>
        <Card title="Command toasts">
          <div className="row">
            <button className="btn s" onClick={() => toast('Reset queued · BLR-MG-002', 'info')}>Queued</button>
            <button className="btn s" onClick={() => toast('Accepted · 1.2 s', 'ok')}>Accepted</button>
            <button className="btn s" onClick={() => toast('Rejected: NotSupported · BLR-KOR-014', 'bad')}>Rejected</button>
            <button className="btn s" onClick={() => toast('Timed out · no answer in 30 s', 'warn')}>Timeout</button>
          </div>
        </Card>
        <Card title="Offline banner"><div style={{ background: '#FEF3C7', border: '1px solid #F5D98B', borderRadius: 10, padding: '12px 14px', lineHeight: 1.5 }}><b style={{ color: '#92400E' }}>BLR-HSR-003 has been offline for 42 minutes.</b> Remote commands are disabled. Last seen 14:02.</div></Card>
      </div>
      <div className="grid g3" style={{ alignItems: 'start' }}>
        <Card title="Empty state"><EmptyState title="No charge points yet" text="Add one manually or import a CSV." action={<button className="btn p">+ Add charge point</button>} /></Card>
        <Card title="Loading"><Skeleton /></Card>
        <Card title="Error"><ErrorState title="Could not load charge points" text="The CSMS API did not respond (503). Live updates resume automatically." onRetry={() => toast('Retrying…', 'info')} /></Card>
      </div>
      <Card title="Version-limited control">
        <div className="row"><button className="btn" disabled title="BLR-KOR-014 uses OCPP 1.6, which has no display messages.">Set display message</button><span className="pill">2.x only</span></div>
      </Card>

      {dlg === 'start' && (
        <Modal title="Remote start" sub="BLR-MG-002 · OCPP 2.0.1 → RequestStartTransaction" onClose={() => setDlg(null)} onSubmit={() => { setDlg(null); toast('Remote start queued', 'info'); }} submitLabel="Send command">
          <Field label="EVSE"><select className="in"><option>1 · Available</option><option disabled>2 · Charging</option></select></Field>
          <Field label="ID token"><input className="in" defaultValue="RFID-0001" /></Field>
          <Field label="Charging profile (optional)"><select className="in"><option>None</option><option>Eco mode · 7 kW</option></select></Field>
        </Modal>
      )}
      {dlg === 'reset' && <ResetDialog onClose={() => setDlg(null)} onDone={() => { setDlg(null); toast('Reset queued for 2 charge points', 'info'); }} />}
    </div>
  );
}

function ResetDialog({ onClose, onDone }) {
  const [txt, setTxt] = useState('');
  return (
    <Modal title="Reset 2 charge points?" onClose={onClose} onSubmit={() => txt === 'RESET' && onDone()} submitLabel="Reset charge points" danger>
      <p style={{ fontSize: 14, color: '#5B6478', lineHeight: 1.5 }}>BLR-MG-001 and BLR-MG-002 have <b style={{ color: '#1C2230' }}>3 active sessions</b>. A hard reset will interrupt them.</p>
      <Field label="Type"><select className="in"><option>Soft / on idle (wait for sessions to end)</option><option>Hard / immediate</option></select></Field>
      <Field label="Type RESET to confirm"><input className="in" value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="RESET" /></Field>
    </Modal>
  );
}
