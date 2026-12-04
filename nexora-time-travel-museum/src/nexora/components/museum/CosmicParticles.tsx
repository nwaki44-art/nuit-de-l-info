import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface CosmicParticlesProps {
  count?: number;
  anomalySurge?: boolean;
}

export const CosmicParticles: React.FC<CosmicParticlesProps> = ({
  count = 1100,
  anomalySurge = false,
}) => {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    const cViolet = new THREE.Color('#8b5cf6');
    const cCyan = new THREE.Color('#38bdf8');
    const cSilver = new THREE.Color('#e2e8f0');
    const cAmber = new THREE.Color('#f59e0b');

    for (let i = 0; i < count; i++) {
      // Spread across entrance, central hall, corridors, and 5 outer worlds
      const angle = (i * 2.399963) % (Math.PI * 2);
      const radius = 6 + ((i * 37) % 108);
      const y = ((i * 19) % 34) - 1;

      pos[i * 3] = Math.cos(angle) * radius;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = Math.sin(angle) * radius;

      const paletteChoice = i % 10;
      const chosen =
        paletteChoice < 4
          ? cCyan
          : paletteChoice < 8
            ? cViolet
            : paletteChoice === 8
              ? cSilver
              : cAmber;
      col[i * 3] = chosen.r;
      col[i * 3 + 1] = chosen.g;
      col[i * 3 + 2] = chosen.b;
    }

    return { positions: pos, colors: col };
  }, [count]);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * (anomalySurge ? 0.032 : 0.014);
    }
  });

  return (
    <points ref={pointsRef} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={anomalySurge ? 0.36 : 0.28}
        vertexColors
        transparent
        opacity={0.78}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};
