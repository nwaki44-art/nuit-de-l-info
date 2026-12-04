// @ts-nocheck -- imported source; strict-index checks not yet applied
import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import { MuseumInstallation } from './museumData';
import { getAncientGlyphTexture } from './proceduralTextures';

interface HolographicInstallationProps {
  installation: MuseumInstallation;
  selected: boolean;
  onSelect: (inst: MuseumInstallation) => void;
}

const KineticSculpture: React.FC<{
  type: MuseumInstallation['sculptureType'];
  accent: string;
  active: boolean;
}> = ({ type, accent, active }) => {
  const spinRef = useRef<THREE.Group>(null);
  const glyphTex = useMemo(() => getAncientGlyphTexture(), []);

  useFrame((_, delta) => {
    if (spinRef.current) {
      spinRef.current.rotation.y += delta * (active ? 0.55 : 0.24);
    }
  });

  switch (type) {
    case 'transformer-lattice':
      return (
        <group ref={spinRef} position={[0, 2.7, 0]}>
          <mesh>
            <icosahedronGeometry args={[1.45, 1]} />
            <meshStandardMaterial
              color={accent}
              emissive={accent}
              emissiveIntensity={active ? 1.5 : 0.9}
              wireframe
            />
          </mesh>
          <mesh>
            <octahedronGeometry args={[0.72, 0]} />
            <meshPhysicalMaterial
              color="#38bdf8"
              emissive="#0284c7"
              emissiveIntensity={1.4}
              metalness={0.85}
              roughness={0.15}
            />
          </mesh>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i / 6) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 1.75, Math.sin(a * 2) * 0.45, Math.sin(a) * 1.75]}>
                <sphereGeometry args={[0.14, 16, 16]} />
                <meshStandardMaterial color="#e2e8f0" emissive="#38bdf8" emissiveIntensity={1.8} />
              </mesh>
            );
          })}
        </group>
      );

    case 'turing-ring':
      return (
        <group ref={spinRef} position={[0, 2.5, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[1.25, 1.25, 0.45, 32, 1, true]} />
            <meshStandardMaterial
              color="#1e293b"
              emissive={accent}
              emissiveIntensity={0.45}
              metalness={0.85}
              roughness={0.2}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh rotation={[0.45, 0, 0]}>
            <torusGeometry args={[1.55, 0.05, 12, 64]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.9} />
          </mesh>
          <mesh position={[0, 0.75, 0]}>
            <coneGeometry args={[0.25, 0.65, 4]} />
            <meshStandardMaterial color="#f8fafc" emissive="#38bdf8" emissiveIntensity={1.6} />
          </mesh>
        </group>
      );

    case 'neural-node':
      return (
        <group ref={spinRef} position={[0, 2.5, 0]}>
          {[-0.6, -0.2, 0.2, 0.6].map((y, idx) => (
            <mesh key={idx} position={[0, y, 0]} rotation={[0, idx * 0.45, 0]}>
              <boxGeometry args={[1.35, 0.08, 0.85]} />
              <meshPhysicalMaterial
                color={accent}
                emissive={accent}
                emissiveIntensity={0.75}
                transparent
                opacity={0.72}
                metalness={0.4}
                roughness={0.15}
              />
            </mesh>
          ))}
        </group>
      );

    case 'quantum-core':
      return (
        <group ref={spinRef} position={[0, 2.75, 0]}>
          {/* Cryostat Gold/Cyan Tiers */}
          {[0.95, 0.55, 0.15].map((y, idx) => (
            <mesh key={idx} position={[0, y, 0]}>
              <cylinderGeometry args={[1.2 - idx * 0.22, 1.2 - idx * 0.22, 0.07, 32]} />
              <meshStandardMaterial
                color={idx === 0 ? '#f59e0b' : '#38bdf8'}
                metalness={0.92}
                roughness={0.18}
              />
            </mesh>
          ))}
          {/* Bloch Sphere Qubit */}
          <mesh position={[0, -0.6, 0]}>
            <sphereGeometry args={[0.55, 32, 32]} />
            <meshPhysicalMaterial
              color="#38bdf8"
              emissive="#0284c7"
              emissiveIntensity={1.6}
              metalness={0.7}
              roughness={0.15}
            />
          </mesh>
          <mesh position={[0, -0.6, 0]} rotation={[Math.PI / 3, 0.4, 0]}>
            <torusGeometry args={[1.05, 0.04, 12, 64]} />
            <meshStandardMaterial color="#c084fc" emissive="#9333ea" emissiveIntensity={1.9} />
          </mesh>
        </group>
      );

    case 'fusion-torus':
      return (
        <group ref={spinRef} position={[0, 2.55, 0]}>
          <mesh rotation={[Math.PI / 2.2, 0, 0]}>
            <torusGeometry args={[1.15, 0.28, 24, 64]} />
            <meshStandardMaterial
              color="#f59e0b"
              emissive="#ea580c"
              emissiveIntensity={1.85}
              metalness={0.4}
              roughness={0.2}
            />
          </mesh>
          {/* Magnetic D-Coils */}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i / 6) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 1.15, 0, Math.sin(a) * 1.15]} rotation={[0, -a, 0]}>
                <torusGeometry args={[0.45, 0.05, 10, 32]} />
                <meshStandardMaterial color="#94a3b8" metalness={0.9} roughness={0.2} />
              </mesh>
            );
          })}
        </group>
      );

    case 'frugal-prism':
      return (
        <group ref={spinRef} position={[0, 2.6, 0]}>
          <Float speed={2} floatIntensity={0.45} rotationIntensity={0.4}>
            <mesh>
              <octahedronGeometry args={[1.05, 0]} />
              <meshPhysicalMaterial
                color={accent}
                emissive={accent}
                emissiveIntensity={1.1}
                transparent
                opacity={0.82}
                metalness={0.35}
                roughness={0.12}
              />
            </mesh>
          </Float>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.8, 0]}>
            <torusGeometry args={[1.25, 0.04, 12, 48]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={1.6} />
          </mesh>
        </group>
      );

    case 'dna-helix':
      return (
        <group ref={spinRef} position={[0, 2.6, 0]}>
          {Array.from({ length: 10 }).map((_, i) => {
            const y = (i - 4.5) * 0.34;
            const ang = i * 0.58;
            return (
              <group key={i} position={[0, y, 0]} rotation={[0, ang, 0]}>
                <mesh position={[0.72, 0, 0]}>
                  <sphereGeometry args={[0.13, 14, 14]} />
                  <meshStandardMaterial color="#34d399" emissive="#059669" emissiveIntensity={1.5} />
                </mesh>
                <mesh position={[-0.72, 0, 0]}>
                  <sphereGeometry args={[0.13, 14, 14]} />
                  <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={1.5} />
                </mesh>
                <mesh rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.035, 0.035, 1.44, 8]} />
                  <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
                </mesh>
              </group>
            );
          })}
        </group>
      );

    case 'crispr-gate':
      return (
        <group ref={spinRef} position={[0, 2.5, 0]}>
          <mesh rotation={[0.5, 0.3, 0]}>
            <torusGeometry args={[1.1, 0.14, 16, 48, Math.PI * 1.45]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={1.2} metalness={0.7} roughness={0.2} />
          </mesh>
          <mesh rotation={[-0.5, -0.3, Math.PI]}>
            <torusGeometry args={[0.85, 0.11, 16, 48, Math.PI * 1.35]} />
            <meshStandardMaterial color="#34d399" emissive="#059669" emissiveIntensity={1.3} metalness={0.7} roughness={0.2} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.1, 0.1, 2.1, 16]} />
            <meshStandardMaterial color="#f8fafc" emissive="#34d399" emissiveIntensity={1.6} />
          </mesh>
        </group>
      );

    case 'consciousness-orb':
      return (
        <group ref={spinRef} position={[0, 2.6, 0]}>
          <mesh>
            <sphereGeometry args={[0.78, 32, 32]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={1.8} />
          </mesh>
          {[0.9, -0.9].map((tilt, idx) => (
            <mesh key={idx} rotation={[tilt, idx * 0.7, 0]}>
              <torusGeometry args={[1.35, 0.045, 12, 64]} />
              <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={1.6} />
            </mesh>
          ))}
        </group>
      );

    case 'jwst-mirror':
      return (
        <group ref={spinRef} position={[0, 2.75, 0]}>
          {/* 7 Gold-Coated Hexagonal Primary Mirror Segments */}
          {[
            [0, 0],
            [0.72, 0],
            [-0.72, 0],
            [0.36, 0.62],
            [-0.36, 0.62],
            [0.36, -0.62],
            [-0.36, -0.62],
          ].map(([mx, my], idx) => (
            <mesh key={idx} position={[mx, my, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.36, 0.36, 0.09, 6]} />
              <meshPhysicalMaterial
                color="#f59e0b"
                emissive="#b45309"
                emissiveIntensity={0.65}
                metalness={0.95}
                roughness={0.12}
              />
            </mesh>
          ))}
          {/* Secondary Mirror Boom */}
          <mesh position={[0, 0, 0.95]}>
            <cylinderGeometry args={[0.16, 0.16, 0.12, 16]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.2} />
          </mesh>
          {/* Silver Sunshield Base */}
          <mesh position={[0, -0.95, 0.1]} rotation={[0.12, 0, 0]}>
            <boxGeometry args={[2.2, 0.05, 1.4]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.2} />
          </mesh>
        </group>
      );

    case 'exoplanet-orrery':
      return (
        <group ref={spinRef} position={[0, 2.6, 0]}>
          <mesh>
            <sphereGeometry args={[0.45, 24, 24]} />
            <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={2.1} />
          </mesh>
          {[0.95, 1.4, 1.85].map((r, idx) => (
            <group key={r} rotation={[idx * 0.28, idx * 0.9, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[r, 0.025, 10, 64]} />
                <meshStandardMaterial color="#60a5fa" emissive="#3b82f6" emissiveIntensity={1.2} />
              </mesh>
              <mesh position={[r, 0, 0]}>
                <sphereGeometry args={[0.14 + idx * 0.03, 16, 16]} />
                <meshStandardMaterial
                  color={idx === 1 ? '#34d399' : '#38bdf8'}
                  emissive={idx === 1 ? '#10b981' : '#0284c7'}
                  emissiveIntensity={1.5}
                />
              </mesh>
            </group>
          ))}
        </group>
      );

    case 'apollo-beacon':
      return (
        <group ref={spinRef} position={[0, 2.55, 0]}>
          <mesh>
            <cylinderGeometry args={[0.48, 0.68, 1.35, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.92} roughness={0.2} />
          </mesh>
          <mesh position={[0, 0.95, 0]}>
            <coneGeometry args={[0.48, 0.65, 8]} />
            <meshStandardMaterial color="#a78bfa" emissive="#7c3aed" emissiveIntensity={1.1} />
          </mesh>
          <mesh rotation={[Math.PI / 2.2, 0, 0]}>
            <torusGeometry args={[1.25, 0.04, 12, 48]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={1.6} />
          </mesh>
        </group>
      );

    case 'ancient-obelisk':
      return (
        <group ref={spinRef} position={[0, 2.65, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.92, 2.9, 0.92]} />
            <meshStandardMaterial
              map={glyphTex}
              color="#1e1b2e"
              emissive="#f59e0b"
              emissiveIntensity={0.48}
              metalness={0.85}
              roughness={0.25}
            />
          </mesh>
          {/* Floating Capstone Pyramid */}
          <Float speed={2.2} floatIntensity={0.35} rotationIntensity={0.2}>
            <mesh position={[0, 1.9, 0]} rotation={[0, Math.PI / 4, 0]}>
              <coneGeometry args={[0.68, 0.8, 4]} />
              <meshStandardMaterial color="#f59e0b" emissive="#d97706" emissiveIntensity={1.8} />
            </mesh>
          </Float>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.4, 0]}>
            <torusGeometry args={[1.5, 0.04, 12, 64]} />
            <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={1.7} />
          </mesh>
        </group>
      );

    case 'curie-chamber':
      return (
        <group ref={spinRef} position={[0, 2.5, 0]}>
          <mesh>
            <sphereGeometry args={[0.62, 32, 32]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={2.0} />
          </mesh>
          <mesh rotation={[0.6, 0, 0]}>
            <torusGeometry args={[1.1, 0.05, 12, 48]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.9} roughness={0.2} />
          </mesh>
          <mesh rotation={[-0.6, Math.PI / 2, 0]}>
            <torusGeometry args={[1.3, 0.05, 12, 48]} />
            <meshStandardMaterial color="#c084fc" emissive="#9333ea" emissiveIntensity={1.4} />
          </mesh>
        </group>
      );

    case 'ligo-interferometer':
    default:
      return (
        <group ref={spinRef} position={[0, 2.45, 0]}>
          {/* Orthogonal 90-degree Laser Interferometer Arms */}
          <mesh position={[0.75, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.05, 0.05, 1.5, 12]} />
            <meshStandardMaterial color="#c084fc" emissive="#a855f7" emissiveIntensity={2.1} />
          </mesh>
          <mesh position={[0, 0, 0.75]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 1.5, 12]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={2.1} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.35, 0.35, 0.35]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.15} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.35, 0]}>
            <ringGeometry args={[1.05, 1.15, 48]} />
            <meshStandardMaterial
              color="#c084fc"
              emissive="#a855f7"
              emissiveIntensity={1.6}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      );
  }
};

