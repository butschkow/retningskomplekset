import type { EmneId } from "./opgaver";

export type Emne = {
  id: EmneId;
  navn: string;
  kort: string;
  /** Afsnit i lektionen. Tekst er fra undervisningsmaterialet "Retningskomplekset" (2024). */
  lektion: string[];
  demo: "sektorer" | "luv" | "rorpind" | "vendinger" | "vindspring" | "ingen";
};

export const EMNER: Emne[] = [
  {
    id: "vindretninger", navn: "Vindretninger og halse", demo: "sektorer",
    kort: "Hvor kommer vinden fra i forhold til båden?",
    lektion: [
      "Vindretningen beskriver vindens retning i forhold til båden: forfra, agterfra eller et sted derimellem.",
      "Lige forfra er vindens øje. Omkring det ligger no-go zonen, hvor båden ikke kan sejle.",
      "Fra forude og agterud hedder vindretningerne: Bidevind, Foran for tværs, Halvvind, Agten for tværs og Læns.",
      "Halsen fortæller, hvilken side vinden kommer ind fra. Kommer vinden ind fra styrbord, sejler du styrbord halse. Fra bagbord: bagbord halse.",
      "Træk vinden rundt om båden herunder og se, hvad vindretningen hedder.",
    ],
  },
  {
    id: "luv_laa", navn: "Luv og læ", demo: "luv",
    kort: "Hvilken side vinden kommer fra, og hvor rorgængeren sidder.",
    lektion: [
      "Luv side er den side af båden, vinden kommer fra. Læ side er den anden side.",
      "Sejler du styrbord halse, er styrbord luv side og bagbord læ side. Og omvendt.",
      "Rorgængeren sidder normalt i luv side.",
    ],
  },
  {
    id: "skaer_op_fald_af", navn: "Skære op og falde af", demo: "rorpind",
    kort: "Styr mod eller væk fra vindens øje med rorpinden.",
    lektion: [
      "Når du styrer stævnen tættere på vindens øje, skærer du op. Når du styrer væk fra vindens øje, falder du af. Det gælder på begge halser.",
      "Rorpinden bevæges til den modsatte side af den vej, båden skal dreje. Roret i vandet står modsat rorpinden.",
      "Tommelfingerregel: rorpind mod læ = skære op. Rorpind mod luv = falde af.",
    ],
  },
  {
    id: "stagvende_bomme", navn: "Stagvende og bomme", demo: "vendinger",
    kort: "Skift halse gennem vinden med stævnen eller hækken.",
    lektion: [
      "Vil du fra den ene halse til den anden, kan du stagvende eller bomme.",
      "Når du stagvender, skærer du op og fører stævnen gennem vindens øje.",
      "Når du bommer, falder du af og fører hækken gennem vinden.",
      "Typisk vælger man den korteste vej. I hårdt vejr kan man vælge at undgå en bomning og i stedet tage den lange vej rundt.",
    ],
  },
  {
    id: "rumme_skralle", navn: "Vinden rummer og skraller", demo: "vindspring",
    kort: "Når vinden skifter retning i forhold til båden.",
    lektion: [
      "Vinden rummer eller skraller, når den springer i forhold til den fremherskende vind. Det sker ofte tæt på land.",
      "Rummer vinden, flytter den agterud. Du kan nu gå højere.",
      "Skraller vinden, flytter den forud. Du må falde af eller krydse.",
    ],
  },
  {
    id: "sammensat", navn: "Sammensatte opgaver", demo: "ingen",
    kort: "Kombinér alle emner. Lette, middelsvære og svære opgaver.",
    lektion: [
      "Nu kombinerer du emnerne: placér vinden, vælg manøvre, bevæg rorpinden og find luv og læ.",
    ],
  },
];

export const emne = (id: string) => EMNER.find((e) => e.id === id);
