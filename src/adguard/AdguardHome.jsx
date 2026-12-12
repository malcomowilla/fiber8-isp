import { useState, useEffect, useCallback } from 'react';
import ReactApexChart from 'react-apexcharts';
import toast, { Toaster } from 'react-hot-toast';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import RefreshIcon from '@mui/icons-material/Refresh';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';

const subdomain = window.location.hostname.split('.')[0];

const call = async (path, opts = {}) => {
  const res = await fetch(`/api/adguard${path}`, {
    method: opts.method || 'GET',
    headers: { 'Content-Type': 'application/json', 'X-Subdomain': subdomain },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
};

const card = 'rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-5';
const input = 'w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white px-3 py-2 text-sm';
const btn = 'inline-flex items-center gap-2 text-sm font-medium px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-60';
const label = 'block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1';
const muted = 'text-sm text-slate-600 dark:text-slate-400';

const SERVICES = ['facebook', 'instagram', 'tiktok', 'youtube', 'netflix', 'twitter', 'snapchat', 'whatsapp', 'telegram', 'discord', 'steam', 'roblox'];

const isDark = () => document.documentElement.classList.contains('dark');
const pairs = (arr) => (arr || []).map((o) => Object.entries(o)[0]).filter(Boolean);

function CopyBlock({ text }) {
  return (
    <div className="relative">
      <button className={`${btn} absolute right-2 top-2`} onClick={() => { navigator.clipboard.writeText(text); toast.success('Copied'); }}>
        <ContentCopyIcon fontSize="small" /> Copy
      </button>
      <pre className="rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs p-4 pt-12 overflow-x-auto whitespace-pre-wrap">{text}</pre>
    </div>
  );
}

function Row({ k, v }) {
  if (v === undefined || v === null || v === '') return null;
  return (
    <div className="flex justify-between gap-4 py-1 text-sm border-t border-slate-200 dark:border-slate-700 first:border-t-0">
      <span className={muted}>{k}</span>
      <span className="text-slate-900 dark:text-white text-right break-all">{String(v)}</span>
    </div>
  );
}

// ───────────────────────── Setup ─────────────────────────
function SetupTab({ s, setS }) {
  const initial = (x) => ({
    container_ip: x.container_ip || '', container_web_port: x.container_web_port || 80,
    container_name: x.container_name || 'AdGuardHome', access_mode: x.access_mode || 'nat',
    web_port: x.web_port || 8082, username: x.username || '', password: '',
  });
  const [f, setF] = useState(initial(s));
  const [det, setDet] = useState(null);
  const [scripts, setScripts] = useState(null);
  const [items, setItems] = useState(null);
  const [busy, setBusy] = useState('');
  const [disk, setDisk] = useState(s.disk || 'usb1');
  const [cidr, setCidr] = useState(s.hotspot_cidr || '');
  const [wiz, setWiz] = useState({ username: 'admin', password: '' });

  const act = async (key, fn, okMsg) => {
    setBusy(key);
    try { const r = await fn(); if (okMsg) toast.success(okMsg); return r; }
    catch (e) { toast.error(e.message, { duration: 8000 }); }
    finally { setBusy(''); }
  };
  const ch = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const detect = async () => {
    const d = await act('detect', () => call('/detect', { method: 'POST' }));
    if (!d) return;
    setDet(d);
    if (d.settings) { setS(d.settings); setF((p) => ({ ...p, ...initial(d.settings), username: p.username, password: p.password })); }
  };

  const connect = async () => {
    const d = await act('connect', () => call('/connect', { method: 'POST', body: f }));
    if (d) { setS(d); setF((p) => ({ ...p, password: '' })); toast.success(`Connected to AdGuard v${d.adguard_version || ''}`); }
  };

  const saveExtra = () => act('extra', async () => setS(await call('/settings', { method: 'PATCH', body: { disk, hotspot_cidr: cidr } })), 'Saved');

  return (
    <div className="space-y-4">
      <div className={card}>
        <h3 className="font-semibold text-slate-900 dark:text-white mb-1">1 · Find your AdGuard container</h3>
        <p className={`${muted} mb-3`}>Already built the container by hand? This reads it from the router (name, interface, IP, web port) so nothing has to be retyped.</p>
        <button className={btn} disabled={busy === 'detect'} onClick={detect}>
          <SearchIcon fontSize="small" /> {busy === 'detect' ? 'Reading router...' : 'Detect container on this router'}
        </button>
        {det && !det.found && <p className="text-sm text-slate-800 dark:text-slate-200 mt-3">{det.message}</p>}
        {det && det.found && (
          <div className="mt-3 rounded-lg bg-slate-100 dark:bg-slate-800 p-3">
            <Row k="Name" v={det.container.name} />
            <Row k="Status" v={det.container.status} />
            <Row k="Image" v={det.container.image} />
            <Row k="Interface" v={det.container.interface} />
            <Row k="IP address" v={det.container.ip} />
            <Row k="Gateway" v={det.container.gateway} />
            <Row k="Root dir" v={det.container.root_dir} />
            <Row k="Mounts" v={det.container.mounts} />
            <Row k="Open web ports" v={det.open_ports.length ? det.open_ports.join(', ') : 'none answered'} />
            {det.setup_mode && <p className="text-sm text-slate-800 dark:text-slate-200 mt-2">This AdGuard has not been set up yet. Use "Finish first-time setup" below.</p>}
            {!det.setup_mode && det.open_ports.length === 0 && <p className="text-sm text-slate-800 dark:text-slate-200 mt-2">No web port answered. Make sure the container is running (Health tab), or type the port below.</p>}
          </div>
        )}
      </div>

      <div className={card}>
        <h3 className="font-semibold text-slate-900 dark:text-white mb-1">2 · Connect</h3>
        <p className={`${muted} mb-3`}>Use the username and password you log in to AdGuard Home with. Saving applies the router rules and tests the login.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div><label className={label}>AdGuard IP (container address)</label><input className={input} value={f.container_ip} onChange={ch('container_ip')} placeholder="192.168.6.3" /></div>
          <div><label className={label}>AdGuard web port inside the container</label><input className={input} value={f.container_web_port} onChange={ch('container_web_port')} placeholder="80" /></div>
          <div><label className={label}>Container name</label><input className={input} value={f.container_name} onChange={ch('container_name')} /></div>
          <div>
            <label className={label}>How the platform reaches AdGuard</label>
            <select className={input} value={f.access_mode} onChange={ch('access_mode')}>
              <option value="nat">Through the router (recommended)</option>
              <option value="direct">Directly to the container IP</option>
            </select>
          </div>
          {f.access_mode === 'nat' && (
            <div><label className={label}>Router port used for AdGuard (any free port)</label><input className={input} value={f.web_port} onChange={ch('web_port')} /></div>
          )}
          <div><label className={label}>AdGuard username</label><input className={input} value={f.username} onChange={ch('username')} autoComplete="off" /></div>
          <div><label className={label}>AdGuard password</label><input type="password" className={input} value={f.password} onChange={ch('password')} placeholder={s.has_credentials ? 'Saved. Leave blank to keep' : ''} autoComplete="new-password" /></div>
        </div>
        <button className={`${btn} mt-3`} disabled={busy === 'connect'} onClick={connect}>{busy === 'connect' ? 'Connecting...' : 'Save and connect'}</button>
      </div>

      <div className={card}>
        <h3 className="font-semibold text-slate-900 dark:text-white mb-3">3 · SecureNet options</h3>
        <label className={label}>Hotspot network (CIDR) used by SecureNet hotspot users</label>
        <input className={input} value={cidr} onChange={(e) => setCidr(e.target.value)} placeholder="10.5.0.0/16" />
        <button className={`${btn} mt-3`} disabled={busy === 'extra'} onClick={saveExtra}>Save</button>
      </div>

      <div className={card}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-slate-900 dark:text-white">Checks</h3>
          <button className={btn} disabled={busy === 'diag'} onClick={async () => setItems((await act('diag', () => call('/diagnose')))?.items || null)}>
            <RefreshIcon fontSize="small" /> {busy === 'diag' ? 'Checking...' : 'Run checks'}
          </button>
        </div>
        {items && items.map((i) => (
          <div key={i.key} className="py-2 border-t border-slate-200 dark:border-slate-700 first:border-t-0">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-900 dark:text-white">
              {i.ok ? <CheckCircleOutlineIcon fontSize="small" /> : <ErrorOutlineIcon fontSize="small" />} {i.title}
            </div>
            {!i.ok && <pre className="mt-2 text-xs whitespace-pre-wrap rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 p-3">{i.fix}</pre>}
          </div>
        ))}
        <button className={`${btn} mt-3`} disabled={busy === 'rules'} onClick={() => act('rules', () => call('/apply_rules', { method: 'POST' }), 'Router rules applied')}>
          {busy === 'rules' ? 'Applying...' : 'Apply router rules again'}
        </button>
      </div>

      <details className={card}>
        <summary className="cursor-pointer font-semibold text-slate-900 dark:text-white">Fresh install (no container yet)</summary>
        <div className="space-y-4 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div><label className={label}>USB disk name (see /disk print)</label><input className={input} value={disk} onChange={(e) => setDisk(e.target.value)} /></div>
          </div>
          <button className={btn} disabled={busy === 'scripts'} onClick={async () => {
            await act('scripts', async () => { await call('/settings', { method: 'PATCH', body: { disk } }); setScripts(await call('/scripts')); });
          }}>Show scripts</button>
          {scripts && (
            <>
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white mb-1">A · Enable container mode</p>
                <p className={`${muted} mb-2`}>RouterOS will say you must confirm within 5 minutes. Press the router's <strong>reset button briefly</strong> (or unplug power for 5 seconds). A software reboot does not work. Do <strong>not</strong> hold reset for 5+ seconds, that factory-resets the router.</p>
                <CopyBlock text={scripts.device_mode} />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white mb-1">B · Install AdGuard Home</p>
                <CopyBlock text={scripts.install} />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white mb-1">C · Then click Detect above, and finish the first-time wizard here</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div><label className={label}>New AdGuard username</label><input className={input} value={wiz.username} onChange={(e) => setWiz({ ...wiz, username: e.target.value })} /></div>
                  <div><label className={label}>New password (8+ characters)</label><input type="password" className={input} value={wiz.password} onChange={(e) => setWiz({ ...wiz, password: e.target.value })} /></div>
                </div>
                <button className={`${btn} mt-3`} disabled={busy === 'wiz'} onClick={async () => {
                  const d = await act('wiz', async () => { await call('/apply_rules', { method: 'POST' }); return call('/configure', { method: 'POST', body: wiz }); }, 'AdGuard configured');
                  if (d) setS(d);
                }}>Finish first-time setup</button>
              </div>
            </>
          )}
        </div>
      </details>

      <details className={card}>
        <summary className="cursor-pointer font-semibold text-slate-900 dark:text-white">Already set it up by hand? Commands to inspect it</summary>
        <div className="mt-4">
          <button className={btn} onClick={async () => setScripts(await call('/scripts'))}>Show commands</button>
          {scripts && <div className="mt-3"><CopyBlock text={scripts.inspect} /></div>}
        </div>
      </details>
    </div>
  );
}

// ───────────────────────── Dashboard ─────────────────────────
function Stat({ title, value, sub }) {
  return (
    <div className={card}>
      <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">{title}</p>
      <p className="text-3xl font-bold text-slate-900 dark:text-white tabular-nums mt-1">{value}</p>
      {sub && <p className={`${muted} mt-1`}>{sub}</p>}
    </div>
  );
}

function TopList({ title, data }) {
  const max = Math.max(1, ...data.map((d) => d[1]));
  return (
    <div className={card}>
      <h3 className="font-semibold text-slate-900 dark:text-white mb-3">{title}</h3>
      {data.length === 0 && <p className={muted}>No data yet</p>}
      {data.slice(0, 10).map(([k, v]) => (
        <div key={k} className="mb-2">
          <div className="flex justify-between text-sm text-slate-800 dark:text-slate-200">
            <span className="truncate pr-2">{k}</span><span className="tabular-nums">{v}</span>
          </div>
          <div className="h-1.5 rounded bg-slate-200 dark:bg-slate-700"><div className="h-1.5 rounded bg-slate-700 dark:bg-slate-300" style={{ width: `${(v / max) * 100}%` }} /></div>
        </div>
      ))}
    </div>
  );
}

function DashboardTab({ goSetup }) {
  const [st, setSt] = useState(null);
  const [err, setErr] = useState('');
  const load = useCallback(async () => {
    try { setSt(await call('/stats')); setErr(''); } catch (e) { setErr(e.message); }
  }, []);
  useEffect(() => { load(); const i = setInterval(load, 10000); return () => clearInterval(i); }, [load]);

  if (err) return (
    <div className={card}>
      <p className="text-sm text-slate-800 dark:text-slate-200">{err}</p>
      <button className={`${btn} mt-3`} onClick={goSetup}>Open Setup</button>
    </div>
  );
  if (!st) return <p className={muted}>Loading...</p>;

  const total = st.num_dns_queries || 0;
  const blocked = st.num_blocked_filtering || 0;
  const pct = total ? ((blocked / total) * 100).toFixed(1) : '0.0';
  const dark = isDark();
  const axis = dark ? '#cbd5e1' : '#475569';
  const labels = (st.dns_queries || []).map((_, i, a) => `${a.length - i}h ago`);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat title="DNS queries" value={total.toLocaleString()} sub="last 24 hours" />
        <Stat title="Blocked by filters" value={blocked.toLocaleString()} sub={`${pct}% of queries`} />
        <Stat title="Blocked malware / phishing" value={(st.num_replaced_safebrowsing || 0).toLocaleString()} />
        <Stat title="Average processing time" value={`${((st.avg_processing_time || 0) * 1000).toFixed(1)} ms`} />
        <Stat title="Safe Search enforced" value={(st.num_replaced_safesearch || 0).toLocaleString()} />
        <Stat title="Blocked adult sites" value={(st.num_replaced_parental || 0).toLocaleString()} />
      </div>
      <div className={card}>
        <h3 className="font-semibold text-slate-900 dark:text-white mb-2">Queries over time</h3>
        <ReactApexChart type="area" height={260}
          series={[{ name: 'All queries', data: st.dns_queries || [] }, { name: 'Blocked', data: st.blocked_filtering || [] }]}
          options={{
            chart: { toolbar: { show: false }, background: 'transparent', foreColor: axis },
            stroke: { curve: 'smooth', width: 2 }, dataLabels: { enabled: false },
            xaxis: { categories: labels, labels: { show: false } },
            theme: { mode: dark ? 'dark' : 'light' }, legend: { position: 'top' },
          }} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <TopList title="Top clients" data={pairs(st.top_clients)} />
        <TopList title="Top queried domains" data={pairs(st.top_queried_domains)} />
        <TopList title="Top blocked domains" data={pairs(st.top_blocked_domains)} />
      </div>
    </div>
  );
}

// ───────────────────────── Clients ─────────────────────────
const emptyClient = { name: '', identifier: '', kind: 'pppoe', safe_search: true, safe_browsing: true, parental: false, enforced: true, blocked_services: [] };

function ClientsTab() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => { try { setList(await call('/clients')); } catch (e) { toast.error(e.message); } }, []);
  useEffect(() => { load(); }, [load]);

  const save = async () => {
    setSaving(true);
    try {
      if (form.id) await call(`/clients/${form.id}`, { method: 'PATCH', body: form });
      else await call('/clients', { method: 'POST', body: form });
      toast.success('Client saved and enforced on router');
      setForm(null); load();
    } catch (e) { toast.error(e.message, { duration: 8000 }); } finally { setSaving(false); }
  };
  const remove = async (c) => {
    if (!window.confirm(`Remove ${c.name}? Their DNS will stop being forced to AdGuard.`)) return;
    try { await call(`/clients/${c.id}`, { method: 'DELETE' }); load(); } catch (e) { toast.error(e.message); }
  };
  const tog = (k) => (e) => setForm({ ...form, [k]: e.target.checked });
  const toggleService = (sv) => setForm({ ...form, blocked_services: form.blocked_services.includes(sv) ? form.blocked_services.filter((x) => x !== sv) : [...form.blocked_services, sv] });

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button className={btn} onClick={() => setForm({ ...emptyClient })}><AddIcon fontSize="small" /> Add client</button>
      </div>
      <div className={`${card} overflow-x-auto`}>
        <table className="w-full text-sm text-slate-800 dark:text-slate-200">
          <thead><tr className="text-left text-slate-600 dark:text-slate-400">
            <th className="py-2 pr-3">Name</th><th className="pr-3">IP / CIDR</th><th className="pr-3">Type</th><th className="pr-3">Protection</th><th className="pr-3">Forced</th><th></th>
          </tr></thead>
          <tbody>
            {list.length === 0 && <tr><td colSpan="6" className="py-4">No clients yet</td></tr>}
            {list.map((c) => (
              <tr key={c.id} className="border-t border-slate-200 dark:border-slate-700">
                <td className="py-2 pr-3 font-medium">{c.name}</td>
                <td className="pr-3 tabular-nums">{c.identifier}</td>
                <td className="pr-3">{c.kind}</td>
                <td className="pr-3">
                  {[c.safe_search && 'Safe Search', c.safe_browsing && 'Malware', c.parental && 'Adult', c.blocked_services?.length ? `${c.blocked_services.length} apps blocked` : null].filter(Boolean).join(' · ') || 'None'}
                  {c.sync_error && <div className="text-xs">⚠ {c.sync_error}</div>}
                </td>
                <td className="pr-3">{c.enforced ? 'Yes' : 'No'}</td>
                <td className="text-right whitespace-nowrap">
                  <button className="p-1" onClick={() => setForm({ ...c })}><EditOutlinedIcon fontSize="small" /></button>
                  <button className="p-1" onClick={() => remove(c)}><DeleteOutlineIcon fontSize="small" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {form && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 px-4" onClick={() => !saving && setForm(null)}>
          <div className={`${card} w-full max-w-lg max-h-[90vh] overflow-y-auto`} onClick={(e) => e.stopPropagation()}>
            <h3 className="font-semibold text-slate-900 dark:text-white mb-3">{form.id ? 'Edit client' : 'Add client'}</h3>
            <div className="space-y-3">
              <div><label className={label}>Name</label><input className={input} disabled={!!form.id} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Fiber8 Customer 001" /></div>
              <div><label className={label}>Customer IP (PPPoE static IP or DHCP reservation) or CIDR</label><input className={input} value={form.identifier} onChange={(e) => setForm({ ...form, identifier: e.target.value })} placeholder="192.168.2.4" /></div>
              <div><label className={label}>Type</label>
                <select className={input} value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}>
                  <option value="pppoe">PPPoE</option><option value="hotspot">Hotspot</option><option value="manual">Manual</option>
                </select></div>
              {[['safe_search', 'Safe Search (Google, Bing, YouTube...)'], ['safe_browsing', 'Block malware and phishing'], ['parental', 'Block adult content'], ['enforced', 'Force DNS through AdGuard (router rule)']].map(([k, t]) => (
                <label key={k} className="flex items-center gap-2 text-sm text-slate-800 dark:text-slate-200"><input type="checkbox" checked={!!form[k]} onChange={tog(k)} /> {t}</label>
              ))}
              <div>
                <p className={label}>Block apps / sites</p>
                <div className="grid grid-cols-3 gap-2">
                  {SERVICES.map((sv) => (
                    <label key={sv} className="flex items-center gap-1.5 text-sm text-slate-800 dark:text-slate-200 capitalize">
                      <input type="checkbox" checked={form.blocked_services.includes(sv)} onChange={() => toggleService(sv)} /> {sv}
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button className={btn} onClick={() => setForm(null)} disabled={saving}>Cancel</button>
              <button className={btn} onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ───────────────────────── Health ─────────────────────────
function Bar({ title, pct, sub }) {
  return (
    <div className={card}>
      <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">{title}</p>
      <p className="text-3xl font-bold text-slate-900 dark:text-white tabular-nums mt-1">{pct}%</p>
      <div className="h-2 rounded bg-slate-200 dark:bg-slate-700 mt-2"><div className="h-2 rounded bg-slate-700 dark:bg-slate-300" style={{ width: `${Math.min(pct, 100)}%` }} /></div>
      {sub && <p className="text-xs text-slate-600 dark:text-slate-400 mt-2">{sub}</p>}
    </div>
  );
}

function HealthTab() {
  const [h, setH] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState('');
  const load = useCallback(async () => {
    try { setH(await call('/health')); setErr(''); } catch (e) { setErr(e.message); }
  }, []);
  useEffect(() => { load(); const i = setInterval(load, 5000); return () => clearInterval(i); }, [load]);

  const op = async (name) => {
    setBusy(name);
    try { await call(`/container/${name}`, { method: 'POST' }); toast.success(`Container ${name} sent`); setTimeout(load, 3000); }
    catch (e) { toast.error(e.message, { duration: 8000 }); } finally { setBusy(''); }
  };

  if (err) return <div className={card}><p className="text-sm text-slate-800 dark:text-slate-200">{err}</p></div>;
  if (!h) return <p className={muted}>Loading...</p>;
  const ct = h.container;
  const cs = ct?.status;
  const healthy = cs === 'running' && h.adguard?.reachable && h.adguard?.running;
  const extras = Object.entries(ct?.extras || {});

  return (
    <div className="space-y-4">
      <div className={`${card} flex flex-wrap items-center justify-between gap-3`}>
        <div className="flex items-center gap-3">
          {healthy ? <CheckCircleOutlineIcon /> : <ErrorOutlineIcon />}
          <div>
            <p className="font-semibold text-slate-900 dark:text-white">{healthy ? 'AdGuard is healthy' : 'AdGuard needs attention'}</p>
            <p className={muted}>Container: {cs || 'not found'} · API: {h.adguard?.reachable ? `${h.adguard.ms} ms · v${h.adguard.version}` : 'unreachable'}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button className={btn} disabled={!!busy || !ct} onClick={() => op('restart')}><RestartAltIcon fontSize="small" /> {busy === 'restart' ? 'Restarting...' : 'Restart container'}</button>
          {cs !== 'running' && <button className={btn} disabled={!!busy || !ct} onClick={() => op('start')}>Start</button>}
          {cs === 'running' && <button className={btn} disabled={!!busy} onClick={() => op('stop')}>Stop</button>}
        </div>
      </div>

      {!h.adguard?.reachable && (
        <div className={card}>
          <p className="text-sm text-slate-800 dark:text-slate-200">{h.adguard?.error}</p>
          <p className={`${muted} mt-1`}>The container details below come straight from the router, so they are still accurate.</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className={card}>
          <h3 className="font-semibold text-slate-900 dark:text-white mb-2">Container</h3>
          {ct ? (
            <>
              <Row k="Name" v={ct.name} /><Row k="Status" v={ct.status} /><Row k="Image" v={ct.image} />
              <Row k="Interface" v={ct.interface} /><Row k="IP address" v={ct.ip} /><Row k="Gateway" v={ct.gateway} />
              <Row k="Root dir" v={ct.root_dir} /><Row k="Mounts" v={ct.mounts} /><Row k="Start on boot" v={ct.start_on_boot} />
              {extras.map(([k, v]) => <Row key={k} k={k} v={v} />)}
              {extras.length === 0 && <p className="text-xs text-slate-600 dark:text-slate-400 mt-2">This RouterOS version does not report per-container CPU/RAM, so router totals are shown instead.</p>}
            </>
          ) : <p className={muted}>No AdGuard container found. Open Setup and click Detect.</p>}
        </div>
        <div className="space-y-4">
          <Bar title="Router CPU" pct={h.cpu_load} sub={`${h.board || ''} · RouterOS ${h.version || ''}`} />
          <Bar title="Router RAM" pct={h.ram_used_pct} sub={`${h.ram_total_mb} MB total`} />
          <div className={card}>
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">Router uptime</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{h.uptime}</p>
            {(h.disks || []).map((d) => <p key={d.name} className="text-xs text-slate-600 dark:text-slate-400 mt-1">{d.name}: {d.free_mb} / {d.size_mb} MB free</p>)}
          </div>
        </div>
      </div>
    </div>
  );
}

// ───────────────────────── Page ─────────────────────────
const TABS = [['dashboard', 'Dashboard'], ['clients', 'Clients'], ['health', 'Health'], ['setup', 'Setup']];

const AdguardHome = () => {
  const [s, setS] = useState(null);
  const [routers, setRouters] = useState([]);
  const [tab, setTab] = useState(null);
  const [loadErr, setLoadErr] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const [d, r] = await Promise.all([
          call('/settings'),
          fetch('/api/routers', { headers: { 'X-Subdomain': subdomain } }).then((x) => (x.ok ? x.json() : [])),
        ]);
        setRouters(r);
        let cur = d;
        if (!d.nas_router_id && r.length === 1) {
          cur = await call('/settings', { method: 'PATCH', body: { nas_router_id: r[0].id } });
        }
        setS(cur);
        setTab(cur.nas_router_id && cur.has_credentials ? 'dashboard' : 'setup');
      } catch (e) { setLoadErr(e.message); }
    })();
  }, []);

  const pickRouter = async (e) => {
    try { setS(await call('/settings', { method: 'PATCH', body: { nas_router_id: e.target.value } })); }
    catch (err) { toast.error(err.message); }
  };

  if (loadErr) return <div className="font-sans p-5"><p className="text-sm text-slate-800 dark:text-slate-200">{loadErr}</p></div>;
  if (!s) return <div className="font-sans p-5"><p className={muted}>Loading...</p></div>;

  return (
    <div className="font-sans p-5 space-y-5 text-slate-900 dark:text-slate-200">
      <Toaster />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">SecureNet DNS (AdGuard Home)</h1>
          <p className={`${muted} mt-0.5`}>DNS protection for PPPoE and hotspot customers</p>
        </div>
        <div className="min-w-[220px]">
          <label className={label}>Router</label>
          <select className={input} value={String(s.nas_router_id || '')} onChange={pickRouter}>
            <option value="">Select router</option>
            {routers.map((r) => <option key={r.id} value={String(r.id)}>{r.name}</option>)}
          </select>
        </div>
      </div>

      {!s.nas_router_id ? (
        <div className={card}><p className="text-sm text-slate-800 dark:text-slate-200">Select the router that runs AdGuard to continue. It is saved as soon as you pick it.</p></div>
      ) : (
        <>
          <div className="flex gap-2 flex-wrap">
            {TABS.map(([k, t]) => (
              <button key={k} onClick={() => setTab(k)}
                className={`text-sm font-medium px-4 py-2 rounded-lg border ${tab === k ? 'border-slate-900 dark:border-white bg-slate-100 dark:bg-slate-800' : 'border-slate-300 dark:border-slate-600'} text-slate-900 dark:text-white`}>
                {t}
              </button>
            ))}
          </div>
          {tab === 'dashboard' && <DashboardTab goSetup={() => setTab('setup')} />}
          {tab === 'clients' && <ClientsTab />}
          {tab === 'health' && <HealthTab />}
          {tab === 'setup' && <SetupTab s={s} setS={setS} />}
        </>
      )}
    </div>
  );
};

export default AdguardHome;