"use client";
import { useState, useTransition } from "react";
import { createSupplier, updateSupplier } from "@/app/actions";
import { WEEKDAYS_SHORT } from "@/lib/time";

export function SupplierForm({ supplier }: { supplier?: { id: string; name: string; expected_days: number[]; notes: string | null } }) {
  const [name, setName] = useState(supplier?.name ?? "");
  const [notes, setNotes] = useState(supplier?.notes ?? "");
  const [days, setDays] = useState<number[]>(supplier?.expected_days ?? []);
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const toggle = (d: number) => setDays((v) => (v.includes(d) ? v.filter((x) => x !== d) : [...v, d]));
  function submit(e: React.FormEvent) {
    e.preventDefault(); setMsg(null);
    start(async () => {
      const data = { name, notes, expected_days: days };
      const r = supplier ? await updateSupplier(supplier.id, data) : await createSupplier(data);
      if (!r.ok) return setMsg(r.error);
      if (!supplier) { setName(""); setNotes(""); setDays([]); }
      setMsg("Сохранено");
    });
  }
  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <input className="input" placeholder="Название поставщика" value={name} onChange={(e) => setName(e.target.value)} required />
      <textarea className="input" rows={2} placeholder="Заметки: «звонит за 10 мин», «задний вход»" value={notes} onChange={(e) => setNotes(e.target.value)} />
      <div>
        <p className="mb-2 text-sm text-zinc-400">Обычные дни (необязательно — иначе по истории)</p>
        <div className="grid grid-cols-7 gap-1.5">
          {WEEKDAYS_SHORT.map((l, d) => (
            <button type="button" key={d} onClick={() => toggle(d)}
              className={`rounded-lg py-2.5 text-sm font-semibold ${days.includes(d) ? "bg-accent text-black" : "border border-line text-zinc-300"}`}>{l}</button>
          ))}
        </div>
      </div>
      {msg && <p className={`text-sm ${msg === "Сохранено" ? "text-ok" : "text-late"}`}>{msg}</p>}
      <button className="btn bg-accent text-black disabled:opacity-50" disabled={pending}>{supplier ? "Сохранить" : "Добавить"}</button>
    </form>
  );
}
