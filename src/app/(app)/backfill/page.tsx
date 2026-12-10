import { getContainer } from "@/container";
import { BackfillForm } from "@/components/BackfillForm";

export default async function BackfillPage() {
  const { suppliers, tz } = await getContainer();
  const list = await suppliers.list();
  return (
    <main className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Внести старые приезды</h1>
      <BackfillForm suppliers={list.map((s) => ({ id: s.id, name: s.name }))} tz={tz} />
    </main>
  );
}
