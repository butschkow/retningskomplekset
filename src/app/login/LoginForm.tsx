"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"" | "sender" | "sendt" | "fejl">("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        setStatus("sender");
        const { error } = await createClient().auth.signInWithOtp({
          email,
          options: { shouldCreateUser: false, emailRedirectTo: `${window.location.origin}/auth/confirm` },
        });
        setStatus(error ? "fejl" : "sendt");
      }}
    >
      <label>E-mail <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
      <button className="primaer" disabled={status === "sender"}>Send login-link</button>
      {status === "sendt" && <p>Tjek din indbakke. Linket virker én gang.</p>}
      {status === "fejl" && <p className="fejl">Det lykkedes ikke. Er du oprettet som bruger?</p>}
    </form>
  );
}
