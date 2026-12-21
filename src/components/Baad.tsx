"use client";
import { useId, useRef } from "react";
import { KURSER, SNAP_GRADER } from "@/lib/sejlads/vinkler";
import { normaliser, sejlstilling, type Side } from "@/lib/sejlads/model";

type Props = {
  vind: number | null;
  onVind?: (v: number) => void;
  rorpind?: Side | null;
  onRorpind?: (s: Side) => void;
  sektorer?: boolean;
  luvMarkering?: boolean;
  /** Ekstra vind vist som "ny" (fx vindspring). */
  vind2?: number | null;
  label?: string;
  /** Animeret hav, vindstriber og sejl. Ændrer ikke vinklerne. */
  levende?: boolean;
};

// Bølgerækker og vindstriber tegnes i et koordinatsystem drejet efter vinden,
// så de altid bevæger sig fra vindmarkøren hen over båden.
const BOELGE_RAEKKER = Array.from({ length: 15 }, (_, i) => -300 + i * 40);
function boelgeSti(y: number, forskudt: boolean) {
  let d = `M ${-300 + (forskudt ? 20 : 0)} ${y}`;
  for (let i = 0; i < 15; i++) d += " q 10 -6 20 0 m 20 0";
  return d;
}
const STRIBER = [-150, -95, -40, 15, 70, 125, 170];

function Sejl({ vind }: { vind: number }) {
  const { vinkel, side, blafrer } = sejlstilling(vind);
  const fortegn = side === "bagbord" ? 1 : -1;
  const bug = side === "bagbord" ? -24 : 24;
  return (
    <g className={blafrer ? "sejl blafrer" : "sejl"} style={{ transform: `rotate(${fortegn * vinkel}deg)` }}>
      <path d={`M 0 -30 Q ${bug} 25 0 70 Z`} fill="#e0f2fe" stroke="#0e7490" strokeWidth={2} strokeLinejoin="round" />
      <line x1={0} y1={-30} x2={0} y2={70} stroke="#0f172a" strokeWidth={5} strokeLinecap="round" />
    </g>
  );
}

const R = 165;
const pol = (grader: number, r: number) => {
  const a = (grader * Math.PI) / 180;
  return { x: Math.round(Math.sin(a) * r * 100) / 100, y: Math.round(-Math.cos(a) * r * 100) / 100 };
};

function VindMarkoer({ vind, farve = "#0e7490" }: { vind: number; farve?: string }) {
  const c = pol(vind, R);
  // hvid pil der peger ind mod båden (den vej vinden blæser)
  const hale = pol(vind, R + 12), spids = pol(vind, R - 12);
  const v1 = pol(vind - 4, R - 2), v2 = pol(vind + 4, R - 2);
  return (
    <g>
      <circle cx={c.x} cy={c.y} r={21} fill={farve} stroke="#fff" strokeWidth={3} />
      <path d={`M ${hale.x} ${hale.y} L ${spids.x} ${spids.y} M ${v1.x} ${v1.y} L ${spids.x} ${spids.y} L ${v2.x} ${v2.y}`}
        stroke="#fff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </g>
  );
}

function bue(fra: number, til: number, r: number) {
  const a = pol(fra, r), b = pol(til, r);
  const stor = Math.abs(til - fra) > 180 ? 1 : 0;
  return `M ${a.x} ${a.y} A ${r} ${r} 0 ${stor} 1 ${b.x} ${b.y}`;
}

