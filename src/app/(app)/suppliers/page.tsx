import Link from "next/link";
import { getContainer } from "@/container";
import { SupplierForm } from "@/components/SupplierForm";

export default async function SuppliersPage() {
  const { suppliers } = await getContainer();
  const list = await suppliers.list();
  return (
    <main className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Поставщики</h1>
      <Link href="/backfill" className="text-sm text-accent">Внести старые приезды</Link>
      <details className="rounded-xl bg-panel p-4">
        <summary className="cursor-pointer font-semibold text-accent">Добавить поставщика</summary>
        <div className="mt-4"><SupplierForm /></div>
      </details>
      {list.length === 0 && <p className="text-zinc-400">Список пуст. Добавьте первого поставщика.</p>}
      <ul className="flex flex-col gap-2">
        {list.map((s) => (
          <li key={s.id}>
            <Link href={`/suppliers/${s.id}`} className="block rounded-xl bg-panel p-4">
              <span className="text-lg font-semibold">{s.name}</span>
              {s.notes && <p className="mt-1 text-sm text-zinc-400">{s.notes}</p>}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
