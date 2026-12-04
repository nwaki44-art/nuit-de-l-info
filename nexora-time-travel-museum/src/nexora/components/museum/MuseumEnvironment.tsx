import React, { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export function detectSoftwareRenderer(gl: THREE.WebGLRenderer): boolean {
  try {
    const ctx = gl.getContext();
    const debugInfo = ctx.getExtension('WEBGL_debug_renderer_info');
    if (debugInfo) {
      const rendererStr = String(ctx.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '');
      return /SwiftShader|llvmpipe|Software|Mesa/i.test(rendererStr);
    }
  } catch {
    // Ignore extension read failures
  }
  return false;
}

interface MuseumEnvironmentProps {
  anomalySurge: boolean;
}

export const MuseumEnvironment: React.FC<MuseumEnvironmentProps> = ({ anomalySurge }) => {
  const { gl, scene } = useThree();

  // Procedural PMREM RoomEnvironment IBL (zero external HDR 404s)
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.78;

    return () => {
      scene.environment = null;
      envRT.dispose();
      roomEnv.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  return (
    <>
      <color attach="background" args={[anomalySurge ? '#090416' : '#03030A']} />
      <fogExp2 attach="fog" args={[anomalySurge ? '#090416' : '#03030A', 0.0082]} />

      {/* Three-point museum lighting foundation */}
      <ambientLight intensity={0.42} color="#b8c4ff" />
      <hemisphereLight
        args={[anomalySurge ? '#c084fc' : '#67e8f9', '#05050d', 0.55]}
        position={[0, 50, 0]}
      />
      <directionalLight
        position={[24, 42, 22]}
        intensity={1.65}
        color="#e2e8f0"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={2}
        shadow-camera-far={120}
        shadow-camera-left={-38}
        shadow-camera-right={38}
        shadow-camera-top={38}
        shadow-camera-bottom={-38}
        shadow-bias={-0.0004}
      />
      <directionalLight
        position={[-28, 24, -26]}
        intensity={0.9}
        color={anomalySurge ? '#f59e0b' : '#8b5cf6'}
      />

      {/* Deep cosmic backdrop above glass domes & open wings */}
      <Stars radius={160} depth={80} count={2600} factor={4.5} saturation={0.6} fade speed={0.45} />
    </>
  );
};
