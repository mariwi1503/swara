"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { heroAudio } from "./hero-audio";

/**
 * Hero 3D: gelombang suara yang meniru logo SWARA.
 * - Dua gugus batang tipis yang mengapit pusatnya (di logo: tulisan SWARA; di hero: sosok
 *   MC), simetris terhadap garis tengah.
 * - Tiap gugus: sedang di sisi dalam, puncak di tengah, lalu mengecil ke luar menjadi ekor
 *   garis putus-putus. Tinggi batang sangat tak beraturan, dengan beberapa lonjakan tinggi.
 * - Gradasi biru (batang tinggi) ke cyan muda (batang pendek/ujung), di atas garis tipis.
 * - Posisi & ukuran mengikuti elemen `[data-wave-anchor]` di DOM, jadi proporsinya sama di
 *   semua ukuran layar. Dua lapis (depan & belakang) + parallax kamera memberi kesan 3D.
 * - Semua gerakan dihitung di GPU (instancing, satu draw call); bereaksi pada kursor dan
 *   cuplikan suara; berhenti saat hero tidak terlihat; diam saat "reduce motion".
 */

const LAYERS = 2;
/** Panjang ekor putus-putus, relatif ke panjang gugus. */
const TAIL = 0.5;

// Warna dari gelombang pada logo; biru sedikit dicerahkan (logo aslinya di atas putih,
// di sini di atas teal gelap).
const COLOR_INNER = "#3aa3d9";
const COLOR_OUTER = "#a3e2f1";
const COLOR_GOLD = "#f2cf8a";

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uAudio;
  uniform float uHover;
  uniform float uMouseX;
  uniform float uGap;
  uniform float uSpan;
  uniform float uHeight;
  uniform float uBarWidth;

  attribute float aU;     // 0 = sisi dalam gugus, 1 = ujung luar, >1 = ekor
  attribute float aSide;  // -1 kiri, +1 kanan
  attribute float aRand;
  attribute float aSpike;
  attribute float aLayer;

  varying vec2 vUv;
  varying float vEnv;
  varying float vLevel;
  varying float vAlpha;

  void main() {
    float u = aU;
    float t = uTime + aLayer * 3.7 + aSide * 1.3;
    float x = aSide * (uGap + u * uSpan);

    // Selubung seperti logo: sedang di dekat pusat, puncak ~40% ke luar, lalu mengecil.
    float core = exp(-pow((u - 0.42) / 0.27, 2.0));
    float base = 0.5 * (1.0 - smoothstep(0.5, 0.95, u));
    float env = max(core, base) * smoothstep(0.0, 0.08, u);

    // Tinggi acak yang sangat bervariasi + beberapa lonjakan, seperti batang di logo.
    float jag = mix(0.18 + 0.82 * pow(aRand, 1.6), 1.15, aSpike);
    // Napas pelan: bentuk tetap terbaca seperti logo, hanya "hidup".
    float breathe = 0.82 + 0.18 * sin(u * 7.0 - t * 1.4 + aSide);
    float flick = 0.85 + 0.15 * sin(t * (1.4 + aRand * 2.2) + aRand * 40.0);

    float h = uHeight * env * jag * breathe * flick;

    // Saat suara diputar: semua batang membesar dan bergetar cepat.
    h *= 1.0 + uAudio * 1.1;
    h += uAudio * env * uHeight * 0.35 * (0.5 + 0.5 * sin(aRand * 91.0 + t * 22.0));

    // Batang di sekitar kursor ikut naik.
    h += uHover * uHeight * 0.3 * env * exp(-pow((x - uMouseX) / (uSpan * 0.25), 2.0));

    // Ekor & batang terpendek: titik-titik kecil di garis tengah.
    h = max(h, uHeight * (0.025 + 0.025 * aRand));

    vec3 p = vec3(x + position.x * uBarWidth, position.y * 2.0 * h, -aLayer * 1.1);

    vUv = uv;
    vEnv = env;
    vLevel = clamp(h / (uHeight * 1.1), 0.0, 1.0);
    // Lapis belakang lebih samar; ekor memudar ke ujung.
    vAlpha = (1.0 - aLayer * 0.6) * (1.0 - smoothstep(1.0, 1.0 + ${TAIL.toFixed(2)}, u));

    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uInner;
  uniform vec3 uOuter;
  uniform vec3 uGold;
  uniform float uAudio;

  varying vec2 vUv;
  varying float vEnv;
  varying float vLevel;
  varying float vAlpha;

  void main() {
    // Biru pada batang tinggi, cyan muda pada batang pendek dan ujung gugus (seperti logo).
    vec3 col = mix(uOuter, uInner, smoothstep(0.15, 0.75, vEnv * (0.4 + 0.6 * vLevel)));
    // Ujung batang lebih terang dan sedikit memudar; keemasan saat suara keras.
    float tip = smoothstep(0.55, 1.0, abs(vUv.y - 0.5) * 2.0);
    col = mix(col, vec3(1.0), tip * 0.15);
    col = mix(col, uGold, clamp(uAudio * vLevel * 1.4, 0.0, 0.85) * tip);
    // Tepi kiri-kanan dihaluskan (batang hanya beberapa piksel).
    float aa = 1.0 - smoothstep(0.5, 1.0, abs(vUv.x - 0.5) * 2.0);
    gl_FragColor = vec4(col, vAlpha * aa * (1.0 - tip * 0.35));
  }
`;

// Garis tengah tipis di bawah kedua gugus; tidak melintasi pusat (seperti logo).
const lineVertex = /* glsl */ `
  uniform float uGap;
  uniform float uSpan;
  varying float vX;
  void main() {
    float reach = uGap + uSpan * (1.0 + ${TAIL.toFixed(2)});
    vec3 p = vec3(position.x * 2.0 * reach, position.y, position.z);
    vX = p.x;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;
const lineFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uGap;
  uniform float uSpan;
  varying float vX;
  void main() {
    float u = (abs(vX) - uGap) / uSpan;
    float a = smoothstep(0.0, 0.08, u) * (1.0 - smoothstep(0.6, 1.0 + ${TAIL.toFixed(2)}, u));
    gl_FragColor = vec4(uColor, a * 0.55);
  }
`;

type PointerState = { ndc: THREE.Vector2; active: boolean };
/**
 * Acuan gelombang dari DOM: tepi kiri & kanan elemen acuan (NDC canvas, setinggi garis
 * tengah), serta proporsi celah & panjang gugus relatif ke lebar elemen itu.
 */
type AnchorState = {
  left: THREE.Vector2;
  right: THREE.Vector2;
  gap: number;
  span: number;
  /** Tinggi puncak relatif ke panjang gugus. */
  height: number;
  set: boolean;
};

const CAMERA_POS: [number, number, number] = [0, 0.3, 9];
const CAMERA_FOV = 40;
/** Bawaan tinggi puncak (setengah batang) relatif ke panjang gugus. */
const HEIGHT_RATIO = 0.42;

// Pseudo-random deterministik (0..1) — aman dipanggil saat render.
function hash(n: number) {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

function WaveBars({
  bars,
  pointer,
  anchor,
  reducedMotion,
}: {
  /** Jumlah batang per gugus (tanpa ekor). */
  bars: number;
  pointer: React.RefObject<PointerState>;
  anchor: React.RefObject<AnchorState>;
  reducedMotion: boolean;
}) {
  const mesh = useRef<THREE.Mesh<THREE.InstancedBufferGeometry, THREE.ShaderMaterial>>(null);
  const group = useRef<THREE.Group>(null);
  const { camera, size } = useThree();

  const geometry = useMemo(() => {
    const quad = new THREE.PlaneGeometry(1, 1);
    const g = new THREE.InstancedBufferGeometry();
    g.index = quad.index;
    g.setAttribute("position", quad.getAttribute("position"));
    g.setAttribute("uv", quad.getAttribute("uv"));
    const perSide = Math.round(bars * (1 + TAIL));
    const count = perSide * 2 * LAYERS;
    const u = new Float32Array(count);
    const side = new Float32Array(count);
    const rand = new Float32Array(count);
    const spike = new Float32Array(count);
    const layer = new Float32Array(count);
    let i = 0;
    for (let l = 0; l < LAYERS; l++) {
      for (const s of [-1, 1]) {
        for (let b = 0; b < perSide; b++, i++) {
          // Lapis belakang digeser setengah jarak agar tidak menumpuk tepat di belakang.
          u[i] = (b + 0.5 + l * 0.5) / bars;
          side[i] = s;
          rand[i] = hash(i + 1);
          spike[i] = hash(i * 7 + 3) > 0.88 ? 1 : 0;
          layer[i] = l;
        }
      }
    }
    g.setAttribute("aU", new THREE.InstancedBufferAttribute(u, 1));
    g.setAttribute("aSide", new THREE.InstancedBufferAttribute(side, 1));
    g.setAttribute("aRand", new THREE.InstancedBufferAttribute(rand, 1));
    g.setAttribute("aSpike", new THREE.InstancedBufferAttribute(spike, 1));
    g.setAttribute("aLayer", new THREE.InstancedBufferAttribute(layer, 1));
    g.instanceCount = count;
    return g;
  }, [bars]);

  // Celah, panjang gugus, dan tinggi dipakai bersama oleh batang dan garis tengah.
  const shape = useMemo(
    () => ({ uGap: { value: 1.3 }, uSpan: { value: 2.4 }, uHeight: { value: 2.4 * HEIGHT_RATIO } }),
    [],
  );

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        uniforms: {
          ...shape,
          uTime: { value: 2.0 },
          uAudio: { value: 0 },
          uHover: { value: 0 },
          uMouseX: { value: 99 },
          uBarWidth: { value: (2.4 / bars) * 0.45 },
          uInner: { value: new THREE.Color(COLOR_INNER) },
          uOuter: { value: new THREE.Color(COLOR_OUTER) },
          uGold: { value: new THREE.Color(COLOR_GOLD) },
        },
      }),
    [shape, bars],
  );

  const lineMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: lineVertex,
        fragmentShader: lineFragment,
        transparent: true,
        depthWrite: false,
        uniforms: { ...shape, uColor: { value: new THREE.Color(COLOR_OUTER) } },
      }),
    [shape],
  );
  const lineGeometry = useMemo(() => new THREE.PlaneGeometry(1, 0.01, 64, 1), []);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
      lineGeometry.dispose();
      lineMaterial.dispose();
    },
    [geometry, material, lineGeometry, lineMaterial],
  );

  const helpers = useRef({
    raycaster: new THREE.Raycaster(),
    plane: new THREE.Plane(new THREE.Vector3(0, 0, 1), 0),
    hit: new THREE.Vector3(),
    targetX: 99,
    // Kamera acuan tanpa parallax: tepi elemen acuan diproyeksikan dari posisi diam kamera,
    // agar gelombang tidak ikut bergeser saat kamera bergerak mengikuti kursor.
    refCam: new THREE.PerspectiveCamera(CAMERA_FOV, 1, 0.1, 50),
    a: new THREE.Vector3(),
    b: new THREE.Vector3(),
    placed: false,
  });

  useFrame((state, delta) => {
    const m = mesh.current;
    const g = group.current;
    if (!m || !g) return;
    const u = m.material.uniforms;
    const h = helpers.current;

    const dt = Math.min(delta, 1 / 30); // hindari lompatan saat tab kembali aktif
    // Tanpa animasi (reduce motion) hanya beberapa frame dirender: langsung ke nilai akhir.
    // Penempatan pertama juga langsung, agar gelombang tidak meluncur masuk saat halaman dimuat.
    const snap = reducedMotion || !h.placed;
    const ease = (from: number, to: number) => (snap ? to : THREE.MathUtils.damp(from, to, 4, dt));

    // Naik cepat, turun pelan: terasa seperti meter suara.
    const level = reducedMotion ? 0 : heroAudio.level;
    u.uAudio.value = THREE.MathUtils.damp(u.uAudio.value, level, level > u.uAudio.value ? 20 : 5, dt);
    if (!reducedMotion) u.uTime.value += dt * (1 + u.uAudio.value * 0.8);

    // Ukuran & posisi dari elemen acuan di DOM (tepi kiri/kanan → bidang z = 0).
    const anc = anchor.current;
    if (anc.set) {
      const cam = h.refCam;
      if (cam.aspect !== size.width / size.height) {
        cam.aspect = size.width / size.height;
        cam.position.set(...CAMERA_POS);
        cam.lookAt(0, 0, 0);
        cam.updateProjectionMatrix();
        cam.updateMatrixWorld();
      }
      h.raycaster.setFromCamera(anc.left, cam);
      const okA = h.raycaster.ray.intersectPlane(h.plane, h.a);
      h.raycaster.setFromCamera(anc.right, cam);
      const okB = h.raycaster.ray.intersectPlane(h.plane, h.b);
      if (okA && okB) {
        const width = h.b.x - h.a.x;
        const span = width * anc.span;
        g.position.x = ease(g.position.x, (h.a.x + h.b.x) / 2);
        g.position.y = ease(g.position.y, (h.a.y + h.b.y) / 2);
        shape.uGap.value = ease(shape.uGap.value, width * anc.gap);
        shape.uSpan.value = ease(shape.uSpan.value, span);
        shape.uHeight.value = ease(shape.uHeight.value, span * anc.height);
        u.uBarWidth.value = (shape.uSpan.value / bars) * 0.45;
        h.placed = true;
      }
    }

    // Posisi kursor diproyeksikan ke bidang gelombang.
    const p = pointer.current;
    if (p.active) {
      h.raycaster.setFromCamera(p.ndc, camera);
      if (h.raycaster.ray.intersectPlane(h.plane, h.hit)) h.targetX = g.worldToLocal(h.hit).x;
    }
    u.uMouseX.value = THREE.MathUtils.damp(u.uMouseX.value, h.targetX, 6, dt);
    u.uHover.value = THREE.MathUtils.damp(u.uHover.value, p.active && !reducedMotion ? 1 : 0, 3, dt);

    // Parallax kamera yang halus: lapis depan dan belakang bergeser berbeda.
    if (!reducedMotion) {
      const cam = state.camera;
      cam.position.x = THREE.MathUtils.damp(cam.position.x, p.ndc.x * 0.6, 2.5, dt);
      cam.position.y = THREE.MathUtils.damp(cam.position.y, 0.3 + p.ndc.y * 0.3, 2.5, dt);
      cam.lookAt(0, 0, 0);
    }
  });

  return (
    <group ref={group}>
      <mesh geometry={lineGeometry} material={lineMaterial} frustumCulled={false} />
      <mesh ref={mesh} geometry={geometry} material={material} frustumCulled={false} />
    </group>
  );
}

function supportsWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function SoundWave() {
  const container = useRef<HTMLDivElement>(null);
  const pointer = useRef<PointerState>({ ndc: new THREE.Vector2(0, 0), active: false });
  const anchor = useRef<AnchorState>({
    left: new THREE.Vector2(0.1, -0.1),
    right: new THREE.Vector2(0.6, -0.1),
    gap: 0.33,
    span: 0.8,
    height: HEIGHT_RATIO,
    set: false,
  });
  const [webgl] = useState(supportsWebGL);
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  // Di layar kecil gugusnya pendek: batang lebih sedikit agar tetap terlihat seperti garis
  // tipis yang berjarak, bukan blok rapat.
  const [compact] = useState(() => window.innerWidth < 1024);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Berhenti merender saat hero sudah di-scroll lewat.
  useEffect(() => {
    const el = container.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Ukur elemen acuan setiap kali ukuran hero berubah (resize, font selesai dimuat).
  useEffect(() => {
    const el = container.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      // Pilih acuan yang sedang tampil (versi desktop atau mobile).
      const target = Array.from(document.querySelectorAll<HTMLElement>("[data-wave-anchor]")).find(
        (n) => n.getClientRects().length > 0,
      );
      if (!target || !r.width || !r.height) return;
      const a = target.getBoundingClientRect();
      const toX = (px: number) => ((px - r.left) / r.width) * 2 - 1;
      const y = -((a.top + a.height / 2 - r.top) / r.height) * 2 + 1;
      const s = anchor.current;
      s.left.set(toX(a.left), y);
      s.right.set(toX(a.right), y);
      s.gap = Number(target.dataset.waveGap ?? 0.33);
      s.span = Number(target.dataset.waveSpan ?? 0.8);
      s.height = Number(target.dataset.waveHeight ?? HEIGHT_RATIO);
      s.set = true;
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    void document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  // Dengarkan pointer di window, karena teks hero menutupi canvas.
  useEffect(() => {
    const el = container.current;
    if (!el) return;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const inside = e.clientY >= r.top && e.clientY <= r.bottom;
      pointer.current.active = inside;
      pointer.current.ndc.set(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        -((e.clientY - r.top) / r.height) * 2 + 1,
      );
    };
    const onLeave = () => (pointer.current.active = false);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  if (!webgl) return null;

  return (
    <div
      ref={container}
      aria-hidden
      className={`absolute inset-0 transition-opacity duration-[1600ms] ease-out ${ready ? "opacity-100" : "opacity-0"}`}
    >
      <Canvas
        frameloop={!visible ? "never" : reducedMotion ? "demand" : "always"}
        dpr={[1, 2]}
        camera={{ position: CAMERA_POS, fov: CAMERA_FOV, near: 0.1, far: 50 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ camera }) => {
          camera.lookAt(0, 0, 0);
          requestAnimationFrame(() => setReady(true));
        }}
      >
        <WaveBars bars={compact ? 34 : 56} pointer={pointer} anchor={anchor} reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
}
