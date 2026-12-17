"use server";
import { redirect } from "next/navigation";
import { kraevProfil } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { adminKlient } from "@/lib/supabase/admin";
import { lavEksamen, retOpgaver, type EmneId, type Opgave, type Svar } from "@/lib/sejlads/opgaver";

export async function startForsoeg(forloebId: string) {
  const profil = await kraevProfil();
  const { data: f } = await (await createClient()).from("forloeb").select("*").eq("id", forloebId).eq("aktiv", true).maybeSingle();
  if (!f) redirect("/oversigt");
  const db = adminKlient();
  const { data: tidligere } = await db.from("forsoeg").select("id, afsluttet").eq("bruger_id", profil.id).eq("forloeb_id", forloebId);
  const aaben = tidligere?.find((t) => !t.afsluttet);
  if (aaben) redirect(`/forloeb/${forloebId}/eksamen/${aaben.id}`);
  const brugt = tidligere?.length ?? 0;
  if (f.max_forsoeg && brugt >= f.max_forsoeg) redirect(`/forloeb/${forloebId}?fejl=max`);
  const opgaver = lavEksamen(f.emner as EmneId[], f.antal_opgaver);
  const { data: ny, error } = await db.from("forsoeg").insert({ bruger_id: profil.id, forloeb_id: forloebId, opgaver }).select("id").single();
  if (error) throw error;
  redirect(`/forloeb/${forloebId}/eksamen/${ny.id}`);
}

export async function afleverForsoeg(forsoegId: string, svar: Svar[][]) {
  const profil = await kraevProfil();
  const db = adminKlient();
  const { data: fs } = await db.from("forsoeg").select("*, forloeb(bestaaelse_pct)").eq("id", forsoegId).eq("bruger_id", profil.id).maybeSingle();
  if (!fs) redirect("/oversigt");
  if (!fs.afsluttet) {
    const { score, maks, resultat } = retOpgaver(fs.opgaver as Opgave[], svar);
    const pct = (fs.forloeb as { bestaaelse_pct: number }).bestaaelse_pct;
    await db.from("forsoeg").update({
      svar, resultat, score, maks, bestaaet: maks > 0 && (score / maks) * 100 >= pct, afsluttet: new Date().toISOString(),
    }).eq("id", forsoegId).is("afsluttet", null);
  }
  redirect(`/forloeb/${fs.forloeb_id}/eksamen/${forsoegId}`);
}
