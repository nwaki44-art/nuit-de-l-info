import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bookmark,
  BookmarkCheck,
  Compass,
  Eye,
  EyeOff,
  FlaskConical,
  Globe,
  Maximize2,
  Minimize2,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  EXHIBITION_WORLDS,
  ExhibitionWorldSpec,
  MuseumInstallation,
  MuseumLocationId,
} from './museumData';
import { ArrivalAct } from './CinematicCamera';
import { MUSEUM_EXHIBITS } from '../../data/museumArchive';
import { getAllFutureConcepts, FutureExhibitionConcept } from '../../data/futureExhibitions';
import { usePlatform } from '../../context/PlatformContext';
import { soundEngine } from '../../lib/soundEngine';

interface MuseumNavigationProps {
  arrivalActive: boolean;
  arrivalAct: ArrivalAct;
  onSkipArrival: () => void;
  onReplayArrival: () => void;
  currentLocation: MuseumLocationId;
  onSelectLocation: (loc: MuseumLocationId) => void;
  selectedInstallation: MuseumInstallation | null;
  onSelectInstallation: (inst: MuseumInstallation | null) => void;
  planetInspected: boolean;
  onClosePlanetInspect: () => void;
  onOpenLabRoom: (roomId: string) => void;
  onOpenChallenges: () => void;
  onOpenCinematicRoom?: (roomId?: string) => void;
  audioMuted: boolean;
  onToggleAudio: () => void;
}

const ACT_LABELS: Record<ArrivalAct, { code: string; title: string; subtitle: string }> = {
  void: {
    code: 'SCENE A · THE VOID',
    title: 'Approaching the Infinite Sanctuary',
    subtitle: 'Cosmic dust awakens across the obsidian horizon.',
  },
  revelation: {
    code: 'SCENE B · THE REVELATION',
    title: 'NEXORA — YEAR 2046',
    subtitle: 'Monumental glass arches reveal the Museum of Tomorrow.',
  },
  entrance: {
    code: 'SCENE C · THE ENTRANCE',
    title: 'Entering the Central Grand Hall',
    subtitle: 'Crossing the illuminated threshold toward the Planetary Core.',
  },
};

