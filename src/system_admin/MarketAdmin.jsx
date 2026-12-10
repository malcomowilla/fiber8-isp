// src/components/MarketAdmin.jsx  (system admin: verify buyers, approve listings, see payments)
import React, { useState, useEffect, useCallback } from 'react';
import toast, { Toaster } from 'react-hot-toast';

const call = async (url, method = 'GET', body) => {
  const res = await fetch(url, { method, credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.error || 'Failed');
  return data;
};

const fmt = (iso) => (iso ? new Date(iso).toLocaleString('en-KE', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '');

const Stat = ({ label, value }) => (
  <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
    <p className="text-xs uppercase tracking-wide text-slate-400">{label}</p>
    <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">{value ?? '…'}</p>
  </div>
);

export default function MarketAdmin() {
  const [tab, setTab] = useState('listings');
  const [filter, setFilter] = useState('pending_review');
  const [stats, setStats] = useState(null);
  const [buyers, setBuyers] = useState([]);
  const [listings, setListings] = useState([]);

  const load = useCallback(async () => {
    try {
      setStats(await call('/api/market_admin/overview'));
      setBuyers(await call('/api/market_admin/buyers'));
      setListings(await call(`/api/market_admin/listings${filter ? `?status=${filter}` : ''}`));
    } catch (e) { toast.error(e.message); }
  }, [filter]);
  useEffect(() => { load(); }, [load]);

  const run = async (url, method, body, msg) => {
    try { await call(url, method, body); toast.success(msg || 'Done'); load(); }
    catch (e) { toast.error(e.message); }
  };

  const btn = 'rounded-lg px-3 py-1.5 text-xs font-semibold';

  return (
    <div className="space-y-5">
      <Toaster />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Buyers to verify" value={stats?.buyers_pending} />
        <Stat label="Listings to review" value={stats?.listings_to_review} />
        <Stat label="Live now" value={stats?.live} />
        <Stat label="Paid this month" value={stats && `KES ${stats.revenue_this_month.toLocaleString()}`} />
      </div>

      <div className="flex gap-2">
        {['listings', 'buyers'].map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`${btn} ${tab === t ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'}`}>{t}</button>
        ))}
        {tab === 'listings' && (
          <select className="ml-auto rounded-lg border border-slate-300 px-2 text-sm" value={filter} onChange={(e) => setFilter(e.target.value)}>
            {['', 'awaiting_payment', 'pending_review', 'approved', 'paused', 'rejected'].map((s) => <option key={s} value={s}>{s || 'all'}</option>)}
          </select>
        )}
      </div>

      {tab === 'buyers' && buyers.map((b) => (
        <div key={b.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-semibold">{b.company_name} <span className="text-xs text-slate-400">({b.buyer_type})</span></p>
              <p className="text-sm text-slate-500">{b.contact_name} · {b.phone_number} · {b.email} · {b.listings_count} listings</p>
            </div>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs">{b.status}</span>
          </div>
          <div className="mt-3 flex gap-2">
            {b.status !== 'verified' && <button className={`${btn} bg-emerald-600 text-white`}
              onClick={() => { const n = window.prompt('How did you verify them? (called, visited, confirmed with a collector)'); if (n) run(`/api/market_admin/buyers/${b.id}`, 'PATCH', { status: 'verified', verification_notes: n }, 'Buyer verified'); }}>Verify</button>}
            {b.status !== 'suspended' && <button className={`${btn} bg-red-100 text-red-700`}
              onClick={() => run(`/api/market_admin/buyers/${b.id}`, 'PATCH', { status: 'suspended' }, 'Buyer suspended (all their listings are hidden)')}>Suspend</button>}
          </div>
          {b.verification_notes && <p className="mt-2 text-xs text-slate-400">Notes: {b.verification_notes}</p>}
        </div>
      ))}

      {tab === 'listings' && listings.map((l) => {
        const startsTrial = l.status === 'pending_review' && l.trial_requested && !l.paid_at && !l.approved_at;
        return (
          <div key={l.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-semibold">{l.title} {l.plan === 'featured' && <span className="rounded bg-amber-100 px-1.5 text-xs text-amber-800">Sponsored</span>}</p>
                <p className="text-sm text-slate-500">{l.company} ({l.buyer_status}) · {l.material}{l.price ? ` · KSh ${l.price}/${l.unit}` : ''} · {l.areas || 'all areas'} · {l.contact_phone}</p>
                <p className="text-xs text-slate-400">
                  {l.paid_at ? `Paid KSh ${Number(l.amount_due).toLocaleString()} (${l.billing === 'monthly' ? 'monthly' : `${l.days} days`}), ref ${l.payment_reference}` : l.trial_requested ? 'Asked for the free 12 hours, not paid' : `Unpaid, KSh ${Number(l.amount_due).toLocaleString()} due`}
                  {l.ends_at ? ` · ${l.on_free_trial ? 'free trial' : 'live'} until ${fmt(l.ends_at)}` : ''} · {l.views_count} views · {l.contacts_count} contacts · {l.reports_count} reports
                </p>
                {l.description && <p className="mt-1 text-sm">{l.description}</p>}
              </div>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs">{l.status.replace('_', ' ')}</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {l.status === 'pending_review' && <>
                <button className={`${btn} bg-emerald-600 text-white`}
                  onClick={() => run(`/api/market_admin/listings/${l.id}/approve`, 'POST', null, startsTrial ? 'Approved. Their free 12 hours started now' : 'Approved, now live')}>
                  {startsTrial ? 'Approve (starts free 12 hours)' : 'Approve'}
                </button>
                <button className={`${btn} bg-red-100 text-red-700`}
                  onClick={() => { const r = window.prompt('Reason for rejecting'); if (r) run(`/api/market_admin/listings/${l.id}/reject`, 'POST', { reason: r }, 'Rejected'); }}>Reject</button>
              </>}
              {!l.paid_at && l.status !== 'rejected' &&
                <button className={`${btn} bg-blue-600 text-white`}
                  onClick={() => { const r = window.prompt('M-Pesa receipt / reference for the money you received outside the app'); if (r) run(`/api/market_admin/listings/${l.id}/mark_paid`, 'POST', { reference: r }, 'Marked paid'); }}>Mark paid (cash / manual)</button>}
              {['approved', 'paused'].includes(l.status) &&
                <button className={`${btn} bg-slate-200`} onClick={() => run(`/api/market_admin/listings/${l.id}/extend`, 'POST', null, 'Extended 30 days')}>Extend 30 days</button>}
              {l.status === 'approved' && <button className={`${btn} bg-slate-200`} onClick={() => run(`/api/market_admin/listings/${l.id}/pause`, 'POST', null, 'Paused')}>Pause</button>}
              <button className={`${btn} bg-amber-100 text-amber-800`} onClick={() => run(`/api/market_admin/listings/${l.id}/feature`, 'POST', null, 'Sponsored label toggled')}>
                {l.plan === 'featured' ? 'Remove Sponsored' : 'Make Sponsored'}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}