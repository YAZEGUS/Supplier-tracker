import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "./supabase/server";

/** Пускает только владельца из белого списка (ALLOWED_EMAIL), иначе — на /login. */
export async function requireOwner() {
  const sb = await createSupabaseServerClient();
  const { data: { user } } = await sb.auth.getUser();
  const allowed = process.env.ALLOWED_EMAIL?.trim().toLowerCase();
  if (!user || !allowed || user.email?.toLowerCase() !== allowed) redirect("/login?error=denied");
  return user;
}
