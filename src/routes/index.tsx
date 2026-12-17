import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { UserHeader } from "@/components/UserHeader";
import { UserFooter } from "@/components/UserFooter";
import { BrandName } from "@/components/BrandName";
import { HeroCarousel } from "@/components/HeroCarousel";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
// Bundled file, not a Lovable CDN pointer: the Netlify copy of the site cannot serve CDN pointer URLs.
import homeBackground from "@/assets/home-background.jpg";
// Logo printed in gold on the front of the bottle (put the file at src/assets/sultan_logo_5.png)
import logoUrl from "@/assets/sultan_logo_5.png";

export const Route = createFileRoute("/")({
  component: Storefront,
  head: () => ({
    meta: [
      { title: "SULTAN AL MISK — Perfumes" },
      { name: "description", content: "Explore perfumes from SULTAN AL MISK." },
      { property: "og:title", content: "SULTAN AL MISK — Perfumes" },
      { property: "og:description", content: "Explore perfumes from SULTAN AL MISK." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

type TH = typeof import("three");

type BottleHandle = {
  click: (clientX: number, clientY: number) => void; // click on the cap: open / close it. Click on the bottle: spray (cap must be open)
  pointer: (clientX: number, clientY: number) => void; // cursor moved: while it is on the bottle, the bottle keeps turning with it
  leave: () => void;
  key: (kind: "activate" | "close" | "left" | "right") => void; // keyboard: Enter/Space opens the cap, then sprays; Escape closes the cap; arrows turn the bottle
  dispose: () => void;
};

/** Reads a CSS colour (hex, rgb, oklch, ...) through a 1px canvas; null if the browser cannot parse it. */
function sampleCss(color: string): { rgb: [number, number, number]; a: number } | null {
  try {
    const c = document.createElement("canvas");
    c.width = c.height = 1;
    const g = c.getContext("2d", { willReadFrequently: true });
    if (!g || !color) return null;
    g.fillStyle = "#ff00ff";
    const before = g.fillStyle;
    g.fillStyle = color;
    if (g.fillStyle === before && color.trim().toLowerCase() !== "#ff00ff") return null;
    g.clearRect(0, 0, 1, 1);
    g.fillRect(0, 0, 1, 1);
    const d = g.getImageData(0, 0, 1, 1).data;
    return { rgb: [d[0]!, d[1]!, d[2]!], a: d[3]! / 255 };
  } catch {
    return null;
  }
}

/** The page's own background colour and accent, so the glass refracts what is really behind the bottle. */
function pageColors(el: HTMLElement) {
  let bg: [number, number, number] | null = null;
  for (let n: HTMLElement | null = el; n && !bg; n = n.parentElement) {
    const c = sampleCss(getComputedStyle(n).backgroundColor);
    if (c && c.a > 0.5) bg = c.rgb;
  }
  const dark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
  const base: [number, number, number] = bg ?? (dark ? [20, 20, 22] : [250, 248, 244]);
  const acc = sampleCss(getComputedStyle(el).getPropertyValue("--accent").trim())?.rgb ?? base;
  const mix = base.map((v, i) => Math.round(v * 0.75 + acc[i]! * 0.25)) as [number, number, number];
  return { base, center: mix };
}

/**
 * Builds the 3D bottle inside `el` and returns controls for it.
 * Three.js is imported here (in the browser only), so server rendering is unaffected.
 * It throws if WebGL or Three.js is unavailable, so the caller can show the reason.
 */
async function createBottle(el: HTMLElement, onStage: (s: "closed" | "open") => void, logoSrc: string): Promise<BottleHandle> {
  const THREE: TH = await import("three");
  const { RoundedBoxGeometry } = await import("three/examples/jsm/geometries/RoundedBoxGeometry.js");

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();

  // Background = the site's own colours (soft accent glow in the middle), drawn by Three.js so the glass can refract it
  let bgTex: InstanceType<TH["CanvasTexture"]> | null = null;
  const applyBackground = () => {
    const { base, center } = pageColors(el);
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const g = c.getContext("2d")!;
    g.fillStyle = `rgb(${base.join(",")})`;
    g.fillRect(0, 0, 512, 512);
    const grad = g.createRadialGradient(256, 256, 0, 256, 256, 512 * 0.46);
    grad.addColorStop(0, `rgb(${center.join(",")})`);
    grad.addColorStop(1, `rgb(${base.join(",")})`);
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);
    const next = new THREE.CanvasTexture(c);
    next.colorSpace = THREE.SRGBColorSpace;
    scene.background = next;
    bgTex?.dispose();
    bgTex = next;
  };
  applyBackground();
  const themeWatch = new MutationObserver(applyBackground);
  themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
  const schemeMq = window.matchMedia?.("(prefers-color-scheme: dark)");
  schemeMq?.addEventListener?.("change", applyBackground);

  // Photo-studio lighting for the reflections: tall soft boxes, a top light and thin rim strips
  const pmrem = new THREE.PMREMGenerator(renderer);
  const studio = new THREE.Scene();
  studio.add(new THREE.Mesh(new THREE.BoxGeometry(44, 26, 44), new THREE.MeshBasicMaterial({ color: 0x2c2f36, side: THREE.BackSide })));
  const softbox = (w: number, h: number, x: number, y: number, z: number, power: number, color: number) => {
    const m = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
    m.color.multiplyScalar(power);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
    p.position.set(x, y, z);
    p.lookAt(0, 0, 0);
    studio.add(p);
  };
  softbox(4, 18, -9, 2, 6, 9, 0xfff1dc);   // tall warm box, left
  softbox(3, 18, 10, 1, 4, 7, 0xdfeaff);   // tall cool box, right
  softbox(18, 5, 0, 11, 2, 5, 0xffffff);   // top light
  softbox(2.2, 12, 5, 1, 13, 4.5, 0xffffff); // narrow fill strip near the camera, shows as a crisp stripe
  softbox(10, 6, 0, 1, 14, 0.5, 0xffffff);   // very dim general fill
  softbox(1.2, 16, -6, 0, -10, 7, 0xffffff); // rim strips behind the bottle
  softbox(1.2, 16, 7, 0, -9, 6, 0xffe6c0);
  softbox(16, 3, 0, -8, 6, 1.4, 0xfff4e0); // bounce from below
  const envTexture = pmrem.fromScene(studio, 0.02).texture;
  scene.environment = envTexture;
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(3, 4, 5);
  const rim = new THREE.DirectionalLight(0xfff0c8, 0.8);
  rim.position.set(-4, 2, -3);
  scene.add(key, rim);

  // ---------- Materials ----------
  // Real glass: transmission + index of refraction 1.5, so the liquid and the background bend through it
  const glassOpts = {
    color: 0xffffff, metalness: 0, roughness: 0.02, transmission: 1, ior: 1.5, specularIntensity: 1,
    envMapIntensity: 1.8, attenuationColor: new THREE.Color(0xd5efe6), attenuationDistance: 3.2, side: THREE.DoubleSide,
  };
  const glassMat = new THREE.MeshPhysicalMaterial({ ...glassOpts, thickness: 1.1 });
  const baseMat = new THREE.MeshPhysicalMaterial({ ...glassOpts, thickness: 2.8, attenuationDistance: 2.2 });
  // Perfume: solid in the render (so the glass can refract it), pale yellow with a glossy surface
  const liquidMat = new THREE.MeshPhysicalMaterial({
    color: 0xf3e497, metalness: 0, roughness: 0.08, envMapIntensity: 1.2, clearcoat: 1, clearcoatRoughness: 0.05,
    emissive: 0x3a3312, emissiveIntensity: 0.7,
  });
  const blackMat = new THREE.MeshPhysicalMaterial({
    color: 0x070708, metalness: 0.15, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 0.9,
  });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f4, roughness: 0.4 });
  const tubeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, envMapIntensity: 1.2, depthTest: false });

  // Diamond knurling for the cap band (used as a bump map)
  const knurlCanvas = document.createElement("canvas");
  knurlCanvas.width = knurlCanvas.height = 64;
  const kg = knurlCanvas.getContext("2d")!;
  kg.fillStyle = "#000";
  kg.fillRect(0, 0, 64, 64);
  for (const [x, y] of [[16, 16], [48, 16], [0, 48], [32, 48], [64, 48]] as const) {
    const grad = kg.createRadialGradient(x, y, 0, x, y, 15);
    grad.addColorStop(0, "#fff");
    grad.addColorStop(1, "#000");
    kg.fillStyle = grad;
    kg.fillRect(x - 16, y - 16, 32, 32);
  }
  const knurlTex = new THREE.CanvasTexture(knurlCanvas);
  knurlTex.wrapS = knurlTex.wrapT = THREE.RepeatWrapping;
  knurlTex.repeat.set(14, 2);
  const knurlMat = blackMat.clone();
  knurlMat.bumpMap = knurlTex;
  knurlMat.bumpScale = 2;

  // ---------- Bottle ----------
  const bottle = new THREE.Group();
  scene.add(bottle);

  const bodyGeo = new RoundedBoxGeometry(1.7, 1.86, 1.0, 6, 0.07);
  const body = new THREE.Mesh(bodyGeo, glassMat);
  body.position.y = -0.76 + 1.86 / 2;
  const outline = new THREE.LineSegments(
    new THREE.EdgesGeometry(bodyGeo, 15),
    new THREE.LineBasicMaterial({ color: 0x7d8d8d, transparent: true, opacity: 0.3 }),
  );
  outline.position.copy(body.position);
  const thickBase = new THREE.Mesh(new RoundedBoxGeometry(1.7, 0.34, 1.0, 6, 0.07), baseMat);
  thickBase.position.y = -1.1 + 0.17;

  // Liquid: a finely divided box whose top surface is animated every frame
  const LW = 1.4, LH = 1.5, LD = 0.7;
  const liquidGeo = new RoundedBoxGeometry(LW, LH, LD, 7, 0.06);
  const liquidPos = liquidGeo.attributes.position as InstanceType<TH["BufferAttribute"]>;
  const liquidRest = Float32Array.from(liquidPos.array as Float32Array);
  const liquid = new THREE.Mesh(liquidGeo, liquidMat);
  liquid.position.y = -1.1 + 0.36 + LH / 2;

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.18, 48), glassMat);
  neck.position.y = 1.1 + 0.09;

  const tube = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.12, 1.08, 0),
        new THREE.Vector3(0.1, 0.3, 0),
        new THREE.Vector3(-0.2, -0.4, 0),
        new THREE.Vector3(-0.55, -0.95, 0),
      ]),
      40, 0.025, 8, false,
    ),
    tubeMat,
  );
  tube.renderOrder = 5; // drawn over the liquid so it stays visible through the glass

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.32, 48), blackMat);
  collar.position.y = 1.28 + 0.16;

  // Pump head (presses down when spraying) with a white nozzle facing +X
  const pump = new THREE.Group();
  const actuator = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.34, 48), blackMat);
  actuator.position.y = 1.6 + 0.17;
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.05, 16), whiteMat);
  nozzle.rotation.z = Math.PI / 2;
  nozzle.position.set(0.2, 1.84, 0);
  const nozzleTip = new THREE.Object3D();
  nozzleTip.position.set(0.26, 1.84, 0);
  pump.add(actuator, nozzle, nozzleTip);

  // Cap: glossy lower part, knurled band, glossy top disc (origin at the cap's centre)
  const cap = new THREE.Group();
  const capLow = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.4, 64), blackMat);
  capLow.position.y = 0.2 - 0.45;
  const capBand = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.42, 64, 1, true), knurlMat);
  capBand.position.y = 0.61 - 0.45;
  const capBandRing = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.45, 64), blackMat);
  capBandRing.rotation.x = Math.PI / 2;
  capBandRing.position.y = 0.4 - 0.45;
  const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.08, 64), blackMat);
  capTop.position.y = 0.86 - 0.45;
  cap.add(capLow, capBand, capBandRing, capTop);
  const capClosedY = 1.1 + 0.45;
  cap.position.y = capClosedY;

  bottle.add(body, outline, thickBase, liquid, neck, tube, collar, pump, cap);
  bottle.position.y = -0.55;

  // ---------- Gold logo on the front of the glass ----------
  // The PNG is used as a stencil (works for dark ink on white or on transparent), filled with a gold gradient.
  let logoTex: InstanceType<TH["CanvasTexture"]> | null = null;
  let logoMat: InstanceType<TH["MeshPhysicalMaterial"]> | null = null;
  let logoGeo: InstanceType<TH["PlaneGeometry"]> | null = null;
  try {
    const img = new Image();
    img.src = logoSrc;
    await img.decode();
    const W = 1024, H = Math.max(1, Math.round((W * img.naturalHeight) / img.naturalWidth));
    const stencil = document.createElement("canvas");
    stencil.width = W; stencil.height = H;
    const sx = stencil.getContext("2d", { willReadFrequently: true })!;
    sx.drawImage(img, 0, 0, W, H);
    const m = sx.getImageData(0, 0, W, H).data;
    const out = document.createElement("canvas");
    out.width = W; out.height = H;
    const ox = out.getContext("2d", { willReadFrequently: true })!;
    const gold = ox.createLinearGradient(0, 0, W, H);
    gold.addColorStop(0, "#9c6b1f");
    gold.addColorStop(0.3, "#f3d47a");
    gold.addColorStop(0.55, "#c99a3b");
    gold.addColorStop(0.8, "#f6df94");
    gold.addColorStop(1, "#9c6b1f");
    ox.fillStyle = gold;
    ox.fillRect(0, 0, W, H);
    const fill = ox.getImageData(0, 0, W, H);
    for (let i = 0; i < m.length; i += 4) {
      const lum = (0.299 * m[i]! + 0.587 * m[i + 1]! + 0.114 * m[i + 2]!) / 255;
      const a = (m[i + 3]! / 255) * Math.min(1, (1 - lum) * 1.4);
      fill.data[i + 3] = Math.round(a * 255);
    }
    ox.putImageData(fill, 0, 0);
    logoTex = new THREE.CanvasTexture(out);
    logoTex.colorSpace = THREE.SRGBColorSpace;
    logoTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    logoMat = new THREE.MeshPhysicalMaterial({
      map: logoTex, transparent: true, metalness: 0.85, roughness: 0.3, envMapIntensity: 1.8,
      emissive: 0xffffff, emissiveMap: logoTex, emissiveIntensity: 0.3, depthWrite: false,
    });
    const logoH = 1.1;
    logoGeo = new THREE.PlaneGeometry((logoH * W) / H, logoH);
    const logo = new THREE.Mesh(logoGeo, logoMat); // front side only: it is not seen from behind the bottle
    logo.position.set(0, 0, 0.504);
    logo.renderOrder = 6;
    bottle.add(logo);
  } catch (err) {
    console.warn("[PerfumeBottle] could not load the logo:", err);
  }

  // Invisible hit areas: a generous sphere around the cap, and a fixed (non-rotating) box around the whole bottle,
  // so the bottle does not flicker between "on" and "off" while it turns under the cursor.
  const capHit = new THREE.Mesh(new THREE.SphereGeometry(0.66, 12, 8), new THREE.MeshBasicMaterial());
  capHit.visible = false;
  capHit.position.y = 0.25 - 0.45 + 0.2;
  cap.add(capHit);
  const bottleHit = new THREE.Mesh(new THREE.BoxGeometry(1.9, 3.2, 1.3), new THREE.MeshBasicMaterial());
  bottleHit.visible = false;
  bottleHit.position.y = -0.55 + 0.45;
  scene.add(bottleHit);
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const over = (clientX: number, clientY: number): "cap" | "bottle" | "none" => {
    const r = el.getBoundingClientRect();
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, -(((clientY - r.top) / r.height) * 2 - 1));
    scene.updateMatrixWorld(true);
    raycaster.setFromCamera(ndc, camera);
    if (raycaster.intersectObjects([capHit, capLow, capBand, capTop, capBandRing], false).length) return "cap";
    return raycaster.intersectObject(bottleHit, false).length ? "bottle" : "none";
  };
  const proj = new THREE.Vector3();

  // Soft contact shadow on the surface under the bottle
  const sc = document.createElement("canvas");
  sc.width = sc.height = 128;
  const sg = sc.getContext("2d")!;
  const sgr = sg.createRadialGradient(64, 64, 0, 64, 64, 64);
  sgr.addColorStop(0, "rgba(0,0,0,0.55)");
  sgr.addColorStop(0.5, "rgba(0,0,0,0.22)");
  sgr.addColorStop(1, "rgba(0,0,0,0)");
  sg.fillStyle = sgr;
  sg.fillRect(0, 0, 128, 128);
  const shadowTex = new THREE.CanvasTexture(sc);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 2.4).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }),
  );
  shadow.position.y = -1.66;
  shadow.renderOrder = 0;
  scene.add(shadow);

  // ---------- Mist particles (world space) ----------
  const N = 320;
  const pos = new Float32Array(N * 3);
  const vel = new Float32Array(N * 3);
  const life = new Float32Array(N);
  const maxLife = new Float32Array(N).fill(1);
  const baseSize = new Float32Array(N);
  const sizeArr = new Float32Array(N);
  const alphaArr = new Float32Array(N);
  const mistGeo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage);
  const sizeAttr = new THREE.BufferAttribute(sizeArr, 1).setUsage(THREE.DynamicDrawUsage);
  const alphaAttr = new THREE.BufferAttribute(alphaArr, 1).setUsage(THREE.DynamicDrawUsage);
  mistGeo.setAttribute("position", posAttr);
  mistGeo.setAttribute("aSize", sizeAttr);
  mistGeo.setAttribute("aAlpha", alphaAttr);
  const mistMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uScale: { value: 600 }, uColor: { value: new THREE.Color(0xfff1b8) } },
    vertexShader: `
      attribute float aSize; attribute float aAlpha; varying float vAlpha; uniform float uScale;
      void main() {
        vAlpha = aAlpha;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uScale / -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying float vAlpha; uniform vec3 uColor;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        gl_FragColor = vec4(uColor, a * a * vAlpha);
      }`,
  });
  const mist = new THREE.Points(mistGeo, mistMat);
  mist.frustumCulled = false;
  mist.renderOrder = 10;
  scene.add(mist);

  const origin = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  let cursor = 0;
  const emit = () => {
    const i = cursor;
    cursor = (cursor + 1) % N;
    const speed = 2.4 + Math.random() * 2.4;
    tmp.set(
      dir.x + (Math.random() - 0.5) * 0.55,
      dir.y + (Math.random() - 0.5) * 0.55 + 0.05,
      dir.z + (Math.random() - 0.5) * 0.55,
    ).normalize().multiplyScalar(speed);
    pos[i * 3] = origin.x; pos[i * 3 + 1] = origin.y; pos[i * 3 + 2] = origin.z;
    vel[i * 3] = tmp.x; vel[i * 3 + 1] = tmp.y; vel[i * 3 + 2] = tmp.z;
    maxLife[i] = life[i] = 0.7 + Math.random() * 0.7;
    baseSize[i] = 0.6 + Math.random() * 0.8;
  };

  // ---------- Liquid physics ----------
  // The surface stays level in the world while the bottle turns (spring-lagged tilt), lags behind
  // the bottle's spin (corner-to-corner saddle shape), and rings like a real slosh after any kick.
  const lq = {
    tx: 0, tz: 0, vtx: 0, vtz: 0,        // lagged surface tilt
    th: 0, vth: 0,                        // lagged spin of the liquid
    q1: 0, v1: 0, q2: 0, v2: 0,           // two standing slosh waves (along X and along Z)
    prevYaw: 0, prevPitch: 0, prevOmega: 0, prevPitchRate: 0,
  };
  const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
  const gUp = new THREE.Vector3();
  const invQ = new THREE.Quaternion();
  const kick = (amount: number) => {
    lq.v1 += (Math.random() - 0.5) * 2 * amount;
    lq.v2 += (Math.random() - 0.5) * 2 * amount;
  };
  const updateLiquid = (dt: number, t: number) => {
    const yaw = bottle.rotation.y, pitch = bottle.rotation.x;
    const omega = (yaw - lq.prevYaw) / dt, pitchRate = (pitch - lq.prevPitch) / dt;
    // sudden changes of motion push the liquid (inertia)
    lq.v1 += clamp(omega - lq.prevOmega, -3, 3) * 0.7;
    lq.v2 += clamp(pitchRate - lq.prevPitchRate, -3, 3) * 0.9;
    lq.prevYaw = yaw; lq.prevPitch = pitch; lq.prevOmega = omega; lq.prevPitchRate = pitchRate;

    // level-in-the-world surface, lagging behind
    invQ.copy(bottle.quaternion).invert();
    gUp.set(0, 1, 0).applyQuaternion(invQ);
    const ttx = -gUp.x / gUp.y, ttz = -gUp.z / gUp.y;
    lq.vtx += (45 * (ttx - lq.tx) - 6.5 * lq.vtx) * dt; lq.tx += lq.vtx * dt;
    lq.vtz += (45 * (ttz - lq.tz) - 6.5 * lq.vtz) * dt; lq.tz += lq.vtz * dt;
    // liquid lags behind the bottle's spin (angles are wrapped so many full turns never break it)
    const dyaw = Math.atan2(Math.sin(yaw - lq.th), Math.cos(yaw - lq.th));
    lq.vth += (55 * dyaw - 5.5 * lq.vth) * dt; lq.th += lq.vth * dt;
    const lag = clamp(-dyaw, -1, 1);
    // standing waves
    lq.v1 += (-81 * lq.q1 - 2.2 * lq.v1) * dt; lq.q1 = clamp(lq.q1 + lq.v1 * dt, -0.17, 0.17);
    lq.v2 += (-121 * lq.q2 - 2.6 * lq.v2) * dt; lq.q2 = clamp(lq.q2 + lq.v2 * dt, -0.13, 0.13);

    const a = lq.q1, b = lq.q2, sad = 0.42 * lag, tx = lq.tx, tz = lq.tz;
    const arr = liquidPos.array as Float32Array;
    for (let i = 0; i < arr.length; i += 3) {
      const x = liquidRest[i]!, y0 = liquidRest[i + 1]!, z = liquidRest[i + 2]!;
      const w = smooth(-0.15 * LH, 0.5 * LH, y0);
      let h = tx * x + tz * z
        + a * Math.sin((Math.PI * x) / LW) + b * Math.sin((Math.PI * z) / LD)
        + sad * ((x * z) / ((LW / 2) * (LD / 2)))
        + 0.007 * Math.sin(6 * x + 2.3 * t) * Math.cos(4 * z - 1.7 * t) + 0.004 * Math.sin(9 * z + 3.1 * t);
      h = clamp(h, -0.22, 0.22);
      arr[i + 1] = y0 + h * w;
    }
    liquidPos.needsUpdate = true;
    liquidGeo.computeVertexNormals();
  };

  // ---------- State & interaction ----------
  // Rotation is "dragged" by the cursor: while the cursor moves over the bottle the bottle keeps turning
  // (as many times round as you like). When the cursor leaves, the bottle stays exactly where it is.
  let capT = 0, capGoal = 0, pumpPhase = 1, sprayLeft = 0, acc = 0;
  let yawTarget = 0, pitchTarget = 0, lastX: number | null = null;
  let time = 0, raf = 0, stopped = false;
  const setCursor = (kind: "cap" | "bottle" | "none") => {
    el.style.cursor = kind === "cap" || (kind === "bottle" && capGoal === 1 && capT > 0.85) ? "pointer" : "default";
  };
  function smooth(a: number, b: number, t: number) {
    const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
    return x * x * (3 - 2 * x);
  }

  const resize = () => {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    const dist = Math.max(8, 6.6 / (2 * Math.tan(halfFov) * camera.aspect));
    camera.position.set(0, 0.85, dist);
    camera.lookAt(0, 0.1, 0);
    camera.updateProjectionMatrix();
    mistMat.uniforms["uScale"]!.value = (h * renderer.getPixelRatio()) / (2 * Math.tan(halfFov));
  };
  const ro = new ResizeObserver(resize);
  ro.observe(el);
  resize();

  const clock = new THREE.Clock();
  const tick = () => {
    if (stopped) return;
    raf = requestAnimationFrame(tick);
    const dt = Math.min(clock.getDelta(), 0.05) || 0.016;
    time += dt;

    // Smoothly follow the rotation the cursor has built up; no automatic return to the start position
    const k = 1 - Math.exp(-dt * 6);
    bottle.rotation.y += (yawTarget - bottle.rotation.y) * k;
    bottle.rotation.x += (pitchTarget - bottle.rotation.x) * k;
    bottle.position.y = -0.55 + Math.sin(time * 1.2) * 0.03;
    shadow.rotation.y = bottle.rotation.y;
    (shadow.material as InstanceType<TH["MeshBasicMaterial"]>).opacity = 0.85 - (bottle.position.y + 0.55) * 4;

    // Cap: lift off, then slide to the left and hover
    capT += Math.sign(capGoal - capT) * Math.min(Math.abs(capGoal - capT), dt * 1.4);
    const lift = smooth(0, 0.45, capT), slide = smooth(0.35, 1, capT);
    cap.position.set(-slide * 1.95, capClosedY + lift * 0.7 - slide * 0.55 + (capT > 0.99 ? Math.sin(time * 1.5) * 0.04 : 0), 0);
    cap.rotation.z = slide * 0.5;

    // Pump press
    if (pumpPhase < 1) pumpPhase = Math.min(1, pumpPhase + dt * 4.5);
    pump.position.y = -Math.sin(pumpPhase * Math.PI) * 0.1;

    updateLiquid(dt, time);

    // Emit mist
    if (sprayLeft > 0) {
      sprayLeft -= dt;
      acc += dt * 260;
      bottle.updateMatrixWorld(true);
      nozzleTip.getWorldPosition(origin);
      dir.set(1, 0, 0).transformDirection(bottle.matrixWorld);
      while (acc >= 1) { acc -= 1; emit(); }
    } else acc = 0;

    // Move mist
    const drag = Math.exp(-2.4 * dt);
    for (let i = 0; i < N; i++) {
      if (life[i]! <= 0) { alphaArr[i] = 0; continue; }
      life[i]! -= dt;
      const p = 1 - Math.max(life[i]!, 0) / maxLife[i]!;
      vel[i * 3]! *= drag; vel[i * 3 + 1] = vel[i * 3 + 1]! * drag + 0.12 * dt; vel[i * 3 + 2]! *= drag;
      pos[i * 3]! += vel[i * 3]! * dt; pos[i * 3 + 1]! += vel[i * 3 + 1]! * dt; pos[i * 3 + 2]! += vel[i * 3 + 2]! * dt;
      sizeArr[i] = baseSize[i]! * (0.12 + p * 0.55);
      alphaArr[i] = (1 - p) * (1 - p) * Math.min(1, 0.3 + p * 8) * 0.6;
    }
    posAttr.needsUpdate = sizeAttr.needsUpdate = alphaAttr.needsUpdate = true;

    renderer.render(scene, camera);
  };
  tick();

  const toggleCap = () => {
    capGoal = capGoal === 0 ? 1 : 0;
    kick(capGoal === 1 ? 0.5 : 0.4);
    onStage(capGoal === 1 ? "open" : "closed");
  };
  const spray = () => {
    if (capGoal !== 1 || capT < 0.85) return; // only after the cap is off
    sprayLeft = 0.45;
    pumpPhase = 0;
    kick(1.1);
  };

  return {
    click: (clientX, clientY) => {
      const where = over(clientX, clientY);
      if (where === "cap") toggleCap();
      else if (where === "bottle") spray();
    },
    pointer: (clientX, clientY) => {
      const where = over(clientX, clientY);
      setCursor(where);
      // the bottle only turns while the cursor is on it (a floating open cap does not count)
      const on = where === "bottle" || (where === "cap" && capGoal === 0);
      if (!on) { lastX = null; pitchTarget = 0; return; }
      // moving the cursor sideways over the bottle turns it by the same amount, again and again
      if (lastX !== null) yawTarget += (clientX - lastX) * 0.014;
      lastX = clientX;
      // moving up / down tips it slightly
      const r = el.getBoundingClientRect();
      const py = -(((clientY - r.top) / r.height) * 2 - 1);
      const cy = proj.set(0, -0.55, 0).project(camera).y;
      const halfH = Math.abs(proj.set(0, 0.55, 0).project(camera).y - cy) || 0.4;
      pitchTarget = clamp(-(py - cy) / halfH, -1, 1) * 0.25;
    },
    leave: () => { lastX = null; pitchTarget = 0; el.style.cursor = "default"; }, // the turn stays where it is
    key: kind => {
      if (kind === "left") { yawTarget -= 0.6; return; }
      if (kind === "right") { yawTarget += 0.6; return; }
      if (kind === "close") { if (capGoal === 1) toggleCap(); return; }
      if (capGoal === 0) toggleCap(); else spray();
    },
    dispose: () => {
      stopped = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      scene.traverse(o => {
        const m = o as InstanceType<TH["Mesh"]>;
        m.geometry?.dispose();
        const mat = m.material as unknown;
        (Array.isArray(mat) ? mat : [mat]).forEach(x => (x as { dispose?: () => void } | undefined)?.dispose?.());
      });
      logoGeo?.dispose();
      logoMat?.dispose();
      logoTex?.dispose();
      knurlTex.dispose();
      shadowTex.dispose();
      bgTex?.dispose();
      themeWatch.disconnect();
      schemeMq?.removeEventListener?.("change", applyBackground);
      envTexture.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

/**
 * Interactive 3D bottle: flat rectangular glass with a thick base, light yellow liquid that sloshes,
 * a gold logo on the front, a black spray collar and a knurled black cap.
 * - Move the cursor over the bottle to turn it; it stays where you leave it.
 * - Click the cap to take it off; click the cap again to put it back.
 * - With the cap off, click the bottle to spray.
 * If the 3D view cannot start, the reason is shown in place of the bottle (and in the browser console).
 */
function PerfumeBottle() {
  const mount = useRef<HTMLDivElement>(null);
  const api = useRef<BottleHandle | null>(null);
  const [stage, setStage] = useState<"closed" | "open">("closed");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    let disposed = false;
    let handle: BottleHandle | null = null;
    createBottle(el, setStage, logoUrl)
      .then(h => {
        if (disposed) { h.dispose(); return; }
        handle = h;
        api.current = h;
      })
      .catch((err: unknown) => {
        console.error("[PerfumeBottle] could not start the 3D view:", err);
        if (!disposed) setError(err instanceof Error ? err.message : String(err));
      });
    return () => {
      disposed = true;
      api.current = null;
      handle?.dispose();
    };
  }, []);

  return (
    <section aria-label="3D perfume bottle" className="relative mx-auto w-full max-w-6xl px-4 pt-10 md:px-6">
      <div className="relative">
        <div
          role="button"
          tabIndex={0}
          aria-label={stage === "closed" ? "3D perfume bottle. Press Enter to open the cap, arrow keys to turn it." : "3D perfume bottle. Press Enter to spray, Escape to close the cap, arrow keys to turn it."}
          className="relative h-[460px] w-full touch-pan-y select-none overflow-hidden rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring md:h-[560px]"
          onClick={e => api.current?.click(e.clientX, e.clientY)}
          onKeyDown={e => {
            if (e.key === "Enter" || e.key === " ") { e.preventDefault(); api.current?.key("activate"); }
            else if (e.key === "Escape") api.current?.key("close");
            else if (e.key === "ArrowLeft") { e.preventDefault(); api.current?.key("left"); }
            else if (e.key === "ArrowRight") { e.preventDefault(); api.current?.key("right"); }
          }}
          onPointerMove={e => api.current?.pointer(e.clientX, e.clientY)}
          onPointerLeave={() => api.current?.leave()}
        >
          <div ref={mount} className="absolute inset-0" />
          {error && (
            <p className="absolute inset-0 grid place-items-center px-6 text-center text-sm text-muted-foreground">
              3D preview could not start: {error}
            </p>
          )}
          <p role="status" className="pointer-events-none absolute inset-x-0 bottom-4 px-4 text-center text-xs uppercase tracking-[0.3em] text-muted-foreground">
            {stage === "closed" ? "Move over the bottle to turn it · Click the cap to open it" : "Click the bottle to spray · Click the cap to close it"}
          </p>
        </div>
      </div>
    </section>
  );
}

