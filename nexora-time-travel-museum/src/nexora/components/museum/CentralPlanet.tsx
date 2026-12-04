import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getHologramPlanetTexture } from './proceduralTextures';

interface CentralPlanetProps {
  onSelectPlanet?: () => void;
  anomalySurge?: boolean;
}

export const CentralPlanet: React.FC<CentralPlanetProps> = ({
  onSelectPlanet,
  anomalySurge = false,
}) => {
  const planetGroupRef = useRef<THREE.Group>(null);
  const planetMeshRef = useRef<THREE.Mesh>(null);
  const cageRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const moonGroupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const planetTex = useMemo(() => getHologramPlanetTexture(), []);

  useFrame((_, delta) => {
    const speedMult = anomalySurge ? 1.8 : 1.0;
    if (planetMeshRef.current) {
      planetMeshRef.current.rotation.y += delta * 0.14 * speedMult;
    }
    if (cageRef.current) {
      cageRef.current.rotation.y -= delta * 0.08 * speedMult;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += delta * 0.22 * speedMult;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= delta * 0.17 * speedMult;
    }
    if (ring3Ref.current) {
      ring3Ref.current.rotation.y += delta * 0.19 * speedMult;
    }
    if (moonGroupRef.current) {
      moonGroupRef.current.rotation.y += delta * 0.34 * speedMult;
    }
    if (planetGroupRef.current) {
      const targetScale = hovered ? 1.045 : 1.0;
      planetGroupRef.current.scale.x = THREE.MathUtils.damp(planetGroupRef.current.scale.x, targetScale, 8, delta);
      planetGroupRef.current.scale.y = THREE.MathUtils.damp(planetGroupRef.current.scale.y, targetScale, 8, delta);
      planetGroupRef.current.scale.z = THREE.MathUtils.damp(planetGroupRef.current.scale.z, targetScale, 8, delta);
    }
  });

  return (
    <group ref={planetGroupRef} position={[0, 6.2, 0]} name="central-holographic-planet">
      {/* Main Holographic Planetary Globe */}
      <mesh
        ref={planetMeshRef}
        castShadow
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'default';
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelectPlanet?.();
        }}
      >
        <sphereGeometry args={[3.35, 64, 64]} />
        <meshPhysicalMaterial
          map={planetTex}
          color={anomalySurge ? '#f59e0b' : '#38bdf8'}
          emissive={anomalySurge ? '#9333ea' : '#0369a1'}
          emissiveIntensity={hovered ? 1.25 : 0.88}
          metalness={0.55}
          roughness={0.22}
          clearcoat={0.8}
          transparent
          opacity={0.94}
        />
      </mesh>

      {/* Atmospheric Fresnel Halo Shell */}
      <mesh scale={1.11}>
        <sphereGeometry args={[3.35, 48, 48]} />
        <meshBasicMaterial
          color={anomalySurge ? '#f59e0b' : '#38bdf8'}
          transparent
          opacity={hovered ? 0.22 : 0.14}
          side={THREE.BackSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Geodesic Telemetry Wireframe Cage */}
      <mesh ref={cageRef}>
        <icosahedronGeometry args={[3.68, 2]} />
        <meshBasicMaterial
          color="#a78bfa"
          wireframe
          transparent
          opacity={0.24}
        />
      </mesh>

      {/* Three Counter-Rotating Orbital Rings */}
      <mesh ref={ring1Ref} rotation={[Math.PI / 2.6, 0.25, 0]}>
        <torusGeometry args={[5.1, 0.065, 16, 128]} />
        <meshStandardMaterial
          color="#c084fc"
          emissive="#9333ea"
          emissiveIntensity={2.1}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      <mesh ref={ring2Ref} rotation={[-Math.PI / 3.4, -0.42, 0.3]}>
        <torusGeometry args={[6.15, 0.05, 16, 128]} />
        <meshStandardMaterial
          color="#38bdf8"
          emissive="#0284c7"
          emissiveIntensity={2.0}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      <mesh ref={ring3Ref} rotation={[Math.PI / 2.05, 0, 0]}>
        <torusGeometry args={[7.2, 0.035, 12, 128]} />
        <meshStandardMaterial
          color="#e2e8f0"
          emissive="#38bdf8"
          emissiveIntensity={1.2}
          transparent
          opacity={0.75}
        />
      </mesh>

      {/* Three Orbiting Telemetry Moons */}
      <group ref={moonGroupRef}>
        {[
          { pos: [5.1, 0.9, 0] as [number, number, number], r: 0.28, color: '#38bdf8' },
          { pos: [-4.4, -1.3, 4.1] as [number, number, number], r: 0.22, color: '#c084fc' },
          { pos: [1.5, 1.8, -6.8] as [number, number, number], r: 0.31, color: '#f59e0b' },
        ].map((moon, idx) => (
          <mesh key={idx} position={moon.pos} castShadow>
            <sphereGeometry args={[moon.r, 24, 24]} />
            <meshStandardMaterial
              color={moon.color}
              emissive={moon.color}
              emissiveIntensity={1.9}
              metalness={0.4}
              roughness={0.2}
            />
          </mesh>
        ))}
      </group>

      {/* Planetary Core Luminance */}
      <pointLight
        position={[0, 0, 0]}
        intensity={58}
        distance={42}
        decay={1.5}
        color={anomalySurge ? '#f59e0b' : '#38bdf8'}
      />
    </group>
  );
};
