// @ts-nocheck -- imported source; strict-index checks not yet applied
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MysteryRoom } from '../data/museumArchive';

interface Room3DCanvasProps {
  motif: MysteryRoom['motif'];
  themeColor: string;
}

export const Room3DCanvas: React.FC<Room3DCanvasProps> = ({ motif, themeColor }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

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

    const width = container.clientWidth || 440;
    const height = container.clientHeight || 320;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x070710, 0.055);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 60);
    camera.position.set(0, 0.25, 5.2);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();

    const hemi = new THREE.HemisphereLight(0x93c5fd, 0x1e1b4b, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfef3c7, 1.9);
    keyLight.position.set(4, 5, 4);
    scene.add(keyLight);

    const accentLight = new THREE.PointLight(new THREE.Color(themeColor), 3.6, 16);
    accentLight.position.set(-2.5, 1.5, 2.5);
    scene.add(accentLight);

    const sculpture = new THREE.Group();
    const disposables: Array<{ dispose: () => void }> = [];

    const primaryMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(themeColor),
      metalness: 0.72,
      roughness: 0.2,
      emissive: new THREE.Color(themeColor),
      emissiveIntensity: 0.28,
      clearcoat: 0.9,
    });
    const metalMat = new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      metalness: 0.94,
      roughness: 0.16,
      anisotropy: 0.8,
    });
    const darkMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b0b16,
      metalness: 0.88,
      roughness: 0.24,
    });
    disposables.push(primaryMat, metalMat, darkMat);

    if (motif === 'ai') {
      const ico = new THREE.IcosahedronGeometry(0.95, 1);
      const ring = new THREE.TorusGeometry(1.55, 0.04, 16, 64);
      const sat = new THREE.OctahedronGeometry(0.18, 0);
      disposables.push(ico, ring, sat);
      sculpture.add(new THREE.Mesh(ico, darkMat));
      const r1 = new THREE.Mesh(ring, primaryMat);
      r1.rotation.x = Math.PI * 0.35;
      const r2 = new THREE.Mesh(ring, metalMat);
      r2.rotation.y = Math.PI * 0.35;
      sculpture.add(r1, r2);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const m = new THREE.Mesh(sat, primaryMat);
        m.position.set(Math.cos(a) * 1.55, Math.sin(a * 2) * 0.45, Math.sin(a) * 1.55);
        sculpture.add(m);
      }
    } else if (motif === 'quantum') {
      const sphere = new THREE.SphereGeometry(0.55, 32, 32);
      const plate = new THREE.CylinderGeometry(1.15, 1.15, 0.05, 36);
      const wire = new THREE.TorusGeometry(1.45, 0.025, 12, 64);
      disposables.push(sphere, plate, wire);
      sculpture.add(new THREE.Mesh(sphere, primaryMat));
      [0.95, 0.45, -0.45, -0.95].forEach((y, idx) => {
        const p = new THREE.Mesh(plate, idx % 2 === 0 ? metalMat : darkMat);
        p.scale.setScalar(1 - Math.abs(y) * 0.25);
        p.position.y = y;
        sculpture.add(p);
      });
      const w = new THREE.Mesh(wire, metalMat);
      w.rotation.x = Math.PI / 3;
      sculpture.add(w);
    } else if (motif === 'space') {
      const hex = new THREE.CylinderGeometry(0.42, 0.42, 0.08, 6);
      const truss = new THREE.CylinderGeometry(0.04, 0.04, 1.8, 12);
      const shield = new THREE.TorusGeometry(1.7, 0.03, 12, 64);
      disposables.push(hex, truss, shield);
      const goldMat = new THREE.MeshPhysicalMaterial({
        color: 0xfbbf24,
        metalness: 0.95,
        roughness: 0.14,
      });
      disposables.push(goldMat);
      const coords = [
        [0, 0],
        [0.78, 0],
        [-0.78, 0],
        [0.39, 0.68],
        [-0.39, 0.68],
        [0.39, -0.68],
        [-0.39, -0.68],
      ];
      coords.forEach(([x, y]) => {
        const seg = new THREE.Mesh(hex, goldMat);
        seg.rotation.x = Math.PI / 2;
        seg.position.set(x, y, 0);
        sculpture.add(seg);
      });
      const boom = new THREE.Mesh(truss, metalMat);
      boom.rotation.x = Math.PI / 2.2;
      boom.position.z = 0.85;
      const halo = new THREE.Mesh(shield, primaryMat);
      sculpture.add(boom, halo);
    } else if (motif === 'energy') {
      const plasma = new THREE.TorusGeometry(1.15, 0.34, 24, 72);
      const coil = new THREE.TorusGeometry(0.55, 0.05, 12, 32);
      disposables.push(plasma, coil);
      sculpture.add(new THREE.Mesh(plasma, primaryMat));
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const c = new THREE.Mesh(coil, metalMat);
        c.position.set(Math.cos(a) * 1.15, Math.sin(a) * 1.15, 0);
        c.rotation.z = a;
        c.rotation.y = Math.PI / 2;
        sculpture.add(c);
      }
      sculpture.rotation.x = Math.PI * 0.32;
    } else if (motif === 'biotech') {
      const base = new THREE.SphereGeometry(0.14, 16, 16);
      const rung = new THREE.CylinderGeometry(0.035, 0.035, 1.1, 8);
      disposables.push(base, rung);
      for (let i = -5; i <= 5; i++) {
        const y = i * 0.26;
        const angle = i * 0.52;
        const x = Math.cos(angle) * 0.62;
        const z = Math.sin(angle) * 0.62;

        const b1 = new THREE.Mesh(base, primaryMat);
        b1.position.set(x, y, z);
        const b2 = new THREE.Mesh(base, metalMat);
        b2.position.set(-x, y, -z);

        const bar = new THREE.Mesh(rung, darkMat);
        bar.position.set(0, y, 0);
        bar.rotation.z = Math.PI / 2;
        bar.rotation.y = -angle;
        sculpture.add(b1, b2, bar);
      }
    } else {
      const prism = new THREE.CylinderGeometry(0, 1.1, 1.85, 4);
      const orbit = new THREE.TorusGeometry(1.55, 0.03, 12, 64);
      const arm = new THREE.BoxGeometry(2.8, 0.06, 0.06);
      disposables.push(prism, orbit, arm);
      sculpture.add(new THREE.Mesh(prism, primaryMat));
      const o = new THREE.Mesh(orbit, metalMat);
      o.rotation.x = Math.PI * 0.42;
      const a1 = new THREE.Mesh(arm, metalMat);
      a1.position.y = -0.85;
      const a2 = new THREE.Mesh(arm, darkMat);
      a2.position.y = -0.85;
      a2.rotation.y = Math.PI / 2;
      sculpture.add(o, a1, a2);
    }

    scene.add(sculpture);

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      pointerY = -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;
    };
    container.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 440;
      const h = container.clientHeight || 320;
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

      if (!reducedMotion) {
        sculpture.rotation.y = THREE.MathUtils.damp(
          sculpture.rotation.y,
          elapsed * 0.35 + pointerX * 0.65,
          4.5,
          delta
        );
        sculpture.rotation.x = THREE.MathUtils.damp(
          sculpture.rotation.x,
          (motif === 'energy' ? Math.PI * 0.32 : 0) - pointerY * 0.4,
          4.5,
          delta
        );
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
      container.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      disposables.forEach((d) => d.dispose());
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [motif, themeColor]);

  if (webglUnavailable) {
    return (
      <div
        className="w-full h-full rounded-xl"
        style={{
          background: `radial-gradient(circle at 50% 50%, ${themeColor}33, rgba(7,7,16,0.98) 72%)`,
        }}
      />
    );
  }

  return <div ref={containerRef} className="w-full h-full min-h-[280px]" />;
};
