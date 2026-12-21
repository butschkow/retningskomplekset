import { KURSER } from "./vinkler";

export type Side = "styrbord" | "bagbord";
export type KursId = (typeof KURSER)[number]["id"];
export type Kurs = (typeof KURSER)[number];

export const SIDE_NAVN: Record<Side, string> = { styrbord: "Styrbord", bagbord: "Bagbord" };
export const modsat = (s: Side): Side => (s === "styrbord" ? "bagbord" : "styrbord");

export function normaliser(grader: number): number {
  return ((grader % 360) + 360) % 360;
}

/** Absolut vinkel fra stævnen, 0–180. */
export function absVinkel(vind: number): number {
  const v = normaliser(vind);
  return v <= 180 ? v : 360 - v;
}

/** Hvilken side vinden kommer ind fra (= luv side = halse). Null lige for/agter. */
export function vindSide(vind: number): Side | null {
  const v = normaliser(vind);
  if (v === 0 || v === 180) return null;
  return v < 180 ? "styrbord" : "bagbord";
}

export function kurs(id: KursId): Kurs {
  const k = KURSER.find((k) => k.id === id);
  if (!k) throw new Error(`Ukendt kurs ${id}`);
  return k;
}

export function klassificer(vind: number): Kurs {
  const a = absVinkel(vind);
  return KURSER.find((k) => a >= k.fra && (a < k.til || (k.til === 180 && a === 180)))!;
}

/** Vindvinkel (0–360) for en kurs og halse, midt i intervallet. */
export function vindFor(id: KursId, halse: Side | null): number {
  const k = kurs(id);
  if (!k.halse || halse === null) return k.midt;
  return halse === "styrbord" ? k.midt : normaliser(360 - k.midt);
}

export function kursTekst(id: KursId, halse: Side | null): string {
  const k = kurs(id);
  return k.halse && halse ? `${k.navn}, ${SIDE_NAVN[halse]} halse` : k.navn;
}

export type Manoevre = "skaer_op" | "fald_af" | "stagvend" | "bom";
export const MANOEVRE_NAVN: Record<Manoevre, string> = {
  skaer_op: "skære op",
  fald_af: "falde af",
  stagvend: "stagvende",
  bom: "bomme",
};
export const MANOEVRE_NUTID: Record<Manoevre, string> = {
  skaer_op: "skærer op",
  fald_af: "falder af",
  stagvend: "stagvender",
  bom: "bommer",
};

/**
 * Hvilken side rorpinden skal mod. Rorpinden bevæges modsat den vej båden skal dreje.
 * Skære op/stagvende = dreje mod vinden (luv) → rorpind mod læ.
 * Falde af/bomme = dreje væk fra vinden → rorpind mod luv.
 */
export function rorpindFor(manoevre: Manoevre, halse: Side): Side {
  return manoevre === "skaer_op" || manoevre === "stagvend" ? modsat(halse) : halse;
}

/**
 * Korteste vej mellem to halser: stagvending hvis vinklen gennem vindens øje
 * er kortest, ellers bomning. "begge" hvis lige langt.
 */
export function korstesteVej(fraVind: number, tilVind: number): "stagvend" | "bom" | "begge" {
  const a = absVinkel(fraVind) + absVinkel(tilVind);
  const gennemStaevn = a;
  const gennemHaek = 360 - a;
  if (gennemStaevn === gennemHaek) return "begge";
  return gennemStaevn < gennemHaek ? "stagvend" : "bom";
}

/** Rummer = vinden flytter agterud (større vinkel). Skraller = forud. */
export function rumSkral(fraVind: number, tilVind: number): "rummer" | "skraller" | null {
  const d = absVinkel(tilVind) - absVinkel(fraVind);
  if (d === 0) return null;
  return d > 0 ? "rummer" : "skraller";
}

/**
 * Hvordan storsejlet står for en given vind (til visning, ikke bedømmelse).
 * vinkel: bommens vinkel fra midterlinjen i grader. side: hvilken side bommen står i (altid læ).
 * blafrer: sejlet kan ikke trække (vindens øje / no-go).
 */
export function sejlstilling(vind: number): { vinkel: number; side: Side; blafrer: boolean } {
  const a = absVinkel(vind);
  const k = klassificer(vind);
  const luv = vindSide(vind) ?? "styrbord";
  const side = modsat(luv);
  if (!k.sejlbar) return { vinkel: 0, side, blafrer: true };
  const vinkel = Math.max(8, Math.min(85, (a - 30) * 0.6));
  return { vinkel: Math.round(vinkel), side, blafrer: false };
}
