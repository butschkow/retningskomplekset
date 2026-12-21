import Link from "next/link";
import { kraevProfil } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { adminKlient } from "@/lib/supabase/admin";
import { EMNER } from "@/lib/sejlads/emner";

export default async function Oversigt() {
  const profil = await kraevProfil();
  const supabase = await createClient();
  const { data: forloeb } = await supabase.from("forloeb").select("id, navn, beskrivelse, bestaaelse_pct").eq("aktiv", true).order("oprettet");
  const { data: forsoeg } = await adminKlient().from("forsoeg").select("forloeb_id, bestaaet").eq("bruger_id", profil.id).not("afsluttet", "is", null);
  const bestaaet = new Set((forsoeg ?? []).filter((f) => f.bestaaet).map((f) => f.forloeb_id));

  return (
    <main>
      <h1>Hej {profil.navn}</h1>
      <h2>Forløb</h2>
      <div className="kort-liste">
        {(forloeb ?? []).map((f) => (
          <Link key={f.id} href={`/forloeb/${f.id}`} className="kort">
            <h3>{f.navn} {bestaaet.has(f.id) && <span className="maerke">Bestået</span>}</h3>
            <p>{f.beskrivelse}</p>
            <p className="dæmpet">Beståelse: {f.bestaaelse_pct}% rigtige</p>
          </Link>
        ))}
        {!forloeb?.length && <p>Der er ingen aktive forløb.</p>}
      </div>
      <h2>Øv enkelte emner</h2>
      <div className="kort-liste">
        {EMNER.map((e, i) => (
          <Link key={e.id} href={`/emner/${e.id}`} className="kort">
            <div className="nr">Emne {i + 1}</div>
            <h3>{e.navn}</h3>
            <p>{e.kort}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
