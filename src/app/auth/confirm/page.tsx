"use client";
import { useEffect, useState } from "react";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

/**
 * Landingssted for invitations- og login-links. Håndterer alle tre former Supabase
 * kan sende: ?token_hash=…&type=…, ?code=… (PKCE) og #access_token=… (invitation).
 */
export default function Bekraeft() {
  const [fejl, setFejl] = useState(false);
  useEffect(() => {
    (async () => {
      const supabase = createClient();
      const q = new URLSearchParams(window.location.search);
      const h = new URLSearchParams(window.location.hash.slice(1));
      let error: unknown = null;
      if (q.get("token_hash") && q.get("type")) {
        ({ error } = await supabase.auth.verifyOtp({ token_hash: q.get("token_hash")!, type: q.get("type") as EmailOtpType }));
      } else if (q.get("code")) {
        ({ error } = await supabase.auth.exchangeCodeForSession(q.get("code")!));
      } else if (h.get("access_token") && h.get("refresh_token")) {
        ({ error } = await supabase.auth.setSession({ access_token: h.get("access_token")!, refresh_token: h.get("refresh_token")! }));
      } else {
        error = new Error("Intet token");
      }
      if (error) setFejl(true);
      else window.location.replace("/oversigt");
    })();
  }, []);
  return (
    <main className="smal">
      {fejl ? <p className="fejl">Linket er udløbet eller ugyldigt. <a href="/login">Bed om et nyt.</a></p> : <p>Logger ind …</p>}
    </main>
  );
}
