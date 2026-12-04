// @ts-nocheck -- imported source; strict-index checks not yet applied
import React, { Component, ErrorInfo, ReactNode, useCallback, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import {
  EXHIBITION_WORLDS,
  getWorldById,
  MuseumInstallation,
  MuseumLocationId,
} from './museum/museumData';
import { detectSoftwareRenderer, MuseumEnvironment } from './museum/MuseumEnvironment';
import { CosmicParticles } from './museum/CosmicParticles';
import { GrandEntrance } from './museum/GrandEntrance';
import { GrandHall } from './museum/GrandHall';
import { ExhibitionWorld } from './museum/ExhibitionWorld';
import { ArrivalAct, CinematicCamera } from './museum/CinematicCamera';
import { TransitionSystem } from './museum/TransitionSystem';
import { MuseumNavigation } from './museum/MuseumNavigation';
import { soundEngine } from '../lib/soundEngine';

export type MuseumRoomId = MuseumLocationId;

interface Museum3DExperienceProps {
  currentRoom: MuseumLocationId;
  onSelectRoom: (roomId: MuseumLocationId) => void;
  onOpenLabRoom: (roomId: string) => void;
  onOpenChallenges: () => void;
  onOpenCinematicRoom?: (roomId?: string) => void;
  anomalySurge?: boolean;
  audioMuted: boolean;
  onToggleAudio: () => void;
}

class WebGLErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('NEXORA 3D Museum boundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export const Museum3DExperience: React.FC<Museum3DExperienceProps> = ({
  currentRoom,
  onSelectRoom,
  onOpenLabRoom,
  onOpenChallenges,
  onOpenCinematicRoom,
  anomalySurge = false,
  audioMuted,
  onToggleAudio,
}) => {
  const [arrivalActive, setArrivalActive] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });
  const [arrivalAct, setArrivalAct] = useState<ArrivalAct>('void');
  const [selectedInstallation, setSelectedInstallation] = useState<MuseumInstallation | null>(null);
  const [planetInspected, setPlanetInspected] = useState(false);
  const [contextLost, setContextLost] = useState(false);
  const [isSoftwareGl, setIsSoftwareGl] = useState(false);
  const [transitionState, setTransitionState] = useState<{
    active: boolean;
    label: string;
    accentHex: string;
  }>({ active: false, label: '', accentHex: '#38BDF8' });

  const canvasCleanupRef = useRefCleanup();

  const navigateLocation = useCallback(
    (nextLoc: MuseumLocationId) => {
      if (arrivalActive) {
        setArrivalActive(false);
      }
      setPlanetInspected(false);
      setSelectedInstallation(null);

      const world = getWorldById(nextLoc);
      const label = world ? `WORLD ${world.index} · ${world.name.toUpperCase()}` : 'CENTRAL GRAND HALL';
      const accentHex = world ? world.accentHex : '#8B5CF6';

      setTransitionState({ active: true, label, accentHex });
      window.setTimeout(() => {
        setTransitionState((prev) => ({ ...prev, active: false }));
      }, 520);

      onSelectRoom(nextLoc);
      soundEngine.playChime(world ? 587.33 : 440, 0.16);
    },
    [arrivalActive, onSelectRoom]
  );

  const handleSelectInstallation = useCallback(
    (inst: MuseumInstallation | null) => {
      setPlanetInspected(false);
      if (inst && inst.worldId !== currentRoom) {
        onSelectRoom(inst.worldId);
      }
      setSelectedInstallation(inst);
      if (inst) {
        soundEngine.playChime(698.46, 0.14);
      }
    },
    [currentRoom, onSelectRoom]
  );

  useEffect(() => {
    return () => {
      canvasCleanupRef.current?.();
    };
  }, [canvasCleanupRef]);

  const fallbackBackdrop = (
    <div className="absolute inset-0 bg-gradient-to-b from-[#070615] via-[#04030A] to-[#080614] flex flex-col items-center justify-center p-8 text-center">
      <div className="max-w-lg space-y-3">
        <div className="text-xs font-mono tracking-[0.26em] text-cyan-300 uppercase">
          NEXORA ARCHIVAL SANCTUARY · 2046
        </div>
        <h2 className="text-3xl font-extrabold text-white">Museum Spatial Viewport</h2>
        <p className="text-sm text-slate-300">
          3D hardware rendering paused or unavailable in this browser session. Use the navigation controls below to explore all five exhibition wings, Time Machine archives, and Nuit de l’Info 2026 challenges.
        </p>
      </div>
    </div>
  );

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#03030A]">
      {contextLost ? (
        fallbackBackdrop
      ) : (
        <WebGLErrorBoundary fallback={fallbackBackdrop}>
          <Canvas
            shadows={!isSoftwareGl}
            dpr={isSoftwareGl ? [1, 1.15] : [1, 1.75]}
            camera={{ position: [0, 12.5, 108], fov: 50, near: 0.25, far: 320 }}
            gl={{
              antialias: true,
              powerPreference: 'high-performance',
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.05,
            }}
            onCreated={({ gl }) => {
              setIsSoftwareGl(detectSoftwareRenderer(gl));
              const dom = gl.domElement;
              const onLost = (e: Event) => {
                e.preventDefault();
                setContextLost(true);
              };
              const onRestored = () => {
                setContextLost(false);
              };
              dom.addEventListener('webglcontextlost', onLost);
              dom.addEventListener('webglcontextrestored', onRestored);
              canvasCleanupRef.current = () => {
                dom.removeEventListener('webglcontextlost', onLost);
                dom.removeEventListener('webglcontextrestored', onRestored);
              };
            }}
          >
            <MuseumEnvironment anomalySurge={anomalySurge} />
            <CosmicParticles count={isSoftwareGl ? 650 : 1200} anomalySurge={anomalySurge} />

            {/* Grand Entrance & Approach Bridge */}
            <GrandEntrance onEnterHall={() => navigateLocation('central-hall')} />

            {/* Central Multi-Level Grand Hall, Planet & 5 Corridors */}
            <GrandHall
              currentLocation={currentRoom}
              isSoftwareGl={isSoftwareGl}
              anomalySurge={anomalySurge}
              onEnterWorld={(worldId) => navigateLocation(worldId)}
              onSelectPlanet={() => {
                setSelectedInstallation(null);
                setPlanetInspected((prev) => !prev);
                soundEngine.playChime(523.25, 0.16);
              }}
            />

            {/* Five Independent 3D Exhibition Worlds at Corridor Termini */}
            {EXHIBITION_WORLDS.map((world) => (
              <ExhibitionWorld
                key={world.id}
                world={world}
                selectedInstallationId={selectedInstallation?.id || null}
                onSelectInstallation={handleSelectInstallation}
                onReturnToHall={() => navigateLocation('central-hall')}
              />
            ))}

            {/* Cinematic Camera & Arrival Choreography */}
            <CinematicCamera
              arrivalActive={arrivalActive}
              onArrivalActChange={setArrivalAct}
              onArrivalComplete={() => {
                setArrivalActive(false);
                onSelectRoom('central-hall');
              }}
              currentLocation={currentRoom}
              selectedInstallation={selectedInstallation}
            />
          </Canvas>
        </WebGLErrorBoundary>
      )}

      {/* Optical Corridor Transition System */}
      <TransitionSystem
        active={transitionState.active}
        label={transitionState.label}
        accentHex={transitionState.accentHex}
      />

      {/* Minimal HUD & Inspection Drawer */}
      <MuseumNavigation
        arrivalActive={arrivalActive}
        arrivalAct={arrivalAct}
        onSkipArrival={() => {
          setArrivalActive(false);
          onSelectRoom('central-hall');
        }}
        onReplayArrival={() => {
          setSelectedInstallation(null);
          setPlanetInspected(false);
          setArrivalAct('void');
          setArrivalActive(true);
          onSelectRoom('arrival');
        }}
        currentLocation={currentRoom}
        onSelectLocation={navigateLocation}
        selectedInstallation={selectedInstallation}
        onSelectInstallation={handleSelectInstallation}
        planetInspected={planetInspected}
        onClosePlanetInspect={() => setPlanetInspected(false)}
        onOpenLabRoom={onOpenLabRoom}
        onOpenChallenges={onOpenChallenges}
        onOpenCinematicRoom={onOpenCinematicRoom}
        audioMuted={audioMuted}
        onToggleAudio={onToggleAudio}
      />
    </div>
  );
};

function useRefCleanup() {
  return React.useRef<(() => void) | null>(null);
}
