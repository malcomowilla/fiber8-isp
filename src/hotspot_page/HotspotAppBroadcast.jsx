import { useState, useEffect, useCallback } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import SendIcon from '@mui/icons-material/Send';
import RefreshIcon from '@mui/icons-material/Refresh';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import PhoneAndroidIcon from '@mui/icons-material/PhoneAndroid';

const subdomain = window.location.hostname.split('.')[0];
const headers = { 'X-Subdomain': subdomain, 'Content-Type': 'application/json' };

const TITLE_MAX = 60;
const BODY_MAX = 240;

const QUICK = [
  { label: 'Slow internet', title: 'Internet may be slow', body: 'We are fixing a network issue. Thank you for your patience.' },
  { label: 'Maintenance', title: 'Scheduled maintenance', body: 'Maintenance is in progress. Internet may drop for a short while.' },
  { label: 'Back to normal', title: 'Internet is back', body: 'Service is back to normal. Thank you for waiting.' },
];

const fmt = (iso) => (iso ? new Date(iso).toLocaleString() : '');

export default function HotspotAppBroadcast() {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [stats, setStats] = useState({ reachable: 0, app_users: 0 });
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/hotspot_app_broadcasts', { headers });
      if (!res.ok) throw new Error();
      const data = await res.json();
      setStats({ reachable: data.reachable, app_users: data.app_users });
      setHistory(data.broadcasts || []);
    } catch {
      toast.error('Could not load broadcasts');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const send = async () => {
    setSending(true);
    try {
      const res = await fetch('/api/hotspot_app_broadcasts', {
        method: 'POST', headers, body: JSON.stringify({ title, body }),
      });
      const data = await res.json();
      if (!res.ok) { toast.error(data.error || 'Failed to send'); return; }
      toast.success('Sent to app users');
      setTitle(''); setBody(''); setConfirming(false);
      load();
    } catch {
      toast.error('Network error');
    } finally {
      setSending(false);
    }
  };

  const canSend = title.trim() && body.trim() && !sending;

  return (
    <div className="font-sans max-w-5xl mx-auto px-4 sm:px-6 py-8 text-gray-900 dark:text-gray-100">
      <Toaster position="top-center" />

      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">App broadcasts</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-lg">
            Send a push notification to everyone using your hotspot app. It also appears in their Messages inbox,
            even if they have push turned off.
          </p>
        </div>
        <button onClick={load}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-gray-300 dark:border-gray-700 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800">
          <RefreshIcon fontSize="small" className={loading ? 'animate-spin' : ''} /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-6 max-w-md">
        <div className="rounded-2xl border border-gray-200 dark:border-gray-800 p-4">
          <PhoneAndroidIcon fontSize="small" />
          <p className="text-2xl font-bold mt-2">{stats.app_users}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">App users</p>
        </div>
        <div className="rounded-2xl border border-gray-200 dark:border-gray-800 p-4">
          <NotificationsActiveIcon fontSize="small" />
          <p className="text-2xl font-bold mt-2">{stats.reachable}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">Devices with push on</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Quick messages</p>
          <div className="flex flex-wrap gap-2 mb-4">
            {QUICK.map((q) => (
              <button key={q.label} type="button" onClick={() => { setTitle(q.title); setBody(q.body); setConfirming(false); }}
                className="px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-700 text-xs font-medium hover:bg-gray-50 dark:hover:bg-gray-800">
                {q.label}
              </button>
            ))}
          </div>

          <label className="text-sm font-medium block mb-1.5">Title</label>
          <input value={title} maxLength={TITLE_MAX}
            onChange={(e) => { setTitle(e.target.value); setConfirming(false); }}
            placeholder="e.g. Free hour this weekend"
            className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-xl p-3 text-sm focus:outline-none focus:border-gray-500 mb-1" />
          <p className="text-xs text-gray-500 text-right mb-3">{title.length}/{TITLE_MAX}</p>

          <label className="text-sm font-medium block mb-1.5">Message</label>
          <textarea rows={4} value={body} maxLength={BODY_MAX}
            onChange={(e) => { setBody(e.target.value); setConfirming(false); }}
            placeholder="What do you want your customers to know?"
            className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-xl p-3 text-sm focus:outline-none focus:border-gray-500 resize-none mb-1" />
          <p className="text-xs text-gray-500 text-right mb-4">{body.length}/{BODY_MAX}</p>

          {!confirming ? (
            <button disabled={!canSend} onClick={() => setConfirming(true)}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold bg-gray-900 text-white dark:bg-white dark:text-gray-900 disabled:opacity-40">
              <SendIcon fontSize="small" /> Send to app users
            </button>
          ) : (
            <div className="flex gap-2">
              <button onClick={() => setConfirming(false)}
                className="flex-1 py-3 rounded-xl text-sm font-semibold border border-gray-300 dark:border-gray-700">
                Cancel
              </button>
              <button onClick={send} disabled={sending}
                className="flex-1 py-3 rounded-xl text-sm font-semibold bg-gray-900 text-white dark:bg-white dark:text-gray-900 disabled:opacity-50">
                {sending ? 'Sending…' : `Confirm: send to ${stats.reachable} devices`}
              </button>
            </div>
          )}
        </div>

        <div>
          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Preview on the phone</p>
          <div className="rounded-2xl border border-gray-200 dark:border-gray-800 p-4 bg-gray-50 dark:bg-gray-900">
            <p className="text-sm font-semibold">{title || 'Your title'}</p>
            <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{body || 'Your message appears here.'}</p>
          </div>

          <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mt-6 mb-2">Sent before</p>
          <div className="rounded-2xl border border-gray-200 dark:border-gray-800 divide-y divide-gray-100 dark:divide-gray-800 overflow-hidden">
            {history.length === 0 ? (
              <p className="p-5 text-sm text-gray-500 text-center">{loading ? 'Loading…' : 'Nothing sent yet.'}</p>
            ) : history.map((n) => (
              <div key={n.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold">{n.title}</p>
                  <span className="text-xs text-gray-500 shrink-0">{n.sent_count} devices</span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-0.5">{n.body}</p>
                <p className="text-xs text-gray-500 mt-1">{fmt(n.created_at)}{n.sent_by ? ` · ${n.sent_by}` : ''}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}