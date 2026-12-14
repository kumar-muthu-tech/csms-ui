import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, runCommand, useApi } from '../api.js';
import { demoCommands, demoCps } from '../demo.js';
import { Bars, Card, ConnPill, Field, Modal, PageHeader, Pill, StatusPill, Table, useToast, VersionPill } from '../ui.jsx';

const TABS = ['Overview', 'Connectors', 'Commands', 'Configuration', 'Charging profiles', 'Firmware & logs', 'OCPP messages', 'History'];

const COMMANDS = [
  { key: 'remote-start', title: 'Remote start', desc: 'Start a session for a token on an EVSE.', fields: ['evseId', 'idToken'] },
  { key: 'remote-stop', title: 'Remote stop', desc: 'Stop an active session.', fields: ['transactionId'] },
  { key: 'reset', title: 'Reset', desc: 'Soft / hard (1.6), immediate / on idle (2.x).', fields: ['type'] },
  { key: 'unlock-connector', title: 'Unlock connector', desc: 'Release a stuck cable.', fields: ['evseId', 'connectorId'] },
  { key: 'trigger-message', title: 'Trigger message', desc: 'Ask for Boot, Heartbeat, MeterValues or Status.', fields: ['requestedMessage'] },
  { key: 'clear-cache', title: 'Clear cache', desc: 'Clear the authorization cache.', fields: [] },
];

