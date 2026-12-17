import { kraevProfil } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { adminKlient } from "@/lib/supabase/admin";

export default async function Resultater({ searchParams }: { searchParams: Promise<{ hold?: string }> }) {
  await kraevProfil(["admin", "instruktoer"]);
  const { hold: holdId } = await searchParams;
  const supabase = await createClient();
  const { data: hold } = await supabase.from("hold").select("id, navn").order("navn");
  let q = adminKlient().from("forsoeg")
    .select("id, startet, afsluttet, score, maks, bestaaet, profiler!inner(navn, hold_id), forloeb(navn)")
    .order("startet", { ascending: false }).limit(500);
  if (holdId) q = q.eq("profiler.hold_id", holdId);
  const { data: rows } = await q;
  return (
    <>
      <h1>Resultater</h1>
      <form className="raekke">
        <select name="hold" defaultValue={holdId ?? ""}>
          <option value="">Alle hold</option>
          {(hold ?? []).map((h) => <option key={h.id} value={h.id}>{h.navn}</option>)}
        </select>
        <button>Filtrér</button>
      </form>
      <table>
        <thead><tr><th>Elev</th><th>Forløb</th><th>Startet</th><th>Point</th><th>Resultat</th></tr></thead>
        <tbody>
          {(rows ?? []).map((r) => {
            const p = r.profiler as unknown as { navn: string };
            const f = r.forloeb as unknown as { navn: string } | null;
            return (
              <tr key={r.id}>
                <td>{p?.navn}</td>
                <td>{f?.navn}</td>
                <td>{new Date(r.startet).toLocaleString("da-DK", { timeZone: "Europe/Copenhagen" })}</td>
                <td>{r.afsluttet ? `${r.score} / ${r.maks} (${Math.round(((r.score ?? 0) / (r.maks || 1)) * 100)}%)` : "–"}</td>
                <td>{!r.afsluttet ? "I gang" : r.bestaaet ? "Bestået" : "Ikke bestået"}</td>
              </tr>
            );
          })}
          {!rows?.length && <tr><td colSpan={5}>Ingen forsøg endnu.</td></tr>}
        </tbody>
      </table>
    </>
  );
}
