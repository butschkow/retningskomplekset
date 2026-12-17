import Link from "next/link";

export default function Forside() {
  return (
    <>
      <section className="hero">
        <h1>Retningskomplekset</h1>
        <p>Træn praktisk sejlads hjemme</p>
      </section>
      <main>
        <p>
          En af de største udfordringer for mange kursister i praktisk sejlads er forståelsen af retningskomplekset:
          vindretninger, halse, luv og læ, at skære op og falde af, stagvende og bomme. Det handler om at vænne sig til
          at tænke på en ny måde, og det kan trænes hjemmefra som supplement til træning på vandet.
        </p>
        <Link href="/login" className="primaer knap">Log ind og start</Link>
      </main>
    </>
  );
}
