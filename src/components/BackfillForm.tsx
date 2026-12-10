"use client";
import { useState, useTransition } from "react";
import { logArrivalsBulk } from "@/app/actions";
import { toLocalInputValue } from "@/lib/time";

function parseTime(v: string): string | null {
  const d = v.replace(/\D/g, "");
  if (d.length < 3 || d.length > 4) return null;
  const h = +d.slice(0, -2), m = +d.slice(-2);
  if (h > 23 || m > 59) return null;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
function shiftDay(date: string, delta: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + delta);
  return d.toISOString().slice(0, 10);
}

export function BackfillForm({ suppliers, tz }: { suppliers: { id: string; name: string }[]; tz: string }) {
  const [date, setDate] = useState(toLocalInputValue(new Date(), tz).slice(0, 10));
  const [times, setTimes] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  function save() {
    const items: { supplierId: string; time: string }[] = [];
    for (const s of suppliers) {
      const raw = times[s.id]?.trim();
      if (!raw) continue;
      const t = parseTime(raw);
      if (!t) return setMsg({ ok: false, text: `Неверное время у «${s.name}»` });
      items.push({ supplierId: s.id, time: t });
    }
    if (items.length === 0) return setMsg({ ok: false, text: "Впишите время хотя бы одному поставщику" });
    start(async () => {
      const r = await logArrivalsBulk({ date, items });
      if (!r.ok) return setMsg({ ok: false, text: r.error });
      setTimes({}); setMsg({ ok: true, text: `Сохранено: ${items.length} шт. за ${date}` });
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <button className="btn border border-line px-4" onClick={() => setDate(shiftDay(date, -1))}>←</button>
        <input className="input text-center" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <button className="btn border border-line px-4" onClick={() => setDate(shiftDay(date, 1))}>→</button>
      </div>
      <ul className="flex flex-col gap-2">
        {suppliers.map((s) => {
          const v = times[s.id] ?? "";
          const bad = v.trim() !== "" && !parseTime(v);
          return (
            <li key={s.id} className="flex items-center justify-between gap-3 rounded-xl bg-panel p-3">
              <span className="font-medium">{s.name}</span>
              <input inputMode="numeric" placeholder="1025" value={v}
                onChange={(e) => setTimes({ ...times, [s.id]: e.target.value })}
                className={`input w-24 text-center ${bad ? "border-late" : ""}`} />
            </li>
          );
        })}
      </ul>
      {msg && <p className={`text-sm ${msg.ok ? "text-ok" : "text-late"}`}>{msg.text}</p>}
      <button className="btn bg-accent text-black disabled:opacity-50" disabled={pending} onClick={save}>Сохранить день</button>
    </div>
  );
}
