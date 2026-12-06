import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const BEE_GLB_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261017_132918_e8364d8f-7df2-4788-a725-dec28ec19af8.glb';
const WING_TEX_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261017_132814_3a56ac14-47d8-4e49-a163-94234dea5639.png';

interface BeeKeyframe {
  x: number;
  y: number;
  s: number;
  yaw: number;
  pitch: number;
  roll: number;
}

const DESKTOP_KEYFRAMES: BeeKeyframe[] = [
  // Beranda (Hero) — hovers gracefully near upper center-right without blocking headline or CRT head
  { x: 0.04, y: 0.28, s: 0.62, yaw: 148, pitch: 6, roll: -4 },
  // Tentang Saya
  { x: -0.04, y: 0.24, s: 0.64, yaw: 125, pitch: 10, roll: 6 },
  // Pengalaman
  { x: 0.37, y: 0.16, s: 0.66, yaw: 42, pitch: -6, roll: -8 },
  // Pencapaian
  { x: -0.36, y: 0.26, s: 0.62, yaw: 158, pitch: 8, roll: 4 },
  // Portofolio Teknologi
  { x: 0.38, y: 0.29, s: 0.56, yaw: 46, pitch: -5, roll: -6 },
  // Karya Kreatif
  { x: -0.36, y: 0.29, s: 0.56, yaw: 152, pitch: 6, roll: 5 },
  // Keahlian
  { x: 0.36, y: 0.24, s: 0.62, yaw: 64, pitch: 4, roll: -5 },
  // Kontak & Footer
  { x: 0.04, y: 0.26, s: 0.64, yaw: 105, pitch: 4, roll: 0 },
];

const MOBILE_KEYFRAMES: BeeKeyframe[] = [
  { x: 0.28, y: 0.34, s: 0.45, yaw: 145, pitch: 6, roll: -4 },
  { x: 0.28, y: 0.26, s: 0.48, yaw: 125, pitch: 10, roll: 6 },
  { x: 0.26, y: 0.18, s: 0.46, yaw: 42, pitch: -6, roll: -8 },
  { x: -0.24, y: 0.26, s: 0.45, yaw: 158, pitch: 8, roll: 4 },
  { x: 0.28, y: 0.31, s: 0.42, yaw: 46, pitch: -5, roll: -6 },
  { x: -0.26, y: 0.31, s: 0.42, yaw: 152, pitch: 6, roll: 5 },
  { x: 0.26, y: 0.26, s: 0.44, yaw: 64, pitch: 4, roll: -5 },
  { x: 0.04, y: 0.28, s: 0.46, yaw: 105, pitch: 4, roll: 0 },
];

interface FlapWingRef {
  group: THREE.Group;
  phase: number;
}

function easeCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpAngleDeg(a: number, b: number, t: number): number {
  const d = ((b - a + 540) % 360) - 180;
  return a + d * t;
}

function detectSoftwareWebGL(): { supported: boolean; isSoftwareGl: boolean } {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return { supported: false, isSoftwareGl: true };
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: true };
  }
}

interface HoneybeeOverlay3DProps {
  hidden?: boolean;
}

