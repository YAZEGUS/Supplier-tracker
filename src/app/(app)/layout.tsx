import { getContainer } from "@/container";
import { requireOwner } from "@/infrastructure/auth";
import { ArrivalSheet } from "@/components/ArrivalSheet";
import { BottomNav } from "@/components/BottomNav";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireOwner();
  const { suppliers, tz } = await getContainer();
  const list = await suppliers.list();
  return (
    <div className="mx-auto min-h-dvh max-w-md px-4 pb-40 pt-[max(1rem,env(safe-area-inset-top))]">
      {children}
      <ArrivalSheet suppliers={list.map((s) => ({ id: s.id, name: s.name }))} tz={tz} />
      <BottomNav />
    </div>
  );
}
