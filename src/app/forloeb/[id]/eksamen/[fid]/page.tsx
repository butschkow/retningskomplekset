import Link from "next/link";
import { notFound } from "next/navigation";
import { kraevProfil } from "@/lib/auth";
import { adminKlient } from "@/lib/supabase/admin";
import { offentlig, type Opgave, type Svar } from "@/lib/sejlads/opgaver";
import Eksamen from "./Eksamen";
import Resultat from "./Resultat";

export default async function EksamenSide({ params }: { params: Promise<{ id: string; fid: string }> }) {
  const profil = await kraevProfil();
  const { id, fid } = await params;
  const { data: fs } = await adminKlient().from("forsoeg").select("*, forloeb(navn, bestaaelse_pct)")
    .eq("id", fid).eq("bruger_id", profil.id).maybeSingle();
  if (!fs) notFound();
  const opgaver = fs.opgaver as Opgave[];
  const f = fs.forloeb as { navn: string; bestaaelse_pct: number };

  if (!fs.afsluttet) {
    return (
      <main>
        <h1>Eksamen: {f.navn}</h1>
        <p className="dæmpet">Besvar alle opgaver og aflever til sidst. Du ser resultatet bagefter.</p>
        <Eksamen forsoegId={fid} opgaver={opgaver.map(offentlig)} />
      </main>
    );
  }
  const pct = fs.maks ? Math.round((fs.score / fs.maks) * 100) : 0;
  return (
    <main>
      <h1>Resultat: {f.navn}</h1>
      <div className={`resultat ${fs.bestaaet ? "ok" : "ikke"}`}>
        <strong>{fs.bestaaet ? "Bestået" : "Ikke bestået"}</strong>
        <span>{fs.score} af {fs.maks} point ({pct}%). Grænsen er {f.bestaaelse_pct}%.</span>
      </div>
      <Resultat opgaver={opgaver} svar={fs.svar as Svar[][]} resultat={fs.resultat as boolean[][]} />
      <Link href={`/forloeb/${id}`} className="primaer knap">Tilbage til forløbet</Link>
    </main>
  );
}
