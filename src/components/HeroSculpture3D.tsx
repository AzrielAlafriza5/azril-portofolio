import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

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

function createBrushedMetalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) {
      const shade = 112 + Math.floor(Math.random() * 34);
      ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
      ctx.fillRect(0, y, 256, 1);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  return texture;
}

function createParticleSprite(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(220, 236, 184, 1)');
    grad.addColorStop(0.35, 'rgba(181, 212, 93, 0.7)');
    grad.addColorStop(1, 'rgba(16, 21, 16, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function HeroSculpture3D() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [useFallback, setUseFallback] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const { supported, isSoftwareGl } = detectSoftwareWebGL();
    if (!supported) {
      setUseFallback(true);
      return;
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setUseFallback(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || 520, container.clientHeight || 520);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x101510, 0.045);

    const width = container.clientWidth || 520;
    const height = container.clientHeight || 520;
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.25, 6.2);

    // Procedural Studio Environment Map
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 3-Point Warm/Cool + Lime Rim Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xdcecb8, 0x0d120d, 0.65);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 2.2);
    keyLight.position.set(4.5, 5.5, 5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x84cc16, 6.5, 16, 1.8);
    rimLight.position.set(-3.2, 2.4, 2.5);
    scene.add(rimLight);

    const underFill = new THREE.PointLight(0xb5d45d, 3.0, 12, 2);
    underFill.position.set(2.8, -2.6, 1.5);
    scene.add(underFill);

    // Procedural Textures
    const brushedTexture = createBrushedMetalTexture();
    brushedTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const particleSprite = createParticleSprite();

    // Composite 8-Part Sculpture Group
    const sculptureGroup = new THREE.Group();
    scene.add(sculptureGroup);

    // Part 1: Faceted Dark Obsidian-Titanium Core
    const coreGeo = new THREE.IcosahedronGeometry(1.08, 2);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x131913,
      metalness: 0.92,
      roughness: 0.22,
      roughnessMap: brushedTexture,
      clearcoat: 1.0,
      clearcoatRoughness: 0.14,
      flatShading: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    sculptureGroup.add(coreMesh);

    // Part 2: Subtle Wireframe Geometric Lattice around Core
    const latticeGeo = new THREE.IcosahedronGeometry(1.24, 1);
    const wireframeGeo = new THREE.WireframeGeometry(latticeGeo);
    const wireframeMat = new THREE.LineBasicMaterial({
      color: 0xb5d45d,
      transparent: true,
      opacity: 0.32,
    });
    const latticeLines = new THREE.LineSegments(wireframeGeo, wireframeMat);
    sculptureGroup.add(latticeLines);

    // Part 3: Primary Brushed Dark-Green Precision Gimbal Ring
    const gimbal1Geo = new THREE.TorusGeometry(1.52, 0.075, 24, 96);
    const darkAlloyMat = new THREE.MeshPhysicalMaterial({
      color: 0x1b241a,
      metalness: 0.95,
      roughness: 0.16,
      anisotropy: 0.75,
      clearcoat: 0.6,
    });
    const gimbal1 = new THREE.Mesh(gimbal1Geo, darkAlloyMat);
    gimbal1.rotation.set(Math.PI / 3.4, Math.PI / 6, 0);
    sculptureGroup.add(gimbal1);

    // Part 4: Luminous Lime-Green Energy Ring
    const energyRingGeo = new THREE.TorusGeometry(1.52, 0.018, 16, 96);
    const limeEmissiveMat = new THREE.MeshStandardMaterial({
      color: 0xb5d45d,
      emissive: 0x84cc16,
      emissiveIntensity: 1.4,
      metalness: 0.4,
      roughness: 0.25,
    });
    const energyRing = new THREE.Mesh(energyRingGeo, limeEmissiveMat);
    energyRing.rotation.copy(gimbal1.rotation);
    sculptureGroup.add(energyRing);

    // Part 5: Secondary Counter-Tilted Gimbal Ring
    const gimbal2Geo = new THREE.TorusGeometry(1.86, 0.042, 20, 96);
    const secondaryMetalMat = new THREE.MeshStandardMaterial({
      color: 0x263124,
      metalness: 0.88,
      roughness: 0.28,
    });
    const gimbal2 = new THREE.Mesh(gimbal2Geo, secondaryMetalMat);
    gimbal2.rotation.set(-Math.PI / 4.2, -Math.PI / 5, 0);
    sculptureGroup.add(gimbal2);

    // Part 6: Equatorial Kinetic Arc Band (TorusKnot accent)
    const knotGeo = new THREE.TorusKnotGeometry(0.62, 0.045, 96, 16, 2, 3);
    const knotMat = new THREE.MeshPhysicalMaterial({
      color: 0x1f2b1c,
      metalness: 0.95,
      roughness: 0.18,
      emissive: 0x3b5910,
      emissiveIntensity: 0.35,
    });
    const innerKnot = new THREE.Mesh(knotGeo, knotMat);
    sculptureGroup.add(innerKnot);

    // Part 7: 4 Orbiting Precision Satellite Nodes
    const satelliteGeo = new THREE.OctahedronGeometry(0.11, 0);
    const satellites: THREE.Mesh[] = [];
    const satelliteGroup = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const sat = new THREE.Mesh(satelliteGeo, limeEmissiveMat);
      const angle = (i / 4) * Math.PI * 2;
      sat.position.set(Math.cos(angle) * 2.05, Math.sin(angle * 2) * 0.35, Math.sin(angle) * 2.05);
      satelliteGroup.add(sat);
      satellites.push(sat);
    }
    sculptureGroup.add(satelliteGroup);

    // Part 8: Subtle Orbital Particle Cloud
    const particleCount = 110;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const radius = 2.15 + Math.random() * 1.45;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta) * 0.72;
      positions[i * 3 + 2] = radius * Math.cos(phi);
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      size: 0.085,
      map: particleSprite,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    sculptureGroup.add(particles);

    // Pre-compile shaders on hardware GPUs
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer tracking for smooth parallax
    let targetMouseX = 0;
    let targetMouseY = 0;
    let currentMouseX = 0;
    let currentMouseY = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      targetMouseX = THREE.MathUtils.clamp((e.clientX - cx) / (window.innerWidth * 0.5), -1, 1);
      targetMouseY = THREE.MathUtils.clamp((e.clientY - cy) / (window.innerHeight * 0.5), -1, 1);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 520;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Animation loop with software WebGL pacing
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      currentMouseX = THREE.MathUtils.damp(currentMouseX, targetMouseX, 4.5, delta);
      currentMouseY = THREE.MathUtils.damp(currentMouseY, targetMouseY, 4.5, delta);

      const speedFactor = prefersReducedMotion ? 0.12 : 1;

      sculptureGroup.position.y = Math.sin(elapsed * 1.15) * 0.11 * speedFactor;
      sculptureGroup.rotation.y = elapsed * 0.18 * speedFactor + currentMouseX * 0.42;
      sculptureGroup.rotation.x = Math.sin(elapsed * 0.4) * 0.08 + currentMouseY * 0.28;

      coreMesh.rotation.y -= delta * 0.14 * speedFactor;
      latticeLines.rotation.y += delta * 0.22 * speedFactor;
      latticeLines.rotation.z += delta * 0.08 * speedFactor;

      gimbal1.rotation.z += delta * 0.35 * speedFactor;
      energyRing.rotation.z = gimbal1.rotation.z;
      gimbal2.rotation.x -= delta * 0.26 * speedFactor;
      gimbal2.rotation.y += delta * 0.18 * speedFactor;

      innerKnot.rotation.x += delta * 0.4 * speedFactor;
      innerKnot.rotation.y += delta * 0.3 * speedFactor;

      satelliteGroup.rotation.y -= delta * 0.45 * speedFactor;
      for (let i = 0; i < satellites.length; i++) {
        satellites[i].rotation.x += delta * 1.1 * speedFactor;
        satellites[i].rotation.y += delta * 0.9 * speedFactor;
      }

      particles.rotation.y += delta * 0.06 * speedFactor;

      // Subtle dynamic rim light shift following mouse
      rimLight.position.x = THREE.MathUtils.damp(rimLight.position.x, -3.2 + currentMouseX * 1.6, 3.5, delta);
      rimLight.position.y = THREE.MathUtils.damp(rimLight.position.y, 2.4 - currentMouseY * 1.4, 3.5, delta);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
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

      coreGeo.dispose();
      coreMat.dispose();
      latticeGeo.dispose();
      wireframeGeo.dispose();
      wireframeMat.dispose();
      gimbal1Geo.dispose();
      darkAlloyMat.dispose();
      energyRingGeo.dispose();
      limeEmissiveMat.dispose();
      gimbal2Geo.dispose();
      secondaryMetalMat.dispose();
      knotGeo.dispose();
      knotMat.dispose();
      satelliteGeo.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      brushedTexture.dispose();
      particleSprite.dispose();
      envRT.dispose();

      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (useFallback) {
    return (
      <div
        className="relative flex h-[340px] w-full items-center justify-center sm:h-[440px] lg:h-[520px]"
        aria-label="Objek visual 3D futuristik"
      >
        <div className="animate-float-slow relative flex h-64 w-64 items-center justify-center sm:h-80 sm:w-80">
          <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_30%,rgba(181,212,93,0.22),rgba(16,21,16,0.9)_65%)] shadow-[0_0_80px_rgba(132,204,22,0.18)]" />
          <div className="animate-orbit-spin absolute inset-2 rounded-full border-2 border-[#B5D45D]/50" />
          <div className="animate-orbit-spin-reverse absolute inset-7 rounded-full border border-[#DCECB8]/30" />
          <div className="relative h-32 w-32 rounded-full border border-[#343D30] bg-[radial-gradient(circle_at_30%_25%,#2d382a,#101510_75%)] shadow-2xl sm:h-40 sm:w-40" />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="relative h-[340px] w-full cursor-grab active:cursor-grabbing sm:h-[440px] lg:h-[540px]"
      aria-label="Skulptur metalik 3D interaktif"
    />
  );
}