export function HoneybeeOverlay3D({ hidden = false }: HoneybeeOverlay3DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const { supported, isSoftwareGl } = detectSoftwareWebGL();
    if (!supported) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setSize(window.innerWidth, window.innerHeight, false);

    const scene = new THREE.Scene();

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      30,
      window.innerWidth / Math.max(window.innerHeight, 1),
      0.1,
      100
    );
    camera.position.set(0, 0, 10);

    // Three-point lighting balanced for dark #101510 studio + warm amber bumblebee
    const hemiLight = new THREE.HemisphereLight(0xf5f7ef, 0x3b4d2a, 1.55);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.75);
    keyLight.position.set(3, 5, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xc7e67a, 2.05);
    rimLight.position.set(-5, 2, -4);
    scene.add(rimLight);

    const flight = new THREE.Group();
    scene.add(flight);

    const beeRoot = new THREE.Group();
    flight.add(beeRoot);

    const disposables: { dispose: () => void }[] = [envRT];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const flapRefs: FlapWingRef[] = [];
    let glbLoaded = false;
    let disposed = false;

    // Load procedural iridescent wing texture (black-background alpha extraction)
    const wingCanvas = document.createElement('canvas');
    wingCanvas.width = 1024;
    wingCanvas.height = 576;
    const wingCtx = wingCanvas.getContext('2d');
    const wingTexture = track(new THREE.CanvasTexture(wingCanvas));
    wingTexture.colorSpace = THREE.SRGBColorSpace;

    const wingImg = new Image();
    wingImg.crossOrigin = 'anonymous';
    wingImg.onload = () => {
      if (disposed || !wingCtx) return;
      wingCtx.drawImage(wingImg, 0, 0, 1024, 576);
      try {
        const imgData = wingCtx.getImageData(0, 0, 1024, 576);
        const d = imgData.data;
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i];
          const g = d[i + 1];
          const b = d[i + 2];
          const lum = (r * 0.3 + g * 0.59 + b * 0.11) / 255;
          const alpha = THREE.MathUtils.clamp((lum - 0.035) * 4.2, 0, 1) * 255;
          d[i] = Math.min(255, r * 1.5 + 30);
          d[i + 1] = Math.min(255, g * 1.5 + 30);
          d[i + 2] = Math.min(255, b * 1.5 + 40);
          d[i + 3] = alpha;
        }
        wingCtx.putImageData(imgData, 0, 0);
        wingTexture.needsUpdate = true;
      } catch {
        wingTexture.needsUpdate = true;
      }
    };
    wingImg.src = WING_TEX_URL;

    const createWingGeometry = (span: number) => {
      const geo = track(new THREE.PlaneGeometry(span, (span * 9) / 16));
      geo.translate(span / 2 - span * 0.03, 0, 0);
      geo.rotateX(-Math.PI / 2);
      geo.rotateY(-Math.PI / 2);
      return geo;
    };

    const buildWingSide = (anchor: THREE.Vector3, mirror: boolean) => {
      const sideGroup = new THREE.Group();
      sideGroup.position.copy(anchor);
      if (mirror) {
        sideGroup.scale.z = -1;
      }

      const wingSpecs = [
        { span: 0.72, sweep: -0.42, phase: 0, lift: 0.02 },
        { span: 0.52, sweep: -0.95, phase: -0.5, lift: -0.01 },
      ];

      const blurLayers = [
        { offset: 0, opacity: 0.95 },
        { offset: 0.55, opacity: 0.28 },
        { offset: -0.55, opacity: 0.28 },
      ];

      for (const spec of wingSpecs) {
        const sweepGroup = new THREE.Group();
        sweepGroup.rotation.y = spec.sweep;
        sweepGroup.position.y = spec.lift;
        sideGroup.add(sweepGroup);

        const geo = createWingGeometry(spec.span);
        for (const layer of blurLayers) {
          const flapGroup = new THREE.Group();
          const mat = track(
            new THREE.MeshBasicMaterial({
              map: wingTexture,
              transparent: true,
              opacity: layer.opacity,
              side: THREE.DoubleSide,
              depthWrite: false,
              color: 0xffffff,
              blending: THREE.NormalBlending,
            })
          );
          const mesh = new THREE.Mesh(geo, mat);
          mesh.frustumCulled = false;
          flapGroup.add(mesh);
          sweepGroup.add(flapGroup);
          flapRefs.push({ group: flapGroup, phase: spec.phase + layer.offset });
        }
      }

      beeRoot.add(sideGroup);
    };

    // Load 3D honeybee body GLB
    const loader = new GLTFLoader();
    loader.load(
      BEE_GLB_URL,
      (gltf) => {
        if (disposed) return;
        const model = gltf.scene;
        model.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            mesh.frustumCulled = false;
            if (Array.isArray(mesh.material)) {
              mesh.material.forEach((m) => {
                if ('envMapIntensity' in m) {
                  (m as THREE.MeshStandardMaterial).envMapIntensity = 0.75;
                }
              });
            } else if (mesh.material && 'envMapIntensity' in mesh.material) {
              (mesh.material as THREE.MeshStandardMaterial).envMapIntensity = 0.75;
            }
          }
        });

        const holder = new THREE.Group();
        model.rotation.set(0, Math.PI / 2, 0);
        holder.add(model);

        const box = new THREE.Box3().setFromObject(holder);
        const size = new THREE.Vector3();
        box.getSize(size);
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        model.scale.multiplyScalar(1 / maxDim);

        box.setFromObject(holder);
        const center = new THREE.Vector3();
        box.getCenter(center);
        model.position.sub(center);

        box.setFromObject(holder);
        const anchor = new THREE.Vector3(
          box.min.x + (box.max.x - box.min.x) * 0.66,
          box.max.y * 0.86,
          (box.max.z - box.min.z) * 0.05
        );

        beeRoot.add(holder);
        buildWingSide(anchor, false);
        buildWingSide(anchor, true);

        glbLoaded = true;
        setReady(true);
      },
      undefined,
      () => {
        // Fail silently if network is offline without affecting portfolio UX
      }
    );

    const targetAt = (normProgress: number, isMobile: boolean) => {
      const K = isMobile ? MOBILE_KEYFRAMES : DESKTOP_KEYFRAMES;
      const p = Number.isFinite(normProgress)
        ? THREE.MathUtils.clamp(normProgress * (K.length - 1), 0, K.length - 1)
        : 0;
      const i = Math.min(K.length - 2, Math.floor(p));
      const f = p - i;
      const t = easeCubic(THREE.MathUtils.clamp((f - 0.12) / 0.76, 0, 1));
      const a = K[i];
      const b = K[i + 1];
      const dive = Math.sin(t * Math.PI) * -0.22;

      return {
        x: lerp(a.x, b.x, t),
        y: lerp(a.y, b.y, t) + dive,
        s: lerp(a.s, b.s, t) * (1 + Math.sin(t * Math.PI) * 0.12),
        yaw: lerpAngleDeg(a.yaw, b.yaw, t),
        pitch: lerp(a.pitch, b.pitch, t),
        roll: lerp(a.roll, b.roll, t),
        moving: Math.sin(t * Math.PI),
      };
    };

    const initTarget = targetAt(0, window.innerWidth < 760);
    const cur = {
      x: initTarget.x,
      y: initTarget.y,
      s: initTarget.s,
      yaw: initTarget.yaw,
      pitch: initTarget.pitch,
      roll: initTarget.roll,
    };

    const mouse = { x: 0, y: 0, sx: 0, sy: 0 };

    const handlePointerMove = (e: PointerEvent) => {
      mouse.x = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      mouse.y = -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
    };

    const handleResize = () => {
      camera.aspect = window.innerWidth / Math.max(window.innerHeight, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight, false);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    let frameId = 0;

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();

      if (glbLoaded) {
        const maxScroll = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight
        );
        const scrollProgress = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
        const isMobile = window.innerWidth < 760;
        const tgt = targetAt(scrollProgress, isMobile);

        const k = 1 - Math.exp(-dt * 3.2);
        const ky = 1 - Math.exp(-dt * 2.6);

        const prevX = cur.x;
        const prevY = cur.y;

        cur.x = lerp(cur.x, tgt.x, k);
        cur.y = lerp(cur.y, tgt.y, k);
        cur.s = lerp(cur.s, tgt.s, k);
        cur.pitch = lerp(cur.pitch, tgt.pitch, k);
        cur.roll = lerp(cur.roll, tgt.roll, k);
        cur.yaw = lerpAngleDeg(cur.yaw, tgt.yaw, ky);

        const safeDt = Math.max(dt, 0.001);
        const vx = (cur.x - prevX) / safeDt;
        const vy = (cur.y - prevY) / safeDt;

        const km = 1 - Math.exp(-dt * 2);
        mouse.sx = lerp(mouse.sx, mouse.x, km);
        mouse.sy = lerp(mouse.sy, mouse.y, km);

        const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
        const halfW = halfH * camera.aspect;
        const motionFactor = prefersReducedMotion ? 0.25 : 1;

        const hover =
          (Math.sin(t * 2.1) * 0.045 + Math.sin(t * 3.7) * 0.015) * motionFactor;

        flight.position.set(
          cur.x * halfW + Math.sin(t * 1.3) * 0.04 * motionFactor + mouse.sx * 0.12,
          cur.y * halfH + hover * halfH * 0.5 + mouse.sy * 0.08,
          Math.sin(t * 0.9) * 0.15 * motionFactor
        );

        const beeScale = halfH * 2 * 0.3 * cur.s;
        flight.scale.setScalar(beeScale);
        flight.rotation.set(0, -THREE.MathUtils.degToRad(cur.yaw + mouse.sx * 12), 0);

        const pitchDeg =
          cur.pitch -
          THREE.MathUtils.clamp(vy * 22, -28, 28) +
          Math.sin(t * 2.1 + 1) * 3 * motionFactor +
          mouse.sy * 6;
        const rollDeg =
          cur.roll +
          THREE.MathUtils.clamp(vx * 18, -30, 30) +
          Math.sin(t * 1.7) * 4 * motionFactor;

        beeRoot.rotation.set(
          THREE.MathUtils.degToRad(rollDeg),
          0,
          THREE.MathUtils.degToRad(pitchDeg),
          'YZX'
        );

        const wingFreq = Math.PI * 2 * (17 + tgt.moving * 5) * motionFactor;
        for (const w of flapRefs) {
          const a = Math.sin(t * wingFreq + w.phase);
          w.group.rotation.x = -0.25 + a * 0.95;
          w.group.rotation.y = a * 0.18;
        }

        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        frameId = window.setTimeout(tick, 65);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      for (const item of disposables) {
        item.dispose();
      }
      renderer.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-20 h-full w-full transition-opacity duration-1000 ${
        ready && !hidden ? 'opacity-100' : 'opacity-0'
      }`}
    />
  );
}