function Storefront() {
  const tagline = useStore((s) => s.site.tagline);
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen">
      <UserHeader />
      <main>
        {/* The photo always spans the full screen width uncropped; the name sits in the centre of its left half. */}
        <section className="relative">
          <img src={homeBackground} alt="" fetchPriority="high" width={1672} height={941} className="block h-auto w-full" />
          {/* Keeps the name readable over the photo in both designs. */}
          <div aria-hidden="true" className="absolute inset-0 bg-background/25 dark:bg-background/70" />
          <div className="absolute inset-y-0 left-0 grid w-1/2 place-items-center px-2 text-center sm:px-6">
            <div className="relative -top-8 left-8 min-w-0 max-w-full md:-top-16 md:left-16">
              <h1 className="break-words font-brand text-[clamp(1.25rem,5.2vw,5rem)] leading-tight text-brand md:text-[clamp(1.56rem,6.5vw,6.25rem)]"><BrandName /></h1>
              {tagline && <p className="mx-auto mt-[1vw] max-w-xl text-[clamp(0.7rem,1.6vw,1.125rem)] text-muted-foreground md:text-[clamp(0.875rem,2vw,1.41rem)]">{tagline}</p>}
            </div>
          </div>
        </section>

        <PerfumeBottle />

        <div className="pt-8">
          <HeroCarousel />
        </div>

        <div className="mx-auto max-w-6xl px-4 py-10 text-center md:px-6">
          <Button
            onClick={() => navigate({ to: "/products", search: { q: "" } })}
            className="h-auto rounded-md px-8 py-3 text-sm font-medium"
          >
            Browse all perfumes
          </Button>
        </div>
      </main>

      <UserFooter />
    </div>
  );
}
