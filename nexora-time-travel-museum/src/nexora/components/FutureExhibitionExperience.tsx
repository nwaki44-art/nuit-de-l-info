// @ts-nocheck -- imported source; strict-index checks not yet applied
import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Compass,
  Cpu,
  Expand,
  Eye,
  Globe,
  HeartPulse,
  Layers,
  Maximize2,
  Minimize2,
  Navigation,
  Radio,
  Rocket,
  ShieldAlert,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  FUTURE_EXHIBITIONS,
  FutureExhibitionConcept,
  FutureExhibitionRoom,
  VisualHotspot,
} from '../data/futureExhibitions';
import { usePlatform } from '../context/PlatformContext';
import { soundEngine } from '../lib/soundEngine';

interface FutureExhibitionExperienceProps {
  activeRoomId?: string;
  onSelectRoom?: (roomId: string) => void;
  onJumpTo3DWorld?: (worldId: string) => void;
  onOpenCinematicRoom?: (roomId?: string) => void;
}

function resolveExhibitionRoomId(id?: string): string {
  if (!id) return FUTURE_EXHIBITIONS[0].id;
  if (FUTURE_EXHIBITIONS.some((r) => r.id === id)) return id;
  if (id === 'room-biotech') return 'room-medicine';
  if (id === 'room-quantum' || id === 'room-energy') return 'room-cities';
  if (id === 'room-discoveries') return 'room-space';
  if (id === 'room-robotics') return 'room-ai';
  return FUTURE_EXHIBITIONS[0].id;
}