export default function Baad({ vind, onVind, rorpind = null, onRorpind, sektorer, luvMarkering, vind2, label, levende = true }: Props) {
  const ref = useRef<SVGSVGElement>(null);
  const klip = "hav" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const traekker = useRef(false);

  const vinkelFra = (e: React.PointerEvent) => {
    const svg = ref.current!;
    const r = svg.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 620 - 310;
    const y = ((e.clientY - r.top) / r.height) * 464 - 232;
    const g = normaliser((Math.atan2(x, -y) * 180) / Math.PI);
    return normaliser(Math.round(g / SNAP_GRADER) * SNAP_GRADER);
  };

  const side = vind === null ? null : normaliser(vind) === 0 || normaliser(vind) === 180 ? null : normaliser(vind) < 180 ? "styrbord" : "bagbord";
  const pindX = rorpind === "styrbord" ? 34 : rorpind === "bagbord" ? -34 : 0;

  return (
    <div className="baad">
      <svg
        ref={ref}
        viewBox="-310 -232 620 464"
        role={onVind ? "slider" : "img"}
        aria-label={label ?? "Båden set oppefra"}
        aria-valuenow={vind ?? undefined}
        tabIndex={onVind ? 0 : undefined}
        style={{ touchAction: onVind ? "none" : undefined, cursor: onVind ? "grab" : undefined }}
        onPointerDown={onVind ? (e) => { traekker.current = true; (e.target as Element).setPointerCapture?.(e.pointerId); onVind(vinkelFra(e)); } : undefined}
        onPointerMove={onVind ? (e) => { if (traekker.current) onVind(vinkelFra(e)); } : undefined}
        onPointerUp={() => { traekker.current = false; }}
        onKeyDown={onVind ? (e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); onVind(normaliser((vind ?? 0) + SNAP_GRADER)); }
          if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); onVind(normaliser((vind ?? 0) - SNAP_GRADER)); }
        } : undefined}
      >
        <defs><clipPath id={klip}><circle r={R + 12} /></clipPath></defs>
        <circle r={R + 12} fill="#ecfeff" />
        {levende && (
          <g clipPath={`url(#${klip})`} aria-hidden="true">
            <g transform={`rotate(${vind ?? 0})`}>
              <g className="boelger">
                {BOELGE_RAEKKER.map((y, i) => <path key={y} d={boelgeSti(y, i % 2 === 1)} stroke="#a5f3fc" strokeWidth={2.5} strokeLinecap="round" fill="none" />)}
              </g>
              {vind !== null && STRIBER.map((x, i) => (
                <line key={x} className="vindstribe" style={{ animationDelay: `${(i * 0.37) % 2.2}s` }}
                  x1={x} y1={-20} x2={x} y2={20} stroke="#fff" strokeWidth={3} strokeLinecap="round" />
              ))}
            </g>
          </g>
        )}
        <circle r={R} fill="none" stroke="#a5f3fc" strokeWidth={1.5} strokeDasharray="3 7" />
        {sektorer && KURSER.filter((k) => k.id !== "vindens_oeje").map((k) => (
          <g key={k.id}>
            {[1, -1].map((s) => {
              const fra = s === 1 ? k.fra : 360 - k.til, til = s === 1 ? k.til : 360 - k.fra;
              const farve = k.id === "no_go" ? "#94a3b8" : k.id === "laens" ? "#0f172a" : s === 1 ? "#16a34a" : "#dc2626";
              const midt = (fra + til) / 2;
              const m = pol(midt, 204);
              const anker = midt < 10 || midt > 350 || Math.abs(midt - 180) < 10 ? "middle" : midt < 180 ? "start" : "end";
              return (
                <g key={s}>
                  <path d={bue(fra + 2, til - 2, 190)} stroke={farve} strokeWidth={9} strokeLinecap="round" fill="none" />
                  {(k.id !== "laens" || s === 1) && (
                    <text x={m.x} y={m.y} fontSize={16} fontWeight={600} textAnchor={anker} dominantBaseline="middle" fill={farve}>
                      {k.id === "laens" ? "Læns" : k.navn}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        ))}
        {sektorer && <text x={0} y={-212} fontSize={17} fontWeight={600} fill="#0f172a" textAnchor="middle">Vindens øje</text>}

        {/* skrog */}
        <path
          d="M 0 -115 C 55 -75 62 -10 55 100 L -55 100 C -62 -10 -55 -75 0 -115 Z"
          fill="#fff" stroke="#0f172a" strokeWidth={3}
        />
        {luvMarkering && side && (
          <>
            <path d={side === "styrbord" ? "M 0 -112 C 52 -74 59 -10 52 97 L 0 97 Z" : "M 0 -112 C -52 -74 -59 -10 -52 97 L 0 97 Z"} fill="#a5f3fc" />
            <text x={side === "styrbord" ? 28 : -28} y={20} fontSize={16} fontWeight={600} textAnchor="middle">Luv</text>
            <text x={side === "styrbord" ? -28 : 28} y={20} fontSize={16} fontWeight={600} textAnchor="middle">Læ</text>
          </>
        )}
        {levende && vind !== null && <Sejl vind={vind} />}
        <text x={-70} y={0} fontSize={15} fontWeight={600} fill="#dc2626" textAnchor="end">Bagbord</text>
        <text x={70} y={0} fontSize={15} fontWeight={600} fill="#16a34a">Styrbord</text>

        {/* rorpind og ror */}
        <line x1={0} y1={98} x2={-pindX * 0.5} y2={128} stroke="#94a3b8" strokeWidth={6} strokeLinecap="round" />
        <line x1={0} y1={98} x2={pindX} y2={40} stroke="#0f172a" strokeWidth={6} strokeLinecap="round" />
        <circle cx={pindX} cy={40} r={7} fill="#0f172a" />

        {vind2 !== null && vind2 !== undefined && <VindMarkoer vind={vind2} farve="#f59e0b" />}
        {vind !== null && <VindMarkoer vind={vind} />}
      </svg>
      {onRorpind && (
        <div className="rorknapper">
          <button type="button" className={rorpind === "bagbord" ? "valgt" : ""} onClick={() => onRorpind("bagbord")}>← Rorpind mod bagbord</button>
          <button type="button" className={rorpind === "styrbord" ? "valgt" : ""} onClick={() => onRorpind("styrbord")}>Rorpind mod styrbord →</button>
        </div>
      )}
    </div>
  );
}
