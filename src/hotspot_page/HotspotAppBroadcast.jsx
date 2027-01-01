import { useState, useEffect, useCallback } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import SendIcon from '@mui/icons-material/Send';
import RefreshIcon from '@mui/icons-material/Refresh';
import DeleteIcon from '@mui/icons-material/Delete';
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
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [testPhone, setTestPhone] = useState('');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState('');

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
    if (sending) return;
    setSending(true);
    try {
      const res = await fetch('/api/hotspot_app_broadcasts', {
        method: 'POST', headers, body: JSON.stringify({ title, body }),
      });
      const data = await res.json();
      if (!res.ok) { toast.error(data.error || 'Failed to send'); return; }
      toast.success('Sending to app users');
      setTitle(''); setBody(''); setConfirming(false);
      load();
      setTimeout(load, 4000); // pick up the delivered count once the job has run
    } catch {
      toast.error('Network error');
    } finally {
      setSending(false);
    }
  };

  const remove = async (id) => {
    setDeleting(true);
    try {
      const res = await fetch(`/api/hotspot_app_broadcasts/${id}`, { method: 'DELETE', headers });
      if (res.ok) {
        setHistory((prev) => prev.filter((n) => n.id !== id));
        toast.success('Deleted. It is gone from customers\' Messages.');
      } else {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error || 'Could not delete');
      }
    } catch {
      toast.error('Network error');
    } finally {
      setDeleting(false);
      setDeleteId(null);
    }
  };

  const sendTest = async () => {
    setTesting(true);
    setTestResult('');
    try {
      const res = await fetch('/api/hotspot_app_broadcasts/test', {
        method: 'POST', headers, body: JSON.stringify({ phone: testPhone }),
      });
      const data = await res.json();
      if (!res.ok) { setTestResult(data.error || 'Failed'); return; }
      if (data.devices === 0) {
        setTestResult('No device with push on for this number. On that phone: sign in to the app, then turn on Push notifications in Settings.');
      } else if (data.delivered === data.devices) {
        setTestResult(`Sent to ${data.devices} device${data.devices > 1 ? 's' : ''}. Check the phone now.`);
      } else {
        setTestResult(`Reached ${data.delivered} of ${data.devices} devices. Check the server log for FCM errors.`);
      }
    } catch {
      setTestResult('Network error');
    } finally {
      setTesting(false);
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
            even if they have push turned off. Each message is sent once.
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
        <div>
          <div className="rounded-2xl border border-gray-200 dark:border-gray-800 p-5 mb-6">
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

          <div className="rounded-2xl border border-gray-200 dark:border-gray-800 p-5">
            <p className="text-sm font-semibold">Send a test to one phone</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 mb-3">
              Checks that push reaches a phone. Nothing is saved or sent to anyone else.
            </p>
            <div className="flex gap-2">
              <input value={testPhone} onChange={(e) => setTestPhone(e.target.value)}
                placeholder="07XXXXXXXX" inputMode="tel"
                className="flex-1 min-w-0 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-xl p-3 text-sm focus:outline-none focus:border-gray-500" />
              <button onClick={sendTest} disabled={testing || testPhone.replace(/\D/g, '').length < 9}
                className="px-4 rounded-xl text-sm font-semibold border border-gray-300 dark:border-gray-700 disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-gray-800">
                {testing ? 'Sending…' : 'Send test'}
              </button>
            </div>
            {testResult && <p className="text-sm mt-3">{testResult}</p>}
          </div>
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
                  <span className="text-xs text-gray-500 shrink-0">
                    {n.sent_at ? `${n.sent_count} of ${n.device_count} devices` : 'Sending…'}
                  </span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-0.5">{n.body}</p>
                <div className="flex items-center justify-between gap-3 mt-1">
                  <p className="text-xs text-gray-500">{fmt(n.created_at)}{n.sent_by ? ` · ${n.sent_by}` : ''}</p>

                  {deleteId === n.id ? (
                    <div className="flex items-center gap-2 text-xs">
                      <span>Delete this message?</span>
                      <button onClick={() => setDeleteId(null)} className="px-2 py-1 rounded-lg border border-gray-300 dark:border-gray-700">No</button>
                      <button onClick={() => remove(n.id)} disabled={deleting}
                        className="px-2 py-1 rounded-lg bg-gray-900 text-white dark:bg-white dark:text-gray-900 disabled:opacity-50">
                        {deleting ? '…' : 'Yes, delete'}
                      </button>
                    </div>
                  ) : (
                    <button onClick={() => setDeleteId(n.id)} title="Delete"
                      className="text-gray-500 hover:text-gray-900 dark:hover:text-white">
                      <DeleteIcon fontSize="small" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Deleting removes the message from customers' Messages. A push they already received stays on their phone.
          </p>
        </div>
      </div>
    </div>
  );
}