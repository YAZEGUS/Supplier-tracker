import Link from "next/link";
import { notFound } from "next/navigation";
import { getContainer } from "@/container";
import { DeleteButton } from "@/components/DeleteButton";
import { SupplierForm } from "@/components/SupplierForm";
import { WeekChart } from "@/components/WeekChart";
import { formatDateTime } from "@/lib/time";

export default async function SupplierPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = await getContainer();
  const supplier = await c.suppliers.getById(id);
  if (!supplier) notFound();
  const arrivals = await c.arrivals.listBySupplier(id, 200);
  const predictions = c.predictor.predictAllWeekdays(arrivals);

  return (
    <main className="flex flex-col gap-5">
      <div><Link href="/suppliers" className="text-sm text-zinc-400">← Поставщики</Link></div>
      <h1 className="text-2xl font-bold">{supplier.name}</h1>
      {supplier.notes && <p className="text-zinc-300">{supplier.notes}</p>}

      <section className="rounded-xl bg-panel p-4">
        <h2 className="mb-4 font-semibold">Когда приезжает</h2>
        <WeekChart predictions={predictions} />
      </section>

      <section className="rounded-xl bg-panel p-4">
        <h2 className="mb-3 font-semibold">Последние приезды</h2>
        {arrivals.length === 0 && <p className="text-zinc-400">Пока нет записей.</p>}
        <ul className="divide-y divide-line">
          {arrivals.slice(0, 30).map((a) => (
            <li key={a.id} className="flex items-center justify-between gap-2 py-2">
              <div>
                <p className="tabular font-medium">{formatDateTime(a.arrived_at, c.tz)}</p>
                {a.comment && <p className="text-sm text-zinc-400">{a.comment}</p>}
              </div>
              <DeleteButton kind="arrival" id={a.id} confirmText="Удалить эту запись о приезде?" />
            </li>
          ))}
        </ul>
      </section>

      <details className="rounded-xl bg-panel p-4">
        <summary className="cursor-pointer font-semibold">Редактировать поставщика</summary>
        <div className="mt-4"><SupplierForm supplier={supplier} /></div>
      </details>
      <DeleteButton kind="supplier" id={id} label="Удалить поставщика и всю историю"
        confirmText={`Удалить «${supplier.name}» вместе со всей историей приездов?`} />
    </main>
  );
}
