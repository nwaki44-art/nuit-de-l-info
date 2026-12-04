import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getArchitecturalFloorTexture, getNexoraMonumentTexture } from './proceduralTextures';

interface GrandEntranceProps {
  onEnterHall?: () => void;
}

const ARCH_Z_POSITIONS = [84, 60, 38];

export const GrandEntrance: React.FC<GrandEntranceProps> = ({ onEnterHall }) => {
  const floorTex = useMemo(() => getArchitecturalFloorTexture(), []);
  const nexoraTex = useMemo(() => getNexoraMonumentTexture(), []);
  const haloRef = useRef<THREE.Mesh>(null);
  const emblemRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (haloRef.current) {
      haloRef.current.rotation.z = t * 0.14;
    }
    if (emblemRef.current) {
      emblemRef.current.position.y = 11.4 + Math.sin(t * 1.1) * 0.18;
    }
  });

  return (
    <group name="grand-entrance">
      {/* Approach Promenade Causeway Bridge leading into the Grand Hall */}
      <mesh position={[0, -0.25, 68]} receiveShadow>
        <boxGeometry args={[18, 0.5, 76]} />
        <meshStandardMaterial
          map={floorTex}
          color="#0b0c18"
          metalness={0.82}
          roughness={0.22}
        />
      </mesh>

      {/* Luminous Runway Strips flanking the Entrance Promenade */}
      {[-7.8, -3.2, 3.2, 7.8].map((x, idx) => (
        <mesh key={x} position={[x, 0.02, 68]}>
          <boxGeometry args={[idx === 0 || idx === 3 ? 0.18 : 0.07, 0.04, 74]} />
          <meshStandardMaterial
            color={idx === 0 || idx === 3 ? '#38bdf8' : '#8b5cf6'}
            emissive={idx === 0 || idx === 3 ? '#0ea5e9' : '#7c3aed'}
            emissiveIntensity={1.9}
          />
        </mesh>
      ))}

      {/* Towering Architectural Glass Walls flanking the Entrance */}
      {[-11.5, 11.5].map((x) => (
        <group key={x} position={[x, 10.5, 62]}>
          <mesh>
            <boxGeometry args={[0.35, 21, 56]} />
            <meshPhysicalMaterial
              color="#0f172a"
              metalness={0.15}
              roughness={0.12}
              transparent
              opacity={0.32}
              clearcoat={1}
            />
          </mesh>
          {/* Vertical Mullion Ribs */}
          {[-22, -11, 0, 11, 22].map((mz) => (
            <mesh key={mz} position={[0, 0, mz]}>
              <boxGeometry args={[0.6, 21.5, 0.5]} />
              <meshStandardMaterial color="#18182b" metalness={0.9} roughness={0.25} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Three Monumental Entrance Portal Arches */}
      {ARCH_Z_POSITIONS.map((zPos, i) => {
        const scale = 1 - i * 0.08;
        const height = 22 * scale;
        const span = 12 * scale;
        return (
          <group key={zPos} position={[0, 0, zPos]}>
            {/* Left Monolith Pillar */}
            <mesh position={[-span, height / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.2, height, 2.8]} />
              <meshStandardMaterial color="#0d0e1a" metalness={0.88} roughness={0.22} />
            </mesh>
            {/* Right Monolith Pillar */}
            <mesh position={[span, height / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.2, height, 2.8]} />
              <meshStandardMaterial color="#0d0e1a" metalness={0.88} roughness={0.22} />
            </mesh>
            {/* Overhead Cantilevered Lintel */}
            <mesh position={[0, height + 1.0, 0]} castShadow>
              <boxGeometry args={[span * 2 + 4.4, 2.2, 3.2]} />
              <meshStandardMaterial color="#101122" metalness={0.92} roughness={0.18} />
            </mesh>
            {/* Inner Cyan & Violet Light Rib */}
            <mesh position={[-span + 1.15, height / 2, 0]}>
              <boxGeometry args={[0.14, height - 1, 0.25]} />
              <meshStandardMaterial
                color="#38bdf8"
                emissive="#38bdf8"
                emissiveIntensity={2.2}
              />
            </mesh>
            <mesh position={[span - 1.15, height / 2, 0]}>
              <boxGeometry args={[0.14, height - 1, 0.25]} />
              <meshStandardMaterial
                color="#8b5cf6"
                emissive="#8b5cf6"
                emissiveIntensity={2.2}
              />
            </mesh>
          </group>
        );
      })}

      {/* Volumetric Threshold Portal Ring at the Main Museum Gate (z = 38) */}
      <mesh ref={haloRef} position={[0, 10.5, 38]}>
        <torusGeometry args={[10.4, 0.16, 16, 96]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={2.4} />
      </mesh>

      {/* Architectural Holographic NEXORA 2046 Identity integrated into the Revelation Gate */}
      <mesh
        ref={emblemRef}
        position={[0, 11.4, 58.2]}
        onClick={(e) => {
          e.stopPropagation();
          onEnterHall?.();
        }}
      >
        <planeGeometry args={[18, 4.5]} />
        <meshBasicMaterial
          map={nexoraTex}
          transparent
          opacity={0.96}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* Entrance Lighting */}
      <pointLight position={[0, 14, 62]} intensity={42} distance={55} decay={1.6} color="#8b5cf6" />
      <pointLight position={[0, 12, 40]} intensity={46} distance={48} decay={1.6} color="#38bdf8" />
    </group>
  );
};
