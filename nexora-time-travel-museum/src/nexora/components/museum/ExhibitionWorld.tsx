import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  ExhibitionWorldSpec,
  MuseumInstallation,
} from './museumData';
import {
  getAncientGlyphTexture,
  getArchitecturalFloorTexture,
  getPortalBannerTexture,
} from './proceduralTextures';
import { HolographicInstallation } from './HolographicInstallation';

interface ExhibitionWorldProps {
  world: ExhibitionWorldSpec;
  selectedInstallationId: string | null;
  onSelectInstallation: (inst: MuseumInstallation) => void;
  onReturnToHall: () => void;
}

export const ExhibitionWorld: React.FC<ExhibitionWorldProps> = ({
  world,
  selectedInstallationId,
  onSelectInstallation,
  onReturnToHall,
}) => {
  const floorTex = useMemo(() => getArchitecturalFloorTexture(), []);
  const glyphTex = useMemo(() => getAncientGlyphTexture(), []);
  const bannerTex = useMemo(
    () => getPortalBannerTexture(world.index, world.name, world.domain, world.accentHex),
    [world.index, world.name, world.domain, world.accentHex]
  );

  const overheadRingRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (overheadRingRef.current) {
      overheadRingRef.current.rotation.z += delta * 0.16;
    }
  });

  // Pillar ring around the chamber perimeter (radius = 16.5)
  const perimeterCount = world.id === 'world-ancient' ? 6 : 8;
  const perimeterNodes = useMemo(
    () =>
      Array.from({ length: perimeterCount }).map((_, i) => {
        const a = (i / perimeterCount) * Math.PI * 2 + Math.PI / perimeterCount;
        return {
          angle: a,
          x: Math.sin(a) * 16.5,
          z: Math.cos(a) * 16.5,
        };
      }),
    [perimeterCount]
  );

  return (
    <group position={world.center} name={`exhibition-${world.id}`}>
      {/* World Chamber Main Floor Platform */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <circleGeometry args={[18.5, 64]} />
        <meshStandardMaterial
          map={floorTex}
          color="#080914"
          metalness={0.85}
          roughness={0.22}
        />
      </mesh>

      {/* Chamber Accent Floor Ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[12.8, 13.05, 64]} />
        <meshStandardMaterial
          color={world.accentHex}
          emissive={world.accentHex}
          emissiveIntensity={1.6}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* World-Specific Architectural Identity */}
      {world.id === 'world-ai' && (
        <group>
          {/* Neural Cathedral Synaptic Ribs & Overhead Halo */}
          <mesh ref={overheadRingRef} position={[0, 12.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[11, 0.16, 12, 64]} />
            <meshStandardMaterial color="#8b5cf6" emissive="#7c3aed" emissiveIntensity={2.0} />
          </mesh>
          {perimeterNodes.map((n, i) => (
            <group key={i} position={[n.x, 0, n.z]} rotation={[0, n.angle, 0]}>
              <mesh position={[0, 6.5, 0]}>
                <boxGeometry args={[0.85, 13, 1.1]} />
                <meshStandardMaterial color="#0e0e1e" metalness={0.9} roughness={0.22} />
              </mesh>
              <mesh position={[0, 6.5, -0.58]}>
                <boxGeometry args={[0.08, 11.5, 0.06]} />
                <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={1.9} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {world.id === 'world-tech' && (
        <group>
          {/* Suspended Quantum Monolith Screens & Cryo Ring */}
          <mesh ref={overheadRingRef} position={[0, 11.8, 0]} rotation={[Math.PI / 2.2, 0.18, 0]}>
            <torusGeometry args={[12.5, 0.14, 16, 64]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={2.1} />
          </mesh>
          {perimeterNodes.map((n, i) => (
            <group key={i} position={[n.x, 0, n.z]} rotation={[0, n.angle, 0]}>
              <mesh position={[0, 5.5, 0]}>
                <boxGeometry args={[1.4, 9.5, 0.3]} />
                <meshPhysicalMaterial
                  color="#0f172a"
                  metalness={0.3}
                  roughness={0.1}
                  transparent
                  opacity={0.45}
                  clearcoat={1}
                />
              </mesh>
              <mesh position={[0, 5.5, -0.2]}>
                <boxGeometry args={[1.1, 0.08, 0.08]} />
                <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.8} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {world.id === 'world-human' && (
        <group>
          {/* Tiered Biological Sanctuary Platforms & Parabolic Ribs */}
          <mesh position={[0, 0.14, 0]}>
            <cylinderGeometry args={[9.5, 10.2, 0.28, 48]} />
            <meshStandardMaterial color="#0b1518" metalness={0.78} roughness={0.25} />
          </mesh>
          <mesh ref={overheadRingRef} position={[0, 11.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[10.2, 0.14, 16, 64]} />
            <meshStandardMaterial color="#34d399" emissive="#10b981" emissiveIntensity={1.8} />
          </mesh>
          {perimeterNodes.map((n, i) => (
            <group key={i} position={[n.x, 0, n.z]} rotation={[0, n.angle, 0]}>
              <mesh position={[0, 6.2, 0]}>
                <cylinderGeometry args={[0.35, 0.55, 12.4, 16]} />
                <meshStandardMaterial color="#0e1a1d" metalness={0.85} roughness={0.24} />
              </mesh>
              <mesh position={[0, 6.2, -0.45]}>
                <boxGeometry args={[0.07, 10.5, 0.07]} />
                <meshStandardMaterial color="#34d399" emissive="#10b981" emissiveIntensity={1.8} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {world.id === 'world-cosmos' && (
        <group>
          {/* Tilted Astronomical Astrolabe Observatory Rings */}
          <mesh ref={overheadRingRef} position={[0, 10.5, 0]} rotation={[0.55, 0.2, 0]}>
            <torusGeometry args={[15.5, 0.16, 16, 96]} />
            <meshStandardMaterial color="#60a5fa" emissive="#3b82f6" emissiveIntensity={2.0} />
          </mesh>
          <mesh position={[0, 10.5, 0]} rotation={[-0.45, -0.35, 0]}>
            <torusGeometry args={[13.2, 0.09, 12, 96]} />
            <meshStandardMaterial color="#c084fc" emissive="#9333ea" emissiveIntensity={1.6} />
          </mesh>
          {perimeterNodes.map((n, i) => (
            <mesh key={i} position={[n.x, 3.2, n.z]}>
              <boxGeometry args={[0.6, 6.4, 0.6]} />
              <meshStandardMaterial color="#0d1224" metalness={0.9} roughness={0.2} />
            </mesh>
          ))}
        </group>
      )}

      {world.id === 'world-ancient' && (
        <group>
          {/* Monumental Stepped Obsidian Temple & Engraved Glyph Monoliths */}
          <mesh ref={overheadRingRef} position={[0, 13.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[9.5, 0.15, 12, 6]} />
            <meshStandardMaterial color="#f59e0b" emissive="#d97706" emissiveIntensity={1.9} />
          </mesh>
          {perimeterNodes.map((n, i) => (
            <group key={i} position={[n.x, 0, n.z]} rotation={[0, n.angle, 0]}>
              <mesh position={[0, 6.2, 0]} castShadow>
                <boxGeometry args={[2.1, 12.4, 1.1]} />
                <meshStandardMaterial
                  map={glyphTex}
                  color="#11101b"
                  emissive="#f59e0b"
                  emissiveIntensity={0.32}
                  metalness={0.82}
                  roughness={0.28}
                />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* World Header Holographic Signage suspended at far edge */}
      <mesh
        position={[
          Math.sin(world.angleRad) * 14.5,
          10.2,
          -Math.cos(world.angleRad) * 14.5,
        ]}
        rotation={[0, -world.angleRad, 0]}
      >
        <planeGeometry args={[10.5, 2.6]} />
        <meshBasicMaterial map={bannerTex} transparent opacity={0.95} side={THREE.DoubleSide} />
      </mesh>

      {/* Interactive Corridor Return Beacon facing back toward the Grand Hall */}
      <group
        position={[
          -Math.sin(world.angleRad) * 15.8,
          0,
          Math.cos(world.angleRad) * 15.8,
        ]}
        rotation={[0, -world.angleRad, 0]}
      >
        <mesh
          position={[0, 1.6, 0]}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'default';
          }}
          onClick={(e) => {
            e.stopPropagation();
            onReturnToHall();
          }}
        >
          <octahedronGeometry args={[0.55, 0]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={2.0} />
        </mesh>
      </group>

      {/* Three Clickable Museum Installations inside this World */}
      {world.installations.map((inst) => (
        <HolographicInstallation
          key={inst.id}
          installation={inst}
          selected={selectedInstallationId === inst.id}
          onSelect={onSelectInstallation}
        />
      ))}

      {/* World Ambient & Key Luminance */}
      <pointLight
        position={[0, 10, 0]}
        intensity={44}
        distance={36}
        decay={1.5}
        color={world.accentHex}
      />
      <pointLight
        position={[0, 4, 0]}
        intensity={18}
        distance={24}
        decay={1.6}
        color={world.secondaryHex}
      />
    </group>
  );
};
