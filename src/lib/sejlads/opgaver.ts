import {
  type KursId, type Side, type Manoevre,
  SIDE_NAVN, MANOEVRE_NAVN, MANOEVRE_NUTID, klassificer, kurs, kursTekst, korstesteVej, modsat, rorpindFor,
  rumSkral, vindFor, vindSide,
} from "./model";

export type EmneId =
  | "vindretninger" | "luv_laa" | "skaer_op_fald_af" | "stagvende_bomme" | "rumme_skralle" | "sammensat";

/** Facit holdes adskilt fra det eleven ser, så eksamen kan rettes på serveren. */
export type Facit =
  | { type: "placer_vind"; kurs?: KursId; halse?: Side | null; luvSide?: Side }
  | { type: "rorpind"; side: Side }
  | { type: "valg"; korrekt: string[] };

export type Del =
  | { type: "placer_vind"; tekst: string; startVind?: number | null }
  | { type: "rorpind"; tekst: string; vind: number }
  | { type: "valg"; tekst: string; vind?: number | null; valg: { id: string; tekst: string }[] };

export type Opgave = {
  emne: EmneId;
  svaerhed: 1 | 2 | 3;
  kontekst?: string;
  dele: Del[];
  facit: Facit[];
  forklaring: string;
};

/** Det eleven får til eksamen: uden facit og forklaring. */
export type OffentligOpgave = Omit<Opgave, "facit" | "forklaring">;
export const offentlig = (o: Opgave): OffentligOpgave => ({ emne: o.emne, svaerhed: o.svaerhed, kontekst: o.kontekst, dele: o.dele });

export type Svar = number | string | null;

export function bedoem(facit: Facit, svar: Svar): boolean {
  if (svar === null || svar === undefined) return false;
  switch (facit.type) {
    case "placer_vind": {
      if (typeof svar !== "number") return false;
      const k = klassificer(svar);
      const side = vindSide(svar);
      if (facit.luvSide) return side === facit.luvSide && k.sejlbar && k.halse;
      if (facit.kurs && k.id !== facit.kurs) return false;
      if (facit.halse && kurs(facit.kurs!).halse && side !== facit.halse) return false;
      return true;
    }
    case "rorpind":
      return svar === facit.side;
    case "valg":
      return typeof svar === "string" && facit.korrekt.includes(svar);
  }
}

// ---------- tilfældighed ----------
type Rng = () => number;
const vaelg = <T,>(rng: Rng, xs: readonly T[]): T => xs[Math.floor(rng() * xs.length)];
const SIDER: Side[] = ["styrbord", "bagbord"];
const SEJLBARE_MED_HALSE: KursId[] = ["bidevind", "foran_for_tvaers", "halvvind", "agten_for_tvaers"];
const ALLE_NAVNGIVNE: KursId[] = ["vindens_oeje", ...SEJLBARE_MED_HALSE, "laens"];

const sideValg = [
  { id: "styrbord", tekst: "Styrbord" },
  { id: "bagbord", tekst: "Bagbord" },
];

// ---------- generatorer pr. emne ----------
function vindretninger(rng: Rng): Opgave {
  if (rng() < 0.6) {
    const k = vaelg(rng, ALLE_NAVNGIVNE);
    const h = kurs(k).halse ? vaelg(rng, SIDER) : null;
    return {
      emne: "vindretninger", svaerhed: 1,
      dele: [{ type: "placer_vind", tekst: `Placér vinden, så båden ${k === "vindens_oeje" ? "er i" : "sejler"}: ${kursTekst(k, h)}` }],
      facit: [{ type: "placer_vind", kurs: k, halse: h }],
      forklaring: k === "vindens_oeje"
        ? "Vindens øje er når vinden kommer lige forfra. Båden kan ikke sejle her."
        : `${kurs(k).navn} ligger mellem ${kurs(k).fra}° og ${kurs(k).til}° fra stævnen.${h ? ` ${SIDE_NAVN[h]} halse betyder at vinden kommer ind fra ${SIDE_NAVN[h].toLowerCase()} side.` : ""}`,
    };
  }
  const k = vaelg(rng, SEJLBARE_MED_HALSE);
  const h = vaelg(rng, SIDER);
  const vind = vindFor(k, h);
  return {
    emne: "vindretninger", svaerhed: 1,
    dele: [
      { type: "valg", tekst: "Hvilken vindretning sejler båden?", vind, valg: ALLE_NAVNGIVNE.map((id) => ({ id, tekst: kurs(id).navn })) },
      { type: "valg", tekst: "Hvilken halse sejler båden?", vind, valg: sideValg },
    ],
    facit: [{ type: "valg", korrekt: [k] }, { type: "valg", korrekt: [h] }],
    forklaring: `Båden sejler ${kursTekst(k, h)}. Halsen er den side vinden kommer ind fra.`,
  };
}

