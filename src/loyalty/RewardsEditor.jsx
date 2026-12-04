
import { useState, useEffect } from 'react';





function RewardsEditor({ subdomain }) {
  const [rows, setRows] = useState([]);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);
  const headers = { 'Content-Type': 'application/json', 'X-Subdomain': subdomain };

  useEffect(() => {
    fetch('/api/hotspot_loyalty_rewards', { credentials: 'include', headers })
      .then((r) => r.json()).then(setRows).catch(() => {});
  }, []);

  const edit = (id, key) => (v) =>
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, [key]: v } : r)));

  const save = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/hotspot_loyalty_rewards', {
        method: 'PATCH', credentials: 'include', headers,
        body: JSON.stringify({ rewards: rows }),
      });
      if (!res.ok) throw new Error();
      setRows(await res.json());
      setMsg('Rewards saved');
    } catch { setMsg('Could not save rewards'); }
    setSaving(false);
    setTimeout(() => setMsg(null), 4000);
  };

  return (
    <div className="border-t border-dashed border-[#D8E3DA] px-6 py-5">
      <h2 className="text-[13px] font-semibold text-[#0B1F16]">Rewards customers can claim</h2>
      <p className="mt-1 mb-2 text-[12px] leading-relaxed text-[#6B7C71]">
        Switch on the plans you want to give away. A claimed plan lasts for its normal validity.
        Leave cost blank to use the plan's price (1 point = KSh 1).
      </p>
      {rows.map((r) => (
        <Field key={r.id} label={r.name} hint={`${r.valid} · price KSh ${r.price}`}>
          <div className="flex items-center gap-3">
            <NumberInput value={r.loyalty_points_cost} onChange={edit(r.id, 'loyalty_points_cost')}
              placeholder={String(r.price)} suffix="pts" width="w-24" />
            <Toggle checked={!!r.loyalty_redeemable} onChange={edit(r.id, 'loyalty_redeemable')} />
          </div>
        </Field>
      ))}
      <div className="mt-3 flex items-center justify-between">
        <span className="text-[12px] text-[#1F7A4D]">{msg}</span>
        <button onClick={save} disabled={saving}
          className="rounded-lg bg-[#1F7A4D] px-4 py-2 text-[12px] font-semibold text-white disabled:bg-[#A9B8AC]">
          {saving ? 'Saving…' : 'Save rewards'}
        </button>
      </div>
    </div>
  );
}