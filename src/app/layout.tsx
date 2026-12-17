import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import "./globals.css";

export const metadata: Metadata = {
  title: "Retningskomplekset",
  description: "Træn praktisk sejlads hjemme: vindretninger, halse, luv og læ, manøvrer.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  let rolle: string | null = null;
  if (data?.claims?.sub) {
    const { data: p } = await supabase.from("profiler").select("rolle").eq("id", data.claims.sub).maybeSingle();
    rolle = p?.rolle ?? null;
  }
  return (
    <html lang="da">
      <body>
        <header className="top">
          <Link href={rolle ? "/oversigt" : "/"} className="logo">Retningskomplekset</Link>
          <nav>
            {rolle && <Link href="/oversigt">Oversigt</Link>}
            {(rolle === "admin" || rolle === "instruktoer") && <Link href="/admin">Administration</Link>}
            {data?.claims ? (
              <form action="/auth/logout" method="post"><button className="link">Log ud</button></form>
            ) : (
              <Link href="/login">Log ind</Link>
            )}
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}
