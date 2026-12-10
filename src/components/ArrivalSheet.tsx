"use client";
import { useState, useTransition } from "react";
import { logArrival } from "@/app/actions";
import { toLocalInputValue } from "@/lib/time";

export function ArrivalSheet({ suppliers, tz }: { suppliers: { id: string; name: string }[]; tz: string }) {
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState(false);
  const [when, setWhen] = useState("");
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function toggleCustom() { if (!custom) setWhen(toLocalInputValue(new Date(), tz)); setCustom(!custom); }
  function pick(s: { id: string; name: string }) {
    setError(null);
    start(async () => {
      const r = await logArrival({ supplierId: s.id, localTime: custom ? when : undefined, comment });
      if (!r.ok) return setError(r.error);
      setDone(s.name); setOpen(false); setCustom(false); setComment("");
      setTimeout(() => setDone(null), 2500);
    });
  }
  return (
    <>
      {done && <div className="fixed inset-x-4 top-4 z-30 mx-auto max-w-md rounded-xl bg-ok px-4 py-3 text-center font-semibold text-black">Записан приезд: {done}</div>}
      <button onClick={() => setOpen(true)} className="btn fixed bottom-20 right-4 z-10 bg-accent px-5 py-4 text-black shadow-lg shadow-black/50">
        + Приехал
      </button>
      {open && (
        <div className="fixed inset-0 z-20 flex items-end bg-black/70" onClick={() => setOpen(false)}>
          <div className="mx-auto flex max-h-[85dvh] w-full max-w-md flex-col gap-3 overflow-y-auto rounded-t-2xl bg-panel p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Кто приехал?</h2>
              <button className="px-2 py-1 text-sm text-zinc-400" onClick={toggleCustom}>{custom ? "Сейчас" : "Другое время"}</button>
            </div>
            {custom && <input type="datetime-local" className="input" value={when} onChange={(e) => setWhen(e.target.value)} />}
            <input className="input" placeholder="Комментарий (необязательно)" value={comment} onChange={(e) => setComment(e.target.value)} />
            {error && <p className="text-sm text-late">{error}</p>}
            {suppliers.length === 0 && <p className="text-zinc-400">Сначала добавьте поставщика на вкладке «Поставщики».</p>}
            <div className="flex flex-col gap-2">
              {suppliers.map((s) => (
                <button key={s.id} disabled={pending || (custom && !when)} onClick={() => pick(s)}
                  className="btn border border-line bg-ink text-left disabled:opacity-50">{s.name}</button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
