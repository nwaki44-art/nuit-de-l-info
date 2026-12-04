// @ts-nocheck -- imported source; strict-index checks not yet applied
import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Bookmark,
  BookmarkCheck,
  Clock,
  Compass,
  FileText,
  Sparkles,
} from 'lucide-react';
import { EraKey, MUSEUM_EXHIBITS, MuseumExhibit } from '../data/museumArchive';
import { usePlatform } from '../context/PlatformContext';
import { soundEngine } from '../lib/soundEngine';

interface TimeMachineSectionProps {
  activeEra: EraKey;
  onSelectEra: (era: EraKey) => void;
  onJumpToRoom?: (roomId: string) => void;
}

const ERA_META: Record<
  EraKey,
  {
    label: string;
    span: string;
    subtitle: string;
    accent: string;
    cameraNote: string;
  }
> = {
  past: {
    label: 'Past Discoveries',
    span: '1843 – 1969',
    subtitle: 'Foundational algorithms, atomic physics, macromolecular diffraction, and fault-tolerant flight software.',
    accent: '#A78BFA',
    cameraNote: 'Archival Luminance · Deep Violet Horizon',
  },
  present: {
    label: 'Present Technologies',
    span: '2012 – 2026',
    subtitle: 'Programmable genome editing, laser spacetime interferometry, self-attention transformers, and ignition breakeven.',
    accent: '#38BDF8',
    cameraNote: 'Active Telemetry · Crisp Cyan Calibration',
  },
  future: {
    label: 'Future Horizons',
    span: '2026 – 2046',
    subtitle: 'Peer-reviewed trajectories in logical quantum error correction, burning plasma tokamaks, exoplanet imaging, and frugal compute.',
    accent: '#60A5FA',
    cameraNote: 'Trajectory Projection · High Orbital Perspective',
  },
};

