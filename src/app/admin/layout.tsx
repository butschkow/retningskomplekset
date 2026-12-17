import Link from "next/link";
import { kraevProfil } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const p = await kraevProfil(["admin", "instruktoer"]);
  return (
    <main>
      <nav className="faner">
        {p.rolle === "admin" && <Link href="/admin/brugere">Brugere og hold</Link>}
        {p.rolle === "admin" && <Link href="/admin/forloeb">Forløb</Link>}
        <Link href="/admin/resultater">Resultater</Link>
      </nav>
      {children}
    </main>
  );
}
