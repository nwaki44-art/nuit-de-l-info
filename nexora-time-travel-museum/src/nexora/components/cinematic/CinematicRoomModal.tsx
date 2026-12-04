// @ts-nocheck -- imported source; strict-index checks not yet applied
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  ChevronDown,
  ChevronUp,
  Eye,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  CINEMATIC_ROOMS,
  CinematicHotspotObject,
  CinematicRoomKey,
  getCinematicRoomById,
  normalizeRoomId,
} from '../../data/cinematicRoomsData';
import { CinematicRoom3DScene } from './CinematicRoom3DScene';
import { TechnologyBreakdownModal } from './TechnologyBreakdownModal';
import { usePlatform } from '../../context/PlatformContext';
import { soundEngine } from '../../lib/soundEngine';

interface CinematicRoomModalProps {
  initialRoomId: string;
  isOpen: boolean;
  onClose: () => void;
  onRoomChange?: (roomId: CinematicRoomKey) => void;
  onJumpTo3DWorld?: (worldId: string) => void;
}

export const CinematicRoomModal: React.FC<CinematicRoomModalProps> = ({
  initialRoomId,
  isOpen,
  onClose,
  onRoomChange,
}) => {
  const { savedDiscoveries, toggleDiscovery, updateSessionCoordinates } = usePlatform();

  const [currentRoomKey, setCurrentRoomKey] = useState<CinematicRoomKey>(() =>
    normalizeRoomId(initialRoomId)
  );
  const [selectedObject, setSelectedObject] = useState<CinematicHotspotObject | null>(null);
  const [cameraMode, setCameraMode] = useState<'cinematic' | 'orbit' | 'inspect'>('cinematic');
  const [hudCollapsed, setHudCollapsed] = useState(false);
  const [warpActive, setWarpActive] = useState(false);
  const [visualArchiveOpen, setVisualArchiveOpen] = useState(false);
  const [audioMuted, setAudioMuted] = useState(() => soundEngine.isMuted());
  const [secretToast, setSecretToast] = useState<{ active: boolean; title: string; cert: string } | null>(
    null
  );

  // Sync initialRoomId when opened
  useEffect(() => {
    if (isOpen) {
      const normalized = normalizeRoomId(initialRoomId);
      setCurrentRoomKey(normalized);
      setSelectedObject(null);
      setVisualArchiveOpen(false);
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reducedMotion) {
        setWarpActive(true);
        soundEngine.playWarpEntrance();
        const timer = window.setTimeout(() => setWarpActive(false), 850);
        return () => clearTimeout(timer);
      }
    }
  }, [isOpen, initialRoomId]);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        if (selectedObject) {
          setSelectedObject(null);
        } else {
          onClose();
        }
      } else if (e.key === 'h' || e.key === 'H') {
        setHudCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedObject, onClose]);

  const activeRoom = useMemo(() => getCinematicRoomById(currentRoomKey), [currentRoomKey]);

  // Switch to another room with warp transition
  const handleSwitchRoom = useCallback((roomKey: CinematicRoomKey) => {
    if (roomKey === currentRoomKey) return;
    setSelectedObject(null);
    setWarpActive(true);
    soundEngine.playWarpEntrance();
    setCurrentRoomKey(roomKey);
    updateSessionCoordinates({ lastRoomId: roomKey });
    onRoomChange?.(roomKey);
    window.setTimeout(() => setWarpActive(false), 800);
  }, [currentRoomKey, updateSessionCoordinates, onRoomChange]);

  // Trigger secret discovery for this room
  const handleTriggerSecretDiscovery = useCallback(() => {
    const disc = activeRoom.secretDiscovery;
    soundEngine.playDiscoveryUnlock();
    toggleDiscovery(disc.id);
    setSecretToast({
      active: true,
      title: disc.title,
      cert: disc.certificateName,
    });
    window.setTimeout(() => {
      setSecretToast(null);
    }, 4500);
  }, [activeRoom, toggleDiscovery]);

  const isSecretUnlocked = savedDiscoveries.includes(activeRoom.secretDiscovery.id);

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
      aria-label={`2046 Chamber: ${activeRoom.title}`}
      className="fixed inset-0 z-50 bg-[#04030a] text-white flex flex-col overflow-hidden select-none"
    >
      {/* Cinematic Warp Entrance Overlay */}
      <AnimatePresence>
        {warpActive && (
          <motion.div
            initial={{ opacity: 1, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 z-40 bg-black flex flex-col items-center justify-center p-6 text-center pointer-events-none overflow-hidden"
          >
            <img
              src={activeRoom.heroImage}
              alt=""
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-25 scale-105"
            />
            <div className="relative flex flex-col items-center space-y-4">
              <motion.div
                initial={{ scale: 0.6, opacity: 0.9 }}
                animate={{ scale: 1.25, opacity: 0.25 }}
                transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                className="w-20 h-20 rounded-full border-2"
                style={{ borderColor: activeRoom.accentColor }}
              />
              <div className="space-y-1">
                <div className="text-xs font-mono tracking-[0.28em] uppercase text-cyan-300">
                  ENTERING 2046 CHAMBER · {activeRoom.index}
                </div>
                <h2 className="text-2xl sm:text-4xl font-black text-white">{activeRoom.title}</h2>
                <p className="text-xs font-mono text-slate-300">{activeRoom.subtitle}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3D WebGL Scene (100% of Viewport) */}
      <div className="absolute inset-0 z-10">
        <CinematicRoom3DScene
          room={activeRoom}
          selectedObject={selectedObject}
          onSelectObject={setSelectedObject}
          cameraMode={cameraMode}
          secretDiscoveryUnlocked={isSecretUnlocked}
          onTriggerSecretDiscovery={handleTriggerSecretDiscovery}
        />
      </div>

      {/* Minimal Top Bar Navigation HUD */}
      <header className="relative z-20 flex items-center justify-between p-4 md:p-6 bg-gradient-to-b from-[#05040e]/95 via-[#05040e]/60 to-transparent pointer-events-none">
        {/* Left: Room Title & Provenance (DOM text) */}
        <div className="pointer-events-auto space-y-0.5">
          <div className="flex items-center gap-2 text-[11px] font-mono text-cyan-300">
            <span>CHAMBER {activeRoom.index}</span>
            <span className="text-white/30">·</span>
            <span>{activeRoom.domain}</span>
            <span className="text-white/30">·</span>
            <span className="text-violet-300">{activeRoom.horizonYear}</span>
          </div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-black tracking-tight text-white drop-shadow-lg">
            {activeRoom.title}
          </h1>
          <p className="text-xs text-slate-300 max-w-xl hidden sm:block drop-shadow">
            {activeRoom.curatorBrief}
          </p>
        </div>

        {/* Right: Sound, Visual Concept, Secret Discovery, and Exit Controls */}
        <div className="pointer-events-auto flex items-center gap-2.5">
          {/* 8K Visual Concept Archive Toggle */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playModeSwitch();
              setVisualArchiveOpen(true);
            }}
            className="px-3.5 py-2 rounded-xl bg-[#0b0a1a]/92 hover:bg-[#14122b] border border-white/20 text-slate-200 hover:text-white text-xs font-mono font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            title="Inspect 8K Chamber Visual Concept"
          >
            <Eye size={14} className="text-cyan-300" />
            <span className="hidden lg:inline">Visual Concept</span>
          </button>

          {/* Secret Discovery Trigger */}
          <button
            type="button"
            onClick={handleTriggerSecretDiscovery}
            className={`px-3.5 py-2 rounded-xl text-xs font-mono font-semibold inline-flex items-center gap-1.5 transition-colors shadow-md whitespace-nowrap shrink-0 ${
              isSecretUnlocked
                ? 'bg-emerald-950/90 border border-emerald-500/50 text-emerald-200'
                : 'bg-[#1a1426]/95 hover:bg-[#241b36] border border-amber-400/50 text-amber-200'
            }`}
            title={activeRoom.secretDiscovery.interactiveAction}
          >
            <Sparkles size={14} className={isSecretUnlocked ? 'text-emerald-300' : 'text-amber-300'} />
            <span className="hidden md:inline">
              {isSecretUnlocked ? 'Secret Unlocked' : activeRoom.secretDiscovery.interactiveAction}
            </span>
          </button>

          {/* Sound Toggle */}
          <button
            type="button"
            onClick={() => {
              const muted = soundEngine.toggleMute();
              setAudioMuted(muted);
            }}
            className="p-2.5 rounded-xl bg-[#0b0a1a]/92 hover:bg-[#14122b] border border-white/20 text-slate-300 hover:text-white transition-colors"
            title={audioMuted ? 'Unmute Audio' : 'Mute Audio'}
          >
            {audioMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>

          {/* Exit Room Button */}
          <button
            type="button"
            onClick={() => {
              soundEngine.playModeSwitch();
              onClose();
            }}
            className="px-4 py-2 rounded-xl bg-[#131226]/95 hover:bg-[#1e1c3a] border border-white/25 text-white text-xs font-mono font-bold inline-flex items-center gap-1.5 transition-colors shadow-lg whitespace-nowrap shrink-0"
          >
            <span>Exit Chamber (ESC)</span>
            <X size={14} />
          </button>
        </div>
      </header>

      {/* Secret Discovery Celebration Toast */}
      <AnimatePresence>
        {secretToast?.active && (
          <motion.div
            initial={{ opacity: 0, y: -24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.95 }}
            className="absolute top-20 left-1/2 -translate-x-1/2 z-30 max-w-md w-[92%] p-4 rounded-2xl bg-[#0b091e]/98 border border-amber-400/60 shadow-2xl flex items-center gap-3.5"
          >
            <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-300 shrink-0">
              <Award size={22} />
            </div>
            <div className="space-y-0.5">
              <div className="text-[10px] font-mono text-amber-300 uppercase tracking-widest">
                ARCHIVAL CERTIFICATE UNLOCKED
              </div>
              <div className="text-sm font-extrabold text-white">{secretToast.cert}</div>
              <div className="text-xs text-slate-300">{secretToast.title} saved to Explorer Passport.</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Center Spacer to keep 3D Scene Viewport completely unobstructed */}
      <div className="flex-1 pointer-events-none" />

      {/* Bottom Collapsible Control Dock (Per Three.js & Frontend Design Directives) */}
      <footer className="relative z-20 flex flex-col items-center pointer-events-none pb-4 px-4">
        {/* Toggle Collapse/Expand Button */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playModeSwitch();
            setHudCollapsed((prev) => !prev);
          }}
          className="pointer-events-auto mb-2 px-3.5 py-1.5 rounded-full bg-[#090818]/94 hover:bg-[#13112b] border border-white/20 text-[11px] font-mono text-slate-300 hover:text-white transition-colors inline-flex items-center gap-1.5 shadow-lg"
        >
          {hudCollapsed ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          <span>{hudCollapsed ? 'Show Exhibition Dock (H)' : 'Hide Dock (H)'}</span>
        </button>

        {/* Collapsible Dock Body */}
        <AnimatePresence>
          {!hudCollapsed && (
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ duration: 0.2 }}
              className="pointer-events-auto max-w-5xl w-full rounded-2xl bg-[#080718]/95 border border-white/15 p-3.5 shadow-2xl space-y-3"
            >
              {/* Row 1: Interactive Technology Objects inside this Room */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-slate-400">Interactive Systems:</span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {activeRoom.objects.map((obj) => {
                      const isFocused = selectedObject?.id === obj.id;
                      return (
                        <button
                          key={obj.id}
                          type="button"
                          onClick={() => {
                            soundEngine.playObjectSelect();
                            setSelectedObject(isFocused ? null : obj);
                          }}
                          className={`px-3 py-1.5 rounded-xl text-xs font-mono transition-colors ${
                            isFocused
                              ? 'bg-cyan-500 text-slate-950 font-bold'
                              : 'bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10'
                          }`}
                        >
                          {obj.code} · {obj.title}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Camera Mode Segmented Controls */}
                <div className="flex items-center gap-1 p-1 rounded-xl bg-black/50 border border-white/10 text-xs font-mono">
                  <button
                    type="button"
                    onClick={() => {
                      setCameraMode('cinematic');
                      setSelectedObject(null);
                      soundEngine.playModeSwitch();
                    }}
                    className={`px-2.5 py-1 rounded-lg transition-colors ${
                      cameraMode === 'cinematic' && !selectedObject
                        ? 'bg-violet-600 text-white font-bold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Cinematic Orbit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCameraMode('orbit');
                      setSelectedObject(null);
                      soundEngine.playModeSwitch();
                    }}
                    className={`px-2.5 py-1 rounded-lg transition-colors ${
                      cameraMode === 'orbit' && !selectedObject
                        ? 'bg-violet-600 text-white font-bold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Free Drag
                  </button>
                </div>
              </div>

              {/* Row 2: 6 Futuristic World Switcher Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 overflow-x-auto sm:flex-wrap w-full lg:w-auto pb-1 sm:pb-0">
                  <span className="text-xs font-mono text-slate-400 mr-1 shrink-0">Chambers:</span>
                  {CINEMATIC_ROOMS.map((r) => {
                    const isActive = r.id === currentRoomKey;
                    return (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => handleSwitchRoom(r.id)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-mono transition-all whitespace-nowrap shrink-0 ${
                          isActive
                            ? 'text-slate-950 font-bold shadow-lg'
                            : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10'
                        }`}
                        style={isActive ? { backgroundColor: r.accentColor } : undefined}
                      >
                        <span className="opacity-70 mr-1">{r.index}</span>
                        {r.title}
                      </button>
                    );
                  })}
                </div>

                <div className="text-[11px] font-mono text-slate-400 hidden lg:block">
                  Click any object in 3D scene to inspect mechanics
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </footer>

      {/* Technology Explanation Modal Overlay */}
      <AnimatePresence>
        {selectedObject && (
          <TechnologyBreakdownModal
            object={selectedObject}
            room={activeRoom}
            onClose={() => setSelectedObject(null)}
          />
        )}
      </AnimatePresence>

      {/* 8K Visual Concept Dual Artwork Lightbox Overlay */}
      <AnimatePresence>
        {visualArchiveOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setVisualArchiveOpen(false)}
            className="fixed inset-0 z-50 bg-black/92 flex items-center justify-center p-4 sm:p-8 pointer-events-auto"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-5xl w-full bg-[#080716] border border-white/20 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            >
              <div className="flex items-center justify-between p-5 border-b border-white/10">
                <div>
                  <div className="text-[11px] font-mono text-cyan-300 uppercase">
                    CHAMBER {activeRoom.index} · VISUAL ARCHITECTURE ARCHIVE
                  </div>
                  <h3 className="text-xl font-black text-white">{activeRoom.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setVisualArchiveOpen(false)}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-5 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="rounded-2xl overflow-hidden border border-white/15 bg-black">
                  <img
                    src={activeRoom.heroImage}
                    alt={`${activeRoom.title} Primary Visualization`}
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[16/9] object-cover"
                  />
                  <div className="p-3 text-xs font-mono text-slate-300">
                    Primary 2046 Environmental Concept
                  </div>
                </div>
                <div className="rounded-2xl overflow-hidden border border-white/15 bg-black">
                  <img
                    src={activeRoom.secondaryImage}
                    alt={`${activeRoom.title} Secondary Visualization`}
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[16/9] object-cover"
                  />
                  <div className="p-3 text-xs font-mono text-slate-300">
                    Applied Systems &amp; Field Deployment
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
