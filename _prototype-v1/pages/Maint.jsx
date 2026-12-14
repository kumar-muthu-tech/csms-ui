import { useState } from 'react';
import { Card, Field, Modal, PageHeader, Pill, Table, useToast } from '../ui.jsx';

export function Firmware() {
  const toast = useToast();
  const [camp, setCamp] = useState(false);
  return (
    <div className="page">
      <PageHeader title="Firmware" sub="Image library and staged roll-outs">
        <button className="btn" onClick={() => toast('File picker opens here')}>Upload firmware</button><button className="btn p" onClick={() => setCamp(true)}>+ New campaign</button>
      </PageHeader>
      <div className="grid g2" style={{ alignItems: 'start' }}>
        <Card flush title="Firmware images">
          <Table rows={[{ id: 1, f: 'delta-dcw-3.1.1.bin', v: 'Delta', ver: '3.1.1', s: true }, { id: 2, f: 'abb-terra-1.9.0.bin', v: 'ABB', ver: '1.9.0', s: true }, { id: 3, f: 'exicom-ac22-2.1.0.bin', v: 'Exicom', ver: '2.1.0', s: false }]}
            cols={[{ h: 'File', cell: (r) => r.f }, { h: 'Vendor', cell: (r) => r.v }, { h: 'Version', cell: (r) => r.ver }, { h: 'Signature', cell: (r) => <Pill kind={r.s ? 'ok' : 'warn'}>{r.s ? 'Signed' : 'Unsigned'}</Pill> }]} />
        </Card>
        <Card title="Campaign · Delta 3.1.1 roll-out">
          <div className="row"><div className="meter"><i style={{ width: '35%' }} /></div><b>2 of 6</b></div>
          <p style={{ lineHeight: 1.7 }}>Batch size 2 · started 13 Dec 02:00<br />Downloaded 2 · Installing 1 · Waiting 3 · Failed 0</p>
          <div className="row"><button className="btn s">Pause</button><button className="btn s d">Cancel</button></div>
        </Card>
      </div>
      {camp && (
        <Modal title="New firmware campaign" sub="Rolls out in batches and stops if a batch fails" onClose={() => setCamp(false)} onSubmit={() => { setCamp(false); toast('Campaign scheduled', 'ok'); }} submitLabel="Schedule campaign">
          <Field label="Firmware image"><select className="in"><option>delta-dcw-3.1.1.bin</option><option>abb-terra-1.9.0.bin</option></select></Field>
          <Field label="Targets"><select className="in"><option>All Delta charge points (3)</option><option>Pick charge points…</option></select></Field>
          <Field label="Batch size"><input className="in" type="number" defaultValue="2" /></Field>
          <Field label="Start"><input className="in" type="datetime-local" defaultValue="2026-12-14T02:00" /></Field>
        </Modal>
      )}
    </div>
  );
}

export function Diagnostics() {
  const toast = useToast();
  return (
    <div className="page">
      <PageHeader title="Diagnostics & logs" sub="Collect logs and device reports from charge points" />
      <Card title="Request diagnostics">
        <div className="row">
          <select className="in auto" aria-label="Charge point"><option>BLR-MG-002</option><option>BLR-MG-001</option></select>
          <select className="in auto" aria-label="Log type"><option>Diagnostics log</option><option>Security log</option></select>
          <input className="in auto" type="date" aria-label="From" /><input className="in auto" type="date" aria-label="To" />
          <button className="btn p" onClick={() => toast('Log requested — waiting for upload from BLR-MG-002', 'info')}>Request log</button>
          <button className="btn" onClick={() => toast('Base report requested (2.x only)', 'info')}>Get base report (2.x)</button>
        </div>
      </Card>
      <Card flush title="Received files">
        <Table rows={[{ id: 1, cp: 'BLR-MG-002', f: 'diag-2026-12-12.zip', s: '1.2 MB', r: '12 Dec' }, { id: 2, cp: 'BLR-IND-021', f: 'security.log', s: '86 KB', r: '10 Dec' }]}
          cols={[{ h: 'Charge point', cell: (r) => r.cp }, { h: 'File', cell: (r) => r.f }, { h: 'Size', cell: (r) => r.s }, { h: 'Received', cell: (r) => r.r }, { h: '', r: true, cell: () => <button className="btn s">Download</button> }]} />
      </Card>
    </div>
  );
}

