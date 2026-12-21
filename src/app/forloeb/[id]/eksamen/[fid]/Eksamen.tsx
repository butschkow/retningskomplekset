"use client";
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import OpgaveVisning from "@/components/OpgaveVisning";
import type { OffentligOpgave, Svar } from "@/lib/sejlads/opgaver";
import { afleverForsoeg } from "../../../actions";

export default function Eksamen({ forsoegId, opgaver }: { forsoegId: string; opgaver: OffentligOpgave[] }) {
  const router = useRouter();
  const [svar, setSvar] = useState<Svar[][]>(() => opgaver.map(() => []));
  const [afventer, start] = useTransition();
  const [bekraeft, setBekraeft] = useState(false);
  const [venter, setVenter] = useState<string | null>(null);
  const mangler = opgaver.reduce((n, o, i) => n + o.dele.filter((_, j) => svar[i][j] === undefined || svar[i][j] === null).length, 0);
  const iGang = svar.some((r) => r.some((x) => x != null)) && !afventer;

  // Advar, før man forlader en påbegyndt eksamen via et link (fx i toppen) eller ved at lukke fanen.
  useEffect(() => {
    if (!iGang) return;
    const klik = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      e.stopPropagation();
      setVenter(a.getAttribute("href"));
    };
    const luk = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    document.addEventListener("click", klik, true);
    window.addEventListener("beforeunload", luk);
    return () => { document.removeEventListener("click", klik, true); window.removeEventListener("beforeunload", luk); };
  }, [iGang]);

  const aflever = () => start(() => afleverForsoeg(forsoegId, opgaver.map((o, i) => o.dele.map((_, j) => svar[i][j] ?? null))));

  return (
    <>
      {opgaver.map((o, i) => (
        <OpgaveVisning key={i} nr={i + 1} opgave={o} svar={svar[i]}
          onSvar={(j, s) => setSvar((x) => x.map((r, k) => (k === i ? Object.assign([...r], { [j]: s }) : r)))} />
      ))}
      <div className="aflever">
        {mangler > 0 && <p className="dæmpet">{mangler} delsvar mangler. Ubesvarede tæller som forkerte.</p>}
        {bekraeft ? (
          <span className="raekke">
            <span>Aflever med {mangler} manglende delsvar?</span>
            <button onClick={() => setBekraeft(false)}>Fortsæt med at svare</button>
            <button className="primaer" style={{ marginTop: 0 }} onClick={aflever}>Aflever</button>
          </span>
        ) : (
          <button className="primaer" disabled={afventer} onClick={() => (mangler > 0 ? setBekraeft(true) : aflever())}>
            {afventer ? "Afleverer …" : "Aflever"}
          </button>
        )}
      </div>
      {venter && (
        <div className="advarsel" role="alertdialog" aria-label="Forlad eksamen">
          <span>Du er midt i eksamen. Forlader du den, går dine svar tabt.</span>
          <span className="raekke">
            <button onClick={() => setVenter(null)}>Bliv i eksamen</button>
            <button className="fare" onClick={() => { const h = venter; setVenter(null); router.push(h); }}>Forlad</button>
          </span>
        </div>
      )}
    </>
  );
}
