import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// UI only: any click signs in. Wire to Casdoor (OIDC authorization-code flow) when auth is integrated.
export default function Login() {
  const nav = useNavigate();
  const [err, setErr] = useState(false);
  const go = (e) => { e.preventDefault(); nav('/'); };
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', minHeight: '100vh' }}>
      <div style={{ flex: '1 1 520px', background: '#0B1F24', color: '#CFE3E1', padding: 64, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div className="brand" style={{ fontSize: 18 }}><span className="logo" style={{ width: 32, height: 32 }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13 2 4 14h7l-1 8 9-12h-7z" /></svg></span>CSMS Console</div>
        <div>
          <h1 style={{ margin: 0, fontSize: 40, lineHeight: 1.15, color: '#fff' }}>Every charge point.<br />One console.</h1>
          <p style={{ fontSize: 16, lineHeight: 1.6, maxWidth: 440, marginTop: 16 }}>Monitor, control and bill OCPP 1.6, 2.0.1 and 2.1 charge points from a single place.</p>
        </div>
        <div style={{ fontSize: 13, color: '#8FB0AE' }}>Status: all systems operational · 6 charge points connected</div>
      </div>
      <div style={{ flex: '1 1 520px', background: '#F4F6F9', display: 'grid', placeItems: 'center', padding: 48 }}>
        <form className="card" style={{ width: '100%', maxWidth: 400, padding: 32 }} onSubmit={go}>
          <h2 style={{ margin: 0, fontSize: 24 }}>Sign in</h2>
          <div style={{ color: '#5B6478', marginTop: 4 }}>Use your organization account</div>
          <button type="submit" className="btn p" style={{ width: '100%', height: 44, marginTop: 20 }}>Continue with company SSO</button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '18px 0 2px', color: '#5B6478', fontSize: 12 }}><span style={{ flex: 1, height: 1, background: '#E4E7EE' }} />or<span style={{ flex: 1, height: 1, background: '#E4E7EE' }} /></div>
          <label className="f">Email<input className="in" type="email" placeholder="you@company.com" /></label>
          <label className="f">Password<input className="in" type="password" placeholder="••••••••" /></label>
          <div className="row" style={{ justifyContent: 'space-between', fontSize: 13, marginTop: 12 }}><label><input type="checkbox" style={{ width: 'auto' }} /> Keep me signed in</label><a href="#forgot" onClick={(e) => e.preventDefault()}>Forgot password?</a></div>
          <button type="button" className="btn" style={{ width: '100%', height: 44, marginTop: 18 }} onClick={() => setErr(true)}>Sign in</button>
          {err && <div className="banner" style={{ marginTop: 14, fontSize: 13 }} role="alert">Incorrect email or password. 4 attempts left. <a href="/" onClick={go}>Skip (UI preview)</a></div>}
        </form>
      </div>
    </div>
  );
}
