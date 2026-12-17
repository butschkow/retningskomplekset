import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";

export type Rolle = "admin" | "instruktoer" | "elev";
export type Profil = { id: string; navn: string; email: string; rolle: Rolle; aktiv: boolean; hold_id: string | null };

/** Kræver login og en aktiv profil. Ellers videre til login. */
export async function kraevProfil(roller?: Rolle[]): Promise<Profil> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const uid = data?.claims?.sub;
  if (!uid) redirect("/login");
  const { data: profil } = await supabase.from("profiler").select("*").eq("id", uid).maybeSingle<Profil>();
  if (!profil || !profil.aktiv) redirect("/login?fejl=ingen-adgang");
  if (roller && !roller.includes(profil.rolle)) redirect("/oversigt");
  return profil;
}