export const TimeMachineSection: React.FC<TimeMachineSectionProps> = ({
  activeEra,
  onSelectEra,
  onJumpToRoom,
}) => {
  const { savedDiscoveries, toggleDiscovery, updateSessionCoordinates } = usePlatform();

  const eraExhibits = useMemo(
    () => MUSEUM_EXHIBITS.filter((ex) => ex.era === activeEra),
    [activeEra]
  );

  const [selectedExhibitId, setSelectedExhibitId] = useState<string>(
    () => eraExhibits[0]?.id || MUSEUM_EXHIBITS[0].id
  );

  const activeExhibit: MuseumExhibit = useMemo(() => {
    const foundInEra = eraExhibits.find((e) => e.id === selectedExhibitId);
    return foundInEra || eraExhibits[0] || MUSEUM_EXHIBITS[0];
  }, [eraExhibits, selectedExhibitId]);

  const handleEraChange = (era: EraKey) => {
    onSelectEra(era);
    updateSessionCoordinates({ lastEra: era });
    const firstInEra = MUSEUM_EXHIBITS.find((e) => e.era === era);
    if (firstInEra) {
      setSelectedExhibitId(firstInEra.id);
    }
    soundEngine.playChime(era === 'past' ? 392 : era === 'present' ? 523.25 : 659.25, 0.18);
  };

  const handleToggleSave = (id: string) => {
    toggleDiscovery(id);
    soundEngine.playChime(698.46, 0.14);
  };

  const eraInfo = ERA_META[activeEra];
  const isSaved = savedDiscoveries.includes(activeExhibit.id);

  const relatedRoomId = (() => {
    const d = activeExhibit.domain.toLowerCase();
    if (d.includes('intelligence') || d.includes('computation') || d.includes('computer')) return 'room-ai';
    if (d.includes('quantum')) return 'room-quantum';
    if (d.includes('aerospace') || d.includes('space') || d.includes('astrophysics')) return 'room-space';
    if (d.includes('energy') || d.includes('fusion')) return 'room-energy';
    if (d.includes('bio')) return 'room-biotech';
    return 'room-discoveries';
  })();

  return (
    <section
      id="time-machine"
      className="py-24 px-6 lg:px-12 border-t border-white/10 bg-[#06060E]"
    >
      <div className="max-w-7xl mx-auto space-y-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.45 }}
          className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
        >
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-mono text-sky-300 tracking-wide">
              EXPERIENCE 02 · THE TIME MACHINE
            </p>
            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-white">
              Chronological Museum of Scientific Reality
            </h2>
            <p className="text-slate-400 text-base sm:text-lg leading-relaxed">
              Shift across verified scientific eras. Selecting an epoch recalibrates the Living Universe camera and opens primary-source archival records.
            </p>
          </div>

          <div className="text-xs font-mono text-slate-400 shrink-0">
            <div>Saved Discoveries: <span className="text-white tabular-nums">{savedDiscoveries.length}/{MUSEUM_EXHIBITS.length}</span></div>
            <div className="text-violet-300 mt-1">{eraInfo.cameraNote}</div>
          </div>
        </motion.div>

        {/* Era Selector Rail */}
        <div
          role="tablist"
          aria-label="Scientific Eras"
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          {(['past', 'present', 'future'] as EraKey[]).map((eraKey) => {
            const meta = ERA_META[eraKey];
            const active = activeEra === eraKey;
            const count = MUSEUM_EXHIBITS.filter((e) => e.era === eraKey).length;
            return (
              <button
                key={eraKey}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleEraChange(eraKey)}
                className={`text-left p-6 rounded-2xl border transition-all duration-200 ${
                  active
                    ? 'bg-[#101020] border-violet-400/60 shadow-lg'
                    : 'bg-[#0B0B14] border-white/10 hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-mono mb-2">
                  <span style={{ color: meta.accent }}>{meta.span}</span>
                  <span className="text-slate-400 tabular-nums">{count} Exhibits</span>
                </div>
                <div className="text-lg font-bold text-white mb-1.5 flex items-center gap-2">
                  <Clock size={16} style={{ color: meta.accent }} />
                  {meta.label}
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{meta.subtitle}</p>
              </button>
            );
          })}
        </div>

        {/* Chronological Split View: Timeline Index + Accession Detail Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Timeline Index */}
          <div className="lg:col-span-5 space-y-3">
            {eraExhibits.map((ex) => {
              const selected = ex.id === activeExhibit.id;
              const saved = savedDiscoveries.includes(ex.id);
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => {
                    setSelectedExhibitId(ex.id);
                    soundEngine.playChime(587.33, 0.12);
                  }}
                  className={`w-full text-left p-5 rounded-2xl border transition-colors ${
                    selected
                      ? 'bg-[#121024] border-violet-500/60'
                      : 'bg-[#0B0B14] border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 text-xs font-mono mb-1.5">
                    <span className="text-slate-400">{ex.accessionNumber}</span>
                    <div className="flex items-center gap-2">
                      {saved && <span className="text-emerald-300">Saved</span>}
                      <span style={{ color: ex.accentHex }} className="font-semibold tabular-nums">
                        {ex.year}
                      </span>
                    </div>
                  </div>
                  <div className="text-base font-bold text-white mb-1">{ex.title}</div>
                  <div className="text-xs text-slate-400">
                    {ex.domain} <span aria-hidden="true">·</span> {ex.contributors}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Primary-Source Exhibit Accession Dossier */}
          <div className="lg:col-span-7 p-7 sm:p-9 rounded-2xl bg-[#0B0B14] border border-white/15 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-white/10">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono text-slate-400">
                  <span style={{ color: activeExhibit.accentHex }} className="font-semibold">
                    {activeExhibit.accessionNumber}
                  </span>
                  <span aria-hidden="true">/</span>
                  <span>{activeExhibit.year}</span>
                  <span aria-hidden="true">/</span>
                  <span className="text-sky-300">{activeExhibit.domain}</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  {activeExhibit.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 font-medium">
                  {activeExhibit.contributors}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleToggleSave(activeExhibit.id)}
                className={`px-4 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-colors shrink-0 ${
                  isSaved
                    ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 hover:bg-emerald-500/30'
                    : 'bg-violet-600 hover:bg-violet-500 text-white'
                }`}
              >
                {isSaved ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
                {isSaved ? 'Saved in Passport' : 'Save Discovery'}
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-mono text-slate-400 uppercase tracking-wider mb-1.5">
                  Archival Summary
                </h4>
                <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                  {activeExhibit.summary}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-[#05050A] border border-white/10 space-y-1.5">
                  <div className="text-xs font-semibold text-violet-300 flex items-center gap-1.5">
                    <Sparkles size={13} /> Scientific Mechanism
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {activeExhibit.scientificBasis}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[#05050A] border border-white/10 space-y-1.5">
                  <div className="text-xs font-semibold text-sky-300 flex items-center gap-1.5">
                    <Compass size={13} /> Civilizational Impact
                  </div>
                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    {activeExhibit.impact}
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-[#070712] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5">
                    <FileText size={12} className="text-violet-400" /> Verified Primary Reference
                  </div>
                  <div className="text-xs text-slate-300 leading-relaxed">
                    {activeExhibit.sourceCitation}
                  </div>
                </div>

                {onJumpToRoom && (
                  <button
                    type="button"
                    onClick={() => onJumpToRoom(relatedRoomId)}
                    className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors"
                  >
                    Open Related Room
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
