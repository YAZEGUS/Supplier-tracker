"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
/** Раз в минуту пересчитывает статусы («Задерживается»). */
export function AutoRefresh({ seconds = 60 }: { seconds?: number }) {
  const router = useRouter();
  useEffect(() => { const t = setInterval(() => router.refresh(), seconds * 1000); return () => clearInterval(t); }, [router, seconds]);
  return null;
}
