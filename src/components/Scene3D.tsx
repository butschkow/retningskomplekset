"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { SNAP_GRADER } from "@/lib/sejlads/vinkler";
import { absVinkel, normaliser, sejlstilling, type Side } from "@/lib/sejlads/model";

export type Vejr = "sol" | "overskyet" | "regn";

const VEJR = {
  sol: { himmel: 0x9bd8f0, hav: 0x0e7490, taage: 0x9bd8f0, boelge: 0.18, lys: 1.3, blaest: 0.6 },
  overskyet: { himmel: 0xa7b4c2, hav: 0x2f5d73, taage: 0xa7b4c2, boelge: 0.32, lys: 0.85, blaest: 0.85 },
  regn: { himmel: 0x5b6573, hav: 0x1e3a4a, taage: 0x5b6573, boelge: 0.55, lys: 0.6, blaest: 1 },
} as const;

type Props = {
  vind: number;
  onVind?: (v: number) => void;
  rorpind?: Side | null;
  vejr: Vejr;
  /** Kamera lige oppefra i stedet for skråt bagfra. */
  oppefra?: boolean;
};

/**
 * 3D-scene: båden ligger fast med stævnen mod -z, vinden kommer ind fra vinklen `vind`
 * (med uret set oppefra, 0 = forfra). Styrbord er +x. Kameraet står skråt bagfra og oppefra.
 * Vinden kan trækkes rundt: klikpunktet projiceres ned på vandfladen, så vinklen er korrekt
 * uanset perspektiv.
 */
