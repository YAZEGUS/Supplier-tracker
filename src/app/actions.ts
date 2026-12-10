"use server";
import { revalidatePath } from "next/cache";
import { getContainer } from "@/container";
import { requireOwner } from "@/infrastructure/auth";
import { zonedLocalToDate } from "@/lib/time";

type Result = { ok: true } | { ok: false; error: string };

async function run(fn: (c: Awaited<ReturnType<typeof getContainer>>) => Promise<void>): Promise<Result> {
  await requireOwner(); // redirect бросает исключение — вне try
  try {
    await fn(await getContainer());
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Ошибка" };
  }
}
const clean = (s?: string | null) => (s?.trim() ? s.trim() : null);
const days = (d: number[]) => [...new Set(d)].filter((x) => Number.isInteger(x) && x >= 0 && x <= 6).sort();

export async function logArrival(i: { supplierId: string; localTime?: string; comment?: string }) {
  return run(async (c) => {
    const at = i.localTime ? zonedLocalToDate(i.localTime, c.tz) : new Date();
    if (isNaN(+at)) throw new Error("Некорректное время");
    await c.arrivals.create({ supplier_id: i.supplierId, arrived_at: at.toISOString(), comment: clean(i.comment) });
  });
}
export async function deleteArrival(id: string) {
  return run((c) => c.arrivals.delete(id));
}
export async function createSupplier(i: { name: string; expected_days: number[]; notes?: string }) {
  return run(async (c) => {
    if (!i.name.trim()) throw new Error("Укажите название");
    await c.suppliers.create({ name: i.name.trim(), expected_days: days(i.expected_days), notes: clean(i.notes) });
  });
}
export async function updateSupplier(id: string, i: { name: string; expected_days: number[]; notes?: string }) {
  return run(async (c) => {
    if (!i.name.trim()) throw new Error("Укажите название");
    await c.suppliers.update(id, { name: i.name.trim(), expected_days: days(i.expected_days), notes: clean(i.notes) });
  });
}
export async function deleteSupplier(id: string) {
  return run((c) => c.suppliers.delete(id));
}

export async function logArrivalsBulk(i: { date: string; items: { supplierId: string; time: string }[] }) {
  return run(async (c) => {
    for (const it of i.items) {
      const at = zonedLocalToDate(`${i.date}T${it.time}`, c.tz);
      if (isNaN(+at)) throw new Error("Некорректное время");
      await c.arrivals.create({ supplier_id: it.supplierId, arrived_at: at.toISOString(), comment: null });
    }
  });
}
