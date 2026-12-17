"use client";
import Baad from "./Baad";
import type { Facit, OffentligOpgave, Svar } from "@/lib/sejlads/opgaver";
import { vindFor, SIDE_NAVN, type Side } from "@/lib/sejlads/model";

type Props = {
  opgave: OffentligOpgave;
  svar: Svar[];
  onSvar: (delIndex: number, svar: Svar) => void;
  /** Sat efter retning: korrekt pr. del. */
  rettet?: boolean[] | null;
  facit?: Facit[] | null;
  nr?: number;
};

function facitVind(f: Facit): number | null {
  if (f.type !== "placer_vind") return null;
  if (f.luvSide) return f.luvSide === "styrbord" ? 90 : 270;
  return f.kurs ? vindFor(f.kurs, f.halse ?? null) : null;
}

export default function OpgaveVisning({ opgave, svar, onSvar, rettet, facit, nr }: Props) {
  const laast = !!rettet;
  return (
    <div className="opgave">
      {nr !== undefined && <div className="opgave-nr">Opgave {nr}</div>}
      {opgave.kontekst && <p className="kontekst">{opgave.kontekst}</p>}
      {opgave.dele.map((d, i) => {
        const s = svar[i] ?? null;
        const ok = rettet?.[i];
        const f = facit?.[i];
        return (
          <div key={i} className={`del ${ok === true ? "rigtig" : ok === false ? "forkert" : ""}`}>
            <p className="del-tekst">
              {opgave.dele.length > 1 && <span className="del-nr">{String.fromCharCode(97 + i)})</span>} {d.tekst}
            </p>
            {d.type === "placer_vind" && (
              <>
                <Baad
                  vind={typeof s === "number" ? s : d.startVind ?? null}
                  onVind={laast ? undefined : (v) => onSvar(i, v)}
                  vind2={laast && ok === false && f ? facitVind(f) : null}
                  label="Træk vinden rundt om båden"
                />
                {!laast && <p className="hjaelp">Træk den sorte vindmarkør rundt om båden, eller brug piletasterne.</p>}
                {laast && ok === false && <p className="hjaelp">Den blå markør viser en rigtig placering.</p>}
              </>
            )}
            {d.type === "rorpind" && (
              <>
                <Baad vind={d.vind} rorpind={(s as Side) ?? null} onRorpind={laast ? undefined : (v) => onSvar(i, v)} />
                {laast && ok === false && f?.type === "rorpind" && <p className="hjaelp">Rigtigt: rorpind mod {SIDE_NAVN[f.side].toLowerCase()}.</p>}
              </>
            )}
            {d.type === "valg" && (
              <>
                {d.vind !== undefined && d.vind !== null && <Baad vind={d.vind} />}
                <div className="valg">
                  {d.valg.map((v) => {
                    const erFacit = laast && f?.type === "valg" && f.korrekt.includes(v.id);
                    return (
                      <button
                        key={v.id} type="button" disabled={laast}
                        className={`${s === v.id ? "valgt" : ""} ${erFacit ? "facit" : ""}`}
                        onClick={() => onSvar(i, v.id)}
                      >
                        {v.tekst}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
            {ok !== undefined && <div className="mark">{ok ? "✔ Rigtigt" : "✘ Forkert"}</div>}
          </div>
        );
      })}
    </div>
  );
}