export const FutureExhibitionExperience: React.FC<FutureExhibitionExperienceProps> = ({
  activeRoomId,
  onSelectRoom,
  onJumpTo3DWorld,
  onOpenCinematicRoom,
}) => {
  const { savedDiscoveries, toggleDiscovery } = usePlatform();

  // Selected room state (default to activeRoomId or room-ai)
  const [selectedRoomId, setSelectedRoomId] = useState<string>(() =>
    resolveExhibitionRoomId(activeRoomId)
  );

  // Current active room object
  const currentRoom: FutureExhibitionRoom = useMemo(() => {
    const resolvedId = resolveExhibitionRoomId(activeRoomId || selectedRoomId);
    return FUTURE_EXHIBITIONS.find((r) => r.id === resolvedId) || FUTURE_EXHIBITIONS[0];
  }, [activeRoomId, selectedRoomId]);

  // Selected concept within the active room
  const [selectedConceptId, setSelectedConceptId] = useState<string>(() => currentRoom.concepts[0].id);

  // Synchronize concept when room changes
  const activeConcept: FutureExhibitionConcept = useMemo(() => {
    const found = currentRoom.concepts.find((c) => c.id === selectedConceptId);
    return found || currentRoom.concepts[0];
  }, [currentRoom, selectedConceptId]);

  // Interactive hotspot selection
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);

  // Fullscreen lightbox state for high-res inspection
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Interactive Live Simulation State
  const [simValueA, setSimValueA] = useState(65);
  const [simValueB, setSimValueB] = useState(40);

  const isSaved = savedDiscoveries.includes(activeConcept.id);

  const handleRoomChange = (roomId: string) => {
    setSelectedRoomId(roomId);
    onSelectRoom?.(roomId);
    const room = FUTURE_EXHIBITIONS.find((r) => r.id === roomId);
    if (room && room.concepts.length > 0) {
      setSelectedConceptId(room.concepts[0].id);
      setActiveHotspotId(null);
    }
    soundEngine.playChime(587.33, 0.16);
  };

  const handleConceptChange = (conceptId: string) => {
    setSelectedConceptId(conceptId);
    setActiveHotspotId(null);
    soundEngine.playChime(659.25, 0.14);
  };

  const selectedHotspot: VisualHotspot | undefined = useMemo(() => {
    if (!activeHotspotId) return undefined;
    return activeConcept.hotspots.find((h) => h.id === activeHotspotId);
  }, [activeConcept, activeHotspotId]);

  return (
    <div className="w-full space-y-10" id="future-exhibitions">
      {/* Header & Vision Statement */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-white/10">
        <div className="space-y-3 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-400/25 text-cyan-300 text-xs font-mono uppercase tracking-widest">
            <Sparkles size={13} /> Visual Encyclopedia of Tomorrow · 2046 — 2070+
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Interior Exhibition Pavilions
          </h2>
          <p className="text-slate-300 text-base sm:text-lg font-light leading-relaxed">
            Step directly into the future. Discover photorealistic environments, technological architecture, and peer-reviewed roadmaps across the five transformative frontiers of human civilization.
          </p>
        </div>

        {/* Room Navigation Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {FUTURE_EXHIBITIONS.map((room) => {
            const active = room.id === currentRoom.id;
            return (
              <button
                key={room.id}
                type="button"
                onClick={() => handleRoomChange(room.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-mono transition-all duration-200 flex items-center gap-2 ${
                  active
                    ? 'text-slate-950 font-bold shadow-lg scale-[1.02]'
                    : 'bg-[#0B0B16] hover:bg-white/10 text-slate-300 border border-white/10'
                }`}
                style={active ? { backgroundColor: room.accentColor } : undefined}
              >
                <span className="opacity-70 text-[10px]">[{room.index}]</span>
                <span>{room.title.split('—')[0].trim()}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Exhibition Room Marquee & Concept Sub-Navigation */}
      <div className="rounded-3xl bg-[#070614] border border-white/12 p-6 sm:p-8 space-y-8 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
          <div className="space-y-1">
            <div className="text-xs font-mono tracking-widest uppercase flex items-center gap-2" style={{ color: currentRoom.accentColor }}>
              <span>WING {currentRoom.index}</span>
              <span>·</span>
              <span>{currentRoom.horizonSpan}</span>
            </div>
            <h3 className="text-2xl sm:text-4xl font-extrabold text-white">
              {currentRoom.title}
            </h3>
            <p className="text-sm text-slate-400">{currentRoom.tagline}</p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {onJumpTo3DWorld && currentRoom.linked3DWorldId && (
              <button
                type="button"
                onClick={() => onJumpTo3DWorld(currentRoom.linked3DWorldId!)}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-mono text-white inline-flex items-center gap-2 transition-colors"
              >
                <Navigation size={14} className="text-cyan-300" />
                <span>Fly 3D Corridor</span>
              </button>
            )}
          </div>
        </div>

        {/* Concept Selector Strip */}
        <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-thin">
          {currentRoom.concepts.map((concept) => {
            const active = concept.id === activeConcept.id;
            return (
              <button
                key={concept.id}
                type="button"
                onClick={() => handleConceptChange(concept.id)}
                className={`px-4 py-3 rounded-2xl text-left transition-all shrink-0 border min-w-[200px] sm:min-w-[240px] ${
                  active
                    ? 'bg-[#121026] border-violet-400/70 shadow-lg'
                    : 'bg-[#0B0B16] border-white/10 hover:border-white/25 text-slate-300'
                }`}
              >
                <div className="text-[10px] font-mono uppercase text-slate-400 mb-1">
                  {concept.horizonYear}
                </div>
                <div className={`text-sm font-bold truncate ${active ? 'text-white' : 'text-slate-200'}`}>
                  {concept.title}
                </div>
                <div className="text-[11px] text-slate-400 truncate mt-0.5">
                  {concept.category}
                </div>
              </button>
            );
          })}
        </div>

        {/* ========================================================
            HERO VISUAL SHOWCASE: 90% Visual Impact / 10% Text
            Large photorealistic conceptual illustration with interactive hotspots
           ======================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Visual Presentation Canvas (7 or 8 columns on desktop) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="relative rounded-3xl overflow-hidden border border-white/15 bg-black aspect-[16/9] shadow-2xl group">
              <img
                src={activeConcept.image}
                alt={activeConcept.title}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
              />

              {/* Gradient Vignette Protection */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#04030A]/90 via-transparent to-black/30 pointer-events-none" />

              {/* Top-Right Lightbox Inspection Button */}
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Inspect Fullscreen Artwork"
                className="absolute top-4 right-4 p-2.5 rounded-xl bg-black/60 hover:bg-black/85 border border-white/20 text-white transition-colors backdrop-blur-md"
              >
                <Maximize2 size={16} />
              </button>

              {/* Category & Year Tag Badge */}
              <div className="absolute top-4 left-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-black/70 border border-white/20 text-white text-xs font-mono backdrop-blur-md">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: currentRoom.accentColor }} />
                <span>{activeConcept.category}</span>
                <span className="text-slate-400">·</span>
                <span className="text-cyan-300 font-semibold">{activeConcept.horizonYear}</span>
              </div>

              {/* Interactive Holographic Hotspots floating over the Artwork */}
              {activeConcept.hotspots.map((hs) => {
                const isSelected = activeHotspotId === hs.id;
                return (
                  <button
                    key={hs.id}
                    type="button"
                    onClick={() => setActiveHotspotId(isSelected ? null : hs.id)}
                    aria-label={`Inspect ${hs.title}`}
                    className="absolute -translate-x-1/2 -translate-y-1/2 group/hs focus:outline-none"
                    style={{ left: `${hs.xPct}%`, top: `${hs.yPct}%` }}
                  >
                    <div className="relative flex items-center justify-center">
                      <span
                        className={`absolute w-8 h-8 rounded-full border transition-all duration-300 ${
                          isSelected
                            ? 'scale-125 border-cyan-400 bg-cyan-400/20'
                            : 'border-white/50 bg-black/40 group-hover/hs:scale-110 group-hover/hs:border-white'
                        }`}
                      />
                      <span
                        className="w-3 h-3 rounded-full shadow-md"
                        style={{ backgroundColor: currentRoom.accentColor }}
                      />
                    </div>
                  </button>
                );
              })}

              {/* Floating Hotspot Readout Overlay (when a hotspot is clicked) */}
              <AnimatePresence>
                {selectedHotspot && (
                  <motion.div
                    initial={{ opacity: 0, y: 12, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    transition={{ duration: 0.2 }}
                    className="absolute bottom-5 left-5 right-5 sm:right-auto sm:max-w-md p-4 rounded-2xl bg-[#090818]/95 border border-cyan-400/40 shadow-2xl backdrop-blur-md space-y-1.5 z-10"
                  >
                    <div className="flex items-center justify-between text-xs font-mono text-cyan-300">
                      <span>TELEMETRY HOTSPOT</span>
                      {selectedHotspot.metric && (
                        <span className="px-2 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 font-bold">
                          {selectedHotspot.metric}
                        </span>
                      )}
                    </div>
                    <div className="text-sm font-bold text-white">{selectedHotspot.title}</div>
                    <p className="text-xs text-slate-300 leading-relaxed">{selectedHotspot.detail}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Bottom Visual Highlights Rail */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-slate-400 px-2">
              <div className="flex items-center gap-2">
                <span className="text-slate-300">Click any hotspot</span>
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                <span>8K Cinematic Concept Artwork</span>
              </div>
              <div className="text-violet-300 font-semibold">{activeConcept.tagline}</div>
            </div>
          </div>

          {/* Right Concept Intelligence Dossier & Live Interactive Simulation (4 columns) */}
          <div className="lg:col-span-4 space-y-5">
            {/* Concept Summary & Save Affordance */}
            <div className="p-6 rounded-2xl bg-[#0B0B16] border border-white/12 space-y-4">
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/10">
                <div>
                  <h4 className="text-xl font-extrabold text-white">{activeConcept.title}</h4>
                  <div className="text-xs font-mono text-cyan-300 mt-0.5">{activeConcept.category}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    toggleDiscovery(activeConcept.id);
                    soundEngine.playChime(698.46, 0.15);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shrink-0 ${
                    isSaved
                      ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-200'
                      : 'bg-violet-600 hover:bg-violet-500 text-white'
                  }`}
                >
                  {isSaved ? <BookmarkCheck size={13} /> : <Bookmark size={13} />}
                  <span>{isSaved ? 'Saved' : 'Save'}</span>
                </button>
              </div>

              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-light">
                {activeConcept.summary}
              </p>

              {/* Technical Specifications Grid */}
              <div className="grid grid-cols-2 gap-2.5 pt-2">
                {activeConcept.specs.map((spec) => (
                  <div key={spec.label} className="p-2.5 rounded-xl bg-[#05050A] border border-white/10">
                    <div className="text-[10px] font-mono text-slate-400 uppercase truncate">
                      {spec.label}
                    </div>
                    <div className={`text-xs font-bold tabular-nums mt-0.5 ${spec.accent ? 'text-cyan-300' : 'text-white'}`}>
                      {spec.value}
                    </div>
                  </div>
                ))}
              </div>

              {/* Scientific Context Disclosure */}
              <div className="p-3.5 rounded-xl bg-[#05050A] border border-white/10 space-y-1">
                <div className="text-[11px] font-mono text-violet-300 flex items-center gap-1.5">
                  <Compass size={13} /> Scientific Grounding &amp; Roadmap
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  {activeConcept.scientificContext}
                </p>
              </div>
            </div>

            {/* Interactive Domain Live Simulation Tool */}
            <div className="p-6 rounded-2xl bg-[#0B0B16] border border-cyan-500/25 space-y-4">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-white font-bold flex items-center gap-1.5">
                  <Activity size={14} className="text-cyan-300" />
                  Live System Probe
                </span>
                <span className="text-slate-400">Real-Time Calculus</span>
              </div>

              {activeConcept.simulationType === 'neural-flow' && (
                <div className="space-y-3 text-xs font-mono">
                  <label className="block space-y-1">
                    <div className="flex justify-between text-slate-300">
                      <span>Cognitive Attention Temperature</span>
                      <span className="text-cyan-300">{(simValueA / 50).toFixed(2)} T</span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={100}
                      value={simValueA}
                      onChange={(e) => setSimValueA(Number(e.target.value))}
                      className="w-full accent-cyan-400"
                    />
                  </label>
                  <div className="p-3 rounded-xl bg-[#05050A] border border-white/10 flex justify-between items-center">
                    <span className="text-slate-400">Semantic Entropy</span>
                    <span className="text-emerald-300 font-bold">
                      {((simValueA * 0.42) / (simValueB * 0.05 + 1)).toFixed(2)} bits/token
                    </span>
                  </div>
                </div>
              )}

              {activeConcept.simulationType === 'smart-grid' && (
                <div className="space-y-3 text-xs font-mono">
                  <label className="block space-y-1">
                    <div className="flex justify-between text-slate-300">
                      <span>Fusion Microgrid Inflow</span>
                      <span className="text-cyan-300">{simValueA * 12} MW</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={100}
                      value={simValueA}
                      onChange={(e) => setSimValueA(Number(e.target.value))}
                      className="w-full accent-cyan-400"
                    />
                  </label>
                  <div className="p-3 rounded-xl bg-[#05050A] border border-white/10 flex justify-between items-center">
                    <span className="text-slate-400">Urban Reserve Margin</span>
                    <span className="text-emerald-300 font-bold">
                      +{Math.round((simValueA * 1.8) - 40)}% Baseload
                    </span>
                  </div>
                </div>
              )}

              {activeConcept.simulationType === 'aerodynamics' && (
                <div className="space-y-3 text-xs font-mono">
                  <label className="block space-y-1">
                    <div className="flex justify-between text-slate-300">
                      <span>Stratospheric Mach Target</span>
                      <span className="text-cyan-300">Mach {(simValueA / 10).toFixed(1)}</span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={95}
                      value={simValueA}
                      onChange={(e) => setSimValueA(Number(e.target.value))}
                      className="w-full accent-cyan-400"
                    />
                  </label>
                  <div className="p-3 rounded-xl bg-[#05050A] border border-white/10 flex justify-between items-center">
                    <span className="text-slate-400">Ground Distance Coverage</span>
                    <span className="text-cyan-300 font-bold">
                      {Math.round((simValueA / 10) * 1225)} km/h
                    </span>
                  </div>
                </div>
              )}

              {activeConcept.simulationType === 'bionic-diagnostics' && (
                <div className="space-y-3 text-xs font-mono">
                  <label className="block space-y-1">
                    <div className="flex justify-between text-slate-300">
                      <span>Neural Peripheral Calibration</span>
                      <span className="text-cyan-300">{simValueA}% Sync</span>
                    </div>
                    <input
                      type="range"
                      min={30}
                      max={100}
                      value={simValueA}
                      onChange={(e) => setSimValueA(Number(e.target.value))}
                      className="w-full accent-cyan-400"
                    />
                  </label>
                  <div className="p-3 rounded-xl bg-[#05050A] border border-white/10 flex justify-between items-center">
                    <span className="text-slate-400">Effector Response Latency</span>
                    <span className="text-emerald-300 font-bold">
                      {(2.8 - (simValueA / 100) * 1.6).toFixed(2)} ms
                    </span>
                  </div>
                </div>
              )}

              {activeConcept.simulationType === 'orbital-physics' && (
                <div className="space-y-3 text-xs font-mono">
                  <label className="block space-y-1">
                    <div className="flex justify-between text-slate-300">
                      <span>Habitat Rim Velocity</span>
                      <span className="text-cyan-300">{simValueA} m/s</span>
                    </div>
                    <input
                      type="range"
                      min={30}
                      max={90}
                      value={simValueA}
                      onChange={(e) => setSimValueA(Number(e.target.value))}
                      className="w-full accent-cyan-400"
                    />
                  </label>
                  <div className="p-3 rounded-xl bg-[#05050A] border border-white/10 flex justify-between items-center">
                    <span className="text-slate-400">Artificial Gravity (a = v²/r)</span>
                    <span className="text-emerald-300 font-bold">
                      {((simValueA * simValueA) / 2400 / 9.81).toFixed(2)} G
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Jump to 3D Museum Corridor */}
            {onJumpTo3DWorld && currentRoom.linked3DWorldId && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playChime(659.25, 0.16);
                  onJumpTo3DWorld(currentRoom.linked3DWorldId!);
                }}
                className="w-full py-3 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-mono text-xs font-semibold inline-flex items-center justify-between gap-3 transition-all"
              >
                <div className="flex items-center gap-2">
                  <Navigation size={14} className="text-cyan-300" />
                  <span>Inspect Corridor in Grand Hall</span>
                </div>
                <ArrowRight size={14} className="text-slate-400" />
              </button>
            )}

            {/* Launch 2046 Full-Screen Cinematic World */}
            {onOpenCinematicRoom && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playWarpEntrance();
                  onOpenCinematicRoom(currentRoom.id);
                }}
                className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-cyan-500 via-sky-400 to-violet-600 hover:from-cyan-400 hover:to-violet-500 text-slate-950 font-mono text-xs font-black inline-flex items-center justify-between gap-3 transition-all shadow-xl hover:shadow-cyan-400/30 group"
              >
                <div className="flex items-center gap-2">
                  <Sparkles size={16} className="text-slate-950 group-hover:scale-125 transition-transform" />
                  <span>Enter 2046 Immersive World</span>
                </div>
                <Maximize2 size={15} className="text-slate-950" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Lightbox Modal for High-Resolution Visual Inspection */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 bg-black/95 flex flex-col justify-between p-6 sm:p-10 cursor-zoom-out"
          >
            <div className="flex items-center justify-between text-white z-10">
              <div className="space-y-1">
                <div className="text-xs font-mono text-cyan-300">{activeConcept.category} · {activeConcept.horizonYear}</div>
                <div className="text-xl font-bold">{activeConcept.title}</div>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <Minimize2 size={20} />
              </button>
            </div>

            <div className="relative flex-1 flex items-center justify-center my-4 overflow-hidden">
              <img
                src={activeConcept.image}
                alt={activeConcept.title}
                className="max-h-[82vh] max-w-[95vw] object-contain rounded-2xl shadow-2xl"
              />
            </div>

            <div className="text-center text-xs font-mono text-slate-400">
              Click anywhere to close inspection · 8K Resolution Photorealistic Render
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
