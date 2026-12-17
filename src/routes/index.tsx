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

type BottleApi = {
  activate: () => void;
  closeCap: () => void;
  pointer: (clientX: number, clientY: number) => void;
  leave: () => void;
};

/**
 * Interactive 3D bottle: flat rectangular glass with a thick base, light yellow liquid,
 * black spray collar and a knurled black cap. Move the cursor to rotate it, click once to
 * take the cap off, click again (and again) to spray mist.
 * Three.js is loaded on demand in the browser only, so server rendering is unaffected.
 */
function PerfumeBottle() {
  const mount = useRef<HTMLDivElement>(null);
  const api = useRef<BottleApi | null>(null);
  const [stage, setStage] = useState<"closed" | "open">("closed");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    let disposed = false;
    let cleanup = () => {};

    void (async () => {
      const THREE = await import("three");
      const { RoundedBoxGeometry } = await import("three/examples/jsm/geometries/RoundedBoxGeometry.js");
      const { RoomEnvironment } = await import("three/examples/jsm/environments/RoomEnvironment.js");
      if (disposed) return;

      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      } catch {
        setFailed(true);
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.domElement.className = "block h-full w-full";
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTexture;
      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
      const key = new THREE.DirectionalLight(0xffffff, 1.4);
      key.position.set(3, 4, 5);
      const rim = new THREE.DirectionalLight(0xfff0c8, 0.8);
      rim.position.set(-4, 2, -3);
      scene.add(key, rim);

      // ---------- Materials ----------
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xf2fbfb, metalness: 0, roughness: 0.03, transparent: true, opacity: 0.28,
        envMapIntensity: 2.4, clearcoat: 1, clearcoatRoughness: 0.02, side: THREE.DoubleSide, depthWrite: false,
      });
      const baseMat = glassMat.clone();
      baseMat.opacity = 0.38;
      const liquidMat = new THREE.MeshPhysicalMaterial({
        color: 0xf6e9a0, metalness: 0, roughness: 0.1, transparent: true, opacity: 0.6,
        envMapIntensity: 0.8, depthWrite: false,
      });
      const blackMat = new THREE.MeshPhysicalMaterial({
        color: 0x0b0b0d, metalness: 0.5, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 1.2,
      });
      const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f4, roughness: 0.4 });
      const tubeMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff, transparent: true, opacity: 0.7, roughness: 0.1, envMapIntensity: 1.5, depthWrite: false,
      });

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

      const bodyGeo = new RoundedBoxGeometry(1.7, 2.2, 1.0, 4, 0.07);
      const body = new THREE.Mesh(bodyGeo, glassMat);
      body.renderOrder = 3;
      const outline = new THREE.LineSegments(
        new THREE.EdgesGeometry(bodyGeo, 15),
        new THREE.LineBasicMaterial({ color: 0x7d8d8d, transparent: true, opacity: 0.35 }),
      );
      outline.renderOrder = 3;
      const thickBase = new THREE.Mesh(new RoundedBoxGeometry(1.7, 0.34, 1.0, 4, 0.07), baseMat);
      thickBase.position.y = -1.1 + 0.17;
      thickBase.renderOrder = 3;
      const liquid = new THREE.Mesh(new RoundedBoxGeometry(1.4, 1.65, 0.7, 4, 0.06), liquidMat);
      liquid.position.y = -1.1 + 0.36 + 1.65 / 2;
      liquid.renderOrder = 1;
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.18, 48), glassMat);
      neck.position.y = 1.1 + 0.09;
      neck.renderOrder = 3;

      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(
          new THREE.CatmullRomCurve3([
            new THREE.Vector3(0.12, 1.15, 0),
            new THREE.Vector3(0.1, 0.3, 0),
            new THREE.Vector3(-0.2, -0.4, 0),
            new THREE.Vector3(-0.55, -0.95, 0),
          ]),
          40, 0.025, 8, false,
        ),
        tubeMat,
      );
      tube.renderOrder = 2;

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
            #include <colorspace_fragment>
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

      // ---------- State & interaction ----------
      let capT = 0, capGoal = 0, pumpPhase = 1, sprayLeft = 0, acc = 0;
      let hover = false, mx = 0, my = 0, time = 0, raf = 0;
      const smooth = (a: number, b: number, t: number) => {
        const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
        return x * x * (3 - 2 * x);
      };

      api.current = {
        activate: () => {
          if (capGoal === 0) { capGoal = 1; setStage("open"); return; } // first click: open the cap
          if (capT < 0.85) return;                                       // wait until the cap is off
          sprayLeft = 0.45; pumpPhase = 0;                               // next clicks: spray
        },
        closeCap: () => { capGoal = 0; setStage("closed"); },
        pointer: (clientX, clientY) => {
          const r = el.getBoundingClientRect();
          mx = ((clientX - r.left) / r.width) * 2 - 1;
          my = ((clientY - r.top) / r.height) * 2 - 1;
          hover = true;
        },
        leave: () => { hover = false; },
      };

      const resize = () => {
        const w = el.clientWidth, h = el.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
        const dist = Math.max(8, 6.6 / (2 * Math.tan(halfFov) * camera.aspect));
        camera.position.set(0, 0.1, dist);
        camera.lookAt(0, 0, 0);
        camera.updateProjectionMatrix();
        mistMat.uniforms["uScale"]!.value = (h * renderer.getPixelRatio()) / (2 * Math.tan(halfFov));
      };
      const ro = new ResizeObserver(resize);
      ro.observe(el);
      resize();

      const clock = new THREE.Clock();
      const tick = () => {
        raf = requestAnimationFrame(tick);
        const dt = Math.min(clock.getDelta(), 0.05);
        time += dt;

        // Smooth rotation that follows the cursor; gentle sway when it is away
        const targetY = hover ? mx * Math.PI * 0.8 : Math.sin(time * 0.6) * 0.3;
        const targetX = hover ? my * 0.25 : 0;
        const k = 1 - Math.exp(-dt * 5);
        bottle.rotation.y += (targetY - bottle.rotation.y) * k;
        bottle.rotation.x += (targetX - bottle.rotation.x) * k;
        bottle.position.y = -0.55 + Math.sin(time * 1.2) * 0.03;

        // Cap: lift off, then slide to the left and hover
        capT += Math.sign(capGoal - capT) * Math.min(Math.abs(capGoal - capT), dt * 1.4);
        const lift = smooth(0, 0.45, capT), slide = smooth(0.35, 1, capT);
        cap.position.set(-slide * 1.95, capClosedY + lift * 0.7 - slide * 0.55 + (capT > 0.99 ? Math.sin(time * 1.5) * 0.04 : 0), 0);
        cap.rotation.z = slide * 0.5;

        // Pump press
        if (pumpPhase < 1) pumpPhase = Math.min(1, pumpPhase + dt * 4.5);
        pump.position.y = -Math.sin(pumpPhase * Math.PI) * 0.1;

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
          if (life[i] <= 0) { alphaArr[i] = 0; continue; }
          life[i] -= dt;
          const p = 1 - Math.max(life[i], 0) / maxLife[i];
          vel[i * 3] *= drag; vel[i * 3 + 1] = vel[i * 3 + 1] * drag + 0.12 * dt; vel[i * 3 + 2] *= drag;
          pos[i * 3] += vel[i * 3] * dt; pos[i * 3 + 1] += vel[i * 3 + 1] * dt; pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
          sizeArr[i] = baseSize[i] * (0.12 + p * 0.55);
          alphaArr[i] = (1 - p) * (1 - p) * Math.min(1, 0.3 + p * 8) * 0.6;
        }
        posAttr.needsUpdate = sizeAttr.needsUpdate = alphaAttr.needsUpdate = true;

        renderer.render(scene, camera);
      };
      tick();

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        api.current = null;
        scene.traverse(o => {
          const m = o as InstanceType<typeof THREE.Mesh>;
          m.geometry?.dispose();
          const mat = m.material as unknown;
          (Array.isArray(mat) ? mat : [mat]).forEach(x => (x as { dispose?: () => void } | undefined)?.dispose?.());
        });
        knurlTex.dispose();
        envTexture.dispose();
        pmrem.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    })();

    return () => { disposed = true; cleanup(); };
  }, []);

  return (
    <section aria-label="3D perfume bottle" className="relative mx-auto w-full max-w-6xl px-4 pt-10 md:px-6">
      <div className="relative">
        <div
          role="button"
          tabIndex={0}
          aria-label={stage === "closed" ? "3D perfume bottle. Activate to open the cap." : "3D perfume bottle. Activate to spray."}
          className="relative h-[460px] w-full cursor-pointer touch-pan-y select-none overflow-hidden rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring md:h-[560px]"
          onClick={() => api.current?.activate()}
          onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); api.current?.activate(); } }}
          onPointerMove={e => api.current?.pointer(e.clientX, e.clientY)}
          onPointerLeave={() => api.current?.leave()}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ background: "radial-gradient(ellipse at center, color-mix(in oklab, var(--accent) 25%, transparent), transparent 65%)" }}
          />
          <div ref={mount} className="absolute inset-0" />
          {failed && <p className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">3D preview is not supported on this device.</p>}
          <p role="status" className="pointer-events-none absolute inset-x-0 bottom-4 px-4 text-center text-xs uppercase tracking-[0.3em] text-muted-foreground">
            {stage === "closed" ? "Move your cursor · Tap the bottle to open the cap" : "Tap the bottle to spray"}
          </p>
        </div>
        {stage === "open" && (
          <Button size="sm" variant="outline" className="absolute right-3 top-3" onClick={() => api.current?.closeCap()}>
            Put cap back
          </Button>
        )}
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