export default function Scene3D({ vind, onVind, rorpind = null, vejr, oppefra }: Props) {
  const holder = useRef<HTMLDivElement>(null);
  const tilstand = useRef({ vind, rorpind, vejr, oppefra, onVind });
  useEffect(() => { tilstand.current = { vind, rorpind, vejr, oppefra, onVind }; });

  useEffect(() => {
    const el = holder.current!;
    const roligt = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const kamera = new THREE.PerspectiveCamera(45, 1, 0.1, 400);
    const himmel = new THREE.Color(0x9bd8f0);
    const taage = new THREE.Fog(0x9bd8f0, 25, 90);
    scene.background = himmel;
    scene.fog = taage;

    scene.add(new THREE.HemisphereLight(0xffffff, 0x335566, 1.1));
    const sol = new THREE.DirectionalLight(0xffffff, 1.3);
    sol.position.set(-20, 30, 10);
    scene.add(sol);

    // Hav: lavpolygon-flade med bølger der løber med vinden
    const havGeo = new THREE.PlaneGeometry(160, 160, 80, 80);
    havGeo.rotateX(-Math.PI / 2);
    const havMat = new THREE.MeshStandardMaterial({ color: 0x0e7490, flatShading: true, roughness: 0.6, metalness: 0.05 });
    const hav = new THREE.Mesh(havGeo, havMat);
    scene.add(hav);
    const basis = (havGeo.attributes.position.array as Float32Array).slice();

    // Båd
    const baad = new THREE.Group();
    const form = new THREE.Shape();
    form.moveTo(0, 2.3);
    form.bezierCurveTo(1.1, 1.5, 1.24, 0.2, 1.1, -2);
    form.lineTo(-1.1, -2);
    form.bezierCurveTo(-1.24, 0.2, -1.1, 1.5, 0, 2.3);
    const skrogGeo = new THREE.ExtrudeGeometry(form, { depth: 0.6, bevelEnabled: true, bevelThickness: 0.15, bevelSize: 0.12, bevelSegments: 2 });
    skrogGeo.rotateX(-Math.PI / 2); // ligger fladt med stævnen mod -z og dækket opad
    const skrog = new THREE.Mesh(skrogGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 }));
    skrog.position.y = -0.1;
    baad.add(skrog);
    // Sider farvet: rød bagbord, grøn styrbord (vandlinje-striber)
    for (const [x, farve] of [[-1.13, 0xdc2626], [1.13, 0x16a34a]] as const) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 2.6), new THREE.MeshStandardMaterial({ color: farve }));
      s.position.set(x * 0.98, 0.2, 0.1);
      baad.add(s);
    }
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 5.2), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
    mast.position.set(0, 3.05, -0.6);
    baad.add(mast);
    // Bom og sejl drejer om masten
    const rig = new THREE.Group();
    rig.position.set(0, 0, -0.6);
    baad.add(rig);
    const bom = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 2.3), new THREE.MeshStandardMaterial({ color: 0x0f172a }));
    bom.position.set(0, 1.0, 1.15);
    rig.add(bom);
    const sejlGeo = new THREE.BufferGeometry();
    sejlGeo.setAttribute("position", new THREE.Float32BufferAttribute([0, 5.5, 0, 0, 1.05, 0, 0, 1.05, 2.3], 3));
    sejlGeo.computeVertexNormals();
    const sejl = new THREE.Mesh(sejlGeo, new THREE.MeshStandardMaterial({ color: 0xe0f2fe, side: THREE.DoubleSide, roughness: 0.8 }));
    rig.add(sejl);
    // Rorpind
    const pind = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.1), new THREE.MeshStandardMaterial({ color: 0x8b5a2b }));
    pind.geometry.translate(0, 0, -0.55);
    const pindLed = new THREE.Group();
    pindLed.position.set(0, 0.75, 1.95);
    pindLed.add(pind);
    baad.add(pindLed);
    scene.add(baad);

    // Vindpil der svæver ved vindretningen og peger ind mod båden
    const pil = new THREE.Group();
    const pilMat = new THREE.MeshStandardMaterial({ color: 0x0e7490, emissive: 0x0e7490, emissiveIntensity: 0.3 });
    const skaft = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2), pilMat);
    skaft.rotation.x = Math.PI / 2;
    const spids = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.9), pilMat);
    spids.rotation.x = Math.PI / 2;
    spids.position.z = 1.4;
    pil.add(skaft, spids);
    pil.scale.setScalar(1.4);
    scene.add(pil);

    // Vindstriber og regn som partikler
    const N = 70;
    const striber = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.03, 1.1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 }), N);
    const sp = Array.from({ length: N }, () => ({ x: (Math.random() - 0.5) * 30, y: 0.8 + Math.random() * 4, z: (Math.random() - 0.5) * 30 }));
    scene.add(striber);
    const R = 260;
    const regnGeo = new THREE.BufferGeometry();
    const regnPos = new Float32Array(R * 6);
    for (let i = 0; i < R; i++) { const x = (Math.random() - 0.5) * 30, y = Math.random() * 14, z = (Math.random() - 0.5) * 30; regnPos.set([x, y, z, x, y - 0.5, z], i * 6); }
    regnGeo.setAttribute("position", new THREE.BufferAttribute(regnPos, 3));
    const regn = new THREE.LineSegments(regnGeo, new THREE.LineBasicMaterial({ color: 0xcbd5e1, transparent: true, opacity: 0.6 }));
    scene.add(regn);

    const tmp = new THREE.Object3D();
    const ur = new THREE.Clock();
    let bomVinkel = 0, pindVinkel = 0, kamT = 0, haeld = 0;
    let synlig = true;
    const io = new IntersectionObserver(([e]) => { synlig = e.isIntersecting; });
    io.observe(el);

    const tilpas = () => {
      const w = el.clientWidth, h = Math.round(w * 0.68);
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "auto";
      kamera.aspect = w / h;
      kamera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(tilpas);
    ro.observe(el);
    tilpas();

    // Træk vinden: projicér pegepunktet ned på vandfladen y=0
    const ray = new THREE.Raycaster();
    const plan = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.5);
    const p = new THREE.Vector3();
    let traek = false;
    const vinkelFra = (e: PointerEvent) => {
      const r = renderer.domElement.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), kamera);
      if (!ray.ray.intersectPlane(plan, p)) return null;
      const g = normaliser((Math.atan2(p.x, -p.z) * 180) / Math.PI);
      return normaliser(Math.round(g / SNAP_GRADER) * SNAP_GRADER);
    };
    const ned = (e: PointerEvent) => { if (!tilstand.current.onVind) return; traek = true; renderer.domElement.setPointerCapture(e.pointerId); const v = vinkelFra(e); if (v !== null) tilstand.current.onVind(v); };
    const flyt = (e: PointerEvent) => { if (!traek) return; const v = vinkelFra(e); if (v !== null) tilstand.current.onVind?.(v); };
    const op = () => { traek = false; };
    renderer.domElement.addEventListener("pointerdown", ned);
    renderer.domElement.addEventListener("pointermove", flyt);
    renderer.domElement.addEventListener("pointerup", op);
    renderer.domElement.style.touchAction = "none";

    let ramme = 0;
    const tegn = () => {
      ramme = requestAnimationFrame(tegn);
      if (!synlig) return;
      const dt = Math.min(ur.getDelta(), 0.05);
      const t = roligt ? 0 : ur.elapsedTime;
      const { vind: v, rorpind: rp, vejr: vj, oppefra: op1 } = tilstand.current;
      const V = VEJR[vj];
      himmel.setHex(V.himmel);
      taage.color.setHex(V.taage);
      havMat.color.setHex(V.hav);
      sol.intensity = V.lys;

      const rad = (v * Math.PI) / 180;
      // vindretning (hvor den blæser hen) i vandfladen
      const dx = -Math.sin(rad), dz = Math.cos(rad);

      // bølger
      const pos = havGeo.attributes.position.array as Float32Array;
      for (let i = 0; i < pos.length; i += 3) {
        const x = basis[i], z = basis[i + 2];
        const s = x * dx + z * dz;
        pos[i + 1] = V.boelge * (Math.sin(s * 0.55 - t * 1.6) + 0.5 * Math.sin((x * 0.31 - z * 0.27) - t * 1.1));
      }
      havGeo.attributes.position.needsUpdate = true;
      havGeo.computeVertexNormals();

      // sejl og bom
      const ss = sejlstilling(v);
      const maal = ((ss.side === "bagbord" ? -1 : 1) * ss.vinkel * Math.PI) / 180;
      bomVinkel += (maal - bomVinkel) * Math.min(1, dt * 3);
      rig.rotation.y = bomVinkel + (ss.blafrer && !roligt ? Math.sin(t * 18) * 0.12 : 0);

      // krængning mod læ, størst omkring halvvind
      const a = absVinkel(v);
      const tryk = ss.blafrer ? 0 : Math.sin((Math.min(a, 150) / 150) * Math.PI) * 0.22 * V.blaest;
      const haeldMaal = ss.side === "bagbord" ? tryk : -tryk;
      haeld += (haeldMaal - haeld) * Math.min(1, dt * 2);
      baad.rotation.z = haeld + Math.sin(t * 1.3) * 0.02 * (1 + V.boelge);
      baad.rotation.x = Math.sin(t * 1.1) * 0.025 * (1 + V.boelge);
      baad.position.y = Math.sin(t * 1.6) * 0.08 * (1 + V.boelge);

      // rorpind
      const pMaal = rp === "styrbord" ? -0.6 : rp === "bagbord" ? 0.6 : 0;
      pindVinkel += (pMaal - pindVinkel) * Math.min(1, dt * 6);
      pindLed.rotation.y = pindVinkel;

      // vindpil
      pil.position.set(Math.sin(rad) * 6.5, 2.4, -Math.cos(rad) * 6.5);
      pil.lookAt(0, 2.4, 0);

      // vindstriber
      for (let i = 0; i < N; i++) {
        const q = sp[i];
        if (!roligt) { q.x += dx * dt * 9 * V.blaest; q.z += dz * dt * 9 * V.blaest; }
        if (q.x * dx + q.z * dz > 15) { q.x -= dx * 30; q.z -= dz * 30; }
        tmp.position.set(q.x, q.y, q.z);
        tmp.lookAt(q.x + dx, q.y, q.z + dz);
        tmp.updateMatrix();
        striber.setMatrixAt(i, tmp.matrix);
      }
      striber.instanceMatrix.needsUpdate = true;

      // regn
      regn.visible = vj === "regn";
      if (regn.visible && !roligt) {
        for (let i = 0; i < R; i++) {
          let y = regnPos[i * 6 + 1] - dt * 18;
          if (y < 0) y += 14;
          regnPos[i * 6 + 1] = y; regnPos[i * 6 + 4] = y - 0.5;
          regnPos[i * 6 + 3] = regnPos[i * 6] + dx * 0.25; regnPos[i * 6 + 5] = regnPos[i * 6 + 2] + dz * 0.25;
        }
        regnGeo.attributes.position.needsUpdate = true;
      }

      // kamera: skråt bagfra/oppefra, eller lige oppefra
      kamT += ((op1 ? 1 : 0) - kamT) * Math.min(1, dt * 3);
      const bag = new THREE.Vector3(3.5, 7, 11), top = new THREE.Vector3(0, 22, 0.01);
      kamera.position.lerpVectors(bag, top, kamT);
      kamera.lookAt(0, 1.6 * (1 - kamT), -1.2 * (1 - kamT));
      renderer.render(scene, kamera);
    };
    tegn();

    return () => {
      cancelAnimationFrame(ramme);
      ro.disconnect();
      io.disconnect();
      renderer.domElement.removeEventListener("pointerdown", ned);
      renderer.domElement.removeEventListener("pointermove", flyt);
      renderer.domElement.removeEventListener("pointerup", op);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose()); else mat?.dispose();
      });
      renderer.dispose();
      el.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={holder} className="scene3d" aria-label="Båden i 3D. Træk på vandet for at flytte vinden." role="img" />;
}
