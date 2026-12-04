// @ts-nocheck -- imported source; strict-index checks not yet applied
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

interface PortalSceneProps {
  accentHex?: string;
  activeCategory?: string;
  intensity?: 'hub' | 'detail';
}

const _mat4 = new THREE.Matrix4();
const _pos = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _scale = new THREE.Vector3();
const _euler = new THREE.Euler();
const _targetColor = new THREE.Color();

function createPortalFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 512, 512);

  const grad = ctx.createRadialGradient(256, 256, 12, 256, 256, 256);
  grad.addColorStop(0, 'rgba(139, 92, 246, 0.34)');
  grad.addColorStop(0.42, 'rgba(56, 189, 248, 0.14)');
  grad.addColorStop(0.75, 'rgba(15, 23, 42, 0.05)');
  grad.addColorStop(1, 'rgba(4, 4, 10, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Precision concentric rings
  ctx.strokeStyle = 'rgba(196, 181, 253, 0.22)';
  ctx.lineWidth = 1.5;
  [70, 120, 175, 228].forEach((r) => {
    ctx.beginPath();
    ctx.arc(256, 256, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const PortalScene: React.FC<PortalSceneProps> = ({
  accentHex = '#8B5CF6',
  activeCategory = 'All',
  intensity = 'hub',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const accentRef = useRef(accentHex);
  const categoryRef = useRef(activeCategory);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    accentRef.current = accentHex;
  }, [accentHex]);

  useEffect(() => {
    categoryRef.current = activeCategory;
  }, [activeCategory]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 560;

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x04040a, 0.045);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 100);
    camera.position.set(0, 0.55, intensity === 'detail' ? 8.8 : 7.8);

    // Studio IBL reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();

    // Warm/cool studio rig + portal rim lights
    const hemi = new THREE.HemisphereLight(0x93c5fd, 0x1e1b4b, 0.8);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfef3c7, 2.0);
    keyLight.position.set(5, 6, 4);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -4;
      keyLight.shadow.camera.right = 4;
      keyLight.shadow.camera.top = 4;
      keyLight.shadow.camera.bottom = -4;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const portalPoint = new THREE.PointLight(0x8b5cf6, 4.2, 22);
    portalPoint.position.set(0, 0.2, 1.4);
    scene.add(portalPoint);

    const rimBlue = new THREE.DirectionalLight(0x38bdf8, 2.1);
    rimBlue.position.set(-5, 2, -4);
    scene.add(rimBlue);

    // Composite 11-part Stargate / Portal Assembly
    const portalGroup = new THREE.Group();
    portalGroup.position.set(0, 0.2, 0);

    // Part 1: Outer beveled obsidian arch ring
    const outerRingGeo = new THREE.TorusGeometry(2.35, 0.16, 24, 96);
    const obsidianMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b0b16,
      metalness: 0.92,
      roughness: 0.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, obsidianMat);
    portalGroup.add(outerRing);

    // Part 2: Brushed silver harmonic inner bezel (LatheGeometry)
    const bezelProfile = [
      new THREE.Vector2(1.88, -0.09),
      new THREE.Vector2(2.08, -0.06),
      new THREE.Vector2(2.12, 0.0),
      new THREE.Vector2(2.08, 0.06),
      new THREE.Vector2(1.88, 0.09),
    ];
    const bezelGeo = new THREE.LatheGeometry(bezelProfile, 72);
    const silverMat = new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      metalness: 0.95,
      roughness: 0.14,
      anisotropy: 0.85,
    });
    const bezelMesh = new THREE.Mesh(bezelGeo, silverMat);
    bezelMesh.rotation.x = Math.PI / 2;
    portalGroup.add(bezelMesh);

    // Part 3: Glowing holographic portal energy core ring
    const energyRingGeo = new THREE.TorusGeometry(1.78, 0.042, 16, 96);
    const energyMat = new THREE.MeshStandardMaterial({
      color: 0x8b5cf6,
      emissive: 0x7c3aed,
      emissiveIntensity: 1.65,
      metalness: 0.4,
      roughness: 0.18,
    });
    const energyRing = new THREE.Mesh(energyRingGeo, energyMat);
    portalGroup.add(energyRing);

    // Part 4: Translucent holographic vortex membrane
    const membraneGeo = new THREE.CircleGeometry(1.75, 64);
    const membraneMat = new THREE.MeshPhysicalMaterial({
      color: 0x4c1d95,
      emissive: 0x3b0764,
      emissiveIntensity: 0.55,
      roughness: 0.12,
      metalness: 0.1,
      transparent: true,
      opacity: isSoftwareGl ? 0.34 : 0.48,
      transmission: isSoftwareGl ? 0 : 0.72,
      ior: 1.45,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const membrane = new THREE.Mesh(membraneGeo, membraneMat);
    portalGroup.add(membrane);

    // Parts 5-10: 6 Beveled Energy Pylons mounted radially around the portal
    const pylonShape = new THREE.Shape();
    pylonShape.moveTo(-0.14, -0.32);
    pylonShape.lineTo(0.14, -0.32);
    pylonShape.lineTo(0.08, 0.32);
    pylonShape.lineTo(-0.08, 0.32);
    pylonShape.closePath();

    const pylonGeo = new THREE.ExtrudeGeometry(pylonShape, {
      depth: 0.18,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 2,
    });
    pylonGeo.center();

    const pylonAccents: THREE.Mesh[] = [];
    const accentPipGeo = new THREE.BoxGeometry(0.06, 0.38, 0.26);

    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const pylonGroup = new THREE.Group();
      pylonGroup.position.set(Math.cos(angle) * 2.48, Math.sin(angle) * 2.48, 0);
      pylonGroup.rotation.z = angle - Math.PI / 2;

      const pylonBody = new THREE.Mesh(pylonGeo, obsidianMat);
      const pylonPip = new THREE.Mesh(accentPipGeo, energyMat);
      pylonPip.position.z = 0.02;

      pylonGroup.add(pylonBody);
      pylonGroup.add(pylonPip);
      portalGroup.add(pylonGroup);
      pylonAccents.push(pylonPip);
    }

    // Part 11: Floating holographic crystal anchor orbiting inside the aperture
    const coreGeo = new THREE.OctahedronGeometry(0.48, 0);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0xa5f3fc,
      metalness: 0.15,
      roughness: 0.1,
      emissive: 0x2563eb,
      emissiveIntensity: 0.45,
      clearcoat: 1.0,
    });
    const coreCrystal = new THREE.Mesh(coreGeo, coreMat);
    portalGroup.add(coreCrystal);

    // Grounded holographic floor projection disc
    const floorTex = createPortalFloorTexture();
    const floorGeo = new THREE.PlaneGeometry(9.5, 9.5);
    const floorMat = new THREE.MeshBasicMaterial({
      map: floorTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    });
    const floorPlane = new THREE.Mesh(floorGeo, floorMat);
    floorPlane.rotation.x = -Math.PI / 2;
    floorPlane.position.y = -2.65;
    scene.add(floorPlane);

    scene.add(portalGroup);

    // InstancedMesh Cosmic Data Vortex (360 particles)
    const particleCount = 360;
    const pGeo = new THREE.OctahedronGeometry(0.03, 0);
    const pMat = new THREE.MeshStandardMaterial({
      color: 0xc4b5fd,
      emissive: 0x60a5fa,
      emissiveIntensity: 0.65,
      metalness: 0.5,
      roughness: 0.25,
    });
    const vortexParticles = new THREE.InstancedMesh(pGeo, pMat, particleCount);
    const seeds: Array<{ r: number; angle: number; z: number; speed: number; scale: number }> = [];

    for (let i = 0; i < particleCount; i++) {
      const r = 1.1 + Math.random() * 5.4;
      const angle = Math.random() * Math.PI * 2;
      const z = (Math.random() - 0.5) * 10;
      const speed = 0.25 + Math.random() * 0.65;
      const scale = 0.45 + Math.random() * 1.15;
      seeds.push({ r, angle, z, speed, scale });

      _pos.set(Math.cos(angle) * r, Math.sin(angle) * r, z);
      _euler.set(angle, z, 0);
      _quat.setFromEuler(_euler);
      _scale.setScalar(scale);
      _mat4.compose(_pos, _quat, _scale);
      vortexParticles.setMatrixAt(i, _mat4);
    }
    vortexParticles.instanceMatrix.needsUpdate = true;
    vortexParticles.computeBoundingSphere();
    vortexParticles.frustumCulled = false;
    scene.add(vortexParticles);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
    };
    const onContextRestored = () => tick();
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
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
    }

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      _targetColor.set(accentRef.current || '#8B5CF6');
      energyMat.color.lerp(_targetColor, Math.min(1, delta * 3));
      energyMat.emissive.lerp(_targetColor, Math.min(1, delta * 3));
      portalPoint.color.lerp(_targetColor, Math.min(1, delta * 3));

      if (!reducedMotion) {
        const catBoost = categoryRef.current === 'All' ? 1.0 : 1.35;
        coreCrystal.rotation.y += delta * 0.7 * catBoost;
        coreCrystal.rotation.x += delta * 0.35;
        coreCrystal.position.y = Math.sin(elapsed * 1.5) * 0.14;

        energyRing.rotation.z -= delta * 0.4 * catBoost;
        outerRing.rotation.z += delta * 0.08;

        // Smooth damped pointer response
        portalGroup.rotation.y = THREE.MathUtils.damp(portalGroup.rotation.y, pointerX * 0.36, 4.2, delta);
        portalGroup.rotation.x = THREE.MathUtils.damp(portalGroup.rotation.x, -pointerY * 0.22, 4.2, delta);

        // Animate cosmic vortex particles flowing forward through portal
        for (let i = 0; i < particleCount; i++) {
          const s = seeds[i];
          const z = ((s.z + elapsed * s.speed * 1.4 + 5) % 10) - 5;
          const swirl = s.angle + elapsed * 0.15 * s.speed;
          _pos.set(Math.cos(swirl) * s.r, Math.sin(swirl) * s.r, z);
          _euler.set(swirl, z * 0.5, 0);
          _quat.setFromEuler(_euler);
          _scale.setScalar(s.scale);
          _mat4.compose(_pos, _quat, _scale);
          vortexParticles.setMatrixAt(i, _mat4);
        }
        vortexParticles.instanceMatrix.needsUpdate = true;
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      outerRingGeo.dispose();
      obsidianMat.dispose();
      bezelGeo.dispose();
      silverMat.dispose();
      energyRingGeo.dispose();
      energyMat.dispose();
      membraneGeo.dispose();
      membraneMat.dispose();
      pylonGeo.dispose();
      accentPipGeo.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      floorTex.dispose();
      pGeo.dispose();
      pMat.dispose();
      envRT.dispose();
      renderer.dispose();

      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [intensity]);

  if (webglUnavailable) {
    return (
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(139, 92, 246, 0.28), rgba(56, 189, 248, 0.1) 45%, rgba(4, 4, 10, 1) 80%)',
        }}
      />
    );
  }

  return <div ref={containerRef} className="absolute inset-0 w-full h-full pointer-events-none z-0" />;
};
