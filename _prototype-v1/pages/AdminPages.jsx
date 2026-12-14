import { Card, Field, PageHeader, Pill, SwitchRow, Table, useToast } from '../ui.jsx';

export function Organizations() {
  return (
    <div className="page">
      <PageHeader title="Organizations & sites" sub="Tenant hierarchy: organization → site → charge point"><button className="btn p">+ Add site</button></PageHeader>
      <div className="grid g2" style={{ alignItems: 'start' }}>
        <Card flush title="Organizations" right={<button className="btn s">+ Add</button>}>
          <Table rows={[{ id: 1, n: 'Acme Charging', t: 'CPO' }, { id: 2, n: 'Mall Ops', t: 'Host' }, { id: 3, n: 'Fleet Co', t: 'Fleet' }]} cols={[{ h: 'Name', cell: (r) => r.n }, { h: 'Type', cell: (r) => r.t }, { h: 'Currency', cell: () => 'INR' }]} />
        </Card>
        <Card flush title="Sites">
          <Table rows={[{ id: 1, n: 'MG Road Hub', c: 2 }, { id: 2, n: 'Koramangala Mall', c: 1 }, { id: 3, n: 'Whitefield Tech Park', c: 1 }, { id: 4, n: 'HSR Layout', c: 1 }, { id: 5, n: 'Indiranagar', c: 1 }]} cols={[{ h: 'Site', cell: (r) => r.n }, { h: 'City', cell: () => 'Bengaluru' }, { h: 'Charge points', r: true, cell: (r) => r.c }]} />
        </Card>
      </div>
    </div>
  );
}

export function Integrations() {
  const toast = useToast();
  return (
    <div className="page">
      <PageHeader title="Webhooks & API keys" sub="Connect other systems to CSMS events" />
      <div className="grid g2" style={{ alignItems: 'start' }}>
        <Card flush title="Webhooks" right={<button className="btn s p">+ Webhook</button>}>
          <Table rows={[{ id: 1, u: 'erp.example.com/hook', e: 'transaction.ended' }, { id: 2, u: 'chat.example.com/alerts', e: 'alarm.raised' }]} cols={[{ h: 'URL', cell: (r) => r.u }, { h: 'Events', cell: (r) => r.e }, { h: 'Last', cell: () => <Pill kind="ok">200</Pill> }]} />
        </Card>
        <Card flush title="API keys" right={<button className="btn s p" onClick={() => toast('Key created — the secret is shown once', 'ok')}>+ Key</button>}>
          <Table rows={[{ id: 1, n: 'mobile-app', s: 'read, remote-start', e: '01 Jan 2027' }, { id: 2, n: 'billing', s: 'transactions:read', e: '—' }]} cols={[{ h: 'Name', cell: (r) => r.n }, { h: 'Scopes', cell: (r) => r.s }, { h: 'Expires', cell: (r) => r.e }, { h: '', r: true, cell: () => <button className="btn s d">Revoke</button> }]} />
        </Card>
      </div>
    </div>
  );
}

export function Settings() {
  const toast = useToast();
  return (
    <div className="page">
      <PageHeader title="Settings" sub="Global CSMS behaviour" />
      <Card title="Global settings">
        <div className="grid" style={{ gridTemplateColumns: 'repeat(4,minmax(0,1fr))' }}>
          <Field label="Heartbeat interval (s)"><input className="in" defaultValue="300" /></Field><Field label="Meter sample interval (s)"><input className="in" defaultValue="60" /></Field>
          <Field label="Command timeout (s)"><input className="in" defaultValue="30" /></Field><Field label="Offline threshold (s)"><input className="in" defaultValue="900" /></Field>
        </div>
        <div className="row" style={{ margin: '16px 0', gap: 28 }}>
          <SwitchRow label="Require TLS" /><SwitchRow label="Auto-accept unknown charge points" on={false} />
          <span>Allowed OCPP: <label><input type="checkbox" defaultChecked style={{ width: 'auto' }} /> 1.6</label> <label><input type="checkbox" defaultChecked style={{ width: 'auto' }} /> 2.0.1</label> <label><input type="checkbox" defaultChecked style={{ width: 'auto' }} /> 2.1</label></span>
        </div>
        <div className="grid g3"><Field label="Data retention (days)"><input className="in" defaultValue="730" /></Field><Field label="Default currency"><select className="in"><option>INR</option></select></Field><Field label="Default tariff"><select className="in"><option>Standard AC</option></select></Field></div>
        <div className="row" style={{ justifyContent: 'flex-end', marginTop: 14 }}><button className="btn p" onClick={() => toast('Settings saved', 'ok')}>Save settings</button></div>
      </Card>
    </div>
  );
}