function luvLaa(rng: Rng): Opgave {
  const r = rng();
  if (r < 0.5) {
    const k = vaelg(rng, SEJLBARE_MED_HALSE);
    const h = vaelg(rng, SIDER);
    const vind = vindFor(k, h);
    return {
      emne: "luv_laa", svaerhed: 1,
      dele: [
        { type: "valg", tekst: "Hvilken side af båden er luv side?", vind, valg: sideValg },
        { type: "valg", tekst: "Hvilken side af båden er læ side?", vind, valg: sideValg },
        { type: "valg", tekst: "I hvilken side sidder rorgængeren normalt?", vind, valg: sideValg },
      ],
      facit: [{ type: "valg", korrekt: [h] }, { type: "valg", korrekt: [modsat(h)] }, { type: "valg", korrekt: [h] }],
      forklaring: `På ${SIDE_NAVN[h].toLowerCase()} halse er ${SIDE_NAVN[h].toLowerCase()} luv side og ${SIDE_NAVN[modsat(h)].toLowerCase()} læ side. Rorgængeren sidder normalt i luv.`,
    };
  }
  const side = vaelg(rng, SIDER);
  const bliver = vaelg(rng, ["luv", "læ"] as const);
  const luv = bliver === "luv" ? side : modsat(side);
  return {
    emne: "luv_laa", svaerhed: 1,
    dele: [
      { type: "placer_vind", tekst: `Placér vinden, så ${SIDE_NAVN[side].toLowerCase()} side bliver ${bliver} side.` },
      { type: "valg", tekst: "I hvilken side bør rorgængeren sidde?", valg: sideValg },
    ],
    facit: [{ type: "placer_vind", luvSide: luv }, { type: "valg", korrekt: [luv] }],
    forklaring: `Alle vindretninger på ${SIDE_NAVN[luv].toLowerCase()} halse gør ${SIDE_NAVN[luv].toLowerCase()} til luv side. Rorgængeren sidder i luv.`,
  };
}

function skaerOpFaldAf(rng: Rng): Opgave {
  const k = vaelg(rng, SEJLBARE_MED_HALSE);
  const h = vaelg(rng, SIDER);
  const vind = vindFor(k, h);
  const m: Manoevre = vaelg(rng, ["skaer_op", "fald_af"] as const);
  if (rng() < 0.7) {
    return {
      emne: "skaer_op_fald_af", svaerhed: 1,
      kontekst: `Båden sejler ${kursTekst(k, h)}.`,
      dele: [{ type: "rorpind", tekst: `Bevæg rorpinden, så du ${MANOEVRE_NUTID[m]}.`, vind }],
      facit: [{ type: "rorpind", side: rorpindFor(m, h) }],
      forklaring: `At ${MANOEVRE_NAVN[m]} er at dreje ${m === "skaer_op" ? "mod" : "væk fra"} vindens øje, altså mod ${SIDE_NAVN[m === "skaer_op" ? h : modsat(h)].toLowerCase()}. Rorpinden går modsat: mod ${SIDE_NAVN[rorpindFor(m, h)].toLowerCase()}.`,
    };
  }
  const pind = vaelg(rng, SIDER);
  const svar = pind === modsat(h) ? "skaer_op" : "fald_af";
  return {
    emne: "skaer_op_fald_af", svaerhed: 1,
    kontekst: `Båden sejler ${kursTekst(k, h)}.`,
    dele: [{
      type: "valg", tekst: `Du bevæger rorpinden mod ${SIDE_NAVN[pind].toLowerCase()}. Hvad sker der?`, vind,
      valg: [{ id: "skaer_op", tekst: "Jeg skærer op" }, { id: "fald_af", tekst: "Jeg falder af" }],
    }],
    facit: [{ type: "valg", korrekt: [svar] }],
    forklaring: "Rorpind mod læ = skære op. Rorpind mod luv = falde af.",
  };
}

