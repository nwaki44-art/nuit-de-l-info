import React, { useMemo } from 'react';
import { MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { EXHIBITION_WORLDS, MuseumLocationId } from './museumData';
import { getArchitecturalFloorTexture } from './proceduralTextures';
import { CentralPlanet } from './CentralPlanet';
import { ExhibitionPortal } from './ExhibitionPortal';

interface GrandHallProps {
  currentLocation: MuseumLocationId;
  isSoftwareGl: boolean;
  anomalySurge: boolean;
  onEnterWorld: (worldId: Exclude<MuseumLocationId, 'arrival' | 'central-hall'>) => void;
  onSelectPlanet: () => void;
}

const COLUMN_COUNT = 12;
const COLUMN_RADIUS = 28.5;

export const GrandHall: React.FC<GrandHallProps> = ({
  currentLocation,
  isSoftwareGl,
  anomalySurge,
  onEnterWorld,
  onSelectPlanet,
}) => {
  const floorTex = useMemo(() => getArchitecturalFloorTexture(), []);

  const columns = useMemo(
    () =>
      Array.from({ length: COLUMN_COUNT }).map((_, i) => {
        const angle = (i / COLUMN_COUNT) * Math.PI * 2 + Math.PI / 12;
        return {
          angle,
          x: Math.sin(angle) * COLUMN_RADIUS,
          z: -Math.cos(angle) * COLUMN_RADIUS,
        };
      }),
    []
  );

  return (
    <group name="central-grand-hall">
      {/* Main Rotunda Architectural Floor */}
      {isSoftwareGl ? (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
          <circleGeometry args={[32, 64]} />
          <meshPhysicalMaterial
            map={floorTex}
            color="#090915"
            metalness={0.86}
            roughness={0.18}
            clearcoat={0.75}
            clearcoatRoughness={0.15}
          />
        </mesh>
      ) : (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
          <circleGeometry args={[32, 64]} />
          <MeshReflectorMaterial
            blur={[300, 90]}
            resolution={512}
            mirror={0.48}
            mixBlur={0.75}
            mixStrength={1.6}
            roughness={0.22}
            depthScale={1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.4}
            color="#090914"
            metalness={0.85}
          />
        </mesh>
      )}

      {/* Concentric Glowing Floor Rings beneath the Central Planet */}
      {[7.5, 13.5, 21].map((r, idx) => (
        <mesh key={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <ringGeometry args={[r - 0.09, r + 0.09, 96]} />
          <meshStandardMaterial
            color={idx === 1 ? '#8b5cf6' : '#38bdf8'}
            emissive={idx === 1 ? '#7c3aed' : '#0284c7'}
            emissiveIntensity={1.6}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}

      {/* Stepped Central Planet Dais */}
      <mesh position={[0, 0.25, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[6.8, 7.6, 0.5, 48]} />
        <meshStandardMaterial color="#0e0f1d" metalness={0.88} roughness={0.24} />
      </mesh>
      <mesh position={[0, 0.62, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[4.6, 5.2, 0.28, 48]} />
        <meshStandardMaterial color="#13152a" metalness={0.9} roughness={0.18} />
      </mesh>

      {/* Central Holographic Planet */}
      <CentralPlanet onSelectPlanet={onSelectPlanet} anomalySurge={anomalySurge} />

      {/* Multi-Level Upper Mezzanine Cantilever Ring (y = 11.5) */}
      <mesh position={[0, 11.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[21.5, 29.5, 64]} />
        <meshStandardMaterial
          color="#0e0f1d"
          metalness={0.85}
          roughness={0.25}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh position={[0, 11.6, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[21.5, 0.14, 12, 96]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={1.45} />
      </mesh>

      {/* Suspended Transparent Glass Skybridges crossing the Upper Atrium */}
      {[-0.65, 0.65].map((rotY, idx) => (
        <group key={idx} position={[0, 11.55, 0]} rotation={[0, rotY, 0]}>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[3.4, 0.16, 43]} />
            <meshPhysicalMaterial
              color="#38bdf8"
              metalness={0.1}
              roughness={0.08}
              transparent
              opacity={0.24}
              clearcoat={1}
            />
          </mesh>
          {/* Illuminated Bridge Edge Rails */}
          {[-1.65, 1.65].map((rx) => (
            <mesh key={rx} position={[rx, 0.45, 0]}>
              <boxGeometry args={[0.07, 0.7, 43]} />
              <meshStandardMaterial
                color="#a78bfa"
                emissive="#8b5cf6"
                emissiveIntensity={1.2}
                transparent
                opacity={0.75}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Twelve Monumental Perimeter Columns & Overhead Atrium Vault Ribs */}
      {columns.map((col, idx) => (
        <group key={idx} position={[col.x, 0, col.z]} rotation={[0, -col.angle, 0]}>
          {/* Structural Column */}
          <mesh position={[0, 12.5, 0]} castShadow>
            <boxGeometry args={[1.35, 25, 1.8]} />
            <meshStandardMaterial color="#0d0e1a" metalness={0.88} roughness={0.25} />
          </mesh>
          {/* Vertical Glowing Architectural Seam */}
          <mesh position={[0, 12.5, 0.94]}>
            <boxGeometry args={[0.1, 22, 0.08]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#38bdf8' : '#8b5cf6'}
              emissive={idx % 2 === 0 ? '#0284c7' : '#7c3aed'}
              emissiveIntensity={1.8}
            />
          </mesh>
          {/* Curved Inward Ceiling Rib Arching toward the Oculus */}
          <mesh position={[0, 25.5, 9.2]} rotation={[0.42, 0, 0]}>
            <boxGeometry args={[0.9, 1.1, 20]} />
            <meshStandardMaterial color="#111224" metalness={0.9} roughness={0.22} />
          </mesh>
        </group>
      ))}

      {/* Upper Glass Oculus Ring Overhead (y = 29.5) */}
      <mesh position={[0, 29.2, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[11.2, 0.35, 16, 96]} />
        <meshStandardMaterial color="#c084fc" emissive="#9333ea" emissiveIntensity={1.6} />
      </mesh>

      {/* Subtle Volumetric Light Shafts descending from Oculus onto the Central Planet */}
      <mesh position={[0, 18.5, 0]}>
        <cylinderGeometry args={[4.2, 11.5, 21, 32, 1, true]} />
        <meshBasicMaterial
          color="#38bdf8"
          transparent
          opacity={0.045}
          side={THREE.DoubleSide}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Five Exhibition Portals & Connecting Corridors radiating to the 5 Worlds */}
      {EXHIBITION_WORLDS.map((world) => (
        <ExhibitionPortal
          key={world.id}
          world={world}
          active={currentLocation === world.id}
          onEnterWorld={onEnterWorld}
        />
      ))}

      {/* Grand Hall Architectural Fill Lights */}
      <pointLight position={[0, 24, 0]} intensity={48} distance={64} decay={1.5} color="#a78bfa" />
      <pointLight position={[18, 12, 14]} intensity={24} distance={42} decay={1.6} color="#38bdf8" />
      <pointLight position={[-18, 12, -14]} intensity={24} distance={42} decay={1.6} color="#8b5cf6" />
    </group>
  );
};
