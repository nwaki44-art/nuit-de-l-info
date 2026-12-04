// @ts-nocheck -- imported source; strict-index checks not yet applied
import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CinematicHotspotObject,
  CinematicRoomSpec,
} from '../../data/cinematicRoomsData';
import { soundEngine } from '../../lib/soundEngine';

interface CinematicRoom3DSceneProps {
  room: CinematicRoomSpec;
  selectedObject: CinematicHotspotObject | null;
  onSelectObject: (obj: CinematicHotspotObject | null) => void;
  cameraMode: 'cinematic' | 'orbit' | 'inspect';
  secretDiscoveryUnlocked: boolean;
  onTriggerSecretDiscovery?: () => void;
}

// Reusable math scratchpads outside render loop to avoid GC
const _vec3 = new THREE.Vector3();
const _pointerNdc = new THREE.Vector2();

export const CinematicRoom3DScene: React.FC<CinematicRoom3DSceneProps> = ({
  room,
  selectedObject,
  onSelectObject,
  cameraMode,
  secretDiscoveryUnlocked,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const [screenHotspots, setScreenHotspots] = useState<
    Array<{ id: string; x: number; y: number; visible: boolean; obj: CinematicHotspotObject }>
  >([]);

  // Keep latest mutable props in refs to avoid tearing down the canvas
  const roomRef = useRef(room);
  roomRef.current = room;
  const selectedObjectRef = useRef(selectedObject);
  selectedObjectRef.current = selectedObject;
  const cameraModeRef = useRef(cameraMode);
  cameraModeRef.current = cameraMode;
  const secretUnlockedRef = useRef(secretDiscoveryUnlocked);
  secretUnlockedRef.current = secretDiscoveryUnlocked;
  const onSelectObjectRef = useRef(onSelectObject);
  onSelectObjectRef.current = onSelectObject;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL safely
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
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      setWebglUnavailable(true);
    };
    const onContextRestored = () => {
      setWebglUnavailable(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x04030a);
    scene.fog = new THREE.FogExp2(0x04030a, 0.038);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 120);
    camera.position.set(...room.cameraDefaultPos);

    // Studio Environment map
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();

    // 3-Point Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x1e1b4b, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfef3c7, 2.0);
    keyLight.position.set(6, 8, 5);
    scene.add(keyLight);

    const accentLight = new THREE.PointLight(new THREE.Color(room.accentColor), 3.8, 24);
    accentLight.position.set(-4, 2.5, 3);
    scene.add(accentLight);

    const fillLight = new THREE.PointLight(new THREE.Color(room.secondaryColor), 2.2, 18);
    fillLight.position.set(4, 1.5, -2);
    scene.add(fillLight);

    const disposables: Array<{ dispose: () => void }> = [envRT];

    // Ground platform / contact grid
    const floorGeo = new THREE.PlaneGeometry(36, 36, 1, 1);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x060512,
      metalness: 0.88,
      roughness: 0.22,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.05;
    scene.add(floor);
    disposables.push(floorGeo, floorMat);

    // Grid wireframe on floor
    const gridHelper = new THREE.GridHelper(36, 36, new THREE.Color(room.accentColor), 0x1e293b);
    gridHelper.position.y = 0.01;
    scene.add(gridHelper);
    disposables.push(gridHelper.geometry);
    if (Array.isArray(gridHelper.material)) {
      gridHelper.material.forEach((m) => disposables.push(m));
    } else {
      disposables.push(gridHelper.material);
    }

    // Dynamic atmospheric dust / cosmic energy particles
    const particleCount = 320;
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);
    const cAccent = new THREE.Color(room.accentColor);
    const cSecond = new THREE.Color(room.secondaryColor);
    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 24;
      pPositions[i * 3 + 1] = Math.random() * 10;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 24;
      const col = i % 2 === 0 ? cAccent : cSecond;
      pColors[i * 3] = col.r;
      pColors[i * 3 + 1] = col.g;
      pColors[i * 3 + 2] = col.b;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.09,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const particleCloud = new THREE.Points(pGeo, pMat);
    scene.add(particleCloud);
    disposables.push(pGeo, pMat);

    // Dynamic scene root for room objects
    const roomSceneGroup = new THREE.Group();
    scene.add(roomSceneGroup);

    // Golden Harmonic Resonance Ring (intensifies when Secret Discovery is unlocked)
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.8,
      metalness: 0.95,
      roughness: 0.14,
      transparent: true,
      opacity: 0.0,
    });
    const secretHaloGeo = new THREE.TorusGeometry(3.6, 0.045, 16, 96);
    const secretHaloA = new THREE.Mesh(secretHaloGeo, goldMat);
    const secretHaloB = new THREE.Mesh(secretHaloGeo, goldMat);
    secretHaloA.position.set(0, 1.4, 0);
    secretHaloB.position.set(0, 1.4, 0);
    secretHaloA.rotation.x = Math.PI / 3;
    secretHaloB.rotation.y = Math.PI / 3;
    scene.add(secretHaloA, secretHaloB);
    disposables.push(secretHaloGeo, goldMat);

    // Invisible fast raycast proxy spheres for each clickable technology object (layer 1)
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const proxyGeo = new THREE.SphereGeometry(0.95, 12, 12);
    const proxyMat = new THREE.MeshBasicMaterial({ visible: false });
    const proxyMeshes: THREE.Mesh[] = [];
    room.objects.forEach((obj) => {
      const proxy = new THREE.Mesh(proxyGeo, proxyMat);
      proxy.position.set(...obj.position);
      proxy.layers.set(1);
      proxy.userData = { obj };
      scene.add(proxy);
      proxyMeshes.push(proxy);
    });
    disposables.push(proxyGeo, proxyMat);

    // Materials factory
    const accentMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(room.accentColor),
      emissive: new THREE.Color(room.accentColor),
      emissiveIntensity: 0.35,
      metalness: 0.8,
      roughness: 0.18,
      clearcoat: 1.0,
    });
    const secondaryMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(room.secondaryColor),
      emissive: new THREE.Color(room.secondaryColor),
      emissiveIntensity: 0.4,
      metalness: 0.85,
      roughness: 0.15,
    });
    const chromeMat = new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      metalness: 0.96,
      roughness: 0.12,
      clearcoat: 1.0,
    });
    const darkHullMat = new THREE.MeshStandardMaterial({
      color: 0x0a0c16,
      metalness: 0.9,
      roughness: 0.25,
    });
    disposables.push(accentMat, secondaryMat, chromeMat, darkHullMat);

    // Updaters for per-frame animation inside each specific room world
    const animUpdaters: Array<(time: number, delta: number) => void> = [];

    // =========================================================================
    // BUILD ROOM-SPECIFIC 3D WORLDS
    // =========================================================================
    if (room.motif === 'ai') {
      // 01. ARTIFICIAL INTELLIGENCE: Living Neural Network & Holographic Brain
      const brainGroup = new THREE.Group();
      brainGroup.position.set(0, 1.2, 0);

      // Core icosahedron lattice
      const coreGeo = new THREE.IcosahedronGeometry(1.2, 2);
      const coreWire = new THREE.Mesh(
        coreGeo,
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(room.accentColor),
          wireframe: true,
          transparent: true,
          opacity: 0.65,
        })
      );
      brainGroup.add(coreWire);
      disposables.push(coreGeo, coreWire.material as any);

      // Outer cortex shell
      const cortexGeo = new THREE.SphereGeometry(1.65, 24, 24);
      const cortexMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(room.secondaryColor),
        wireframe: true,
        transparent: true,
        opacity: 0.35,
      });
      const cortex = new THREE.Mesh(cortexGeo, cortexMat);
      brainGroup.add(cortex);
      disposables.push(cortexGeo, cortexMat);

      // Equatorial and oblique attention rings
      const ringGeo = new THREE.TorusGeometry(2.1, 0.035, 16, 80);
      const ring1 = new THREE.Mesh(ringGeo, chromeMat);
      const ring2 = new THREE.Mesh(ringGeo, accentMat);
      ring1.rotation.x = Math.PI / 3;
      ring2.rotation.y = Math.PI / 4;
      brainGroup.add(ring1, ring2);
      disposables.push(ringGeo);

      // Synapse cluster points
      const synapseCount = 64;
      const synapseGeo = new THREE.SphereGeometry(0.045, 12, 12);
      const synMeshes: THREE.Mesh[] = [];
      const synOrigin: Array<{ r: number; theta: number; phi: number }> = [];

      for (let i = 0; i < synapseCount; i++) {
        const m = new THREE.Mesh(synapseGeo, i % 2 === 0 ? accentMat : secondaryMat);
        const r = 1.3 + Math.random() * 0.9;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(Math.random() * 2 - 1);
        m.position.set(
          r * Math.sin(phi) * Math.cos(theta),
          r * Math.sin(phi) * Math.sin(theta),
          r * Math.cos(phi)
        );
        brainGroup.add(m);
        synMeshes.push(m);
        synOrigin.push({ r, theta, phi });
      }
      disposables.push(synapseGeo);

      // Synaptic vector line lattice
      const linePositions = new Float32Array(synapseCount * 2 * 3);
      const lineGeo = new THREE.BufferGeometry();
      lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
      const lineMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(room.accentColor),
        transparent: true,
        opacity: 0.45,
      });
      const synapseLines = new THREE.LineSegments(lineGeo, lineMat);
      brainGroup.add(synapseLines);
      disposables.push(lineGeo, lineMat);

      roomSceneGroup.add(brainGroup);

      animUpdaters.push((time) => {
        brainGroup.rotation.y = time * 0.22;
        coreWire.rotation.x = time * 0.15;
        cortex.rotation.z = -time * 0.12;
        ring1.rotation.z = time * 0.35;
        ring2.rotation.x = -time * 0.28;

        // Pulse synapses and recompute connected lines
        const posAttr = lineGeo.attributes.position as THREE.BufferAttribute;
        let ptr = 0;
        for (let i = 0; i < synapseCount; i++) {
          const so = synOrigin[i];
          const pulseR = so.r + Math.sin(time * 3 + i) * 0.12;
          const x = pulseR * Math.sin(so.phi) * Math.cos(so.theta + time * 0.2);
          const y = pulseR * Math.sin(so.phi) * Math.sin(so.theta + time * 0.2);
          const z = pulseR * Math.cos(so.phi);
          synMeshes[i].position.set(x, y, z);

          if (i % 2 === 0 && i + 1 < synapseCount) {
            const next = synMeshes[i + 1].position;
            posAttr.setXYZ(ptr++, x, y, z);
            posAttr.setXYZ(ptr++, next.x, next.y, next.z);
          }
        }
        posAttr.needsUpdate = true;
      });
    } else if (room.motif === 'cities') {
      // 02. FUTURE CITIES: 2046 Megacity Skyline, Skyways & Flying eVTOLs
      const cityGroup = new THREE.Group();

      // Skyscraper towers (24 buildings of varied heights)
      const towerCount = 24;
      const towerMeshes: THREE.Mesh[] = [];

      for (let i = 0; i < towerCount; i++) {
        const height = 3.5 + Math.random() * 6.5;
        const w = 0.8 + Math.random() * 0.7;
        const d = 0.8 + Math.random() * 0.7;
        const bGeo = new THREE.BoxGeometry(w, height, d);
        const bMat = new THREE.MeshStandardMaterial({
          color: i % 3 === 0 ? 0x0f172a : 0x070914,
          metalness: 0.85,
          roughness: 0.2,
        });
        const tower = new THREE.Mesh(bGeo, bMat);

        // Circular city cluster layout
        const angle = (i / towerCount) * Math.PI * 2;
        const radius = 2.8 + (i % 4) * 1.5;
        tower.position.set(Math.cos(angle) * radius, height / 2, Math.sin(angle) * radius);
        cityGroup.add(tower);
        towerMeshes.push(tower);
        disposables.push(bGeo, bMat);

        // Glowing antenna beacon on roof
        const beaconGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.8, 8);
        const beacon = new THREE.Mesh(beaconGeo, i % 2 === 0 ? accentMat : secondaryMat);
        beacon.position.set(tower.position.x, height + 0.4, tower.position.z);
        cityGroup.add(beacon);
        disposables.push(beaconGeo);
      }

      // Suspended Skybridge Torus Arcs
      const skybridgeGeo = new THREE.TorusGeometry(4.2, 0.08, 12, 64, Math.PI);
      const skybridge = new THREE.Mesh(skybridgeGeo, chromeMat);
      skybridge.rotation.x = Math.PI / 2;
      skybridge.position.y = 4.2;
      cityGroup.add(skybridge);
      disposables.push(skybridgeGeo);

      // Flying autonomous eVTOL skycars (8 flying vehicles cruising around the city)
      const evtolCount = 8;
      const evtolGeo = new THREE.BoxGeometry(0.35, 0.1, 0.65);
      const evtolMeshes: THREE.Mesh[] = [];
      const evtolSpeeds: number[] = [];
      const evtolRadii: number[] = [];
      const evtolHeights: number[] = [];

      for (let i = 0; i < evtolCount; i++) {
        const ev = new THREE.Mesh(evtolGeo, i % 2 === 0 ? accentMat : secondaryMat);
        cityGroup.add(ev);
        evtolMeshes.push(ev);
        evtolSpeeds.push(0.45 + Math.random() * 0.4);
        evtolRadii.push(3.5 + Math.random() * 3.5);
        evtolHeights.push(2.5 + Math.random() * 4.0);
      }
      disposables.push(evtolGeo);

      roomSceneGroup.add(cityGroup);

      animUpdaters.push((time) => {
        // Move eVTOL air traffic along circular skyway curves
        for (let i = 0; i < evtolCount; i++) {
          const t = time * evtolSpeeds[i] + i * (Math.PI / 4);
          const r = evtolRadii[i];
          const x = Math.cos(t) * r;
          const z = Math.sin(t) * r;
          const y = evtolHeights[i] + Math.sin(time * 1.5 + i) * 0.25;

          const ev = evtolMeshes[i];
          ev.position.set(x, y, z);
          ev.rotation.y = -t + Math.PI / 2;
        }
      });
    } else if (room.motif === 'medicine') {
      // 03. FUTURE MEDICINE: Holographic Human Anatomy & Robotic Microsurgery
      const medGroup = new THREE.Group();
      medGroup.position.set(0, 0.5, 0);

      // Stylized holographic anatomical torso/silhouette
      const spineGeo = new THREE.CylinderGeometry(0.08, 0.1, 2.4, 16);
      const spine = new THREE.Mesh(spineGeo, chromeMat);
      spine.position.y = 1.2;
      medGroup.add(spine);
      disposables.push(spineGeo);

      // Holographic ribcage rings
      for (let i = 0; i < 7; i++) {
        const ribY = 0.6 + i * 0.22;
        const ribR = 0.55 - Math.abs(i - 3) * 0.08;
        const ribGeo = new THREE.TorusGeometry(ribR, 0.025, 12, 36);
        const rib = new THREE.Mesh(ribGeo, secondaryMat);
        rib.rotation.x = Math.PI / 2;
        rib.position.set(0, ribY, 0);
        medGroup.add(rib);
        disposables.push(ribGeo);
      }

      // Vascular pulsating heart node
      const heartGeo = new THREE.DodecahedronGeometry(0.28, 1);
      const heart = new THREE.Mesh(heartGeo, accentMat);
      heart.position.set(-0.15, 1.45, 0.15);
      medGroup.add(heart);
      disposables.push(heartGeo);

      // Autonomous Surgical Robotic Ring
      const surgRingGeo = new THREE.TorusGeometry(2.0, 0.08, 16, 64);
      const surgRing = new THREE.Mesh(surgRingGeo, chromeMat);
      surgRing.position.set(0, 1.4, 0);
      surgRing.rotation.x = Math.PI / 2;
      medGroup.add(surgRing);
      disposables.push(surgRingGeo);

      // 4 Laser surgical probes pointing inwards
      const laserProbes: THREE.Mesh[] = [];
      const probeGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.9, 8);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const probe = new THREE.Mesh(probeGeo, secondaryMat);
        probe.position.set(Math.cos(a) * 1.6, 1.4, Math.sin(a) * 1.6);
        probe.rotation.z = -Math.sin(a) * Math.PI * 0.45;
        probe.rotation.x = Math.cos(a) * Math.PI * 0.45;
        medGroup.add(probe);
        laserProbes.push(probe);
      }
      disposables.push(probeGeo);

      roomSceneGroup.add(medGroup);

      animUpdaters.push((time) => {
        medGroup.rotation.y = Math.sin(time * 0.4) * 0.35;
        // Heart arterial pulse
        const pulse = 1 + Math.sin(time * 5.5) * 0.12;
        heart.scale.setScalar(pulse);

        // Surgical ring slow precession
        surgRing.rotation.z = time * 0.3;
      });
    } else if (room.motif === 'space') {
      // 04. SPACE EXPLORATION: Rotating O'Neill Habitat, Ringed Exoplanet & Shuttle
      const spaceGroup = new THREE.Group();

      // Distant ringed planet in background
      const planetGeo = new THREE.SphereGeometry(3.5, 32, 32);
      const planetMat = new THREE.MeshStandardMaterial({
        color: 0x1e3a8a,
        roughness: 0.6,
        metalness: 0.1,
      });
      const planet = new THREE.Mesh(planetGeo, planetMat);
      planet.position.set(-6, 5, -12);
      spaceGroup.add(planet);
      disposables.push(planetGeo, planetMat);

      // Planet equatorial ring system
      const pRingGeo = new THREE.RingGeometry(4.2, 7.5, 64);
      const pRingMat = new THREE.MeshStandardMaterial({
        color: 0x60a5fa,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.4,
      });
      const pRing = new THREE.Mesh(pRingGeo, pRingMat);
      pRing.position.copy(planet.position);
      pRing.rotation.x = Math.PI * 0.42;
      pRing.rotation.y = Math.PI * 0.15;
      spaceGroup.add(pRing);
      disposables.push(pRingGeo, pRingMat);

      // Central O'Neill Rotating Space Habitat
      const habGroup = new THREE.Group();
      habGroup.position.set(0, 1.8, 0);

      // Main habitat cylinder
      const cylGeo = new THREE.CylinderGeometry(0.9, 0.9, 3.8, 24);
      const habCyl = new THREE.Mesh(cylGeo, darkHullMat);
      habCyl.rotation.z = Math.PI / 2;
      habGroup.add(habCyl);
      disposables.push(cylGeo);

      // Rotating Centrifugal Gravity Rings (2 rings)
      const gravRingGeo = new THREE.TorusGeometry(1.9, 0.1, 16, 64);
      const gRing1 = new THREE.Mesh(gravRingGeo, chromeMat);
      const gRing2 = new THREE.Mesh(gravRingGeo, accentMat);
      gRing1.rotation.y = Math.PI / 2;
      gRing2.rotation.y = Math.PI / 2;
      gRing1.position.x = -0.9;
      gRing2.position.x = 0.9;
      habGroup.add(gRing1, gRing2);
      disposables.push(gravRingGeo);

      // Solar Array Wing Trusses
      const solarGeo = new THREE.BoxGeometry(0.04, 2.8, 1.2);
      const solar1 = new THREE.Mesh(solarGeo, secondaryMat);
      const solar2 = new THREE.Mesh(solarGeo, secondaryMat);
      solar1.position.set(0, 2.2, 0);
      solar2.position.set(0, -2.2, 0);
      habGroup.add(solar1, solar2);
      disposables.push(solarGeo);

      spaceGroup.add(habGroup);

      // Orbiting exploration shuttle
      const shuttleGeo = new THREE.ConeGeometry(0.24, 0.8, 8);
      const shuttle = new THREE.Mesh(shuttleGeo, chromeMat);
      spaceGroup.add(shuttle);
      disposables.push(shuttleGeo);

      roomSceneGroup.add(spaceGroup);

      animUpdaters.push((time) => {
        // Continuous O'Neill habitat spin for artificial gravity
        habGroup.rotation.x = time * 0.35;
        planet.rotation.y = time * 0.04;

        // Shuttle orbital trajectory around the space habitat
        const sOrbitR = 3.8;
        shuttle.position.set(
          Math.cos(time * 0.8) * sOrbitR,
          1.8 + Math.sin(time * 0.8) * 0.9,
          Math.sin(time * 0.8) * sOrbitR
        );
        shuttle.rotation.y = -time * 0.8 + Math.PI / 2;
        shuttle.rotation.z = Math.PI / 2;
      });
    } else if (room.motif === 'robotics') {
      // 05. ROBOTICS: Articulated 6-Axis Manipulator Arm & Kinematic Joint Rigs
      const botGroup = new THREE.Group();
      botGroup.position.set(0, 0, 0);

      // Base Pedestal
      const baseGeo = new THREE.CylinderGeometry(1.2, 1.4, 0.45, 32);
      const base = new THREE.Mesh(baseGeo, darkHullMat);
      base.position.y = 0.22;
      botGroup.add(base);
      disposables.push(baseGeo);

      // Turret Yaw Joint (Joint 1)
      const turretGeo = new THREE.CylinderGeometry(0.85, 0.85, 0.5, 24);
      const turret = new THREE.Mesh(turretGeo, chromeMat);
      turret.position.y = 0.65;
      botGroup.add(turret);
      disposables.push(turretGeo);

      // Shoulder Joint & Bicep Boom (Joint 2)
      const shoulderGroup = new THREE.Group();
      shoulderGroup.position.set(0, 0.9, 0);

      const bicepGeo = new THREE.BoxGeometry(0.4, 2.2, 0.45);
      const bicep = new THREE.Mesh(bicepGeo, darkHullMat);
      bicep.position.set(0, 1.1, 0);
      shoulderGroup.add(bicep);
      disposables.push(bicepGeo);

      // Joint 2 status ring
      const ringJ2Geo = new THREE.TorusGeometry(0.38, 0.04, 12, 32);
      const ringJ2 = new THREE.Mesh(ringJ2Geo, accentMat);
      ringJ2.position.set(0.24, 0.1, 0);
      ringJ2.rotation.y = Math.PI / 2;
      shoulderGroup.add(ringJ2);
      disposables.push(ringJ2Geo);

      // Elbow Joint & Forearm (Joint 3 & 4)
      const elbowGroup = new THREE.Group();
      elbowGroup.position.set(0, 2.2, 0);

      const forearmGeo = new THREE.CylinderGeometry(0.24, 0.28, 1.8, 16);
      const forearm = new THREE.Mesh(forearmGeo, chromeMat);
      forearm.position.set(0, 0.9, 0);
      elbowGroup.add(forearm);
      disposables.push(forearmGeo);

      // Wrist & 3-Finger Gripper (Joint 5 & 6)
      const wristGroup = new THREE.Group();
      wristGroup.position.set(0, 1.8, 0);

      const wristGeo = new THREE.SphereGeometry(0.22, 16, 16);
      const wrist = new THREE.Mesh(wristGeo, secondaryMat);
      wristGroup.add(wrist);
      disposables.push(wristGeo);

      // 3 Gripper fingers
      const fingerGeo = new THREE.BoxGeometry(0.06, 0.4, 0.08);
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        const finger = new THREE.Mesh(fingerGeo, chromeMat);
        finger.position.set(Math.cos(a) * 0.16, 0.35, Math.sin(a) * 0.16);
        finger.rotation.z = -Math.cos(a) * 0.25;
        wristGroup.add(finger);
      }
      disposables.push(fingerGeo);

      // Crystal specimen held in gripper
      const crystalGeo = new THREE.OctahedronGeometry(0.18, 0);
      const crystal = new THREE.Mesh(crystalGeo, accentMat);
      crystal.position.set(0, 0.5, 0);
      wristGroup.add(crystal);
      disposables.push(crystalGeo);

      elbowGroup.add(wristGroup);
      shoulderGroup.add(elbowGroup);
      botGroup.add(shoulderGroup);
      roomSceneGroup.add(botGroup);

      animUpdaters.push((time) => {
        // Articulate robotic arm with smooth trigonometric kinematics
        turret.rotation.y = Math.sin(time * 0.6) * 0.75;
        shoulderGroup.rotation.z = Math.sin(time * 0.8) * 0.35 - 0.2;
        elbowGroup.rotation.z = Math.cos(time * 0.8) * 0.45 + 0.4;
        wristGroup.rotation.y = time * 1.2;
        crystal.rotation.x = time * 2;
      });
    } else {
      // 06. FUTURE ENERGY: Magnetic Confinement Tokamak Fusion Core
      const energyGroup = new THREE.Group();
      energyGroup.position.set(0, 1.2, 0);

      // Toroidal central plasma torus
      const plasmaGeo = new THREE.TorusGeometry(1.85, 0.55, 32, 80);
      const plasmaMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(room.accentColor),
        emissive: new THREE.Color(room.accentColor),
        emissiveIntensity: 2.5,
        roughness: 0.1,
        metalness: 0.2,
        transparent: true,
        opacity: 0.88,
      });
      const plasma = new THREE.Mesh(plasmaGeo, plasmaMat);
      plasma.rotation.x = Math.PI / 2;
      energyGroup.add(plasma);
      disposables.push(plasmaGeo, plasmaMat);

      // 16 D-shaped Superconducting Magnetic Coils
      const coilCount = 16;
      const coilGeo = new THREE.TorusGeometry(1.05, 0.08, 16, 36);
      const coils: THREE.Mesh[] = [];

      for (let i = 0; i < coilCount; i++) {
        const a = (i / coilCount) * Math.PI * 2;
        const coil = new THREE.Mesh(coilGeo, chromeMat);
        coil.position.set(Math.cos(a) * 1.85, 0, Math.sin(a) * 1.85);
        coil.rotation.y = -a + Math.PI / 2;
        energyGroup.add(coil);
        coils.push(coil);
      }
      disposables.push(coilGeo);

      // 4 Laser Ignition Emitter Cannons pointing toward the core center
      const laserCannons: THREE.Mesh[] = [];
      const cannonGeo = new THREE.CylinderGeometry(0.12, 0.16, 1.4, 16);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        const cannon = new THREE.Mesh(cannonGeo, darkHullMat);
        cannon.position.set(Math.cos(a) * 3.4, 0, Math.sin(a) * 3.4);
        cannon.rotation.z = Math.PI / 2;
        cannon.rotation.y = -a;
        energyGroup.add(cannon);
        laserCannons.push(cannon);
      }
      disposables.push(cannonGeo);

      roomSceneGroup.add(energyGroup);

      animUpdaters.push((time) => {
        // Plasma core breathing pulsation & internal rotation
        const pScale = 1.0 + Math.sin(time * 4) * 0.06;
        plasma.scale.set(pScale, pScale, 1.0 + Math.cos(time * 3) * 0.04);
        plasma.rotation.z = time * 0.45;

        // Modulate coils emissive intensity
        const coilPulse = (Math.sin(time * 3) + 1) * 0.5;
        accentLight.intensity = 3.0 + coilPulse * 2.5;
      });
    }

    // Pointer coordinates for mouse parallax, orbit drag & fast 3D raycast selection
    let pointerX = 0;
    let pointerY = 0;
    let isDragging = false;
    let dragDistance = 0;
    let previousPointerX = 0;
    let previousPointerY = 0;
    let orbitAngleX = 0;
    let orbitAngleY = 0;
    let lastHoverRaycast = 0;

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      pointerY = -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;

      if (isDragging) {
        dragDistance += Math.abs(e.clientX - previousPointerX) + Math.abs(e.clientY - previousPointerY);
        if (cameraModeRef.current === 'orbit') {
          const deltaX = e.clientX - previousPointerX;
          const deltaY = e.clientY - previousPointerY;
          orbitAngleX -= deltaX * 0.005;
          orbitAngleY = Math.max(-0.6, Math.min(0.8, orbitAngleY + deltaY * 0.005));
        }
        previousPointerX = e.clientX;
        previousPointerY = e.clientY;
      }

      const now = performance.now();
      if (now - lastHoverRaycast > 70) {
        lastHoverRaycast = now;
        _pointerNdc.set(pointerX, pointerY);
        raycaster.setFromCamera(_pointerNdc, camera);
        const hits = raycaster.intersectObjects(proxyMeshes, false);
        container.style.cursor = hits.length > 0 ? 'pointer' : cameraModeRef.current === 'orbit' ? 'grab' : 'default';
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      dragDistance = 0;
      previousPointerX = e.clientX;
      previousPointerY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (isDragging && dragDistance < 6) {
        const rect = container.getBoundingClientRect();
        _pointerNdc.set(
          ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
          -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1
        );
        raycaster.setFromCamera(_pointerNdc, camera);
        const hits = raycaster.intersectObjects(proxyMeshes, false);
        if (hits.length > 0) {
          const hitObj = hits[0].object.userData.obj as CinematicHotspotObject | undefined;
          if (hitObj) {
            soundEngine.playObjectSelect();
            onSelectObjectRef.current(
              selectedObjectRef.current?.id === hitObj.id ? null : hitObj
            );
          }
        }
      }
      isDragging = false;
    };

    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Pre-warm shaders once on hardware WebGL
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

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

    // Camera target vectors for smooth damping
    const targetCamPos = new THREE.Vector3(...room.cameraDefaultPos);
    const targetLookAt = new THREE.Vector3(...room.cameraDefaultTarget);
    const currentLookAt = new THREE.Vector3(...room.cameraDefaultTarget);

    let lastHotspotUpdate = 0;

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();
      const effectiveTime = reducedMotion ? 0 : elapsed;

      // Run per-room procedural animations
      if (!reducedMotion) {
        for (const update of animUpdaters) {
          update(effectiveTime, delta);
        }
        particleCloud.rotation.y = effectiveTime * 0.035;
      }

      // Smoothly activate golden resonance halo when Secret Discovery is unlocked
      const targetGoldOpacity = secretUnlockedRef.current ? 0.85 : 0.0;
      goldMat.opacity = THREE.MathUtils.damp(goldMat.opacity, targetGoldOpacity, 3.2, delta);
      if (goldMat.opacity > 0.02 && !reducedMotion) {
        secretHaloA.rotation.z = effectiveTime * 0.45;
        secretHaloB.rotation.x = -effectiveTime * 0.35;
      }

      // Camera choreography based on mode & selected object
      const selObj = selectedObjectRef.current;
      const curMode = cameraModeRef.current;

      if (selObj) {
        // Focus on selected object with smooth cinematic camera zoom
        targetCamPos.set(
          selObj.position[0] + selObj.cameraOffset[0],
          selObj.position[1] + selObj.cameraOffset[1],
          selObj.position[2] + selObj.cameraOffset[2]
        );
        targetLookAt.set(...selObj.position);
      } else if (curMode === 'orbit') {
        const dist = 10.5;
        targetCamPos.set(
          Math.sin(orbitAngleX) * Math.cos(orbitAngleY) * dist,
          Math.sin(orbitAngleY) * dist + 2.0,
          Math.cos(orbitAngleX) * Math.cos(orbitAngleY) * dist
        );
        targetLookAt.set(...roomRef.current.cameraDefaultTarget);
      } else {
        // Default cinematic auto-panning + subtle mouse parallax
        const autoOrbit = reducedMotion ? 0 : effectiveTime * 0.15;
        targetCamPos.set(
          Math.sin(autoOrbit) * 1.5 + pointerX * 1.2,
          roomRef.current.cameraDefaultPos[1] - pointerY * 0.8,
          roomRef.current.cameraDefaultPos[2] + Math.cos(autoOrbit) * 0.5
        );
        targetLookAt.set(
          roomRef.current.cameraDefaultTarget[0] + pointerX * 0.4,
          roomRef.current.cameraDefaultTarget[1] + pointerY * 0.3,
          roomRef.current.cameraDefaultTarget[2]
        );
      }

      // Exponential damping on camera position and lookAt
      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamPos.x, 3.8, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamPos.y, 3.8, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamPos.z, 3.8, delta);

      currentLookAt.x = THREE.MathUtils.damp(currentLookAt.x, targetLookAt.x, 4.2, delta);
      currentLookAt.y = THREE.MathUtils.damp(currentLookAt.y, targetLookAt.y, 4.2, delta);
      currentLookAt.z = THREE.MathUtils.damp(currentLookAt.z, targetLookAt.z, 4.2, delta);
      camera.lookAt(currentLookAt);

      renderer.render(scene, camera);

      // Project 3D Hotspot positions to 2D screen coordinates throttled at ~24fps
      if (elapsed - lastHotspotUpdate > 0.04) {
        lastHotspotUpdate = elapsed;
        const c = mountRef.current;
        if (!c) return;
        const currentObjects = roomRef.current.objects;
        const w = c.clientWidth || window.innerWidth;
        const h = c.clientHeight || window.innerHeight;

        const projected = currentObjects.map((obj) => {
          _vec3.set(...obj.position);
          _vec3.project(camera);

          const isBehind = _vec3.z > 1.0;
          const x = (_vec3.x * 0.5 + 0.5) * w;
          const y = (-(_vec3.y * 0.5) + 0.5) * h;

          return {
            id: obj.id,
            x,
            y,
            visible: !isBehind && x > 20 && x < w - 20 && y > 20 && y < h - 20,
            obj,
          };
        });

        setScreenHotspots(projected);
      }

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
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [room]);

  return (
    <div className="relative w-full h-full select-none overflow-hidden">
      {/* Graceful High-Resolution Artwork Fallback if WebGL Context Unavailable */}
      {webglUnavailable ? (
        <div className="relative w-full h-full">
          <img
            src={room.heroImage}
            alt={room.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#04030a] via-black/45 to-[#04030a]/80" />
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-4xl px-6 pointer-events-auto">
              {room.objects.map((obj) => (
                <button
                  key={obj.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playObjectSelect();
                    onSelectObject(obj);
                  }}
                  className="p-4 rounded-2xl bg-[#090818]/92 border border-white/20 hover:border-cyan-400 text-left transition-colors"
                >
                  <div className="text-[11px] font-mono text-cyan-300">{obj.code}</div>
                  <div className="text-sm font-bold text-white mt-1">{obj.title}</div>
                  <div className="text-xs text-slate-300 mt-1 line-clamp-2">{obj.subtitle}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* 3D Canvas Mount Point */}
          <div ref={mountRef} className="w-full h-full touch-none" />

          {/* Floating 2D Holographic Hotspot Markers Layer (no backdrop-blur over WebGL) */}
          <div className="absolute inset-0 pointer-events-none">
            {screenHotspots.map(({ id, x, y, visible, obj }) => {
              if (!visible) return null;
              const isSelected = selectedObject?.id === id;

              return (
                <div
                  key={id}
                  className="absolute pointer-events-auto transform -translate-x-1/2 -translate-y-1/2 transition-transform duration-200"
                  style={{ left: `${x}px`, top: `${y}px` }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playObjectSelect();
                      onSelectObject(isSelected ? null : obj);
                    }}
                    className="group relative flex items-center gap-2 focus:outline-none"
                  >
                    <div className="relative flex items-center justify-center">
                      <span
                        className={`w-7 h-7 rounded-full border transition-all duration-200 flex items-center justify-center ${
                          isSelected
                            ? 'scale-115 border-cyan-400 bg-cyan-950/90'
                            : 'border-white/60 bg-black/80 group-hover:scale-110 group-hover:border-white'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: room.accentColor }}
                        />
                      </span>
                    </div>

                    <div
                      className={`px-2.5 py-1 rounded-xl text-xs font-mono border transition-all text-left max-w-[155px] sm:max-w-none ${
                        isSelected
                          ? 'bg-[#04030a]/96 border-cyan-400 text-cyan-300 shadow-xl'
                          : 'bg-[#090818]/92 border-white/20 text-slate-200 group-hover:border-white/50 group-hover:text-white'
                      }`}
                    >
                      <div className="text-[10px] opacity-75">{obj.code}</div>
                      <div className="font-bold truncate sm:whitespace-nowrap">{obj.title}</div>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
