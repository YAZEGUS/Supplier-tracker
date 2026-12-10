"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createSupabaseBrowserClient } from "@/infrastructure/supabase/client";

function LoginForm() {
  const router = useRouter();
  const denied = useSearchParams().get("error") === "denied";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(denied ? "Доступ запрещён для этого аккаунта." : null);
  const [busy, setBusy] = useState(false);
  const sb = createSupabaseBrowserClient();

  useEffect(() => { if (denied) sb.auth.signOut(); }, [denied]); // eslint-disable-line react-hooks/exhaustive-deps

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(null);
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) { setError(`${error.message}${error.status ? ` (${error.status})` : ""}`); setBusy(false); return; }
    router.replace("/"); router.refresh();
  }
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 p-6">
      <h1 className="text-2xl font-bold">Приёмка</h1>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <input className="input" type="email" placeholder="Email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="input" type="password" placeholder="Пароль" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="text-sm text-late">{error}</p>}
        <button className="btn bg-accent text-black disabled:opacity-50" disabled={busy}>Войти</button>
      </form>
    </main>
  );
}
export default function LoginPage() { return <Suspense><LoginForm /></Suspense>; }
