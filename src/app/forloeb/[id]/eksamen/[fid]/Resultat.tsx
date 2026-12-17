"use client";
import OpgaveVisning from "@/components/OpgaveVisning";
import { offentlig, type Opgave, type Svar } from "@/lib/sejlads/opgaver";

export default function Resultat({ opgaver, svar, resultat }: { opgaver: Opgave[]; svar: Svar[][]; resultat: boolean[][] }) {
  return (
    <>
      {opgaver.map((o, i) => (
        <div key={i}>
          <OpgaveVisning nr={i + 1} opgave={offentlig(o)} svar={svar[i] ?? []} onSvar={() => {}} rettet={resultat[i]} facit={o.facit} />
          {resultat[i]?.some((r) => !r) && <p className="forklaring">{o.forklaring}</p>}
        </div>
      ))}
    </>
  );
}
