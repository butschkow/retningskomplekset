"use client";
import { useRef } from "react";
import { KURSER, SNAP_GRADER } from "@/lib/sejlads/vinkler";
import { normaliser, type Side } from "@/lib/sejlads/model";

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
};

const R = 165;
const pol = (grader: number, r: number) => {
  const a = (grader * Math.PI) / 180;
  return { x: Math.round(Math.sin(a) * r * 100) / 100, y: Math.round(-Math.cos(a) * r * 100) / 100 };
};

function VindMarkoer({ vind, farve = "#111" }: { vind: number; farve?: string }) {
  const c = pol(vind, R);
  // hvid pil der peger ind mod båden (den vej vinden blæser)
  const hale = pol(vind, R + 12), spids = pol(vind, R - 12);
  const v1 = pol(vind - 4, R - 2), v2 = pol(vind + 4, R - 2);
  return (
    <g>
      <circle cx={c.x} cy={c.y} r={20} fill={farve} />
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

export default function Baad({ vind, onVind, rorpind = null, onRorpind, sektorer, luvMarkering, vind2, label }: Props) {
  const ref = useRef<SVGSVGElement>(null);
  const traekker = useRef(false);

  const vinkelFra = (e: React.PointerEvent) => {
    const svg = ref.current!;
    const r = svg.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 600 - 300;
    const y = ((e.clientY - r.top) / r.height) * 460 - 230;
    const g = normaliser((Math.atan2(x, -y) * 180) / Math.PI);
    return normaliser(Math.round(g / SNAP_GRADER) * SNAP_GRADER);
  };

  const side = vind === null ? null : normaliser(vind) === 0 || normaliser(vind) === 180 ? null : normaliser(vind) < 180 ? "styrbord" : "bagbord";
  const pindX = rorpind === "styrbord" ? 34 : rorpind === "bagbord" ? -34 : 0;

  return (
    <div className="baad">
      <svg
        ref={ref}
        viewBox="-300 -230 600 460"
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
        <circle r={R} fill="none" stroke="#e5e7eb" strokeDasharray="4 6" />
        {sektorer && KURSER.filter((k) => k.id !== "vindens_oeje").map((k) => (
          <g key={k.id}>
            {[1, -1].map((s) => {
              const fra = s === 1 ? k.fra : 360 - k.til, til = s === 1 ? k.til : 360 - k.fra;
              const farve = k.id === "no_go" ? "#9ca3af" : k.id === "laens" ? "#111" : s === 1 ? "#16a34a" : "#dc2626";
              const midt = (fra + til) / 2;
              const m = pol(midt, 206);
              const anker = midt < 10 || midt > 350 || Math.abs(midt - 180) < 10 ? "middle" : midt < 180 ? "start" : "end";
              return (
                <g key={s}>
                  <path d={bue(fra + 1, til - 1, 190)} stroke={farve} strokeWidth={6} fill="none" />
                  {(k.id !== "laens" || s === 1) && (
                    <text x={m.x} y={m.y} fontSize={12} textAnchor={anker} dominantBaseline="middle" fill={farve}>
                      {k.id === "laens" ? "Læns" : k.navn}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        ))}
        {sektorer && <text x={0} y={-212} fontSize={12} textAnchor="middle">Vindens øje</text>}

        {/* skrog */}
        <path
          d="M 0 -115 C 55 -75 62 -10 55 100 L -55 100 C -62 -10 -55 -75 0 -115 Z"
          fill={luvMarkering ? "#fff" : "#fff"} stroke="#c7c7c7" strokeWidth={5}
        />
        {luvMarkering && side && (
          <>
            <path d={side === "styrbord" ? "M 0 -112 C 52 -74 59 -10 52 97 L 0 97 Z" : "M 0 -112 C -52 -74 -59 -10 -52 97 L 0 97 Z"} fill="#fde68a" />
            <text x={side === "styrbord" ? 28 : -28} y={20} fontSize={13} textAnchor="middle">Luv</text>
            <text x={side === "styrbord" ? -28 : 28} y={20} fontSize={13} textAnchor="middle">Læ</text>
          </>
        )}
        <text x={-80} y={0} fontSize={11} fill="#dc2626" textAnchor="end">Bagbord</text>
        <text x={80} y={0} fontSize={11} fill="#16a34a">Styrbord</text>

        {/* rorpind og ror */}
        <line x1={0} y1={98} x2={-pindX * 0.5} y2={128} stroke="#6b7280" strokeWidth={6} strokeLinecap="round" />
        <line x1={0} y1={98} x2={pindX} y2={40} stroke="#111" strokeWidth={6} strokeLinecap="round" />
        <circle cx={pindX} cy={40} r={6} fill="#111" />

        {vind2 !== null && vind2 !== undefined && <VindMarkoer vind={vind2} farve="#0ea5e9" />}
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
