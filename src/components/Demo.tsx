"use client";
import { useState } from "react";
import Baad from "./Baad";
import { klassificer, kursTekst, vindSide, rorpindFor, SIDE_NAVN, modsat, type Side } from "@/lib/sejlads/model";
import type { Emne } from "@/lib/sejlads/emner";

export default function Demo({ type }: { type: Emne["demo"] }) {
  const [vind, setVind] = useState(45);
  const [pind, setPind] = useState<Side | null>(null);
  if (type === "ingen") return null;
  const k = klassificer(vind);
  const side = vindSide(vind);
  let tekst = k.halse && side ? kursTekst(k.id, side) : k.navn;
  if (type === "luv" && side) tekst += `. Luv: ${SIDE_NAVN[side].toLowerCase()}, læ: ${SIDE_NAVN[modsat(side)].toLowerCase()}.`;
  if ((type === "rorpind" || type === "vendinger") && pind && side) {
    const op = rorpindFor("skaer_op", side) === pind;
    tekst += type === "rorpind"
      ? `. Rorpind mod ${SIDE_NAVN[pind].toLowerCase()}: du ${op ? "skærer op" : "falder af"}.`
      : `. Rorpind mod ${SIDE_NAVN[pind].toLowerCase()}: fortsætter du, ${op ? "stagvender" : "bommer"} du.`;
  }
  return (
    <div className="demo">
      <Baad
        vind={vind} onVind={setVind} sektorer={type === "sektorer"} luvMarkering={type === "luv"}
        rorpind={pind} onRorpind={type === "rorpind" || type === "vendinger" ? setPind : undefined}
      />
      <p className="demo-tekst" aria-live="polite">{tekst}</p>
    </div>
  );
}