function stagvendeBomme(rng: Rng): Opgave {
  const r = rng();
  if (r < 0.5) {
    const m: Manoevre = vaelg(rng, ["stagvend", "bom"] as const);
    const k: KursId = m === "stagvend" ? vaelg(rng, ["bidevind", "foran_for_tvaers"] as const) : vaelg(rng, ["agten_for_tvaers", "halvvind"] as const);
    const h = vaelg(rng, SIDER);
    return {
      emne: "stagvende_bomme", svaerhed: 2,
      kontekst: `Båden sejler ${kursTekst(k, h)}.`,
      dele: [{ type: "rorpind", tekst: `Bevæg rorpinden, så du ${MANOEVRE_NUTID[m]}.`, vind: vindFor(k, h) }],
      facit: [{ type: "rorpind", side: rorpindFor(m, h) }],
      forklaring: m === "stagvend"
        ? "Ved en stagvending skærer man op og fører stævnen gennem vindens øje: rorpinden mod læ."
        : "Ved en bomning falder man af og fører hækken gennem vindens øje: rorpinden mod luv.",
    };
  }
  // korteste vej mellem to halser
  for (;;) {
    const k1 = vaelg(rng, SEJLBARE_MED_HALSE), k2 = vaelg(rng, SEJLBARE_MED_HALSE);
    const h1 = vaelg(rng, SIDER), h2 = modsat(h1);
    const v1 = vindFor(k1, h1), v2 = vindFor(k2, h2);
    const vej = korstesteVej(v1, v2);
    if (vej === "begge") continue;
    return {
      emne: "stagvende_bomme", svaerhed: 2,
      kontekst: `Du sejler ${kursTekst(k1, h1)} og vil sejle ${kursTekst(k2, h2)}.`,
      dele: [{
        type: "valg", tekst: "Hvad er den korteste vej: stagvende eller bomme?", vind: v1,
        valg: [{ id: "stagvend", tekst: "Stagvende" }, { id: "bom", tekst: "Bomme" }],
      }],
      facit: [{ type: "valg", korrekt: [vej] }],
      forklaring: vej === "stagvend"
        ? "Vejen gennem vindens øje (med stævnen) er kortest, så man stagvender."
        : "Vejen med hækken gennem vinden er kortest, så man bommer.",
    };
  }
}

function rummeSkralle(rng: Rng): Opgave {
  if (rng() < 0.4) {
    const rs = vaelg(rng, ["rummer", "skraller"] as const);
    const k = vaelg(rng, ["foran_for_tvaers", "halvvind"] as const);
    const h = vaelg(rng, SIDER);
    return {
      emne: "rumme_skralle", svaerhed: 1,
      kontekst: `Du sejler ${kursTekst(k, h)}. Vinden ${rs}.`,
      dele: [{
        type: "valg", tekst: "Hvilken vej flytter vinden sig i forhold til båden?", vind: vindFor(k, h),
        valg: [{ id: "agterud", tekst: "Agterud (mod hækken)" }, { id: "forud", tekst: "Forud (mod stævnen)" }],
      }],
      facit: [{ type: "valg", korrekt: [rs === "rummer" ? "agterud" : "forud"] }],
      forklaring: "Når vinden rummer, flytter den agterud. Når den skraller, flytter den forud.",
    };
  }
  const h = vaelg(rng, SIDER);
  const i1 = Math.floor(rng() * SEJLBARE_MED_HALSE.length);
  let i2 = Math.floor(rng() * SEJLBARE_MED_HALSE.length);
  if (i2 === i1) i2 = (i1 + 1) % SEJLBARE_MED_HALSE.length;
  const k1 = SEJLBARE_MED_HALSE[i1], k2 = SEJLBARE_MED_HALSE[i2];
  const v1 = vindFor(k1, h), v2 = vindFor(k2, h);
  const svar = rumSkral(v1, v2)!;
  return {
    emne: "rumme_skralle", svaerhed: 1,
    kontekst: `Du sejler ${kursTekst(k1, h)}. Vinden skifter, så du nu sejler ${kursTekst(k2, h)} på samme kurs.`,
    dele: [{
      type: "valg", tekst: "Rummer eller skraller vinden?", vind: v1,
      valg: [{ id: "rummer", tekst: "Vinden rummer" }, { id: "skraller", tekst: "Vinden skraller" }],
    }],
    facit: [{ type: "valg", korrekt: [svar] }],
    forklaring: svar === "rummer"
      ? "Vinden er flyttet agterud: den rummer, og du kan gå højere."
      : "Vinden er flyttet forud: den skraller, og du må falde af eller krydse.",
  };
}

