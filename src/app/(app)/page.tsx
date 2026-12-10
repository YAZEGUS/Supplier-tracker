import Link from "next/link";
import { getContainer } from "@/container";
import { AutoRefresh } from "@/components/AutoRefresh";
import { CONFIDENCE_LABEL } from "@/lib/labels";
import { WEEKDAYS_LONG, WEEKDAYS_SHORT, formatMinutes, getParts } from "@/lib/time";
import type { ScheduleEntry } from "@/services/TodayScheduleService";

function Status({ e }: { e: ScheduleEntry }) {
  const p = e.prediction;
  switch (e.status) {
    case "arrived": return <span className="text-ok">Приехал в {formatMinutes(e.arrivedAtMin!)}</span>;
    case "delayed": return <span className="text-late">Задерживается (ждали ~{formatMinutes(p!.medianMin)})</span>;
    case "expected": return <span className="text-accent">Ожидается (~{formatMinutes(p!.medianMin)})</span>;
    default: return <span className="text-zinc-400">Время неизвестно</span>;
  }
}

export default async function TodayPage({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  const { d } = await searchParams;
  const c = await getContainer();
  const now = new Date();
  const today = getParts(now, c.tz).weekday;
  const selected = d && /^[0-6]$/.test(d) ? Number(d) : today;
  const [suppliers, arrivals] = await Promise.all([c.suppliers.list(), c.arrivals.listSince(new Date(+now - 180 * 864e5))]);
  const entries = c.schedule.build({ suppliers, arrivals, weekday: selected, now });
  const title = selected === today ? "Сегодня" : selected === (today + 1) % 7 ? "Завтра" : WEEKDAYS_LONG[selected];

  return (
    <main className="flex flex-col gap-4">
      <AutoRefresh />
      <header>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-sm text-zinc-400">{WEEKDAYS_LONG[selected]}</p>
      </header>
      <div className="grid grid-cols-7 gap-1.5">
        {WEEKDAYS_SHORT.map((l, i) => (
          <Link key={i} href={i === today ? "/" : `/?d=${i}`} replace
            className={`rounded-lg border py-2.5 text-center text-sm font-semibold ${i === selected ? "border-accent bg-accent text-black" : i === today ? "border-accent/60 text-zinc-200" : "border-line text-zinc-300"}`}>{l}</Link>
        ))}
      </div>
      {entries.length === 0 && (
        <p className="rounded-xl border border-dashed border-line p-5 text-zinc-400">
          На этот день никого не ожидается. Отметьте несколько приездов — прогноз появится сам, или задайте дни у поставщика вручную.
        </p>
      )}
      <ul className="flex flex-col gap-2">
        {entries.map((e) => (
          <li key={e.supplier.id}>
            <Link href={`/suppliers/${e.supplier.id}`} className={`block rounded-xl bg-panel p-4 ${e.status === "arrived" ? "opacity-60" : ""}`}>
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-lg font-semibold">{e.supplier.name}</span>
                {e.prediction && e.status !== "arrived" && (
                  <span className="tabular text-sm text-zinc-300">{formatMinutes(e.prediction.fromMin)}–{formatMinutes(e.prediction.toMin)}</span>
                )}
              </div>
              <p className="mt-1 text-sm font-medium"><Status e={e} />
                {e.prediction && e.status !== "arrived" && <span className="text-zinc-500"> · {CONFIDENCE_LABEL[e.prediction.confidence]}</span>}
              </p>
              {e.supplier.notes && <p className="mt-2 text-sm text-zinc-400">{e.supplier.notes}</p>}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
