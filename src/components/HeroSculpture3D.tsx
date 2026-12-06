import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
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

function createWoolTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) {
      for (let x = 0; x < 256; x += 2) {
        const diagonal = ((x + y) % 6) === 0 ? 12 : -6;
        const noise = Math.floor(Math.random() * 18) - 9;
        const v = THREE.MathUtils.clamp(128 + diagonal + noise, 90, 170);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(8, 8);
  return texture;
}

function createBrushedCasingTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#888888';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 1) {
      const shade = 126 + Math.floor(Math.random() * 18);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, 256, 1);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  return texture;
}

function createScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(256, 192, 24, 256, 192, 280);
    grad.addColorStop(0, '#182217');
    grad.addColorStop(0.65, '#101510');
    grad.addColorStop(1, '#080b08');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 384);

    // Subtle CRT phosphor scanlines
    ctx.fillStyle = 'rgba(181, 212, 93, 0.03)';
    for (let y = 0; y < 384; y += 4) {
      ctx.fillRect(0, y, 512, 1);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createEyeGlowSprite(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 64);
    grad.addColorStop(0, 'rgba(245, 247, 239, 0.95)');
    grad.addColorStop(0.28, 'rgba(220, 236, 184, 0.65)');
    grad.addColorStop(0.6, 'rgba(181, 212, 93, 0.22)');
    grad.addColorStop(1, 'rgba(16, 21, 16, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createParticleSprite(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(220, 236, 184, 0.95)');
    grad.addColorStop(0.4, 'rgba(181, 212, 93, 0.45)');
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

    const initWidth = container.clientWidth || 560;
    const initHeight = container.clientHeight || 480;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(initWidth, initHeight);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x101510, 0.038);

    const getCameraZ = (w: number, h: number) => {
      const aspect = w / Math.max(h, 1);
      if (aspect < 0.85) return 7.4;
      if (aspect < 1.1) return 6.6;
      return 5.95;
    };

    const camera = new THREE.PerspectiveCamera(34, initWidth / initHeight, 0.1, 100);
    camera.position.set(0, -0.18, getCameraZ(initWidth, initHeight));
    camera.lookAt(0, -0.24, 0);

    // Studio environment reflections for glossy CRT screen & brushed chassis
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 3-Point Studio Lighting tuned to #101510 + #B5D45D palette
    const hemiLight = new THREE.HemisphereLight(0xdcecb8, 0x101510, 0.92);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff6e5, 2.15);
    keyLight.position.set(3.8, 4.8, 5.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xa1aa9b, 0.85);
    fillLight.position.set(-4.2, 1.4, 3.6);
    scene.add(fillLight);

    const rimLight = new THREE.PointLight(0x84cc16, 7.5, 16, 1.7);
    rimLight.position.set(-2.9, 2.2, -1.2);
    scene.add(rimLight);

    const screenGlowLight = new THREE.PointLight(0xb5d45d, 1.8, 4.5, 2);
    screenGlowLight.position.set(0, 0.35, 1.2);
    scene.add(screenGlowLight);

    // Procedural Textures
    const woolTexture = createWoolTexture();
    const brushedTexture = createBrushedCasingTexture();
    const screenTexture = createScreenTexture();
    const eyeGlowTex = createEyeGlowSprite();
    const particleSprite = createParticleSprite();

    const disposables: { dispose: () => void }[] = [
      woolTexture,
      brushedTexture,
      screenTexture,
      eyeGlowTex,
      particleSprite,
      envRT,
    ];
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item);
      return item;
    };

    // Root Character Group
    const characterRoot = new THREE.Group();
    scene.add(characterRoot);

    // =========================================================================
    // 1. TAILORED BLAZER & COLLARED SHIRT BUST
    // =========================================================================
    const torsoGroup = new THREE.Group();
    torsoGroup.position.set(0, -1.28, 0);
    characterRoot.add(torsoGroup);

    const blazerMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x252c23,
        roughness: 0.86,
        metalness: 0.06,
        bumpMap: woolTexture,
        bumpScale: 0.015,
        roughnessMap: woolTexture,
      })
    );

    const lapelMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x1c221b,
        roughness: 0.72,
        metalness: 0.08,
        bumpMap: woolTexture,
        bumpScale: 0.01,
      })
    );

    const shirtMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xe6ecdc,
        roughness: 0.65,
        metalness: 0.02,
      })
    );

    const neckMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xb79c89,
        roughness: 0.76,
        metalness: 0.02,
      })
    );

    // Sculpted blazer shoulders & chest silhouette
    const jacketShape = new THREE.Shape();
    jacketShape.moveTo(-1.18, -0.78);
    jacketShape.lineTo(-1.32, -0.08);
    jacketShape.quadraticCurveTo(-1.32, 0.44, -0.78, 0.62);
    jacketShape.lineTo(-0.34, 0.76);
    jacketShape.quadraticCurveTo(0, 0.66, 0.34, 0.76);
    jacketShape.lineTo(0.78, 0.62);
    jacketShape.quadraticCurveTo(1.32, 0.44, 1.32, -0.08);
    jacketShape.lineTo(1.18, -0.78);
    jacketShape.closePath();

    const jacketGeo = track(
      new THREE.ExtrudeGeometry(jacketShape, {
        depth: 0.48,
        bevelEnabled: true,
        bevelThickness: 0.2,
        bevelSize: 0.16,
        bevelSegments: 8,
      })
    );
    jacketGeo.center();
    const jacketMesh = new THREE.Mesh(jacketGeo, blazerMat);
    jacketMesh.position.set(0, 0.02, -0.04);
    jacketMesh.castShadow = !isSoftwareGl;
    jacketMesh.receiveShadow = !isSoftwareGl;
    torsoGroup.add(jacketMesh);

    // Subtle arm sleeves draping downward at left/right flanks
    const sleeveGeo = track(new THREE.CapsuleGeometry(0.32, 0.78, 12, 24));
    const leftSleeve = new THREE.Mesh(sleeveGeo, blazerMat);
    leftSleeve.position.set(-1.12, -0.2, -0.02);
    leftSleeve.rotation.z = 0.16;
    torsoGroup.add(leftSleeve);

    const rightSleeve = new THREE.Mesh(sleeveGeo, blazerMat);
    rightSleeve.position.set(1.12, -0.2, -0.02);
    rightSleeve.rotation.z = -0.16;
    torsoGroup.add(rightSleeve);

    // Crisp collared dress shirt V-front insert
    const shirtShape = new THREE.Shape();
    shirtShape.moveTo(-0.32, 0.76);
    shirtShape.lineTo(0.32, 0.76);
    shirtShape.lineTo(0.18, -0.58);
    shirtShape.lineTo(-0.18, -0.58);
    shirtShape.closePath();

    const shirtGeo = track(
      new THREE.ExtrudeGeometry(shirtShape, {
        depth: 0.18,
        bevelEnabled: true,
        bevelThickness: 0.04,
        bevelSize: 0.03,
        bevelSegments: 4,
      })
    );
    shirtGeo.center();
    const shirtMesh = new THREE.Mesh(shirtGeo, shirtMat);
    shirtMesh.position.set(0, 0.15, 0.34);
    torsoGroup.add(shirtMesh);

    // Shirt center placket & two subtle pearlescent buttons
    const placketGeo = track(new THREE.BoxGeometry(0.055, 1.05, 0.025));
    const placketMesh = new THREE.Mesh(placketGeo, shirtMat);
    placketMesh.position.set(0, 0.04, 0.45);
    torsoGroup.add(placketMesh);

    const buttonGeo = track(new THREE.CylinderGeometry(0.018, 0.018, 0.014, 16));
    const buttonMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xdcecb8,
        roughness: 0.32,
        metalness: 0.15,
      })
    );
    for (let i = 0; i < 3; i++) {
      const btn = new THREE.Mesh(buttonGeo, buttonMat);
      btn.rotation.x = Math.PI / 2;
      btn.position.set(0, 0.32 - i * 0.28, 0.465);
      torsoGroup.add(btn);
    }

    // Left & Right Blazer Notched Lapels
    const buildLapel = (side: -1 | 1) => {
      const shape = new THREE.Shape();
      shape.moveTo(0, 0.72);
      shape.lineTo(side * 0.2, 0.74);
      shape.lineTo(side * 0.38, 0.42);
      shape.lineTo(side * 0.24, 0.34);
      shape.lineTo(side * 0.34, 0.22);
      shape.lineTo(side * 0.04, -0.58);
      shape.lineTo(0, -0.58);
      shape.closePath();

      const geo = track(
        new THREE.ExtrudeGeometry(shape, {
          depth: 0.06,
          bevelEnabled: true,
          bevelThickness: 0.022,
          bevelSize: 0.018,
          bevelSegments: 4,
        })
      );
      const mesh = new THREE.Mesh(geo, lapelMat);
      mesh.position.set(side * 0.16, 0.12, 0.38);
      mesh.rotation.y = side * -0.14;
      return mesh;
    };
    torsoGroup.add(buildLapel(-1));
    torsoGroup.add(buildLapel(1));

    // Folded Dress Shirt Collar Points
    const buildCollar = (side: -1 | 1) => {
      const shape = new THREE.Shape();
      shape.moveTo(0, 0.14);
      shape.lineTo(side * 0.24, 0.04);
      shape.lineTo(side * 0.21, -0.18);
      shape.lineTo(side * 0.04, -0.05);
      shape.closePath();
      const geo = track(
        new THREE.ExtrudeGeometry(shape, {
          depth: 0.04,
          bevelEnabled: true,
          bevelThickness: 0.015,
          bevelSize: 0.012,
          bevelSegments: 3,
        })
      );
      const collar = new THREE.Mesh(geo, shirtMat);
      collar.position.set(side * 0.03, 0.72, 0.36);
      collar.rotation.y = side * -0.28;
      collar.rotation.x = -0.12;
      return collar;
    };
    torsoGroup.add(buildCollar(-1));
    torsoGroup.add(buildCollar(1));

    // Neck cylinder rising to the monitor head joint
    const neckGeo = track(new THREE.CylinderGeometry(0.21, 0.24, 0.56, 32));
    const neckMesh = new THREE.Mesh(neckGeo, neckMat);
    neckMesh.position.set(0, 0.92, 0.05);
    torsoGroup.add(neckMesh);

    // =========================================================================
    // 2. ARTICULATED RETRO CRT MONITOR HEAD (MAINFRAME-INSPIRED)
    // =========================================================================
    const headPivot = new THREE.Group();
    headPivot.position.set(0, -0.3, 0.04);
    characterRoot.add(headPivot);

    const monitorGroup = new THREE.Group();
    monitorGroup.position.set(0, 0.64, 0.02);
    headPivot.add(monitorGroup);

    const chassisMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xc2c8ba,
        roughness: 0.44,
        metalness: 0.14,
        roughnessMap: brushedTexture,
      })
    );

    const chassisBackMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x9ea698,
        roughness: 0.52,
        metalness: 0.12,
        roughnessMap: brushedTexture,
      })
    );

    const bezelStepMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x868e80,
        roughness: 0.5,
        metalness: 0.16,
      })
    );

    const darkCavityMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x121712,
        roughness: 0.68,
        metalness: 0.1,
      })
    );

    // Main CRT Front Cabinet
    const frontShellGeo = track(new RoundedBoxGeometry(1.48, 1.38, 0.68, 6, 0.085));
    const frontShell = new THREE.Mesh(frontShellGeo, chassisMat);
    frontShell.castShadow = !isSoftwareGl;
    frontShell.receiveShadow = !isSoftwareGl;
    monitorGroup.add(frontShell);

    // Stepped Rear CRT Housing
    const rearShellGeo = track(new RoundedBoxGeometry(1.22, 1.12, 0.64, 5, 0.07));
    const rearShell = new THREE.Mesh(rearShellGeo, chassisBackMat);
    rearShell.position.set(0, 0.02, -0.44);
    monitorGroup.add(rearShell);

    // Lower Chin Housing Step
    const chinGeo = track(new RoundedBoxGeometry(1.28, 0.14, 0.58, 4, 0.04));
    const chinMesh = new THREE.Mesh(chinGeo, chassisBackMat);
    chinMesh.position.set(0, -0.71, -0.02);
    monitorGroup.add(chinMesh);

    // Side Cooling Louver Slots (Left & Right)
    const ventGeo = track(new THREE.BoxGeometry(0.03, 0.028, 0.34));
    for (let side of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const vent = new THREE.Mesh(ventGeo, darkCavityMat);
        vent.position.set(side * 0.742, 0.36 - i * 0.075, -0.06);
        monitorGroup.add(vent);
      }
    }

    // Outer Stepped Monitor Bezel
    const outerBezelGeo = track(new RoundedBoxGeometry(1.24, 0.92, 0.08, 4, 0.04));
    const outerBezel = new THREE.Mesh(outerBezelGeo, bezelStepMat);
    outerBezel.position.set(0, 0.14, 0.325);
    monitorGroup.add(outerBezel);

    // Inner Dark Bezel Cavity
    const innerCavityGeo = track(new RoundedBoxGeometry(1.12, 0.8, 0.06, 4, 0.035));
    const innerCavity = new THREE.Mesh(innerCavityGeo, darkCavityMat);
    innerCavity.position.set(0, 0.14, 0.348);
    monitorGroup.add(innerCavity);

    // Phosphor Backing Screen with subtle scanlines
    const screenBackGeo = track(new RoundedBoxGeometry(1.04, 0.72, 0.02, 4, 0.025));
    const screenBackMat = track(
      new THREE.MeshBasicMaterial({
        map: screenTexture,
      })
    );
    const screenBack = new THREE.Mesh(screenBackGeo, screenBackMat);
    screenBack.position.set(0, 0.14, 0.37);
    monitorGroup.add(screenBack);

    // Expressive Glowing CRT Eyes (Cursor-tracking + Organic Blink)
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(0, 0.14, 0.386);
    monitorGroup.add(eyeGroup);

    const eyeGeo = track(new THREE.CircleGeometry(0.11, 32));
    const eyeMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xf5f7ef,
      })
    );
    const eyeHaloMat = track(
      new THREE.SpriteMaterial({
        map: eyeGlowTex,
        color: 0xdcecb8,
        transparent: true,
        opacity: 0.78,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );

    const buildEye = (xOffset: number) => {
      const containerEye = new THREE.Group();
      containerEye.position.set(xOffset, 0, 0);

      const core = new THREE.Mesh(eyeGeo, eyeMat);
      core.scale.set(0.88, 1.06, 1);
      containerEye.add(core);

      const halo = new THREE.Sprite(eyeHaloMat);
      halo.scale.set(0.46, 0.52, 1);
      halo.position.z = -0.002;
      containerEye.add(halo);

      return containerEye;
    };

    const leftEye = buildEye(-0.22);
    const rightEye = buildEye(0.22);
    eyeGroup.add(leftEye);
    eyeGroup.add(rightEye);

    // Glossy Curved CRT Glass Overlay in front of the eyes
    const glassGeo = track(new RoundedBoxGeometry(1.05, 0.73, 0.03, 5, 0.03));
    const glassMat = track(
      new THREE.MeshPhysicalMaterial({
        color: 0x101510,
        transparent: true,
        opacity: 0.24,
        roughness: 0.06,
        metalness: 0.08,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        reflectivity: 0.95,
      })
    );
    const crtGlass = new THREE.Mesh(glassGeo, glassMat);
    crtGlass.position.set(0, 0.14, 0.394);
    monitorGroup.add(crtGlass);

    // Lower Control Strip: Nameplate, Floppy Diskette Slot, Power Button + Lime LED
    const badgeGeo = track(new RoundedBoxGeometry(0.32, 0.075, 0.02, 2, 0.01));
    const badgeMesh = new THREE.Mesh(badgeGeo, bezelStepMat);
    badgeMesh.position.set(0, -0.4, 0.342);
    monitorGroup.add(badgeMesh);

    const floppySlotGeo = track(new RoundedBoxGeometry(0.46, 0.045, 0.035, 2, 0.01));
    const floppySlot = new THREE.Mesh(floppySlotGeo, darkCavityMat);
    floppySlot.position.set(-0.08, -0.53, 0.335);
    monitorGroup.add(floppySlot);

    const ejectBtnGeo = track(new RoundedBoxGeometry(0.06, 0.038, 0.03, 2, 0.008));
    const ejectBtn = new THREE.Mesh(ejectBtnGeo, chassisBackMat);
    ejectBtn.position.set(0.2, -0.53, 0.342);
    monitorGroup.add(ejectBtn);

    const powerBtnGeo = track(new RoundedBoxGeometry(0.075, 0.075, 0.035, 2, 0.012));
    const powerBtn = new THREE.Mesh(powerBtnGeo, bezelStepMat);
    powerBtn.position.set(0.48, -0.53, 0.34);
    monitorGroup.add(powerBtn);

    const ledGeo = track(new THREE.SphereGeometry(0.014, 16, 16));
    const ledMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xb5d45d,
        emissive: 0x84cc16,
        emissiveIntensity: 2.2,
        roughness: 0.2,
      })
    );
    const powerLed = new THREE.Mesh(ledGeo, ledMat);
    powerLed.position.set(0.41, -0.53, 0.345);
    monitorGroup.add(powerLed);

    // =========================================================================
    // 3. SUBTLE FLOATING STUDIO PARTICLES (WEB PALETTE)
    // =========================================================================
    const particleCount = 42;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2 + Math.random() * 0.5;
      const radius = 1.65 + Math.random() * 1.35;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = -1.1 + Math.random() * 2.5;
      positions[i * 3 + 2] = -0.8 + Math.sin(angle) * 1.2;
    }
    const particleGeo = track(new THREE.BufferGeometry());
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = track(
      new THREE.PointsMaterial({
        size: 0.065,
        map: particleSprite,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // =========================================================================
    // 4. SMOOTH POINTER, TOUCH & DRAG INTERACTION
    // =========================================================================
    let targetMouseX = 0;
    let targetMouseY = 0;
    let currentMouseX = 0;
    let currentMouseY = 0;

    let isDragging = false;
    let dragMoved = false;
    let lastDragX = 0;
    let lastDragY = 0;
    let dragVelX = 0;
    let dragVelY = 0;
    let dragOffsetX = 0;
    let dragOffsetY = 0;

    let blinkTriggerTime = 2.6;
    let blinkProgress = -1;

    const updateNormalizedPointer = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      targetMouseX = THREE.MathUtils.clamp((clientX - cx) / (window.innerWidth * 0.42), -1, 1);
      targetMouseY = THREE.MathUtils.clamp((clientY - cy) / (window.innerHeight * 0.45), -1, 1);
    };

    const handleWindowPointerMove = (e: PointerEvent) => {
      updateNormalizedPointer(e.clientX, e.clientY);
      if (isDragging) {
        const dx = e.clientX - lastDragX;
        const dy = e.clientY - lastDragY;
        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) dragMoved = true;
        lastDragX = e.clientX;
        lastDragY = e.clientY;
        dragVelY = dx * 0.0055;
        dragVelX = dy * 0.0045;
        dragOffsetY = THREE.MathUtils.clamp(dragOffsetY + dragVelY, -0.75, 0.75);
        dragOffsetX = THREE.MathUtils.clamp(dragOffsetX + dragVelX, -0.35, 0.35);
      }
    };

    const handleContainerPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragMoved = false;
      lastDragX = e.clientX;
      lastDragY = e.clientY;
      updateNormalizedPointer(e.clientX, e.clientY);
    };

    const handleWindowPointerUp = () => {
      if (isDragging && !dragMoved) {
        // Trigger friendly blink on click/tap
        blinkProgress = 0;
      }
      isDragging = false;
    };

    const handleMouseLeave = () => {
      targetMouseX = 0;
      targetMouseY = 0;
    };

    window.addEventListener('pointermove', handleWindowPointerMove, { passive: true });
    window.addEventListener('pointerup', handleWindowPointerUp, { passive: true });
    window.addEventListener('pointercancel', handleWindowPointerUp, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);
    container.addEventListener('pointerdown', handleContainerPointerDown);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    const canvasEl = renderer.domElement;
    canvasEl.addEventListener('webglcontextlost', handleContextLost);

    const updateSize = () => {
      if (!container) return;
      const w = container.clientWidth || 560;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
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
      const speedFactor = prefersReducedMotion ? 0.15 : 1;

      // Ultra-smooth damped cursor & drag inertia
      currentMouseX = THREE.MathUtils.damp(currentMouseX, targetMouseX, 3.6, delta);
      currentMouseY = THREE.MathUtils.damp(currentMouseY, targetMouseY, 3.6, delta);

      if (!isDragging) {
        dragVelY = THREE.MathUtils.damp(dragVelY, 0, 4.5, delta);
        dragVelX = THREE.MathUtils.damp(dragVelX, 0, 4.5, delta);
        dragOffsetY = THREE.MathUtils.damp(dragOffsetY + dragVelY, 0, 2.1, delta);
        dragOffsetX = THREE.MathUtils.damp(dragOffsetX + dragVelX, 0, 2.1, delta);
      }

      // Organic idle breath & subtle studio sway
      const idleYaw = Math.sin(elapsed * 0.55) * 0.08 * speedFactor;
      const idlePitch = Math.sin(elapsed * 0.85) * 0.025 * speedFactor;
      const breathY = Math.sin(elapsed * 1.15) * 0.024 * speedFactor;

      characterRoot.position.y = breathY;

      // Subtle torso follow (natural shoulder weight)
      torsoGroup.rotation.y = THREE.MathUtils.damp(
        torsoGroup.rotation.y,
        currentMouseX * 0.12 + dragOffsetY * 0.45 + idleYaw * 0.35,
        3.2,
        delta
      );
      torsoGroup.rotation.x = THREE.MathUtils.damp(
        torsoGroup.rotation.x,
        currentMouseY * 0.05 + dragOffsetX * 0.35,
        3.2,
        delta
      );

      // Articulated CRT head tracking (yaw, pitch, slight expressive head tilt)
      headPivot.rotation.y = THREE.MathUtils.damp(
        headPivot.rotation.y,
        currentMouseX * 0.42 + dragOffsetY + idleYaw,
        4.2,
        delta
      );
      headPivot.rotation.x = THREE.MathUtils.damp(
        headPivot.rotation.x,
        currentMouseY * 0.24 + dragOffsetX + idlePitch,
        4.2,
        delta
      );
      headPivot.rotation.z = THREE.MathUtils.damp(
        headPivot.rotation.z,
        -currentMouseX * 0.06 + Math.sin(elapsed * 0.45) * 0.025 * speedFactor,
        3.6,
        delta
      );

      // CRT eyes shift inside screen ahead of the head movement
      eyeGroup.position.x = THREE.MathUtils.damp(eyeGroup.position.x, currentMouseX * 0.11, 6.5, delta);
      eyeGroup.position.y = THREE.MathUtils.damp(eyeGroup.position.y, 0.14 - currentMouseY * 0.065, 6.5, delta);

      // Natural periodic blink cycle
      if (elapsed >= blinkTriggerTime && blinkProgress < 0) {
        blinkProgress = 0;
        blinkTriggerTime = elapsed + 3.4 + (Math.sin(elapsed * 1.7) + 1) * 1.1;
      }

      let eyeScaleY = 1;
      if (blinkProgress >= 0) {
        blinkProgress += delta * 5.8;
        if (blinkProgress >= 1) {
          blinkProgress = -1;
          eyeScaleY = 1;
        } else {
          // Smooth parabolic dip to 0.08 at t=0.5
          const wave = Math.sin(blinkProgress * Math.PI);
          eyeScaleY = 1 - wave * 0.92;
        }
      }
      leftEye.scale.y = eyeScaleY;
      rightEye.scale.y = eyeScaleY;

      // Subtle lime power LED & rim-light pulse
      ledMat.emissiveIntensity = 1.85 + Math.sin(elapsed * 2.2) * 0.45;
      rimLight.position.x = THREE.MathUtils.damp(
        rimLight.position.x,
        -2.9 + currentMouseX * 1.2,
        2.5,
        delta
      );
      rimLight.position.y = THREE.MathUtils.damp(
        rimLight.position.y,
        2.2 - currentMouseY * 0.9,
        2.5,
        delta
      );

      particles.rotation.y += delta * 0.03 * speedFactor;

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
      window.removeEventListener('pointerup', handleWindowPointerUp);
      window.removeEventListener('pointercancel', handleWindowPointerUp);
      document.removeEventListener('mouseleave', handleMouseLeave);
      container.removeEventListener('pointerdown', handleContainerPointerDown);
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
        aria-label="Karakter 3D monitor retro interaktif"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(181,212,93,0.16),rgba(23,26,23,0.35)_45%,transparent_72%)]"
        />
        <div className="animate-float-slow relative flex flex-col items-center">
          <div className="flex h-36 w-40 flex-col items-center justify-between rounded-2xl border border-[#DCECB8]/30 bg-[#C2C8BA] p-3 shadow-[0_24px_50px_rgba(0,0,0,0.65)]">
            <div className="flex h-20 w-full items-center justify-center gap-4 rounded-lg border border-[#343D30] bg-[#101510]">
              <span className="h-5 w-4 rounded-full bg-[#F5F7EF] shadow-[0_0_16px_rgba(181,212,93,0.75)]" />
              <span className="h-5 w-4 rounded-full bg-[#F5F7EF] shadow-[0_0_16px_rgba(181,212,93,0.75)]" />
            </div>
            <div className="flex w-full items-center justify-between px-1">
              <span className="h-1.5 w-14 rounded-full bg-[#171A17]" />
              <span className="h-2 w-2 rounded-full bg-[#84CC16]" />
            </div>
          </div>
          <div className="h-4 w-10 bg-[#B79C89]" />
          <div className="h-20 w-52 rounded-t-3xl border border-[#343D30] bg-[#252C23] shadow-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-[320px] w-full select-none sm:h-[400px] lg:h-[clamp(380px,56vh,500px)]">
      {/* Studio Backdrop Halo matching #101510 / #B5D45D Palette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(181,212,93,0.14),rgba(23,26,23,0.28)_46%,transparent_72%)]"
      />
      <div
        ref={mountRef}
        style={{ touchAction: 'pan-y' }}
        className="relative h-full w-full cursor-grab active:cursor-grabbing"
        aria-label="Model 3D karakter monitor CRT interaktif"
      />
      {/* Soft bottom studio fade so torso blends cleanly into #101510 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#101510] via-[#101510]/55 to-transparent"
      />
    </div>
  );
}