function sammensat(rng: Rng): Opgave {
  const niveau = vaelg(rng, [1, 2, 3] as const);
  if (niveau === 1) {
    const k = vaelg(rng, SEJLBARE_MED_HALSE), h = vaelg(rng, SIDER);
    const m: Manoevre = vaelg(rng, ["skaer_op", "fald_af"] as const);
    return {
      emne: "sammensat", svaerhed: 1,
      dele: [
        { type: "placer_vind", tekst: `Placér vinden: ${kursTekst(k, h)}.` },
        { type: "rorpind", tekst: `Bevæg rorpinden, så du ${MANOEVRE_NUTID[m]}.`, vind: vindFor(k, h) },
      ],
      facit: [{ type: "placer_vind", kurs: k, halse: h }, { type: "rorpind", side: rorpindFor(m, h) }],
      forklaring: `Skære op: rorpind mod læ. Falde af: rorpind mod luv. Her er luv ${SIDE_NAVN[h].toLowerCase()}.`,
    };
  }
  for (;;) {
    const k1 = vaelg(rng, SEJLBARE_MED_HALSE), k2 = vaelg(rng, SEJLBARE_MED_HALSE);
    const h1 = vaelg(rng, SIDER), h2 = modsat(h1);
    const v1 = vindFor(k1, h1), v2 = vindFor(k2, h2);
    const vej = korstesteVej(v1, v2);
    if (vej === "begge") continue;
    const dele: Del[] = [
      { type: "placer_vind", tekst: `Placér vinden på den nye vindretning: ${kursTekst(k2, h2)}.`, startVind: v1 },
      { type: "valg", tekst: "Vil du stagvende eller bomme?", vind: v1, valg: [{ id: "stagvend", tekst: "Stagvende" }, { id: "bom", tekst: "Bomme" }] },
      { type: "rorpind", tekst: "Hvordan bevæger du rorpinden for at komme til den nye vindretning?", vind: v1 },
    ];
    const facit: Facit[] = [
      { type: "placer_vind", kurs: k2, halse: h2 },
      { type: "valg", korrekt: [vej] },
      { type: "rorpind", side: rorpindFor(vej, h1) },
    ];
    if (niveau === 3) {
      dele.push({ type: "valg", tekst: "Hvilken side er luv side ved den nye vindretning?", vind: null, valg: sideValg });
      facit.push({ type: "valg", korrekt: [h2] });
    }
    return {
      emne: "sammensat", svaerhed: niveau,
      kontekst: `Du sejler ${kursTekst(k1, h1)} og vil sejle ${kursTekst(k2, h2)}.`,
      dele, facit,
      forklaring: `Korteste vej er at ${MANOEVRE_NAVN[vej]}. Rorpinden går mod ${SIDE_NAVN[rorpindFor(vej, h1)].toLowerCase()} (${vej === "stagvend" ? "læ" : "luv"} på den gamle halse). Den nye luv side er ${SIDE_NAVN[h2].toLowerCase()}.`,
    };
  }
}

const GENERATORER: Record<EmneId, (rng: Rng) => Opgave> = {
  vindretninger, luv_laa: luvLaa, skaer_op_fald_af: skaerOpFaldAf,
  stagvende_bomme: stagvendeBomme, rumme_skralle: rummeSkralle, sammensat,
};

export function lavOpgave(emne: EmneId, rng: Rng = Math.random): Opgave {
  return GENERATORER[emne](rng);
}

/** N opgaver fordelt på emnerne på skift. */
export function lavEksamen(emner: EmneId[], antal: number, rng: Rng = Math.random): Opgave[] {
  return Array.from({ length: antal }, (_, i) => lavOpgave(emner[i % emner.length], rng));
}

export function retOpgaver(opgaver: Opgave[], svar: Svar[][]) {
  let score = 0, maks = 0;
  const resultat = opgaver.map((o, i) =>
    o.facit.map((f, j) => {
      maks += 1;
      const ok = bedoem(f, svar[i]?.[j] ?? null);
      if (ok) score += 1;
      return ok;
    }),
  );
  return { score, maks, resultat };
}