export const HolographicInstallation: React.FC<HolographicInstallationProps> = ({
  installation,
  selected,
  onSelect,
}) => {
  const [hovered, setHovered] = useState(false);

  return (
    <group position={installation.localPosition} name={`installation-${installation.id}`}>
      {/* Architectural Illuminated Exhibit Pedestal */}
      <mesh
        position={[0, 0.45, 0]}
        castShadow
        receiveShadow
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
          onSelect(installation);
        }}
      >
        <cylinderGeometry args={[1.65, 2.05, 0.9, 32]} />
        <meshStandardMaterial color="#0d0e1c" metalness={0.88} roughness={0.22} />
      </mesh>

      {/* Glowing Base Telemetry Collar */}
      <mesh position={[0, 0.92, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.68, 0.055, 12, 48]} />
        <meshStandardMaterial
          color={installation.accentHex}
          emissive={installation.accentHex}
          emissiveIntensity={hovered || selected ? 3.2 : 1.7}
        />
      </mesh>

      {/* Interactive Invisible Hit Volume around the Sculpture */}
      <mesh
        position={[0, 2.5, 0]}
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
          onSelect(installation);
        }}
      >
        <cylinderGeometry args={[1.7, 1.7, 3.4, 16]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {/* Unique Multi-Part Kinetic 3D Sculpture */}
      <KineticSculpture
        type={installation.sculptureType}
        accent={installation.accentHex}
        active={hovered || selected}
      />

      {/* Focused Light Halo */}
      {(hovered || selected) && (
        <pointLight
          position={[0, 4.2, 0]}
          intensity={22}
          distance={14}
          decay={1.6}
          color={installation.accentHex}
        />
      )}
    </group>
  );
};
