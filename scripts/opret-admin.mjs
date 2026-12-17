// Opretter den første administrator. Kør: node --env-file=.env.local scripts/opret-admin.mjs "Navn" email@eksempel.dk
import { createClient } from "@supabase/supabase-js";

const [navn, email] = process.argv.slice(2);
if (!navn || !email) { console.error('Brug: node --env-file=.env.local scripts/opret-admin.mjs "Navn" email'); process.exit(1); }
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const { data, error } = await db.auth.admin.inviteUserByEmail(email, { redirectTo: `${site}/auth/confirm`, data: { navn } });
if (error) { console.error("Invitation fejlede:", error.message); process.exit(1); }
const { error: e2 } = await db.from("profiler").upsert({ id: data.user.id, navn, email: email.toLowerCase(), rolle: "admin", aktiv: true });
if (e2) { console.error("Profil fejlede:", e2.message); process.exit(1); }
console.log(`${navn} er oprettet som administrator. Tjek ${email} for invitationen.`);
