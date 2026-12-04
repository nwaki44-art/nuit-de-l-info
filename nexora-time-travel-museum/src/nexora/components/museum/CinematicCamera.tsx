import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import {
  getInstallationWorldPosition,
  getWorldById,
  HALL_CAMERA_POSE,
  MuseumInstallation,
  MuseumLocationId,
} from './museumData';

export type ArrivalAct = 'void' | 'revelation' | 'entrance';

interface CinematicCameraProps {
  arrivalActive: boolean;
  onArrivalActChange: (act: ArrivalAct) => void;
  onArrivalComplete: () => void;
  currentLocation: MuseumLocationId;
  selectedInstallation: MuseumInstallation | null;
}

const TEMP_POS = new THREE.Vector3();
const TEMP_TARGET = new THREE.Vector3();

export const CinematicCamera: React.FC<CinematicCameraProps> = ({
  arrivalActive,
  onArrivalActChange,
  onArrivalComplete,
  currentLocation,
  selectedInstallation,
}) => {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  const arrivalElapsedRef = useRef(0);
  const lastActRef = useRef<ArrivalAct>('void');

  const desiredPosRef = useRef(new THREE.Vector3(...HALL_CAMERA_POSE.position));
  const desiredTargetRef = useRef(new THREE.Vector3(...HALL_CAMERA_POSE.target));
  const flightActiveRef = useRef(false);
  const userDraggingRef = useRef(false);

  // Reset arrival clock whenever arrival sequence starts
  useEffect(() => {
    if (arrivalActive) {
      arrivalElapsedRef.current = 0;
      lastActRef.current = 'void';
      camera.position.set(0, 12.5, 108);
      camera.lookAt(0, 9.5, 58);
      flightActiveRef.current = false;
    }
  }, [arrivalActive, camera]);

  // Update target destination when location or selected installation changes
  useEffect(() => {
    if (arrivalActive) return;

    if (selectedInstallation) {
      const pose = getInstallationWorldPosition(selectedInstallation);
      desiredPosRef.current.set(...pose.cameraPosition);
      desiredTargetRef.current.set(...pose.cameraTarget);
    } else if (currentLocation === 'central-hall' || currentLocation === 'arrival') {
      desiredPosRef.current.set(...HALL_CAMERA_POSE.position);
      desiredTargetRef.current.set(...HALL_CAMERA_POSE.target);
    } else {
      const world = getWorldById(currentLocation);
      if (world) {
        desiredPosRef.current.set(...world.cameraPosition);
        desiredTargetRef.current.set(...world.cameraTarget);
      }
    }
    flightActiveRef.current = true;
  }, [arrivalActive, currentLocation, selectedInstallation]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);

    if (arrivalActive) {
      arrivalElapsedRef.current += delta;
      const t = arrivalElapsedRef.current;

      let act: ArrivalAct = 'void';
      if (t < 2.2) {
        act = 'void';
        const p = THREE.MathUtils.smoothstep(t, 0, 2.2);
        TEMP_POS.set(0, THREE.MathUtils.lerp(12.5, 11.4, p), THREE.MathUtils.lerp(108, 92, p));
        TEMP_TARGET.set(0, 10.2, 58);
      } else if (t < 4.8) {
        act = 'revelation';
        const p = THREE.MathUtils.smoothstep(t, 2.2, 4.8);
        TEMP_POS.set(0, THREE.MathUtils.lerp(11.4, 10.2, p), THREE.MathUtils.lerp(92, 62, p));
        TEMP_TARGET.set(0, THREE.MathUtils.lerp(10.8, 7.6, p), THREE.MathUtils.lerp(56, 20, p));
      } else if (t < 7.4) {
        act = 'entrance';
        const p = THREE.MathUtils.smoothstep(t, 4.8, 7.4);
        TEMP_POS.set(
          0,
          THREE.MathUtils.lerp(10.2, HALL_CAMERA_POSE.position[1], p),
          THREE.MathUtils.lerp(62, HALL_CAMERA_POSE.position[2], p)
        );
        TEMP_TARGET.set(
          0,
          THREE.MathUtils.lerp(7.6, HALL_CAMERA_POSE.target[1], p),
          THREE.MathUtils.lerp(20, HALL_CAMERA_POSE.target[2], p)
        );
      } else {
        onArrivalComplete();
        return;
      }

      if (act !== lastActRef.current) {
        lastActRef.current = act;
        onArrivalActChange(act);
      }

      camera.position.lerp(TEMP_POS, 0.14);
      camera.lookAt(TEMP_TARGET);
      if (controlsRef.current) {
        controlsRef.current.target.copy(TEMP_TARGET);
      }
      return;
    }

    const controls = controlsRef.current;
    if (!controls) return;

    if (flightActiveRef.current && !userDraggingRef.current) {
      const damping = 3.6;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredPosRef.current.x, damping, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredPosRef.current.y, damping, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredPosRef.current.z, damping, delta);

      controls.target.x = THREE.MathUtils.damp(controls.target.x, desiredTargetRef.current.x, damping + 0.6, delta);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, desiredTargetRef.current.y, damping + 0.6, delta);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, desiredTargetRef.current.z, damping + 0.6, delta);

      const posDist = camera.position.distanceTo(desiredPosRef.current);
      const tgtDist = controls.target.distanceTo(desiredTargetRef.current);
      if (posDist < 0.15 && tgtDist < 0.12) {
        flightActiveRef.current = false;
      }
    } else if (!userDraggingRef.current) {
      // Subtle atmospheric mouse parallax when idle in a chamber
      const px = state.pointer.x * 0.08;
      const py = state.pointer.y * 0.04;
      controls.target.x += (px - (controls.target.x - desiredTargetRef.current.x)) * 0.02;
      controls.target.y += (py - (controls.target.y - desiredTargetRef.current.y)) * 0.02;
    }

    controls.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={!arrivalActive}
      enableDamping
      dampingFactor={0.05}
      enablePan={false}
      minDistance={4.5}
      maxDistance={36}
      minPolarAngle={Math.PI / 7}
      maxPolarAngle={Math.PI / 2 - 0.05}
      rotateSpeed={0.55}
      zoomSpeed={0.75}
      onStart={() => {
        userDraggingRef.current = true;
        flightActiveRef.current = false;
      }}
      onEnd={() => {
        userDraggingRef.current = false;
      }}
    />
  );
};