export function ConfigTemplates() {
  return (
    <div className="page">
      <PageHeader title="Config templates" sub="Settings pushed automatically when a charge point boots, by vendor and model"><button className="btn p">+ New template</button></PageHeader>
      <Card flush>
        <Table rows={[{ id: 1, n: 'ABB Terra defaults', m: 'ABB / Terra AC', v: '1.6', k: 'HeartbeatInterval=300, MeterValueSampleInterval=60' }, { id: 2, n: 'Delta DC 2.0.1', m: 'Delta / DC Wallbox', v: '2.0.1', k: 'OCPPCommCtrlr.HeartbeatInterval=300' }]}
          cols={[{ h: 'Template', cell: (r) => <b>{r.n}</b> }, { h: 'Vendor / model', cell: (r) => r.m }, { h: 'OCPP', cell: (r) => <Pill kind="info">{r.v}</Pill> }, { h: 'Keys', cell: (r) => <span className="mono">{r.k}</span> }, { h: '', r: true, cell: () => <button className="btn s">Edit</button> }]} />
      </Card>
    </div>
  );
}

export function Certificates() {
  const toast = useToast();
  return (
    <div className="page">
      <PageHeader title="Certificates" sub="TLS, charge point client and Plug & Charge (V2G) certificates"><button className="btn p" onClick={() => toast('Upload a CA certificate (PEM)')}>Upload CA</button></PageHeader>
      <Card flush>
        <Table rows={[{ id: 1, t: 'CSMS server certificate', s: 'csms.example.com', e: '01 Mar 2027', ok: true }, { id: 2, t: 'V2G root', s: 'V2G Root CA', e: '01 Jan 2030', ok: true }, { id: 3, t: 'Charge point client', s: 'BLR-MG-002', e: '30 Dec 2026', ok: false }]}
          cols={[{ h: 'Type', cell: (r) => r.t }, { h: 'Subject', cell: (r) => r.s }, { h: 'Expires', cell: (r) => r.e }, { h: 'Status', cell: (r) => r.ok ? <Pill kind="ok">Valid</Pill> : <Pill kind="warn">Expires in 17 days</Pill> }, { h: '', r: true, cell: (r) => !r.ok && <button className="btn s" onClick={() => toast('Certificate renewal triggered', 'ok')}>Renew</button> }]} />
      </Card>
    </div>
  );
}

export function SecurityEvents() {
  return (
    <div className="page">
      <PageHeader title="Security events" sub="SecurityEventNotification messages from charge points" />
      <Card flush>
        <Table rows={[{ id: 1, t: '13 Dec 09:12', c: 'BLR-IND-021', e: 'FailedToAuthenticateAtCsms', d: 'Wrong password ×3', bad: true }, { id: 2, t: '12 Dec 22:40', c: 'BLR-HSR-003', e: 'InvalidFirmwareSignature', d: 'Image 3.1.1', bad: true }, { id: 3, t: '10 Dec 04:02', c: 'BLR-MG-002', e: 'SettingSystemTime', d: 'NTP sync' }]}
          cols={[{ h: 'Time', cell: (r) => r.t }, { h: 'Charge point', cell: (r) => r.c }, { h: 'Event', cell: (r) => <Pill kind={r.bad ? 'bad' : 'info'}>{r.e}</Pill> }, { h: 'Detail', cell: (r) => r.d }]} />
      </Card>
    </div>
  );
}
