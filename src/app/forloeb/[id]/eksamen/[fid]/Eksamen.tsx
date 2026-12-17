"use client";
import { useState, useTransition } from "react";
import OpgaveVisning from "@/components/OpgaveVisning";
import type { OffentligOpgave, Svar } from "@/lib/sejlads/opgaver";
import { afleverForsoeg } from "../../../actions";

export default function Eksamen({ forsoegId, opgaver }: { forsoegId: string; opgaver: OffentligOpgave[] }) {
  const [svar, setSvar] = useState<Svar[][]>(() => opgaver.map(() => []));
  const [afventer, start] = useTransition();
  const mangler = opgaver.reduce((n, o, i) => n + o.dele.filter((_, j) => svar[i][j] === undefined || svar[i][j] === null).length, 0);
  return (
    <>
      {opgaver.map((o, i) => (
        <OpgaveVisning key={i} nr={i + 1} opgave={o} svar={svar[i]}
          onSvar={(j, s) => setSvar((x) => x.map((r, k) => (k === i ? Object.assign([...r], { [j]: s }) : r)))} />
      ))}
      <div className="aflever">
        {mangler > 0 && <p className="dæmpet">{mangler} delsvar mangler. Ubesvarede tæller som forkerte.</p>}
        <button className="primaer" disabled={afventer} onClick={() => {
          if (mangler > 0 && !window.confirm(`${mangler} delsvar mangler. Aflever alligevel?`)) return;
          start(() => afleverForsoeg(forsoegId, opgaver.map((o, i) => o.dele.map((_, j) => svar[i][j] ?? null))));
        }}>{afventer ? "Afleverer …" : "Aflever"}</button>
      </div>
    </>
  );
}
