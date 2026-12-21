import Link from "next/link";
import Baad from "@/components/Baad";
import { EMNER } from "@/lib/sejlads/emner";

export default function Forside() {
  return (
    <>
      <section className="hero">
        <div className="hero-indhold">
          <div>
            <h1>Retningskomplekset</h1>
            <p className="undertitel">Træn praktisk sejlads hjemme</p>
            <p>
              Vindretninger, halse, luv og læ, at skære op og falde af, stagvende og bomme. Det handler om at vænne sig
              til at tænke på en ny måde, og det kan trænes hjemmefra som supplement til træning på vandet.
            </p>
            <Link href="/login" className="primaer knap">Log ind og start</Link>
          </div>
          <Baad vind={48} sektorer label="Båd set oppefra med vinden ind fra styrbord" />
        </div>
      </section>
      <main>
        <h2>Det lærer du</h2>
        <div className="kort-liste">
          {EMNER.map((e, i) => (
            <div key={e.id} className="kort">
              <div className="nr">Emne {i + 1}</div>
              <h3>{e.navn}</h3>
              <p>{e.kort}</p>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