export const MuseumNavigation: React.FC<MuseumNavigationProps> = ({
  arrivalActive,
  arrivalAct,
  onSkipArrival,
  onReplayArrival,
  currentLocation,
  onSelectLocation,
  selectedInstallation,
  onSelectInstallation,
  planetInspected,
  onClosePlanetInspect,
  onOpenLabRoom,
  onOpenChallenges,
  onOpenCinematicRoom,
  audioMuted,
  onToggleAudio,
}) => {
  const { savedDiscoveries, toggleDiscovery } = usePlatform();
  const [hudCollapsed, setHudCollapsed] = useState(false);
  const [lightboxArtwork, setLightboxArtwork] = useState<FutureExhibitionConcept | null>(null);

  const activeWorld: ExhibitionWorldSpec | undefined = EXHIBITION_WORLDS.find(
    (w) => w.id === currentLocation
  );

  const linkedExhibit = selectedInstallation?.exhibitId
    ? MUSEUM_EXHIBITS.find((e) => e.id === selectedInstallation.exhibitId)
    : undefined;

  const matchingConcept = useMemo(() => {
    if (!selectedInstallation) return undefined;
    const all = getAllFutureConcepts();
    if (selectedInstallation.worldId === 'world-ai') {
      if (selectedInstallation.code === 'AI-01') return all.find((c) => c.id === 'ai-assistants');
      if (selectedInstallation.code === 'AI-02') return all.find((c) => c.id === 'ai-human-collab');
      return all.find((c) => c.id === 'ai-education');
    }
    if (selectedInstallation.worldId === 'world-tech') {
      if (selectedInstallation.code === 'TECH-01') return all.find((c) => c.id === 'ai-smart-cities');
      if (selectedInstallation.code === 'TECH-02') return all.find((c) => c.id === 'city-vertical-arcology');
      return all.find((c) => c.id === 'city-floating-ocean');
    }
    if (selectedInstallation.worldId === 'world-human') {
      if (selectedInstallation.code === 'BIO-01') return all.find((c) => c.id === 'med-bionic-anatomy');
      if (selectedInstallation.code === 'BIO-02') return all.find((c) => c.id === 'med-robotic-surgery');
      return all.find((c) => c.id === 'ai-medicine');
    }
    if (selectedInstallation.worldId === 'world-cosmos') {
      if (selectedInstallation.code === 'COS-01') return all.find((c) => c.id === 'space-nebula-telescope');
      return all.find((c) => c.id === 'space-habitat-exoplanet');
    }
    if (selectedInstallation.worldId === 'world-ancient') {
      if (selectedInstallation.code === 'ANC-01') return all.find((c) => c.id === 'trans-hypersonic-space');
      return all.find((c) => c.id === 'trans-maglev-evtol');
    }
    return undefined;
  }, [selectedInstallation]);

  const isSaved = linkedExhibit ? savedDiscoveries.includes(linkedExhibit.id) : false;

  // Arrival Sequence Minimal Cinematic HUD
  if (arrivalActive) {
    const info = ACT_LABELS[arrivalAct];
    return (
      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-end items-center pb-10 px-6">
        <motion.div
          key={arrivalAct}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.35 }}
          className="pointer-events-auto max-w-xl w-full rounded-2xl bg-[#060510]/90 border border-white/15 px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xl"
        >
          <div className="space-y-1 text-left">
            <div className="text-[11px] font-mono tracking-[0.22em] text-cyan-300">{info.code}</div>
            <div className="text-lg font-bold text-white">{info.title}</div>
            <div className="text-xs text-slate-300">{info.subtitle}</div>
          </div>
          <button
            type="button"
            onClick={onSkipArrival}
            className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-mono font-semibold whitespace-nowrap shrink-0 transition-colors"
          >
            Enter Grand Hall
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between pt-20 pb-5 px-4 sm:px-8">
      {/* Top-Left Discreet Spatial Coordinate Indicator */}
      <div className="flex items-start justify-between gap-4">
        <div className="pointer-events-auto rounded-xl bg-[#060510]/90 border border-white/12 px-4 py-2.5 shadow-xl max-w-md">
          <div className="text-[10px] font-mono tracking-[0.22em] uppercase text-cyan-300">
            {activeWorld ? `WORLD ${activeWorld.index} · ${activeWorld.domain}` : 'CENTRAL GRAND HALL · LEVEL 01'}
          </div>
          <div className="text-sm sm:text-base font-bold text-white mt-0.5">
            {activeWorld ? activeWorld.name : 'The Holographic Planetary Core'}
          </div>
          {!hudCollapsed && (
            <div className="text-xs text-slate-400 mt-0.5">
              {activeWorld
                ? activeWorld.tagline
                : 'Drag to orbit · Scroll to zoom · Click any glowing portal or sculpture to explore.'}
            </div>
          )}
        </div>

        {/* Minimal Right-Side Controls (HUD Collapse + Audio + Replay Arrival) */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleAudio}
            aria-label={audioMuted ? 'Enable museum soundscape' : 'Mute museum soundscape'}
            className="px-3 py-2 rounded-xl bg-[#060510]/90 hover:bg-[#100e20] border border-white/12 text-xs font-mono text-slate-200 inline-flex items-center gap-1.5 transition-colors"
          >
            {audioMuted ? <VolumeX size={14} className="text-slate-400" /> : <Volume2 size={14} className="text-cyan-300" />}
            <span className="hidden sm:inline">{audioMuted ? 'Audio Off' : 'Soundscape'}</span>
          </button>

          <button
            type="button"
            onClick={onReplayArrival}
            title="Replay 3-Act Entrance Sequence"
            aria-label="Replay Arrival Sequence"
            className="p-2 rounded-xl bg-[#060510]/90 hover:bg-[#100e20] border border-white/12 text-slate-300 hover:text-white transition-colors"
          >
            <RotateCcw size={14} />
          </button>

          <button
            type="button"
            onClick={() => setHudCollapsed((prev) => !prev)}
            className="px-3 py-2 rounded-xl bg-[#060510]/90 hover:bg-[#100e20] border border-white/12 text-xs font-mono text-slate-200 inline-flex items-center gap-1.5 transition-colors"
          >
            {hudCollapsed ? <Eye size={14} /> : <EyeOff size={14} />}
            <span className="hidden sm:inline">{hudCollapsed ? 'Show Dock' : 'Minimal'}</span>
          </button>
        </div>
      </div>

      {/* Right Floating Exhibition Inspection Plaque (when an Installation or Central Planet is selected) */}
      <AnimatePresence>
        {(selectedInstallation || planetInspected) && (
          <motion.aside
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.24 }}
            className="pointer-events-auto self-end my-auto w-full max-w-sm rounded-2xl bg-[#070612]/95 border border-white/15 p-5 shadow-2xl space-y-4 max-h-[65vh] overflow-y-auto"
          >
            {selectedInstallation ? (
              <>
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/10">
                  <div>
                    <div
                      className="text-[11px] font-mono tracking-wider uppercase"
                      style={{ color: selectedInstallation.accentHex }}
                    >
                      {selectedInstallation.code} · {selectedInstallation.year}
                    </div>
                    <h3 className="text-lg font-extrabold text-white mt-0.5">
                      {selectedInstallation.title}
                    </h3>
                    <p className="text-xs text-slate-400">{selectedInstallation.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectInstallation(null)}
                    aria-label="Close installation details"
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* Visual Concept Artwork Preview Card */}
                {matchingConcept && (
                  <div className="relative rounded-2xl overflow-hidden border border-white/15 aspect-[16/9] shadow-lg group">
                    <img
                      src={matchingConcept.image}
                      alt={matchingConcept.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent flex items-end justify-between p-3">
                      <div className="space-y-0.5 max-w-[75%]">
                        <div className="text-[10px] font-mono text-cyan-300 uppercase truncate">
                          {matchingConcept.horizonYear}
                        </div>
                        <div className="text-xs font-bold text-white truncate drop-shadow">
                          {matchingConcept.title}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setLightboxArtwork(matchingConcept)}
                        className="p-1.5 rounded-lg bg-black/60 hover:bg-black/85 border border-white/20 text-white transition-colors shrink-0"
                        title="View Fullscreen Artwork"
                      >
                        <Maximize2 size={13} />
                      </button>
                    </div>
                  </div>
                )}

                {linkedExhibit ? (
                  <div className="space-y-3 text-xs leading-relaxed text-slate-300">
                    <p>{linkedExhibit.summary}</p>
                    <div className="p-3 rounded-xl bg-[#04030A] border border-white/10 space-y-1">
                      <div className="font-mono text-[10px] text-cyan-300 uppercase">
                        Scientific Mechanism
                      </div>
                      <p className="text-slate-200">{linkedExhibit.scientificBasis}</p>
                    </div>
                    <div className="text-[11px] font-mono text-slate-400">
                      Source: {linkedExhibit.sourceCitation}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Interactive 2046 museum installation calibrated for real-time spatial inspection.
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10">
                  {linkedExhibit && (
                    <button
                      type="button"
                      onClick={() => {
                        toggleDiscovery(linkedExhibit.id);
                        soundEngine.playChime(698.46, 0.14);
                      }}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                        isSaved
                          ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-200'
                          : 'bg-violet-600 hover:bg-violet-500 text-white'
                      }`}
                    >
                      {isSaved ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
                      {isSaved ? 'Saved' : 'Save Discovery'}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onOpenLabRoom(selectedInstallation.roomId)}
                    className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-mono text-xs inline-flex items-center gap-1.5 transition-colors"
                  >
                    <span>Pavilion</span>
                  </button>

                  {onOpenCinematicRoom && (
                    <button
                      type="button"
                      onClick={() => onOpenCinematicRoom(selectedInstallation.roomId)}
                      className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 hover:from-cyan-400 hover:to-violet-500 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 transition-all shadow-md"
                    >
                      <Sparkles size={13} />
                      <span>Enter 2046 Chamber</span>
                    </button>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/10">
                  <div>
                    <div className="text-[11px] font-mono text-cyan-300 uppercase">
                      CENTERPIECE · YEAR 2046
                    </div>
                    <h3 className="text-lg font-extrabold text-white mt-0.5">
                      Planetary Synthesis Core
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={onClosePlanetInspect}
                    aria-label="Close planetary overview"
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
                  >
                    <X size={16} />
                  </button>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Five architectural corridors radiate from this central rotunda into specialized 2046 museum worlds preserving verified human breakthroughs from 1843 to 2046.
                </p>
                <div className="grid grid-cols-1 gap-1.5">
                  {EXHIBITION_WORLDS.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => {
                        onClosePlanetInspect();
                        onSelectLocation(w.id);
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl bg-[#04030A] hover:bg-white/5 border border-white/10 text-xs flex items-center justify-between transition-colors"
                    >
                      <span className="font-semibold text-white">
                        <span className="font-mono mr-2" style={{ color: w.accentHex }}>
                          {w.index}
                        </span>
                        {w.name}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">Enter →</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Bottom Open-World Navigation Dock */}
      {!hudCollapsed && (
        <div className="pointer-events-auto mx-auto max-w-5xl w-full rounded-2xl bg-[#060510]/92 border border-white/12 p-3 shadow-2xl space-y-2.5">
          {/* Active World Installations Sub-Strip */}
          {activeWorld && (
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/10">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-mono text-slate-400 mr-1">Installations:</span>
                {activeWorld.installations.map((inst) => {
                  const focused = selectedInstallation?.id === inst.id;
                  return (
                    <button
                      key={inst.id}
                      type="button"
                      onClick={() => {
                        onSelectInstallation(focused ? null : inst);
                        soundEngine.playChime(659.25, 0.14);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                        focused
                          ? 'bg-cyan-500 text-slate-950 font-bold'
                          : 'bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10'
                      }`}
                    >
                      {inst.code} · {inst.title}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  onSelectInstallation(null);
                  onSelectLocation('central-hall');
                }}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-mono text-white inline-flex items-center gap-1.5"
              >
                <Compass size={13} className="text-cyan-300" /> Return to Grand Hall
              </button>
            </div>
          )}

          {/* Primary World Corridor Selector */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onSelectInstallation(null);
                  onSelectLocation('central-hall');
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-mono inline-flex items-center gap-1.5 transition-colors ${
                  currentLocation === 'central-hall'
                    ? 'bg-violet-600 text-white font-bold'
                    : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10'
                }`}
              >
                <Globe size={13} />
                Grand Hall
              </button>

              {EXHIBITION_WORLDS.map((w) => {
                const active = currentLocation === w.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => {
                      onSelectInstallation(null);
                      onSelectLocation(w.id);
                    }}
                    className={`px-3 py-2 rounded-xl text-xs font-mono transition-colors ${
                      active
                        ? 'text-slate-950 font-bold'
                        : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10'
                    }`}
                    style={active ? { backgroundColor: w.accentHex } : undefined}
                  >
                    <span className="opacity-70 mr-1">{w.index}</span>
                    {w.name.replace(/^The\s+/, '')}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onOpenChallenges}
              className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-mono font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0"
            >
              <Sparkles size={13} /> Nuit de l’Info 2026
            </button>
          </div>
        </div>
      )}

      {/* Lightbox Artwork Fullscreen Viewer */}
      <AnimatePresence>
        {lightboxArtwork && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={lightboxArtwork.title}
            className="fixed inset-0 z-50 bg-[#03030A]/96 flex flex-col items-center justify-center p-4 md:p-8 pointer-events-auto"
            onClick={() => setLightboxArtwork(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 12 }}
              className="relative max-w-5xl w-full bg-[#070512] border border-white/20 rounded-3xl overflow-hidden shadow-2xl flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between p-4 md:p-5 border-b border-white/10 bg-black/40">
                <div className="space-y-0.5">
                  <div className="text-[11px] font-mono text-cyan-300 uppercase tracking-widest">
                    {lightboxArtwork.horizonYear} ARCHIVE · 8K ULTRA-SPECIFICATION
                  </div>
                  <h3 className="text-lg md:text-xl font-black text-white">
                    {lightboxArtwork.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxArtwork(null)}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Main Artwork */}
              <div className="relative aspect-[16/9] w-full bg-black overflow-hidden">
                <img
                  src={lightboxArtwork.image}
                  alt={lightboxArtwork.title}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Bottom Meta & Technical Specs */}
              <div className="p-4 md:p-6 bg-gradient-to-t from-black via-black/80 to-transparent space-y-3">
                <p className="text-sm text-slate-300 leading-relaxed max-w-3xl">
                  {lightboxArtwork.summary}
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 pt-2 border-t border-white/10">
                  {lightboxArtwork.specs.map((spec) => (
                    <div key={spec.label} className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                      <div className="text-[10px] font-mono text-slate-400 uppercase">{spec.label}</div>
                      <div className="text-xs font-bold text-cyan-300 font-mono mt-0.5">{spec.value}</div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

