import { kraevProfil, type Profil } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { inviterBruger, opdaterBruger, opretHold } from "../actions";

const ROLLE_NAVN = { admin: "Administrator", instruktoer: "Instruktør", elev: "Elev" };

export default async function Brugere({ searchParams }: { searchParams: Promise<{ besked?: string }> }) {
  await kraevProfil(["admin"]);
  const { besked } = await searchParams;
  const supabase = await createClient();
  const [{ data: brugere }, { data: hold }] = await Promise.all([
    supabase.from("profiler").select("*").order("navn"),
    supabase.from("hold").select("id, navn").order("navn"),
  ]);
  const holdValg = (valgt: string | null) => (
    <select name="hold_id" defaultValue={valgt ?? ""}>
      <option value="">Intet hold</option>
      {(hold ?? []).map((h) => <option key={h.id} value={h.id}>{h.navn}</option>)}
    </select>
  );
  return (
    <>
      <h1>Brugere og hold</h1>
      {besked && <p className="besked">{besked}</p>}
      <section className="kasse">
        <h2>Opret og invitér bruger</h2>
        <p className="dæmpet">Brugeren får en e-mail med et link til at logge ind. Der er ingen kodeord.</p>
        <form action={inviterBruger} className="raekke">
          <input name="navn" placeholder="Navn" required />
          <input name="email" type="email" placeholder="E-mail" required />
          <select name="rolle" defaultValue="elev">
            {Object.entries(ROLLE_NAVN).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          {holdValg(null)}
          <button className="primaer">Invitér</button>
        </form>
      </section>
      <section className="kasse">
        <h2>Hold</h2>
        <p>{(hold ?? []).map((h) => h.navn).join(", ") || "Ingen hold endnu."}</p>
        <form action={opretHold} className="raekke">
          <input name="navn" placeholder="Nyt hold, fx Forår 2027" required />
          <button>Opret hold</button>
        </form>
      </section>
      <h2>Brugere ({brugere?.length ?? 0})</h2>
      <table>
        <thead><tr><th>Navn</th><th>E-mail</th><th>Rolle</th><th>Hold</th><th>Aktiv</th><th></th></tr></thead>
        <tbody>
          {((brugere ?? []) as Profil[]).map((b) => (
            <tr key={b.id}>
              <td>{b.navn}</td>
              <td>{b.email}</td>
              <td colSpan={4}>
                <form action={opdaterBruger} className="raekke">
                  <input type="hidden" name="id" value={b.id} />
                  <select name="rolle" defaultValue={b.rolle}>
                    {Object.entries(ROLLE_NAVN).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                  {holdValg(b.hold_id)}
                  <label><input type="checkbox" name="aktiv" defaultChecked={b.aktiv} /> Aktiv</label>
                  <button>Gem</button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
