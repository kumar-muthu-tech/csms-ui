import { useCallback, useEffect, useState } from 'react';

/**
 * UI-only mode (default): no network calls, every page renders its sample data.
 * To integrate the backend later, start the app with VITE_USE_API=true (see .env.example).
 * Each page already reads through useApi(path, sampleData, pick) and sends commands through runCommand(),
 * so connecting a screen means making sure the server returns what `pick` expects.
 */
export const USE_API = import.meta.env.VITE_USE_API === 'true';
const BASE = '/api/v1';

export async function api(path, { method = 'GET', body } = {}) {
  if (!USE_API) throw Object.assign(new Error('Prototype mode: API disabled'), { status: 501 });
  const res = await fetch(BASE + path, {
    method,
    headers: body ? { 'content-type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) throw Object.assign(new Error(data?.message || res.statusText), { status: res.status, data });
  return data;
}

/** Loads `path`; falls back to `fallback` sample data when the API is off, down or the endpoint is not built yet. */
export function useApi(path, fallback, pick = (d) => d) {
  const [state, setState] = useState({ data: fallback, demo: false, loading: USE_API, error: null });
  const load = useCallback(async () => {
    if (!USE_API) return;
    try {
      const d = await api(path);
      setState({ data: pick(d), demo: false, loading: false, error: null });
    } catch (e) {
      setState({ data: fallback, demo: true, loading: false, error: e.status === 501 ? null : e.message });
    }
  }, [path]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [load]);
  return { ...state, reload: load };
}

const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));

/** Sends a remote command and shows its lifecycle: queued → sent → accepted/rejected/timeout. */
export async function runCommand(toast, label, path, body, method = 'POST') {
  if (!USE_API) {
    toast(`${label} queued`, 'info');
    await wait(500); toast(`${label} sent to charge point…`, 'info');
    await wait(900); toast(`${label}: accepted · 1.2 s`, 'ok');
    return { status: 'accepted' };
  }
  try {
    const r = await api(path, { method, body: method === 'GET' ? undefined : (body ?? {}) });
    if (!r?.commandId) { toast(`${label}: ${r?.message || 'done'}`, 'ok'); return r; }
    toast(`${label} sent…`, 'info');
    for (let i = 0; i < 12; i++) {
      await wait(700);
      const c = await api(`/commands/${r.commandId}`);
      if (['accepted', 'rejected', 'failed', 'timeout', 'cancelled'].includes(c.status)) {
        toast(`${label}: ${c.status}${c.response?.status ? ' (' + c.response.status + ')' : ''}${c.response?.error ? ' – ' + c.response.error : ''}`, c.status === 'accepted' ? 'ok' : 'bad');
        return c;
      }
    }
    toast(`${label}: still waiting for the charge point`, 'warn');
  } catch (e) {
    toast(`${label} failed: ${e.message}`, 'bad');
  }
}
