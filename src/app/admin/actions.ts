"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { kraevProfil } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { adminKlient } from "@/lib/supabase/admin";
import { EMNER } from "@/lib/sejlads/emner";

const ROLLER = ["admin", "instruktoer", "elev"];
const tekst = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const tilbage = (sti: string, besked: string) => redirect(`${sti}?besked=${encodeURIComponent(besked)}`);

export async function inviterBruger(fd: FormData) {
  await kraevProfil(["admin"]);
  const navn = tekst(fd, "navn"), email = tekst(fd, "email").toLowerCase(), rolle = tekst(fd, "rolle");
  const hold_id = tekst(fd, "hold_id") || null;
  if (!navn || !email || !ROLLER.includes(rolle)) tilbage("/admin/brugere", "Udfyld navn, e-mail og rolle.");
  const db = adminKlient();
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const { data, error } = await db.auth.admin.inviteUserByEmail(email, { redirectTo: `${site}/auth/confirm`, data: { navn } });
  if (error || !data.user) tilbage("/admin/brugere", `Kunne ikke invitere: ${error?.message ?? "ukendt fejl"}`);
  const { error: e2 } = await db.from("profiler").upsert({ id: data.user!.id, navn, email, rolle, hold_id, aktiv: true });
  if (e2) tilbage("/admin/brugere", `Profil fejlede: ${e2.message}`);
  revalidatePath("/admin/brugere");
  tilbage("/admin/brugere", `${navn} er inviteret.`);
}

export async function opdaterBruger(fd: FormData) {
  const mig = await kraevProfil(["admin"]);
  const id = tekst(fd, "id"), rolle = tekst(fd, "rolle");
  const aktiv = fd.get("aktiv") === "on";
  const hold_id = tekst(fd, "hold_id") || null;
  if (!ROLLER.includes(rolle)) return;
  if (id === mig.id && (rolle !== "admin" || !aktiv)) tilbage("/admin/brugere", "Du kan ikke fjerne din egen admin-adgang.");
  await adminKlient().from("profiler").update({ rolle, aktiv, hold_id }).eq("id", id);
  revalidatePath("/admin/brugere");
}

export async function opretHold(fd: FormData) {
  await kraevProfil(["admin"]);
  const navn = tekst(fd, "navn");
  if (navn) await (await createClient()).from("hold").insert({ navn });
  revalidatePath("/admin/brugere");
}

export async function gemForloeb(fd: FormData) {
  await kraevProfil(["admin"]);
  const id = tekst(fd, "id");
  const gyldige = new Set(EMNER.map((e) => e.id as string));
  const emner = fd.getAll("emner").map(String).filter((e) => gyldige.has(e));
  const maxF = tekst(fd, "max_forsoeg");
  const raekke = {
    navn: tekst(fd, "navn"),
    beskrivelse: tekst(fd, "beskrivelse"),
    emner,
    antal_opgaver: Number(tekst(fd, "antal_opgaver")),
    bestaaelse_pct: Number(tekst(fd, "bestaaelse_pct")),
    max_forsoeg: maxF ? Number(maxF) : null,
    aktiv: fd.get("aktiv") === "on",
  };
  if (!raekke.navn || !emner.length) tilbage("/admin/forloeb", "Et forløb skal have navn og mindst ét emne.");
  const supabase = await createClient();
  const { error } = id ? await supabase.from("forloeb").update(raekke).eq("id", id) : await supabase.from("forloeb").insert(raekke);
  if (error) tilbage("/admin/forloeb", `Kunne ikke gemme: ${error.message}`);
  revalidatePath("/admin/forloeb");
  tilbage("/admin/forloeb", "Forløbet er gemt.");
}
