import Link from "next/link";
import { notFound } from "next/navigation";
import { kraevProfil } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { adminKlient } from "@/lib/supabase/admin";
import { emne } from "@/lib/sejlads/emner";
import { startForsoeg } from "../actions";

export default async function ForloebSide({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ fejl?: string }> }) {
  const profil = await kraevProfil();
  const { id } = await params;
  const { fejl } = await searchParams;
  const { data: f } = await (await createClient()).from("forloeb").select("*").eq("id", id).maybeSingle();
  if (!f) notFound();
  const { data: forsoeg } = await adminKlient().from("forsoeg").select("id, startet, afsluttet, score, maks, bestaaet")
    .eq("bruger_id", profil.id).eq("forloeb_id", id).order("startet", { ascending: false });
  const brugt = forsoeg?.length ?? 0;
  const tilbage = f.max_forsoeg ? f.max_forsoeg - brugt : null;

  return (
    <main>
      <h1>{f.navn}</h1>
      <p>{f.beskrivelse}</p>
      <h2>1. Gennemgå emnerne</h2>
      <ol className="trin">
        {(f.emner as string[]).map((e) => {
          const em = emne(e);
          return em ? <li key={e}><Link href={`/emner/${e}`}>{em.navn}</Link> <span className="dæmpet">{em.kort}</span></li> : null;
        })}
      </ol>
      <h2>2. Eksamen</h2>
      <p>
        {f.antal_opgaver} opgaver fra emnerne. Hvert rigtigt delsvar giver 1 point. Du består med mindst {f.bestaaelse_pct}% rigtige.
        {tilbage !== null && ` Du har ${Math.max(tilbage, 0)} forsøg tilbage.`} Opgaverne er nye ved hvert forsøg.
      </p>
      {fejl === "max" && <p className="fejl">Du har brugt alle dine forsøg.</p>}
      {(tilbage === null || tilbage > 0 || forsoeg?.some((x) => !x.afsluttet)) && (
        <form action={startForsoeg.bind(null, id)}>
          <button className="primaer">{forsoeg?.some((x) => !x.afsluttet) ? "Fortsæt eksamen" : "Start eksamen"}</button>
        </form>
      )}
      {!!forsoeg?.length && (
        <>
          <h2>Dine forsøg</h2>
          <table>
            <thead><tr><th>Startet</th><th>Point</th><th>Resultat</th><th></th></tr></thead>
            <tbody>
              {forsoeg.map((x) => (
                <tr key={x.id}>
                  <td>{new Date(x.startet).toLocaleString("da-DK", { timeZone: "Europe/Copenhagen" })}</td>
                  <td>{x.afsluttet ? `${x.score} / ${x.maks}` : "–"}</td>
                  <td>{!x.afsluttet ? "I gang" : x.bestaaet ? "Bestået" : "Ikke bestået"}</td>
                  <td><Link href={`/forloeb/${id}/eksamen/${x.id}`}>Se</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </main>
  );
}