export default function ChargePointDetail() {
  const { id } = useParams();
  const toast = useToast();
  const demoCp = demoCps.find((c) => c.id === id) || demoCps[0];
  const { data: cp, demo } = useApi(`/charge-points/${encodeURIComponent(id)}`, demoCp);
  const cmds = useApi(`/commands?chargePointId=${encodeURIComponent(id)}`, demoCommands, (d) => d);
  const [tab, setTab] = useState('Overview');
  const [dlg, setDlg] = useState(null);
  const [vals, setVals] = useState({});
  const online = cp.connectionStatus === 'online';
  const v16 = cp.ocppVersion === '1.6';

  const open = (c) => { setVals({ evseId: 1, connectorId: 1, idToken: 'RFID-0001', type: v16 ? 'Soft' : 'OnIdle', requestedMessage: 'Heartbeat', transactionId: '' }); setDlg(c); };
  const send = async () => {
    const c = dlg; setDlg(null);
    const body = {};
    for (const f of c.fields) body[f] = ['evseId', 'connectorId'].includes(f) ? +vals[f] : vals[f];
    await runCommand(toast, c.title, `/charge-points/${encodeURIComponent(id)}/commands/${c.key}`, body);
    cmds.reload();
  };
  const disconnect = async () => { try { await api(`/charge-points/${encodeURIComponent(id)}/connection`, { method: 'DELETE' }); toast('Disconnected', 'ok'); } catch (e) { toast(e.message, 'bad'); } };

  return (
    <div className="page">
      <div style={{ fontSize: 13 }}><Link to="/charge-points">Charge points</Link> <span style={{ color: '#5B6478' }}>/ {id}</span></div>
      <PageHeader title={<>{id} <ConnPill s={cp.connectionStatus} /> <VersionPill v={cp.ocppVersion} /></>} sub={`${cp.siteId || 'No site'} · ${[cp.vendor, cp.model].filter(Boolean).join(' ') || 'Unknown model'} · firmware ${cp.firmwareVersion || '—'}`} demo={demo}>
        <button className="btn" disabled={!online} onClick={() => open(COMMANDS[2])}>Reset…</button>
        <button className="btn" disabled={!online} onClick={() => open(COMMANDS[4])}>Trigger message…</button>
        <button className="btn p" disabled={!online} onClick={() => open(COMMANDS[0])}>Remote start</button>
      </PageHeader>
      {!online && <div className="banner">This charge point is offline. Remote commands are disabled until it reconnects.</div>}

      <div className="tabs" role="tablist">{TABS.map((t) => <button key={t} role="tab" aria-selected={tab === t} className={'tab' + (tab === t ? ' on' : '')} onClick={() => setTab(t)}>{t}</button>)}</div>

      {tab === 'Overview' && (
        <>
          <div className="grid g2">
            <Card title="Identity"><dl className="kv"><dt>Charge point ID</dt><dd>{cp.id}</dd><dt>Site</dt><dd>{cp.siteId || '—'}</dd><dt>Vendor · model</dt><dd>{[cp.vendor, cp.model].filter(Boolean).join(' · ') || '—'}</dd><dt>Serial number</dt><dd>{cp.serialNumber || '—'}</dd><dt>Firmware</dt><dd>{cp.firmwareVersion || '—'}</dd><dt>Modem ICCID</dt><dd>{cp.iccid || '—'}</dd></dl></Card>
            <Card title="Connection" right={<><button className="btn s">Rotate password</button><button className="btn s d" disabled={!online} onClick={disconnect}>Disconnect</button></>}>
              <dl className="kv"><dt>Status</dt><dd><ConnPill s={cp.connectionStatus} /></dd><dt>Registration</dt><dd>{cp.registrationStatus || '—'}</dd><dt>Connected since</dt><dd>{cp.connectedAt || '—'}</dd><dt>Last message</dt><dd>{cp.lastMessageAt || '—'}</dd><dt>Last heartbeat</dt><dd>{cp.lastHeartbeatAt || '—'}</dd><dt>Protocol</dt><dd>{cp.ocppVersion ? 'ocpp' + cp.ocppVersion : '—'}</dd></dl>
            </Card>
          </div>
          <Card title="Power over last 24 h (kW)"><Bars data={[['0h', 0], ['2h', 0], ['4h', 2], ['6h', 0], ['8h', 7], ['10h', 22], ['12h', 30], ['14h', 12], ['16h', 40], ['18h', 46], ['20h', 38], ['22h', 10]]} /></Card>
        </>
      )}

      {tab === 'Connectors' && (
        <Card flush>
          <Table rows={(cp.connectors || ['Available']).map((s, i) => ({ id: i + 1, s }))} cols={[
            { h: 'EVSE', cell: (r) => r.id }, { h: 'Status', cell: (r) => <StatusPill s={r.s} /> },
            { h: 'Actions', r: true, cell: (r) => <><button className="btn s" disabled={!online} onClick={() => runCommand(toast, 'Change availability', `/charge-points/${encodeURIComponent(id)}/evses/${r.id}/availability`, { type: 'Inoperative' }, 'PUT')}>Make unavailable</button> <button className="btn s" disabled={!online} onClick={() => runCommand(toast, 'Unlock', `/charge-points/${encodeURIComponent(id)}/commands/unlock-connector`, { evseId: r.id, connectorId: 1 })}>Unlock</button></> },
          ]} />
        </Card>
      )}

      {tab === 'Commands' && (
        <>
          <div className="grid g3">
            {COMMANDS.map((c) => <Card key={c.key}><b>{c.title}</b><div style={{ color: '#5B6478', fontSize: 13, margin: '4px 0 12px' }}>{c.desc}</div><button className="btn" disabled={!online} onClick={() => open(c)}>Run…</button></Card>)}
          </div>
          <Card flush title="Recent commands" right={<button className="btn s" onClick={cmds.reload}>Refresh</button>}>
            <Table rows={[...cmds.data].reverse()} empty="No commands sent yet" cols={[
              { h: 'Time', cell: (c) => (c.createdAt || '').slice(11, 19) }, { h: 'Action', cell: (c) => c.ocppAction },
              { h: 'Status', cell: (c) => <Pill kind={c.status === 'accepted' ? 'ok' : ['rejected', 'failed', 'timeout'].includes(c.status) ? 'bad' : 'info'}>{c.status}</Pill> },
              { h: 'Response', cell: (c) => <span className="mono">{c.response ? JSON.stringify(c.response) : '—'}</span> },
            ]} />
          </Card>
        </>
      )}

      {tab === 'Configuration' && <Card flush title={v16 ? 'Configuration keys (GetConfiguration)' : 'Variables (GetVariables)'} right={<button className="btn s" disabled={!online} onClick={() => runCommand(toast, 'Read configuration', `/charge-points/${encodeURIComponent(id)}/configuration?refresh=true`, undefined, 'GET')}>Refresh from charge point</button>}>
        <Table rows={[{ id: 1, k: 'HeartbeatInterval', v: '300', a: 'Read / write' }, { id: 2, k: 'MeterValueSampleInterval', v: '60', a: 'Read / write' }, { id: 3, k: 'AuthorizationKey', v: '••••••••', a: 'Write only' }, { id: 4, k: 'NumberOfConnectors', v: '2', a: 'Read only' }]} cols={[{ h: 'Key', cell: (r) => r.k }, { h: 'Value', cell: (r) => r.v }, { h: 'Access', cell: (r) => r.a }, { h: '', r: true, cell: (r) => r.a !== 'Read only' && <button className="btn s">Edit</button> }]} />
        <div style={{ padding: 14, fontSize: 12, color: '#5B6478' }}>Sample values — configuration read-back is not wired to the server yet.</div></Card>}

      {tab === 'Charging profiles' && <Card flush title="Installed charging profiles" right={<button className="btn s p">+ Set profile</button>}><Table rows={[{ id: 1, p: 'ChargingStationMaxProfile', s: 0, k: 'Absolute', l: '100 kW' }, { id: 7, p: 'TxDefaultProfile', s: 1, k: 'Recurring · daily', l: '16 A until 22:00, then 32 A' }]} cols={[{ h: 'ID', cell: (r) => r.id }, { h: 'Purpose', cell: (r) => r.p }, { h: 'Stack', cell: (r) => r.s }, { h: 'Kind', cell: (r) => r.k }, { h: 'Limit', cell: (r) => r.l }, { h: '', r: true, cell: () => <button className="btn s d">Clear</button> }]} /></Card>}

      {tab === 'Firmware & logs' && <div className="grid g2"><Card title="Firmware"><p>Installed <b>{cp.firmwareVersion || '—'}</b></p><button className="btn p">Update firmware…</button></Card><Card title="Diagnostics & logs"><p>No log files received yet.</p><button className="btn">Request logs…</button></Card></div>}

      {tab === 'OCPP messages' && <Card title="Raw OCPP frames (sample)"><pre className="log">{`14:12:03  CP → CSMS  [2,"a91","Heartbeat",{}]
14:12:03  CSMS → CP  [3,"a91",{"currentTime":"2026-12-13T14:12:03Z"}]
14:10:02  CSMS → CP  [2,"c27","RemoteStartTransaction",{"idTag":"RFID-8841","connectorId":1}]
14:10:02  CP → CSMS  [3,"c27",{"status":"Accepted"}]`}</pre></Card>}

      {tab === 'History' && <div className="grid g2"><Card title="Status history"><div style={{ lineHeight: 2 }}>Charging · connector 1 · 14:02<br />Preparing · connector 1 · 14:01<br />Available · connector 1 · 12:30</div></Card><Card title="Boot history"><div style={{ lineHeight: 2 }}>PowerUp · Accepted · today 08:12</div></Card></div>}

      {dlg && (
        <Modal title={dlg.title} sub={`${id} · OCPP ${cp.ocppVersion || '?'} → mapped automatically`} onClose={() => setDlg(null)} onSubmit={send} submitLabel="Send command">
          {dlg.fields.includes('evseId') && <Field label={v16 ? 'Connector' : 'EVSE'}><input className="in" type="number" min="1" value={vals.evseId} onChange={(e) => setVals({ ...vals, evseId: e.target.value })} /></Field>}
          {dlg.fields.includes('connectorId') && <Field label="Connector"><input className="in" type="number" min="1" value={vals.connectorId} onChange={(e) => setVals({ ...vals, connectorId: e.target.value })} /></Field>}
          {dlg.fields.includes('idToken') && <Field label="ID token"><input className="in" required value={vals.idToken} onChange={(e) => setVals({ ...vals, idToken: e.target.value })} /></Field>}
          {dlg.fields.includes('transactionId') && <Field label="Transaction ID"><input className="in" required value={vals.transactionId} onChange={(e) => setVals({ ...vals, transactionId: e.target.value })} /></Field>}
          {dlg.fields.includes('type') && <Field label="Reset type"><select className="in" value={vals.type} onChange={(e) => setVals({ ...vals, type: e.target.value })}>{(v16 ? ['Soft', 'Hard'] : ['OnIdle', 'Immediate']).map((t) => <option key={t}>{t}</option>)}</select></Field>}
          {dlg.fields.includes('requestedMessage') && <Field label="Message"><select className="in" value={vals.requestedMessage} onChange={(e) => setVals({ ...vals, requestedMessage: e.target.value })}>{['BootNotification', 'Heartbeat', 'MeterValues', 'StatusNotification'].map((t) => <option key={t}>{t}</option>)}</select></Field>}
          {dlg.fields.length === 0 && <p style={{ fontSize: 14 }}>This command has no options.</p>}
        </Modal>
      )}
    </div>
  );
}
