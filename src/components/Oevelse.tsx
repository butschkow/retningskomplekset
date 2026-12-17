"use client";
import { useState } from "react";
import OpgaveVisning from "./OpgaveVisning";
import { bedoem, lavOpgave, offentlig, type EmneId, type Opgave, type Svar } from "@/lib/sejlads/opgaver";

export default function Oevelse({ emne }: { emne: EmneId }) {
  const [opgave, setOpgave] = useState<Opgave | null>(null);
  const [svar, setSvar] = useState<Svar[]>([]);
  const [rettet, setRettet] = useState<boolean[] | null>(null);
  const [point, setPoint] = useState({ score: 0, maks: 0 });

  if (!opgave) {
    return <button className="primaer" onClick={() => setOpgave(lavOpgave(emne))}>Start øvelse</button>;
  }

  const alleBesvaret = opgave.dele.every((_, i) => svar[i] !== undefined && svar[i] !== null);

  return (
    <div>
      <div className="pointlinje">Point i denne øvelse: {point.score} af {point.maks}</div>
      <OpgaveVisning
        opgave={offentlig(opgave)} svar={svar}
        onSvar={(i, s) => setSvar((x) => { const y = [...x]; y[i] = s; return y; })}
        rettet={rettet} facit={rettet ? opgave.facit : null}
      />
      {!rettet ? (
        <button className="primaer" disabled={!alleBesvaret} onClick={() => {
          const r = opgave.facit.map((f, i) => bedoem(f, svar[i] ?? null));
          setRettet(r);
          setPoint((p) => ({ score: p.score + r.filter(Boolean).length, maks: p.maks + r.length }));
        }}>Ret svar</button>
      ) : (
        <>
          <p className="forklaring">{opgave.forklaring}</p>
          <button className="primaer" onClick={() => { setOpgave(lavOpgave(emne)); setSvar([]); setRettet(null); }}>Næste opgave</button>
        </>
      )}
    </div>
  );
}
