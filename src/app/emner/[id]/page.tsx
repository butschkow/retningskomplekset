import { notFound } from "next/navigation";
import { kraevProfil } from "@/lib/auth";
import { emne } from "@/lib/sejlads/emner";
import Demo from "@/components/Demo";
import Oevelse from "@/components/Oevelse";

export default async function EmneSide({ params }: { params: Promise<{ id: string }> }) {
  await kraevProfil();
  const { id } = await params;
  const e = emne(id);
  if (!e) notFound();
  return (
    <main>
      <h1>{e.navn}</h1>
      <section className="lektion">
        <h2>Forklaring</h2>
        {e.lektion.map((t, i) => <p key={i}>{t}</p>)}
        <Demo type={e.demo} />
      </section>
      <section>
        <h2>Øv dig</h2>
        <p className="dæmpet">Øvelser giver point undervejs, men tæller ikke med i et forløb. Hver opgave er ny.</p>
        <Oevelse emne={e.id} />
      </section>
    </main>
  );
}
