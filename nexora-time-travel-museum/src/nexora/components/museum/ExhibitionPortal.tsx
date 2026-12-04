import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ExhibitionWorldSpec } from './museumData';
import { getArchitecturalFloorTexture, getPortalBannerTexture } from './proceduralTextures';

interface ExhibitionPortalProps {
  world: ExhibitionWorldSpec;
  active: boolean;
  onEnterWorld: (worldId: ExhibitionWorldSpec['id']) => void;
}

export const ExhibitionPortal: React.FC<ExhibitionPortalProps> = ({
  world,
  active,
  onEnterWorld,
}) => {
  const ringRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const floorTex = useMemo(() => getArchitecturalFloorTexture(), []);
  const bannerTex = useMemo(
    () => getPortalBannerTexture(world.index, world.name, world.domain, world.accentHex),
    [world.index, world.name, world.domain, world.accentHex]
  );

  useFrame((_, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * (hovered || active ? 0.55 : 0.18);
    }
  });

  // Orient group along world.angleRad from center [0,0,0] outward along -Z rotated by -angleRad
  const groupRotY = -world.angleRad;

  return (
    <group rotation={[0, groupRotY, 0]} name={`portal-corridor-${world.id}`}>
      {/* Portal Gate on the Perimeter of the Central Grand Hall (z = -26) */}
      <group position={[0, 0, -26]}>
        {/* Left & Right Portal Monolith Buttresses */}
        {[-4.4, 4.4].map((px) => (
          <mesh key={px} position={[px, 5.2, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.3, 10.4, 2.2]} />
            <meshStandardMaterial color="#0d0e1a" metalness={0.88} roughness={0.22} />
          </mesh>
        ))}

        {/* Top Lintel */}
        <mesh position={[0, 10.8, 0]} castShadow>
          <boxGeometry args={[10.8, 1.4, 2.4]} />
          <meshStandardMaterial color="#101124" metalness={0.9} roughness={0.2} />
        </mesh>

        {/* Glowing Interactive Portal Threshold Ring */}
        <mesh
          ref={ringRef}
          position={[0, 5.0, 0]}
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
            onEnterWorld(world.id);
          }}
        >
          <torusGeometry args={[3.7, 0.14, 16, 64]} />
          <meshStandardMaterial
            color={world.accentHex}
            emissive={world.accentHex}
            emissiveIntensity={hovered || active ? 3.0 : 1.7}
          />
        </mesh>

        {/* Invisible Click Hitbox filling the Portal Arch */}
        <mesh
          position={[0, 5.0, 0]}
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
            onEnterWorld(world.id);
          }}
        >
          <circleGeometry args={[3.55, 32]} />
          <meshBasicMaterial
            color={world.accentHex}
            transparent
            opacity={hovered ? 0.18 : 0.07}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>

        {/* Floating Holographic World Title Banner */}
        <mesh
          position={[0, 13.0, 0.6]}
          onClick={(e) => {
            e.stopPropagation();
            onEnterWorld(world.id);
          }}
        >
          <planeGeometry args={[9.4, 2.35]} />
          <meshBasicMaterial
            map={bannerTex}
            transparent
            opacity={hovered || active ? 1 : 0.9}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>

        <pointLight
          position={[0, 5.5, 2.5]}
          intensity={hovered || active ? 28 : 16}
          distance={20}
          decay={1.7}
          color={world.accentHex}
        />
      </group>

      {/* Connecting Corridor from Central Hall (-26) out to World Chamber (-56) */}
      <group position={[0, 0, -41]}>
        {/* Corridor Floor Deck */}
        <mesh position={[0, -0.25, 0]} receiveShadow>
          <boxGeometry args={[9.2, 0.5, 32]} />
          <meshStandardMaterial
            map={floorTex}
            color="#080914"
            metalness={0.82}
            roughness={0.22}
          />
        </mesh>

        {/* Corridor Floor Guide Light Strips */}
        {[-3.6, 3.6].map((lx) => (
          <mesh key={lx} position={[lx, 0.03, 0]}>
            <boxGeometry args={[0.14, 0.05, 31]} />
            <meshStandardMaterial
              color={world.accentHex}
              emissive={world.accentHex}
              emissiveIntensity={1.65}
            />
          </mesh>
        ))}

        {/* Sequential Corridor Architectural Rib Arches */}
        {[-11, -3.5, 4, 11.5].map((rz) => (
          <group key={rz} position={[0, 0, rz]}>
            <mesh position={[-4.5, 4.8, 0]}>
              <boxGeometry args={[0.45, 9.6, 0.65]} />
              <meshStandardMaterial color="#121324" metalness={0.85} roughness={0.28} />
            </mesh>
            <mesh position={[4.5, 4.8, 0]}>
              <boxGeometry args={[0.45, 9.6, 0.65]} />
              <meshStandardMaterial color="#121324" metalness={0.85} roughness={0.28} />
            </mesh>
            <mesh position={[0, 9.5, 0]}>
              <boxGeometry args={[9.45, 0.5, 0.65]} />
              <meshStandardMaterial color="#121324" metalness={0.85} roughness={0.28} />
            </mesh>
            <mesh position={[0, 9.2, 0]}>
              <boxGeometry args={[8.4, 0.08, 0.14]} />
              <meshStandardMaterial
                color={world.accentHex}
                emissive={world.accentHex}
                emissiveIntensity={1.4}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};
