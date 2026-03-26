import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000';
const STORAGE_USER = 'invo_admin_dashboard_user';
const STORAGE_PASS = 'invo_admin_dashboard_password';

function basicAuthHeader(username, password) {
  const raw = `${username}:${password}`;
  const bytes = new TextEncoder().encode(raw);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `Basic ${btoa(binary)}`;
}

function readStoredAuth() {
  try {
    const u = sessionStorage.getItem(STORAGE_USER);
    const p = sessionStorage.getItem(STORAGE_PASS);
    if (u && p) return { username: u, password: p };
  } catch {
    /* ignore */
  }
  return null;
}

function writeStoredAuth(username, password) {
  try {
    sessionStorage.setItem(STORAGE_USER, username);
    sessionStorage.setItem(STORAGE_PASS, password);
  } catch {
    /* ignore */
  }
}

function clearStoredAuth() {
  try {
    sessionStorage.removeItem(STORAGE_USER);
    sessionStorage.removeItem(STORAGE_PASS);
  } catch {
    /* ignore */
  }
}

function formatDurationSeconds(sec) {
  if (sec == null || Number.isNaN(sec)) return '—';
  if (sec < 60) return `${Math.round(sec)}s`;
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return `${m}m ${s}s`;
}

function buildDayRange(fromIso, toIso) {
  const days = [];
  const start = new Date(fromIso);
  const end = new Date(toIso);
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

function ActivityHeatmap({ heatmap, from, to }) {
  const map = useMemo(() => {
    const m = {};
    (heatmap || []).forEach((h) => {
      m[h.date] = h.count;
    });
    return m;
  }, [heatmap]);

  const days = useMemo(() => buildDayRange(from, to), [from, to]);
  const max = useMemo(() => Math.max(1, ...days.map((d) => map[d] || 0)), [days, map]);

  return (
    <div className="overflow-x-auto pb-2">
      <div className="flex flex-wrap gap-0.5 min-w-max">
        {days.map((d) => {
          const c = map[d] || 0;
          const intensity = c / max;
          const bg =
            c === 0
              ? 'bg-zinc-800'
              : intensity < 0.25
                ? 'bg-emerald-900'
                : intensity < 0.5
                  ? 'bg-emerald-700'
                  : intensity < 0.75
                    ? 'bg-emerald-500'
                    : 'bg-emerald-300';
          return (
            <div
              key={d}
              title={`${d}: ${c} events`}
              className={`w-3 h-3 rounded-sm ${bg}`}
            />
          );
        })}
      </div>
      <p className="text-xs text-zinc-500 mt-2">One square per day (all event types). Darker = more activity.</p>
    </div>
  );
}

export default function AdminDashboard() {
  // Same route on every host, e.g. https://involab.co/admin in production, http://localhost:3000/admin locally
  const adminPageUrl = `${window.location.origin}/admin`;

  const [booting, setBooting] = useState(true);
  const [showLoginModal, setShowLoginModal] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [auth, setAuth] = useState(null);

  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState('');

  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState(null);

  const skipDaysEffectOnce = useRef(true);

  const loadSummary = useCallback(async (cred) => {
    if (!cred) {
      return { ok: false, message: 'Missing credentials.' };
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE}/api/admin/analytics/summary?days=${days}`, {
        headers: {
          Accept: 'application/json',
          Authorization: basicAuthHeader(cred.username, cred.password),
          'X-Admin-User': cred.username,
          'X-Admin-Password': cred.password,
        },
      });
      if (res.status === 401) {
        setData(null);
        const msg = 'Invalid username or password.';
        setError(msg);
        return { ok: false, message: msg };
      }
      if (res.status === 503) {
        setData(null);
        const msg =
          'API is not configured: set ADMIN_DASHBOARD_USER and ADMIN_DASHBOARD_PASSWORD in php-backend/.env (then restart the server).';
        setError(msg);
        return { ok: false, message: msg };
      }
      if (!res.ok) {
        setData(null);
        const msg = `Request failed (${res.status}).`;
        setError(msg);
        return { ok: false, message: msg };
      }
      setData(await res.json());
      setError('');
      return { ok: true };
    } catch (e) {
      const msg = e.message || 'Network error';
      setData(null);
      setError(msg);
      return { ok: false, message: msg };
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    const stored = readStoredAuth();
    if (!stored) {
      setBooting(false);
      return;
    }
    (async () => {
      const result = await loadSummary(stored);
      setBooting(false);
      if (result.ok) {
        setAuth(stored);
        setAuthenticated(true);
        setShowLoginModal(false);
      } else {
        clearStoredAuth();
      }
    })();
  }, []);

  useEffect(() => {
    if (!authenticated || !auth || booting) return;
    if (skipDaysEffectOnce.current) {
      skipDaysEffectOnce.current = false;
      return;
    }
    loadSummary(auth);
  }, [days, authenticated, auth, booting, loadSummary]);

  const handleModalLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    const cred = { username: loginUser.trim(), password: loginPass };
    if (!cred.username) {
      setLoginError('Enter username.');
      return;
    }
    const result = await loadSummary(cred);
    if (!result.ok) {
      setLoginError(result.message || 'Sign-in failed.');
      return;
    }
    writeStoredAuth(cred.username, cred.password);
    setAuth(cred);
    setAuthenticated(true);
    setShowLoginModal(false);
    skipDaysEffectOnce.current = true;
    setLoginPass('');
  };

  const handleLogout = () => {
    clearStoredAuth();
    setAuth(null);
    setAuthenticated(false);
    setData(null);
    setShowLoginModal(true);
    setError('');
    skipDaysEffectOnce.current = true;
  };

  const handleRefresh = () => {
    if (auth) loadSummary(auth);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6 md:p-10 relative">
      {showLoginModal ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-login-title"
        >
          <div className="w-full max-w-md rounded-xl border border-zinc-700 bg-zinc-900 p-6 shadow-xl">
            <h2 id="admin-login-title" className="text-lg font-semibold text-white">
              Admin sign in
            </h2>
            <p className="text-sm text-zinc-400 mt-1 mb-5">
              Enter the credentials configured on the API (<code className="text-emerald-400">ADMIN_DASHBOARD_USER</code> /{' '}
              <code className="text-emerald-400">ADMIN_DASHBOARD_PASSWORD</code>).
            </p>
            <form onSubmit={handleModalLogin} className="space-y-4">
              <label className="block space-y-1">
                <span className="text-xs text-zinc-500 uppercase tracking-wide">Username</span>
                <input
                  type="text"
                  autoComplete="username"
                  value={loginUser}
                  onChange={(ev) => setLoginUser(ev.target.value)}
                  className="w-full rounded-lg bg-zinc-950 border border-zinc-600 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs text-zinc-500 uppercase tracking-wide">Password</span>
                <input
                  type="password"
                  autoComplete="current-password"
                  value={loginPass}
                  onChange={(ev) => setLoginPass(ev.target.value)}
                  className="w-full rounded-lg bg-zinc-950 border border-zinc-600 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </label>
              {(loginError || error) ? (
                <p className="text-sm text-red-400">{loginError || error}</p>
              ) : null}
              <button
                type="submit"
                disabled={loading || booting}
                className="w-full rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 py-2.5 text-sm font-medium"
              >
                {loading || booting ? 'Signing in…' : 'View stats'}
              </button>
            </form>
          </div>
        </div>
      ) : null}

      <div className="max-w-6xl mx-auto space-y-8">
        <header className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight">Usage analytics</h1>
            <p className="text-sm text-zinc-400">
              Private dashboard. Bookmark <code className="text-emerald-400 break-all">{adminPageUrl}</code> — not linked from the invoice tool.
            </p>
          </div>
          {!showLoginModal && authenticated ? (
            <button
              type="button"
              onClick={handleLogout}
              className="self-start rounded-lg border border-zinc-600 px-3 py-1.5 text-sm text-zinc-300 hover:bg-zinc-800"
            >
              Log out
            </button>
          ) : null}
        </header>

        {!showLoginModal && authenticated ? (
          <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 space-y-4">
            <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
              <label className="block space-y-1 w-full sm:w-40">
                <span className="text-xs text-zinc-500 uppercase tracking-wide">Range</span>
                <select
                  value={days}
                  onChange={(e) => setDays(Number(e.target.value))}
                  className="w-full rounded-lg bg-zinc-950 border border-zinc-700 px-3 py-2 text-sm"
                >
                  {[7, 14, 30, 60, 90, 180, 365].map((d) => (
                    <option key={d} value={d}>
                      {d} days
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                onClick={handleRefresh}
                disabled={loading}
                className="rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 px-4 py-2 text-sm font-medium"
              >
                {loading ? 'Loading…' : 'Refresh'}
              </button>
            </div>
            {error ? <p className="text-sm text-red-400">{error}</p> : null}
          </section>
        ) : null}

        {data && !showLoginModal ? (
          <>
            <section className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {[
                ['Page views', data.page_views],
                ['PDF success', data.pdf_success],
                ['PDF failed', data.pdf_failure],
                ['PDF attempts', data.pdf_attempt],
                ['Unique visitors', data.unique_visitors],
                ['Median time to PDF', formatDurationSeconds(data.median_seconds_to_pdf_success)],
              ].map(([label, val]) => (
                <div key={label} className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4">
                  <p className="text-xs text-zinc-500 uppercase tracking-wide">{label}</p>
                  <p className="text-2xl font-semibold mt-1 tabular-nums">{val ?? '—'}</p>
                </div>
              ))}
            </section>

            <section className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-6 space-y-4">
              <h2 className="text-lg font-medium">Activity heatmap</h2>
              <ActivityHeatmap heatmap={data.heatmap} from={data.from} to={data.to} />
            </section>

            <section className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-6 space-y-4">
              <h2 className="text-lg font-medium">Time on tool (heartbeat, top visitors)</h2>
              <p className="text-sm text-zinc-500">
                Estimated from periodic heartbeats while the tab is visible (not exact wall-clock).
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-zinc-500 border-b border-zinc-800">
                      <th className="py-2 pr-4">Visitor</th>
                      <th className="py-2">Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data.time_per_visitor_seconds || []).length === 0 ? (
                      <tr>
                        <td colSpan={2} className="py-4 text-zinc-500">
                          No heartbeat data in this range.
                        </td>
                      </tr>
                    ) : (
                      data.time_per_visitor_seconds.map((row) => (
                        <tr key={row.visitor_id} className="border-b border-zinc-800/80">
                          <td className="py-2 pr-4 font-mono text-xs text-zinc-400">
                            {row.visitor_id.slice(0, 8)}…
                          </td>
                          <td className="py-2 tabular-nums">{formatDurationSeconds(row.seconds)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        ) : null}
      </div>
    </div>
  );
}
