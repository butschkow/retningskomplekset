import { describe, expect, it } from "vitest";
import { KURSER } from "./vinkler";
import { klassificer, korstesteVej, rorpindFor, rumSkral, vindFor, vindSide } from "./model";
import { bedoem, lavOpgave, lavEksamen, retOpgaver, type EmneId } from "./opgaver";

describe("vinkeltabel", () => {
  it("dækker 0–180 uden huller", () => {
    expect(KURSER[0].fra).toBe(0);
    for (let i = 1; i < KURSER.length; i++) expect(KURSER[i].fra).toBe(KURSER[i - 1].til);
    expect(KURSER.at(-1)!.til).toBe(180);
    for (const k of KURSER) expect(klassificer(k.midt).id).toBe(k.id);
  });
});

describe("model", () => {
  it("halse og side", () => {
    expect(vindSide(45)).toBe("styrbord");
    expect(vindSide(315)).toBe("bagbord");
    expect(klassificer(315).id).toBe("bidevind");
    expect(klassificer(180).id).toBe("laens");
    expect(klassificer(350).id).toBe("vindens_oeje");
  });
  it("rorpind modsat drejning (eksempler fra PPTX)", () => {
    // Foran for tværs, styrbord halse: falde af → rorpind mod luv (styrbord)
    expect(rorpindFor("fald_af", "styrbord")).toBe("styrbord");
    expect(rorpindFor("skaer_op", "styrbord")).toBe("bagbord");
    // Bidevind bagbord: stagvende → rorpind mod læ (styrbord)
    expect(rorpindFor("stagvend", "bagbord")).toBe("styrbord");
    expect(rorpindFor("bom", "bagbord")).toBe("bagbord");
  });
  it("korteste vej (PPTX slide 64, 66, 70, 71)", () => {
    expect(korstesteVej(vindFor("halvvind", "bagbord"), vindFor("agten_for_tvaers", "styrbord"))).toBe("bom");
    expect(korstesteVej(vindFor("halvvind", "bagbord"), vindFor("bidevind", "styrbord"))).toBe("stagvend");
    expect(korstesteVej(vindFor("foran_for_tvaers", "bagbord"), vindFor("foran_for_tvaers", "styrbord"))).toBe("stagvend");
    expect(korstesteVej(vindFor("agten_for_tvaers", "styrbord"), vindFor("halvvind", "bagbord"))).toBe("bom");
  });
  it("rummer/skraller", () => {
    expect(rumSkral(vindFor("bidevind", "styrbord"), vindFor("halvvind", "styrbord"))).toBe("rummer");
    expect(rumSkral(vindFor("bidevind", "styrbord"), vindFor("vindens_oeje", null))).toBe("skraller");
  });
});

describe("bedømmelse", () => {
  it("placér vind", () => {
    const f = { type: "placer_vind" as const, kurs: "bidevind" as const, halse: "styrbord" as const };
    expect(bedoem(f, 45)).toBe(true);
    expect(bedoem(f, 315)).toBe(false);
    expect(bedoem(f, 90)).toBe(false);
    expect(bedoem({ type: "placer_vind", kurs: "laens", halse: null }, 180)).toBe(true);
    expect(bedoem({ type: "placer_vind", luvSide: "bagbord" }, 270)).toBe(true);
    expect(bedoem({ type: "placer_vind", luvSide: "bagbord" }, 350)).toBe(false);
  });
});

describe("generator", () => {
  const emner: EmneId[] = ["vindretninger", "luv_laa", "skaer_op_fald_af", "stagvende_bomme", "rumme_skralle", "sammensat"];
  it("facit passer til dele, og facit er løseligt", () => {
    for (const e of emner) for (let i = 0; i < 300; i++) {
      const o = lavOpgave(e);
      expect(o.facit.length).toBe(o.dele.length);
      o.facit.forEach((f, j) => {
        const d = o.dele[j];
        expect(d.type).toBe(f.type);
        if (f.type === "valg" && d.type === "valg") for (const k of f.korrekt) expect(d.valg.map((v) => v.id)).toContain(k);
      });
    }
  });
  it("retter en eksamen", () => {
    const ops = lavEksamen(emner, 12);
    const r = retOpgaver(ops, ops.map(() => []));
    expect(r.score).toBe(0);
    expect(r.maks).toBe(ops.reduce((s, o) => s + o.facit.length, 0));
  });
});

import { sejlstilling } from "./model";
describe("sejlstilling", () => {
  it("bommen står i læ og åbner mere jo mere agterlig vind", () => {
    expect(sejlstilling(48)).toMatchObject({ side: "bagbord", blafrer: false });
    expect(sejlstilling(312).side).toBe("styrbord");
    expect(sejlstilling(132).vinkel).toBeGreaterThan(sejlstilling(48).vinkel);
    expect(sejlstilling(0).blafrer).toBe(true);
    expect(sejlstilling(30).blafrer).toBe(true);
  });
});
