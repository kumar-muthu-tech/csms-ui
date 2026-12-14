import { useState } from 'react';
import { api, useApi } from '../api.js';
import { demoTokens } from '../demo.js';
import { Card, Field, Modal, PageHeader, Pill, Table, useToast } from '../ui.jsx';

const TYPES = ['ISO14443', 'Central', 'eMAID', 'KeyCode', 'NoAuthorization'];

export function Tokens() {
  const toast = useToast();
  const { data, demo, reload } = useApi('/id-tokens?pageSize=200', demoTokens, (d) => d.items);
  const [adding, setAdding] = useState(false);
  const [f, setF] = useState({ idToken: '', type: 'ISO14443', userId: '', groupIdToken: '' });
  const [q, setQ] = useState('');
  const [check, setCheck] = useState({ idToken: 'RFID-2210', chargePointId: 'BLR-MG-002' });
  const [result, setResult] = useState(null);

  const add = async () => {
    try { await api('/id-tokens', { method: 'POST', body: { ...f, status: 'Accepted' } }); setAdding(false); toast('Token registered', 'ok'); reload(); }
    catch (e) { toast('Could not register: ' + e.message, 'bad'); }
  };
  const dry = async () => {
    try { setResult(await api('/authorize/check', { method: 'POST', body: check })); }
    catch (e) {
      const t = data.find((x) => x.idToken === check.idToken);
      setResult({ status: t?.status || 'Invalid', reason: e.status === 501 ? 'Sample result (check endpoint not implemented yet)' : e.message });
    }
  };
  const rows = data.filter((t) => !q || (t.idToken + (t.userId || '')).toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="page">
      <PageHeader title="ID tokens" sub="RFID cards, app tokens and eMAIDs for Plug & Charge" demo={demo}>
        <button className="btn p" onClick={() => setAdding(true)}>+ Register token</button>
      </PageHeader>
      <input className="in auto" style={{ width: 300 }} aria-label="Search tokens" placeholder="Search token or user" value={q} onChange={(e) => setQ(e.target.value)} />
      <Card flush>
        <Table rows={rows} empty="No tokens registered" cols={[
          { h: 'Token', cell: (t) => <b>{t.idToken}</b> }, { h: 'Type', cell: (t) => t.type }, { h: 'User', cell: (t) => t.userId || '—' }, { h: 'Group', cell: (t) => t.groupIdToken || '—' },
          { h: 'Status', cell: (t) => <Pill kind={t.status === 'Accepted' ? 'ok' : 'bad'}>{t.status}</Pill> }, { h: 'Expires', cell: (t) => t.expiryDate || '—' },
          { h: '', r: true, cell: (t) => <button className={'btn s' + (t.status === 'Accepted' ? ' d' : '')} onClick={() => toast(`${t.status === 'Accepted' ? 'Block' : 'Unblock'} needs PUT /id-tokens/{id} (not built yet)`, 'warn')}>{t.status === 'Accepted' ? 'Block' : 'Unblock'}</button> },
        ]} />
      </Card>

      <div className="grid g2">
        <Card title="Authorization dry run">
          <div className="grid g2"><Field label="Token"><input className="in" value={check.idToken} onChange={(e) => setCheck({ ...check, idToken: e.target.value })} /></Field><Field label="Charge point"><input className="in" value={check.chargePointId} onChange={(e) => setCheck({ ...check, chargePointId: e.target.value })} /></Field></div>
          <button className="btn p" style={{ marginTop: 12 }} onClick={dry}>Check</button>
          {result && <div className={result.status === 'Accepted' ? 'card' : 'banner'} style={{ marginTop: 12 }}><b>{result.status}</b>{result.reason ? ' — ' + result.reason : ''}</div>}
        </Card>
        <Card title="Local authorization list"><p>Tokens stored on a charge point so it can authorize offline. Push a full list or only the changes.</p><div className="row"><button className="btn">Get version</button><button className="btn">Push full</button><button className="btn">Push changes</button></div></Card>
      </div>

      {adding && (
        <Modal title="Register token" onClose={() => setAdding(false)} onSubmit={add} submitLabel="Register">
          <Field label="Token (card UID or app id)"><input className="in" required value={f.idToken} onChange={(e) => setF({ ...f, idToken: e.target.value })} /></Field>
          <Field label="Type"><select className="in" value={f.type} onChange={(e) => setF({ ...f, type: e.target.value })}>{TYPES.map((t) => <option key={t}>{t}</option>)}</select></Field>
          <Field label="User"><input className="in" value={f.userId} onChange={(e) => setF({ ...f, userId: e.target.value })} /></Field>
          <Field label="Group"><input className="in" value={f.groupIdToken} onChange={(e) => setF({ ...f, groupIdToken: e.target.value })} /></Field>
        </Modal>
      )}
    </div>
  );
}

export function Users() {
  const rows = [
    { id: 1, n: 'Kumar G', e: 'kumar@acme.example', r: 'Super admin', o: 'Acme', s: 'Active' },
    { id: 2, n: 'Priya N', e: 'priya@acme.example', r: 'Operator', o: 'Acme', s: 'Active' },
    { id: 3, n: 'Ravi T', e: 'ravi@mall.example', r: 'Org admin', o: 'Mall Ops', s: 'Active' },
    { id: 4, n: 'Support Bot', e: 'support@acme.example', r: 'Support', o: 'Acme', s: 'Disabled' },
  ];
  return (
    <div className="page">
      <PageHeader title="Users & roles" sub="Sign-in through Casdoor SSO" demo><button className="btn p">+ Invite user</button></PageHeader>
      <Card flush><Table rows={rows} cols={[{ h: 'Name', cell: (u) => <b>{u.n}</b> }, { h: 'Email', cell: (u) => u.e }, { h: 'Role', cell: (u) => u.r }, { h: 'Organization', cell: (u) => u.o }, { h: 'Status', cell: (u) => <Pill kind={u.s === 'Active' ? 'ok' : ''}>{u.s}</Pill> }, { h: '', r: true, cell: () => <button className="btn s">Edit</button> }]} /></Card>
      <Card flush title="Roles">
        <Table rows={[{ id: 1, r: 'Super admin', v: 'All orgs', c: 'Yes', t: 'Yes', f: 'Yes', u: 'Yes' }, { id: 2, r: 'Org admin', v: 'Own org', c: 'Yes', t: 'Yes', f: 'Yes', u: 'Own org' }, { id: 3, r: 'Operator', v: 'Own org', c: 'Yes', t: 'View', f: '—', u: '—' }, { id: 4, r: 'Support', v: 'Own org', c: 'Start/stop, unlock', t: 'View', f: '—', u: '—' }, { id: 5, r: 'Viewer', v: 'Own org', c: '—', t: 'View', f: '—', u: '—' }]}
          cols={[{ h: 'Role', cell: (r) => <b>{r.r}</b> }, { h: 'View', cell: (r) => r.v }, { h: 'Remote control', cell: (r) => r.c }, { h: 'Tariffs', cell: (r) => r.t }, { h: 'Firmware & certs', cell: (r) => r.f }, { h: 'Users & org', cell: (r) => r.u }]} />
      </Card>
    </div>
  );
}
