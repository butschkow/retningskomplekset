"use client";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import Baad from "./Baad";
import type { Vejr } from "./Scene3D";
import { klassificer, kursTekst, vindSide, rorpindFor, SIDE_NAVN, modsat, normaliser, type Side } from "@/lib/sejlads/model";
import type { Emne } from "@/lib/sejlads/emner";

const Scene3D = lazy(() => import("./Scene3D"));

const VEJRVALG: { id: Vejr; navn: string }[] = [
  { id: "sol", navn: "Sol" },
  { id: "overskyet", navn: "Overskyet" },
  { id: "regn", navn: "Regn og blæst" },
];

export default function Demo({ type }: { type: Emne["demo"] }) {
  const [vind, setVind] = useState(type === "rorpind" || type === "vendinger" ? 90 : 45);
  const [pind, setPind] = useState<Side | null>(null);
  const [visning, setVisning] = useState<"3d" | "oppefra">("3d");
  const [vejr, setVejr] = useState<Vejr>("sol");
  const [drejer, setDrejer] = useState<string | null>(null);
  const anim = useRef(0);
  useEffect(() => () => cancelAnimationFrame(anim.current), []);

  if (type === "ingen") return null;
  const medRor = type === "rorpind" || type === "vendinger";

  // Rorpind: båden drejer 20° modsat rorpinden. Vinden står stille, så dens vinkel til båden ændres.
  const vaelgPind = (s: Side) => {
    setPind(s);
    const side = vindSide(vind);
    if (!side) return;
    const op = rorpindFor("skaer_op", side) === s;
    setDrejer(`Båden drejer mod ${s === "bagbord" ? "styrbord" : "bagbord"}: du ${op ? (type === "vendinger" ? "skærer op mod en stagvending" : "skærer op") : (type === "vendinger" ? "falder af mod en bomning" : "falder af")}.`);
    const fra = vind, til = normaliser(vind + (s === "bagbord" ? -20 : 20));
    const roligt = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (roligt) { setVind(til); setPind(null); return; }
    const start = performance.now();
    const diff = ((til - fra + 540) % 360) - 180;
    const trin = (nu: number) => {
      const f = Math.min(1, (nu - start) / 1200);
      setVind(normaliser(Math.round((fra + diff * f) / 5) * 5));
      if (f < 1) anim.current = requestAnimationFrame(trin);
      else setPind(null);
    };
    cancelAnimationFrame(anim.current);
    anim.current = requestAnimationFrame(trin);
  };

  const k = klassificer(vind);
  const side = vindSide(vind);
  let tekst = k.halse && side ? kursTekst(k.id, side) : k.navn;
  if (type === "luv" && side) tekst += `. Luv: ${SIDE_NAVN[side].toLowerCase()}, læ: ${SIDE_NAVN[modsat(side)].toLowerCase()}.`;

  return (
    <div className="demo">
      <div className="visningsvalg raekke">
        <div className="segment" role="group" aria-label="Visning">
          <button type="button" className={visning === "3d" ? "valgt" : ""} onClick={() => setVisning("3d")}>3D skråt bagfra</button>
          <button type="button" className={visning === "oppefra" ? "valgt" : ""} onClick={() => setVisning("oppefra")}>Ovenfra</button>
        </div>
        {visning === "3d" && (
          <label className="vejrvalg">Vejr{" "}
            <select value={vejr} onChange={(e) => setVejr(e.target.value as Vejr)}>
              {VEJRVALG.map((v) => <option key={v.id} value={v.id}>{v.navn}</option>)}
            </select>
          </label>
        )}
      </div>
      {visning === "3d" ? (
        <Suspense fallback={<div className="scene3d venter">Indlæser 3D …</div>}><Scene3D vind={vind} onVind={setVind} rorpind={pind} vejr={vejr} /></Suspense>
      ) : (
        <Baad vind={vind} onVind={setVind} sektorer={type === "sektorer"} luvMarkering={type === "luv"} rorpind={pind} />
      )}
      {medRor && (
        <div className="rorknapper">
          <button type="button" className={pind === "bagbord" ? "valgt" : ""} onClick={() => vaelgPind("bagbord")}>← Rorpind mod bagbord</button>
          <button type="button" className={pind === "styrbord" ? "valgt" : ""} onClick={() => vaelgPind("styrbord")}>Rorpind mod styrbord →</button>
        </div>
      )}
      <p className="demo-tekst" aria-live="polite">{tekst}</p>
      {drejer && medRor && <p className="hjaelp">{drejer}</p>}
      <p className="hjaelp">{visning === "3d" ? "Træk på vandet for at flytte vinden. Skift til Ovenfra for at aflæse vinklerne præcist." : "Træk vindmarkøren rundt om båden."}</p>
    </div>
  );
}
