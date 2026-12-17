import { kraevProfil } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { EMNER } from "@/lib/sejlads/emner";
import { gemForloeb } from "../actions";

type F = { id: string; navn: string; beskrivelse: string; emner: string[]; antal_opgaver: number; bestaaelse_pct: number; max_forsoeg: number | null; aktiv: boolean };

function Formular({ f }: { f?: F }) {
  return (
    <form action={gemForloeb} className="kasse formular">
      {f && <input type="hidden" name="id" value={f.id} />}
      <label>Navn <input name="navn" defaultValue={f?.navn} required /></label>
      <label>Beskrivelse <input name="beskrivelse" defaultValue={f?.beskrivelse} /></label>
      <fieldset>
        <legend>Emner (i rækkefølge)</legend>
        {EMNER.map((e) => (
          <label key={e.id}><input type="checkbox" name="emner" value={e.id} defaultChecked={f ? f.emner.includes(e.id) : true} /> {e.navn}</label>
        ))}
      </fieldset>
      <div className="raekke">
        <label>Antal opgaver i eksamen <input name="antal_opgaver" type="number" min={1} max={100} defaultValue={f?.antal_opgaver ?? 12} required /></label>
        <label>Beståelsesgrænse (% rigtige delsvar) <input name="bestaaelse_pct" type="number" min={1} max={100} defaultValue={f?.bestaaelse_pct ?? 80} required /></label>
        <label>Maks. antal forsøg (tom = ubegrænset) <input name="max_forsoeg" type="number" min={1} defaultValue={f?.max_forsoeg ?? ""} /></label>
        <label><input type="checkbox" name="aktiv" defaultChecked={f?.aktiv ?? true} /> Aktiv</label>
      </div>
      <button className="primaer">{f ? "Gem ændringer" : "Opret forløb"}</button>
    </form>
  );
}

export default async function ForloebAdmin({ searchParams }: { searchParams: Promise<{ besked?: string }> }) {
  await kraevProfil(["admin"]);
  const { besked } = await searchParams;
  const { data } = await (await createClient()).from("forloeb").select("*").order("oprettet");
  return (
    <>
      <h1>Forløb</h1>
      {besked && <p className="besked">{besked}</p>}
      <p className="dæmpet">
        Hvert rigtigt delsvar giver 1 point. Grænsen er i procent, så den holder, selv om antallet af opgaver ændres.
        Eksamensopgaver genereres på ny ved hvert forsøg.
      </p>
      {((data ?? []) as F[]).map((f) => <Formular key={f.id} f={f} />)}
      <h2>Nyt forløb</h2>
      <Formular />
    </>
  );
}
