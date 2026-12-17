import "server-only";
import { createClient } from "@supabase/supabase-js";

/** Klient med hemmelig nøgle. Omgår adgangsregler: brug kun efter eget adgangstjek. */
export function adminKlient() {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) throw new Error("SUPABASE_SECRET_KEY mangler i miljøet");
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
