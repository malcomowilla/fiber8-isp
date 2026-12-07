import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

const STREAMS = [
  ["all", "All"],
  ["isp_plan", "ISP plans"],
  ["sms_credits", "SMS credits"],
  ["collector", "Garbage collection"],
];
const LABEL = Object.fromEntries(STREAMS);
const kes = (n) => "KES " + Math.round(Number(n) || 0).toLocaleString();
const box = "rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4";

export default function PaymentsOverview() {
  const thisYear = new Date().getFullYear();
  const [year, setYear] = useState(thisYear);
  const [stream, setStream] = useState("all");
  const [data, setData] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/payment_overview?year=${year}`, { credentials: "include" })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("Could not load payment overview"))))
      .then((d) => !cancelled && setData(d))
      .catch((e) => toast.error(e.message));
    return () => { cancelled = true; };
  }, [year]);

  const pick = (p) =>
    stream === "all"
      ? Object.values(p).reduce((a, s) => ({ amount: a.amount + s.amount, income: a.income + s.income, count: a.count + s.count }), { amount: 0, income: 0, count: 0 })
      : p[stream];

  const monthly = useMemo(() => (data ? data.monthly.map((m) => ({ label: m.label, value: pick(m.streams).amount })) : []), [data, stream]);
  const max = Math.max(...monthly.map((m) => m.value), 1);
  const companies = data ? data.byCompany.filter((c) => stream === "all" || c.stream === stream) : [];
  const recent = data ? data.recent.filter((r) => stream === "all" || r.stream === stream) : [];

  if (!data) return <p className="mb-4 text-sm text-slate-500">Loading payment overview…</p>;

  const cards = [
    ...(year === thisYear ? [["Today", data.periods.today], ["This month", data.periods.thisMonth]] : []),
    [String(year), data.periods.year],
  ];

  return (
    <div className="mb-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          {STREAMS.map(([k, l]) => (
            <button key={k} onClick={() => setStream(k)}
              className={"rounded-lg px-3 py-1.5 text-sm font-semibold " +
                (stream === k ? "bg-white text-emerald-700 shadow dark:bg-slate-900 dark:text-emerald-400" : "text-slate-600 dark:text-slate-300")}>
              {l}
            </button>
          ))}
        </div>
        <select value={year} onChange={(e) => setYear(Number(e.target.value))}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
          {Array.from({ length: 4 }, (_, i) => thisYear - i).map((y) => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {cards.map(([label, p]) => {
          const t = pick(p);
          return (
            <div key={label} className={box}>
              <p className="text-xs uppercase tracking-wide text-slate-400">{label}</p>
              <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">{kes(t.amount)}</p>
              <p className="text-xs text-slate-500">Platform income {kes(t.income)} · {t.count} payment(s)</p>
            </div>
          );
        })}
      </div>

      <div className={box}>
        <p className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">Monthly, {LABEL[stream] ? STREAMS.find(([k]) => k === stream)[1] : ""}</p>
        <div className="flex h-36 items-end gap-1 border-b border-slate-200 dark:border-slate-800">
          {monthly.map((m) => (
            <div key={m.label} title={`${m.label}: ${kes(m.value)}`} className="flex h-full flex-1 items-end">
              <div className="w-full rounded-t bg-emerald-500" style={{ height: `${(m.value / max) * 100}%`, minHeight: m.value > 0 ? 3 : 0 }} />
            </div>
          ))}
        </div>
        <div className="mt-1 flex gap-1">
          {monthly.map((m) => <span key={m.label} className="flex-1 text-center text-[10px] text-slate-500">{m.label}</span>)}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className={box + " overflow-x-auto"}>
          <p className="mb-2 text-sm font-semibold text-slate-900 dark:text-slate-100">By company</p>
          <table className="min-w-full text-sm text-slate-800 dark:text-slate-200">
            <thead className="text-left text-xs uppercase text-slate-500">
              <tr><th className="py-1 pr-3">Company</th><th className="py-1 pr-3">Stream</th><th className="py-1 pr-3 text-right">Amount</th><th className="py-1 text-right">Income</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {companies.length === 0 && <tr><td colSpan={4} className="py-4 text-center text-slate-500">No payments.</td></tr>}
              {companies.map((c, i) => (
                <tr key={i}>
                  <td className="py-1.5 pr-3 font-medium">{c.company}</td>
                  <td className="py-1.5 pr-3">{LABEL[c.stream]}</td>
                  <td className="py-1.5 pr-3 text-right tabular-nums">{kes(c.amount)}</td>
                  <td className="py-1.5 text-right tabular-nums">{kes(c.income)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={box + " overflow-x-auto"}>
          <p className="mb-2 text-sm font-semibold text-slate-900 dark:text-slate-100">Latest payments</p>
          <table className="min-w-full text-sm text-slate-800 dark:text-slate-200">
            <thead className="text-left text-xs uppercase text-slate-500">
              <tr><th className="py-1 pr-3">Company</th><th className="py-1 pr-3">Stream</th><th className="py-1 pr-3">Ref</th><th className="py-1 pr-3 text-right">Amount</th><th className="py-1">Paid</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {recent.slice(0, 30).map((r, i) => (
                <tr key={i}>
                  <td className="py-1.5 pr-3 font-medium">{r.company || "-"}</td>
                  <td className="py-1.5 pr-3">{LABEL[r.stream]}</td>
                  <td className="py-1.5 pr-3 font-mono text-xs">{r.reference}</td>
                  <td className="py-1.5 pr-3 text-right tabular-nums">{kes(r.amount)}</td>
                  <td className="py-1.5 whitespace-nowrap text-xs">{new Date(r.paid_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}