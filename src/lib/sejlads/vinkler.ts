/**
 * VINKELGRÆNSER – SKAL VERIFICERES FAGLIGT
 *
 * Al bedømmelse af "placér vinden" bygger på denne ene tabel.
 * Ret tallene her, så retter hele appen sig (lektioner, øvelser og eksamen).
 *
 * Konvention:
 *  - Vindvinklen er den retning vinden kommer FRA, målt i grader med uret
 *    fra bådens stævn: 0° = lige forfra, 90° = ind fra styrbord tværs,
 *    180° = lige agterfra, 270° = ind fra bagbord tværs.
 *  - Tabellen bruger den absolutte vinkel fra stævnen (0–180°). Siden
 *    (styrbord/bagbord) afgøres af om vinklen er under eller over 180°.
 *  - Intervallerne skal dække 0–180° uden huller og overlap.
 *    "fra" er inklusiv, "til" er eksklusiv (sidste interval er inklusiv 180).
 *  - "midt" bruges når appen selv viser en vindretning, så eksempler aldrig
 *    ligger tæt på en grænse.
 */
export const KURSER = [
  { id: "vindens_oeje", navn: "Vindens øje", fra: 0, til: 20, midt: 0, sejlbar: false, halse: false },
  { id: "no_go", navn: "No-go zone", fra: 20, til: 40, midt: 30, sejlbar: false, halse: true },
  { id: "bidevind", navn: "Bidevind", fra: 40, til: 60, midt: 48, sejlbar: true, halse: true },
  { id: "foran_for_tvaers", navn: "Foran for tværs", fra: 60, til: 80, midt: 70, sejlbar: true, halse: true },
  { id: "halvvind", navn: "Halvvind", fra: 80, til: 100, midt: 90, sejlbar: true, halse: true },
  { id: "agten_for_tvaers", navn: "Agten for tværs", fra: 100, til: 160, midt: 132, sejlbar: true, halse: true },
  { id: "laens", navn: "Læns", fra: 160, til: 180, midt: 180, sejlbar: true, halse: false },
] as const;

/** Vinklen appen snapper til, når eleven trækker vinden rundt. */
export const SNAP_GRADER = 5;
