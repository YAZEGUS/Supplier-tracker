"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { deleteArrival, deleteSupplier } from "@/app/actions";

export function DeleteButton({ kind, id, label = "Удалить", confirmText }: { kind: "arrival" | "supplier"; id: string; label?: string; confirmText: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button disabled={pending} className="px-2 py-2 text-sm text-late disabled:opacity-50"
      onClick={() => {
        if (!confirm(confirmText)) return;
        start(async () => {
          await (kind === "arrival" ? deleteArrival(id) : deleteSupplier(id));
          if (kind === "supplier") router.replace("/suppliers");
        });
      }}>{label}</button>
  );
}
