# Retningskomplekset

Web-app til at træne retningskomplekset i fritidssejlads hjemme: vindretninger og halse, luv og læ,
skære op og falde af, stagvende og bomme, vinden rummer og skraller, samt sammensatte opgaver.
Bygget på undervisningsmaterialet "Retningskomplekset" (2024).

Stack: Next.js 16 (App Router), TypeScript, Supabase (Postgres, Auth) i EU (Frankfurt).

## Faglig verifikation

Alle vinkelgrænser for vindretninger ligger i én fil: [`src/lib/sejlads/vinkler.ts`](src/lib/sejlads/vinkler.ts).
De er et udkast og skal godkendes af en instruktør. Retter du tallene der, retter lektioner, øvelser og eksamen sig.

Regler for rorpind, korteste vej (stagvende/bomme) og rummer/skraller ligger i
[`src/lib/sejlads/model.ts`](src/lib/sejlads/model.ts) og er testet mod eksemplerne i PPTX'en.

## Point og beståelse

- Hvert rigtigt delsvar giver 1 point. En sammensat opgave med 4 delspørgsmål giver op til 4 point.
- Beståelsesgrænsen sættes i procent pr. forløb, så den holder, når antallet af opgaver ændres.
- Eksamensopgaver genereres på ny ved hvert forsøg. Admin kan begrænse antal forsøg.
- Eksamen rettes på serveren. Facit sendes ikke til browseren under eksamen.

## Roller

- **Administrator**: opretter og inviterer brugere, hold og forløb.
- **Instruktør**: ser resultater.
- **Elev**: lektioner, øvelser og forløb.

Brugere logger ind med et link på e-mail (ingen kodeord). Kun inviterede brugere kan logge ind.

## Opsætning

1. `cp .env.example .env.local` og indsæt `SUPABASE_SECRET_KEY` fra Supabase > Project Settings > API Keys.
2. `npm install`
3. Opret den første administrator: `npm run opret-admin -- "Dit navn" din@email.dk`
4. `npm run dev` og åbn http://localhost:3000

I Supabase > Authentication:
- **Sign In / Providers**: slå "Allow new users to sign up" fra (kun invitation).
- **URL Configuration**: sæt Site URL til appens adresse og tilføj `http://localhost:3000/**` og produktionsadressen under Redirect URLs.
- Supabase' indbyggede mailafsender er begrænset til få mails i timen. Opsæt egen SMTP før rigtige hold inviteres.

Databaseskemaet ligger i `supabase/migrations/`.

## Test

`npm test` kører enhedstests af vinkler, regler og opgavegenerator.
