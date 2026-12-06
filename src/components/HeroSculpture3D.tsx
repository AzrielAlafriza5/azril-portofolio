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

    const initWidth = container.clientWidth || 520;
    const initHeight = container.clientHeight || 460;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(initWidth, initHeight);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const getCameraZ = (w: number, h: number) => {
      const aspect = w / Math.max(h, 1);
      if (aspect < 0.85) return 8.9;
      if (aspect < 1.1) return 8.1;
      return 7.35;
    };

    const camera = new THREE.PerspectiveCamera(36, initWidth / Math.max(initHeight, 1), 0.1, 100);
    camera.position.set(0, 0, getCameraZ(initWidth, initHeight));
    camera.lookAt(0, 0, 0);

    // Studio reflection environment so obsidian core, rings, and glass prism catch crisp highlights
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 3-Point Studio Lighting tuned to #101510 + #B5D45D palette
    const hemiLight = new THREE.HemisphereLight(0xdcecb8, 0x101510, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xf5f7ef, 2.2);
    keyLight.position.set(4.2, 4.5, 5.0);
    scene.add(keyLight);

    const limeRimLight = new THREE.PointLight(0x84cc16, 10.5, 16, 1.5);
    limeRimLight.position.set(-2.6, 2.2, -1.8);
    scene.add(limeRimLight);

    const secondaryRim = new THREE.PointLight(0xb5d45d, 7.5, 14, 1.6);
    secondaryRim.position.set(2.8, -2.0, 2.2);
    scene.add(secondaryRim);

    const disposables: { dispose: () => void }[] = [envRT];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    const sculptureRoot = new THREE.Group();
    scene.add(sculptureRoot);

    // 1. Dark Faceted Obsidian Core + Outer Sage Wireframe Geodesic Cage
    const coreGroup = new THREE.Group();
    sculptureRoot.add(coreGroup);

    const coreGeo = track(new THREE.IcosahedronGeometry(1.06, 1));
    const coreMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x0b0e0b,
        roughness: 0.34,
        metalness: 0.58,
        flatShading: true,
      })
    );
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreGroup.add(coreMesh);

    const wireGeo = track(new THREE.IcosahedronGeometry(1.26, 1));
    const wireEdgesGeo = track(new THREE.EdgesGeometry(wireGeo));
    const wireMat = track(
      new THREE.LineBasicMaterial({
        color: 0xb5d45d,
        transparent: true,
        opacity: 0.42,
      })
    );
    const wireMesh = new THREE.LineSegments(wireEdgesGeo, wireMat);
    coreGroup.add(wireMesh);

    // 2. Twin Diagonal Glowing Obsidian Orbital Rings
    const ringMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x0e130e,
        roughness: 0.2,
        metalness: 0.88,
      })
    );

    const ringEdgeMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xb5d45d,
        emissive: 0x84cc16,
        emissiveIntensity: 1.4,
        roughness: 0.25,
        metalness: 0.4,
      })
    );

    const outerRingGroup = new THREE.Group();
    outerRingGroup.rotation.set(Math.PI * 0.18, -Math.PI * 0.12, Math.PI * 0.14);
    sculptureRoot.add(outerRingGroup);

    const outerTorusGeo = track(new THREE.TorusGeometry(1.94, 0.044, 24, 128));
    const outerRingMesh = new THREE.Mesh(outerTorusGeo, ringMat);
    outerRingGroup.add(outerRingMesh);

    const outerRimGeo = track(new THREE.TorusGeometry(1.9, 0.008, 12, 128));
    const outerRimMesh = new THREE.Mesh(outerRimGeo, ringEdgeMat);
    outerRingGroup.add(outerRimMesh);

    const innerRingGroup = new THREE.Group();
    innerRingGroup.rotation.set(Math.PI * 0.42, Math.PI * 0.26, -Math.PI * 0.18);
    sculptureRoot.add(innerRingGroup);

    const innerTorusGeo = track(new THREE.TorusGeometry(1.48, 0.034, 20, 112));
    const innerRingMesh = new THREE.Mesh(innerTorusGeo, ringMat);
    innerRingGroup.add(innerRingMesh);

    const innerRimGeo = track(new THREE.TorusGeometry(1.45, 0.01, 12, 112));
    const innerRimMesh = new THREE.Mesh(innerRimGeo, ringEdgeMat);
    innerRingGroup.add(innerRimMesh);

    // 3. Translucent Floating Glass Triangle Shard
    const shardShape = new THREE.Shape();
    shardShape.moveTo(0, 0.36);
    shardShape.lineTo(0.32, -0.22);
    shardShape.lineTo(-0.3, -0.18);
    shardShape.closePath();

    const shardGeo = track(
      new THREE.ExtrudeGeometry(shardShape, {
        depth: 0.06,
        bevelEnabled: true,
        bevelThickness: 0.018,
        bevelSize: 0.018,
        bevelSegments: 3,
      })
    );
    shardGeo.center();

    const shardMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0xdcecb8,
        roughness: 0.12,
        metalness: 0.1,
        transparent: true,
        opacity: 0.46,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        reflectivity: 0.9,
      })
    );
    const shardMesh = new THREE.Mesh(shardGeo, shardMat);
    shardMesh.position.set(0.45, 0.22, 1.32);
    shardMesh.rotation.set(0.25, -0.35, -0.18);
    sculptureRoot.add(shardMesh);

    // 4. Orbiting Glowing Lime Cubes
    const nodeGeo = track(new THREE.BoxGeometry(0.15, 0.15, 0.15));
    const nodeMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xdcecb8,
        emissive: 0x84cc16,
        emissiveIntensity: 0.85,
        roughness: 0.28,
        metalness: 0.2,
      })
    );

    const nodeConfigs = [
      { pos: new THREE.Vector3(-1.82, -0.58, 0.65), rot: new THREE.Euler(0.6, 0.4, 0.2), speed: 0.7 },
      { pos: new THREE.Vector3(-1.28, 0.05, -0.42), rot: new THREE.Euler(0.3, 0.8, 0.5), speed: 0.9 },
      { pos: new THREE.Vector3(1.18, 0.22, 0.55), rot: new THREE.Euler(0.4, 0.2, 0.7), speed: 0.8 },
      { pos: new THREE.Vector3(1.88, -0.62, 0.85), rot: new THREE.Euler(0.7, 0.5, 0.1), speed: 0.65 },
      { pos: new THREE.Vector3(-0.35, -1.48, 0.95), rot: new THREE.Euler(0.2, 0.9, 0.4), speed: 0.75 },
    ];

    const orbitNodes = nodeConfigs.map((cfg) => {
      const mesh = new THREE.Mesh(nodeGeo, nodeMat);
      mesh.position.copy(cfg.pos);
      mesh.rotation.copy(cfg.rot);
      sculptureRoot.add(mesh);
      return { mesh, basePos: cfg.pos.clone(), speed: cfg.speed };
    });

    // Smooth interactive cursor tilt + drag inertia
    let targetMouseX = 0;
    let targetMouseY = 0;
    let currentMouseX = 0;
    let currentMouseY = 0;

    let isDragging = false;
    let lastDragX = 0;
    let lastDragY = 0;
    let dragOffsetX = 0;
    let dragOffsetY = 0;

    const handleWindowPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      targetMouseX = THREE.MathUtils.clamp((e.clientX - cx) / (window.innerWidth * 0.45), -1, 1);
      targetMouseY = THREE.MathUtils.clamp((e.clientY - cy) / (window.innerHeight * 0.45), -1, 1);

      if (isDragging) {
        const dx = e.clientX - lastDragX;
        const dy = e.clientY - lastDragY;
        lastDragX = e.clientX;
        lastDragY = e.clientY;
        dragOffsetY = THREE.MathUtils.clamp(dragOffsetY + dx * 0.0055, -1.2, 1.2);
        dragOffsetX = THREE.MathUtils.clamp(dragOffsetX + dy * 0.0055, -0.7, 0.7);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastDragX = e.clientX;
      lastDragY = e.clientY;
    };

    const handlePointerUp = () => {
      isDragging = false;
    };

    const handleMouseLeave = () => {
      targetMouseX = 0;
      targetMouseY = 0;
    };

    window.addEventListener('pointermove', handleWindowPointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('pointercancel', handlePointerUp, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    container.addEventListener('pointerdown', handlePointerDown);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    const canvasEl = renderer.domElement;
    canvasEl.addEventListener('webglcontextlost', handleContextLost);

    const updateSize = () => {
      if (!container) return;
      const w = container.clientWidth || 520;
      const h = container.clientHeight || 460;
      camera.aspect = w / Math.max(h, 1);
      camera.position.z = getCameraZ(w, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);
    window.addEventListener('resize', updateSize);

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
            frameId = window.setTimeout(cb, 75);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 75);
      }
    }

    const tick = () => {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const motionScale = prefersReducedMotion ? 0 : 1;

      currentMouseX = THREE.MathUtils.damp(currentMouseX, targetMouseX, 3.6, delta);
      currentMouseY = THREE.MathUtils.damp(currentMouseY, targetMouseY, 3.6, delta);

      if (!isDragging) {
        dragOffsetX = THREE.MathUtils.damp(dragOffsetX, 0, 2.2, delta);
        dragOffsetY = THREE.MathUtils.damp(dragOffsetY, 0, 2.2, delta);
      }

      sculptureRoot.position.y = Math.sin(elapsed * 0.9) * 0.09 * motionScale;
      sculptureRoot.rotation.y = THREE.MathUtils.damp(
        sculptureRoot.rotation.y,
        currentMouseX * 0.34 + dragOffsetY,
        3.8,
        delta
      );
      sculptureRoot.rotation.x = THREE.MathUtils.damp(
        sculptureRoot.rotation.x,
        currentMouseY * 0.22 + dragOffsetX,
        3.8,
        delta
      );

      coreGroup.rotation.y += delta * 0.16 * motionScale;
      coreGroup.rotation.x += delta * 0.08 * motionScale;

      outerRingGroup.rotation.z += delta * 0.14 * motionScale;
      innerRingGroup.rotation.z -= delta * 0.2 * motionScale;
      innerRingGroup.rotation.x += delta * 0.05 * motionScale;

      shardMesh.position.y = 0.22 + Math.sin(elapsed * 1.15) * 0.08 * motionScale;
      shardMesh.rotation.z = -0.18 + Math.sin(elapsed * 0.7) * 0.08 * motionScale;

      orbitNodes.forEach((node, idx) => {
        node.mesh.position.y =
          node.basePos.y + Math.sin(elapsed * node.speed + idx * 1.3) * 0.12 * motionScale;
        node.mesh.rotation.x += delta * 0.4 * motionScale;
        node.mesh.rotation.y += delta * 0.55 * motionScale;
      });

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
      resizeObserver.disconnect();
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      document.removeEventListener('mouseleave', handleMouseLeave);
      container.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('resize', updateSize);
      canvasEl.removeEventListener('webglcontextlost', handleContextLost);

      for (const item of disposables) {
        item.dispose();
      }
      renderer.dispose();
      if (canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, []);

  if (useFallback) {
    return (
      <div
        className="relative flex h-[320px] w-full items-center justify-center sm:h-[400px] lg:h-[clamp(380px,56vh,500px)]"
        aria-label="Objek 3D abstrak geometris interaktif"
      >
        <div className="animate-float-slow relative flex h-56 w-56 items-center justify-center">
          <div className="animate-orbit-spin absolute inset-0 rounded-full border-2 border-[#B5D45D]/40" />
          <div className="animate-orbit-spin-reverse absolute inset-6 rounded-full border border-[#84CC16]/50" />
          <div className="h-24 w-24 rotate-45 rounded-2xl border border-[#B5D45D]/50 bg-[#171A17] shadow-[0_0_40px_rgba(132,204,22,0.2)]" />
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-[320px] w-full select-none sm:h-[400px] lg:h-[clamp(380px,56vh,500px)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_46%,rgba(181,212,93,0.12),rgba(23,26,23,0.22)_46%,transparent_72%)]"
      />
      <div
        ref={mountRef}
        style={{ touchAction: 'pan-y' }}
        className="relative h-full w-full cursor-grab active:cursor-grabbing"
        aria-label="Model 3D geometris interaktif"
      />
    </div>
  );
}
