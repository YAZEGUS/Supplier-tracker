"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function BottomNav() {
  const path = usePathname();
  const item = (href: string, label: string, active: boolean) => (
    <Link href={href} className={`flex-1 py-4 text-center text-sm font-semibold ${active ? "text-accent" : "text-zinc-400"}`}>{label}</Link>
  );
  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-panel pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex max-w-md">
        {item("/", "Сегодня", path === "/")}
        {item("/suppliers", "Поставщики", path.startsWith("/suppliers"))}
      </div>
    </nav>
  );
}
