// @ts-nocheck -- imported source; strict-index checks not yet applied
import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Compass,
  FlaskConical,
  Layers,
  Maximize2,
  Sparkles,
} from 'lucide-react';
import { MUSEUM_EXHIBITS, MYSTERY_ROOMS, MysteryRoom } from '../data/museumArchive';
import { Room3DCanvas } from './Room3DCanvas';
import { FutureExhibitionExperience } from './FutureExhibitionExperience';
import { CINEMATIC_ROOMS, normalizeRoomId } from '../data/cinematicRoomsData';
import { usePlatform } from '../context/PlatformContext';
import { soundEngine } from '../lib/soundEngine';

interface MysteryRoomsSectionProps {
  activeRoomId: string;
  onSelectRoom: (roomId: string) => void;
  onJumpTo3DWorld?: (worldId: string) => void;
  onOpenCinematicRoom?: (roomId?: string) => void;
}

const DomainInteractiveLab: React.FC<{ room: MysteryRoom }> = ({ room }) => {
  // 01 AI: Attention Temperature & Key Similarity
  const [aiQueryMatch, setAiQueryMatch] = useState(82);
  const [aiTemp, setAiTemp] = useState(1.0);

  // 02 Quantum: Surface Code Distance & Physical Error Rate
  const [physicalErrPct, setPhysicalErrPct] = useState(0.45);
  const [codeDistance, setCodeDistance] = useState(5);

  // 03 Space: Hohmann Transfer Apoapsis (km above Earth center ~ 6371 km)
  const [targetOrbitAltKm, setTargetOrbitAltKm] = useState(35786); // GEO

  // 04 Energy: Lawson Triple Product (n * T * tau)
  const [plasmaTempMev, setPlasmaTempMev] = useState(18);
  const [confinementSec, setConfinementSec] = useState(2.2);

  // 05 Biotech: Real 5'-NGG-3' CRISPR PAM Scanner
  const [dnaSequence, setDnaSequence] = useState('ATGCGATACCGTAGGCTAGCTTGGACCTGGATCCGGA');

  // 06 Discoveries: Interferometer Arm Strain delta-L = h * L
  const [strainExp, setStrainExp] = useState(-21);

  if (room.motif === 'ai') {
    const scoreA = Math.exp((aiQueryMatch / 25) / Math.max(aiTemp, 0.2));
    const scoreB = Math.exp(1.8 / Math.max(aiTemp, 0.2));
    const scoreC = Math.exp(0.9 / Math.max(aiTemp, 0.2));
    const sum = scoreA + scoreB + scoreC;
    const wA = Math.round((scoreA / sum) * 100);
    const wB = Math.round((scoreB / sum) * 100);
    const wC = Math.max(0, 100 - wA - wB);

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5 text-xs">
            <span className="text-slate-300 flex justify-between">
              <span>Query-Key Alignment</span>
              <span className="font-mono text-violet-300">{aiQueryMatch}%</span>
            </span>
            <input
              type="range"
              min={20}
              max={100}
              value={aiQueryMatch}
              onChange={(e) => setAiQueryMatch(Number(e.target.value))}
              className="w-full accent-violet-500"
            />
          </label>
          <label className="block space-y-1.5 text-xs">
            <span className="text-slate-300 flex justify-between">
              <span>Softmax Temperature</span>
              <span className="font-mono text-sky-300">{aiTemp.toFixed(1)}</span>
            </span>
            <input
              type="range"
              min={0.3}
              max={2.0}
              step={0.1}
              value={aiTemp}
              onChange={(e) => setAiTemp(Number(e.target.value))}
              className="w-full accent-sky-400"
            />
          </label>
        </div>

        <div className="space-y-2 pt-1 text-xs font-mono">
          {[
            { label: 'Token[Target Archive]', val: wA, color: '#8B5CF6' },
            { label: 'Token[Context Neighbor]', val: wB, color: '#38BDF8' },
            { label: 'Token[Background]', val: wC, color: '#64748B' },
          ].map((row) => (
            <div key={row.label} className="space-y-1">
              <div className="flex justify-between text-slate-300">
                <span>{row.label}</span>
                <span className="tabular-nums">{row.val}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${row.val}%`, backgroundColor: row.color }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (room.motif === 'quantum') {
    const threshold = 1.0;
    const suppressionFactor = Math.pow(threshold / Math.max(physicalErrPct, 0.05), (codeDistance + 1) / 2);
    const logicalErrPct = Math.min(99, physicalErrPct / Math.max(suppressionFactor, 0.1));
    const belowThreshold = physicalErrPct < threshold;

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5 text-xs">
            <span className="text-slate-300 flex justify-between">
              <span>Physical Gate Error (p)</span>
              <span className="font-mono text-sky-300">{physicalErrPct.toFixed(2)}%</span>
            </span>
            <input
              type="range"
              min={0.1}
              max={1.4}
              step={0.05}
              value={physicalErrPct}
              onChange={(e) => setPhysicalErrPct(Number(e.target.value))}
              className="w-full accent-sky-400"
            />
          </label>
          <label className="block space-y-1.5 text-xs">
            <span className="text-slate-300 flex justify-between">
              <span>Surface Code Distance (d)</span>
              <span className="font-mono text-violet-300">d = {codeDistance}</span>
            </span>
            <input
              type="range"
              min={3}
              max={11}
              step={2}
              value={codeDistance}
              onChange={(e) => setCodeDistance(Number(e.target.value))}
              className="w-full accent-violet-500"
            />
          </label>
        </div>

        <div className="p-3.5 rounded-xl bg-[#05050A] border border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
          <div>
            <div className="text-slate-400">Physical Qubits / Logical</div>
            <div className="text-base font-bold text-white tabular-nums">{2 * codeDistance * codeDistance - 1}</div>
          </div>
          <div>
            <div className="text-slate-400">Est. Logical Error</div>
            <div className={`text-base font-bold tabular-nums ${belowThreshold ? 'text-emerald-300' : 'text-amber-300'}`}>
              {logicalErrPct < 0.001 ? logicalErrPct.toExponential(2) : logicalErrPct.toFixed(4)}%
            </div>
          </div>
          <div>
            <div className="text-slate-400">Regime</div>
            <div className={belowThreshold ? 'text-emerald-300 font-semibold' : 'text-rose-300 font-semibold'}>
              {belowThreshold ? 'Below Threshold' : 'Above Threshold'}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (room.motif === 'space') {
    const mu = 398600.4418;
    const r1 = 6371 + 400;
    const r2 = 6371 + targetOrbitAltKm;
    const v1 = Math.sqrt(mu / r1);
    const v2 = Math.sqrt(mu / r2);
    const dv1 = Math.sqrt(mu / r1) * (Math.sqrt((2 * r2) / (r1 + r2)) - 1);
    const dv2 = Math.sqrt(mu / r2) * (1 - Math.sqrt((2 * r1) / (r1 + r2)));
    const totalDv = Math.abs(dv1) + Math.abs(dv2);
    const periodHours = (2 * Math.PI * Math.sqrt(Math.pow(r2, 3) / mu)) / 3600;

    return (
      <div className="space-y-4">
        <label className="block space-y-1.5 text-xs">
          <span className="text-slate-300 flex justify-between">
            <span>Target Circular Altitude from 400 km LEO</span>
            <span className="font-mono text-sky-300">{targetOrbitAltKm.toLocaleString()} km</span>
          </span>
          <input
            type="range"
            min={800}
            max={42000}
            step={200}
            value={targetOrbitAltKm}
            onChange={(e) => setTargetOrbitAltKm(Number(e.target.value))}
            className="w-full accent-sky-400"
          />
        </label>

        <div className="grid grid-cols-3 gap-3 text-xs font-mono">
          <div className="p-3 rounded-xl bg-[#05050A] border border-white/10">
            <div className="text-slate-400">Total Hohmann Δv</div>
            <div className="text-sm font-bold text-white tabular-nums mt-1">{totalDv.toFixed(2)} km/s</div>
          </div>
          <div className="p-3 rounded-xl bg-[#05050A] border border-white/10">
            <div className="text-slate-400">Orbit Velocity</div>
            <div className="text-sm font-bold text-sky-300 tabular-nums mt-1">{v2.toFixed(2)} km/s</div>
          </div>
          <div className="p-3 rounded-xl bg-[#05050A] border border-white/10">
            <div className="text-slate-400">Orbital Period</div>
            <div className="text-sm font-bold text-violet-300 tabular-nums mt-1">{periodHours.toFixed(1)} h</div>
          </div>
        </div>
        <div className="text-[11px] font-mono text-slate-400">
          Reference LEO velocity: {v1.toFixed(2)} km/s · Computed via two-body Keplerian vis-viva equation.
        </div>
      </div>
    );
  }

  if (room.motif === 'energy') {
    const n20 = 1.4;
    const tripleProduct = n20 * plasmaTempMev * confinementSec;
    const ignitionTarget = 30.0;
    const ratio = Math.min(130, Math.round((tripleProduct / ignitionTarget) * 100));
    const burning = tripleProduct >= ignitionTarget;

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5 text-xs">
            <span className="text-slate-300 flex justify-between">
              <span>Ion Temperature (T)</span>
              <span className="font-mono text-amber-300">{plasmaTempMev} keV</span>
            </span>
            <input
              type="range"
              min={5}
              max={30}
              value={plasmaTempMev}
              onChange={(e) => setPlasmaTempMev(Number(e.target.value))}
              className="w-full accent-amber-400"
            />
          </label>
          <label className="block space-y-1.5 text-xs">
            <span className="text-slate-300 flex justify-between">
              <span>Confinement Time (τE)</span>
              <span className="font-mono text-sky-300">{confinementSec.toFixed(1)} s</span>
            </span>
            <input
              type="range"
              min={0.5}
              max={4.0}
              step={0.1}
              value={confinementSec}
              onChange={(e) => setConfinementSec(Number(e.target.value))}
              className="w-full accent-sky-400"
            />
          </label>
        </div>

        <div className="p-3.5 rounded-xl bg-[#05050A] border border-white/10 space-y-2 text-xs font-mono">
          <div className="flex justify-between">
            <span className="text-slate-400">n·T·τE Triple Product</span>
            <span className={burning ? 'text-emerald-300 font-bold' : 'text-amber-300 font-bold'}>
              {(tripleProduct * 0.1).toFixed(2)} × 10²¹ keV·s/m³
            </span>
          </div>
          <div className="h-2 rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${Math.min(ratio, 100)}%`,
                backgroundColor: burning ? '#34D399' : '#F59E0B',
              }}
            />
          </div>
          <div className="text-[11px] text-slate-400">
            {burning
              ? 'D-T Lawson criterion satisfied (≥ 3.0 × 10²¹ keV·s/m³).'
              : 'Increase plasma temperature or magnetic confinement toward D-T burning regime.'}
          </div>
        </div>
      </div>
    );
  }

  if (room.motif === 'biotech') {
    const cleanSeq = dnaSequence.toUpperCase().replace(/[^ATCG]/g, '');
    const pamMatches: Array<{ index: number; pam: string; spacer: string }> = [];
    for (let i = 20; i <= cleanSeq.length - 3; i++) {
      const triplet = cleanSeq.slice(i, i + 3);
      if (triplet.endsWith('GG')) {
        pamMatches.push({
          index: i,
          pam: triplet,
          spacer: cleanSeq.slice(i - 20, i),
        });
      }
    }

    return (
      <div className="space-y-3">
        <label className="block space-y-1.5 text-xs">
          <span className="text-slate-300">DNA Strand Input (A, T, C, G) — Detects 5&apos;-NGG-3&apos; Cas9 PAM Sites</span>
          <input
            type="text"
            value={dnaSequence}
            onChange={(e) => setDnaSequence(e.target.value)}
            className="w-full rounded-xl bg-[#05050A] border border-white/10 px-3.5 py-2 font-mono text-xs text-emerald-300 focus:outline-none focus:border-emerald-400"
          />
        </label>

        <div className="p-3 rounded-xl bg-[#05050A] border border-white/10 text-xs font-mono space-y-1.5">
          <div className="flex justify-between text-slate-300">
            <span>Valid Bases: {cleanSeq.length} bp</span>
            <span className="text-emerald-300">{pamMatches.length} PAM site(s) found</span>
          </div>
          {pamMatches.length > 0 ? (
            <div className="space-y-1 max-h-24 overflow-y-auto pt-1 border-t border-white/10">
              {pamMatches.map((m) => (
                <div key={m.index} className="text-[11px] text-slate-300 truncate">
                  bp {m.index}: <span className="text-slate-400">{m.spacer}</span>
                  <span className="text-emerald-300 font-bold">[{m.pam}]</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-[11px] text-slate-400">
              Include at least 20 bases upstream of an NGG triplet to identify a Cas9 cleavage target.
            </div>
          )}
        </div>
      </div>
    );
  }

  // Scientific Discoveries: Gravitational Wave Strain
  const armKm = 4.0;
  const strain = Math.pow(10, strainExp);
  const deltaMeters = strain * armKm * 1000;
  const protonWidth = 0.84e-15;
  const protonRatio = deltaMeters / protonWidth;

  return (
    <div className="space-y-4">
      <label className="block space-y-1.5 text-xs">
        <span className="text-slate-300 flex justify-between">
          <span>Spacetime Strain Exponent (h = 10ˣ)</span>
          <span className="font-mono text-violet-300">10^({strainExp})</span>
        </span>
        <input
          type="range"
          min={-23}
          max={-18}
          step={1}
          value={strainExp}
          onChange={(e) => setStrainExp(Number(e.target.value))}
          className="w-full accent-violet-400"
        />
      </label>

      <div className="grid grid-cols-2 gap-3 text-xs font-mono">
        <div className="p-3 rounded-xl bg-[#05050A] border border-white/10">
          <div className="text-slate-400">4 km Arm ΔL</div>
          <div className="text-sm font-bold text-white tabular-nums mt-1">
            {deltaMeters.toExponential(2)} m
          </div>
        </div>
        <div className="p-3 rounded-xl bg-[#05050A] border border-white/10">
          <div className="text-slate-400">vs. Proton Radius</div>
          <div className="text-sm font-bold text-sky-300 tabular-nums mt-1">
            {protonRatio.toExponential(2)}×
          </div>
        </div>
      </div>
    </div>
  );
};

function resolveMysteryRoomId(id: string): string {
  if (MYSTERY_ROOMS.some((r) => r.id === id)) return id;
  if (id === 'room-cities') return 'room-quantum';
  if (id === 'room-medicine') return 'room-biotech';
  if (id === 'room-robotics') return 'room-ai';
  if (id === 'room-transportation') return 'room-space';
  return MYSTERY_ROOMS[0].id;
}

export const MysteryRoomsSection: React.FC<MysteryRoomsSectionProps> = ({
  activeRoomId,
  onSelectRoom,
  onJumpTo3DWorld,
  onOpenCinematicRoom,
}) => {
  const { bookmarkedRooms, toggleBookmarkRoom, updateSessionCoordinates } = usePlatform();
  const [selectedExhibitPreview, setSelectedExhibitPreview] = useState<string | null>(null);

  const activeRoom = useMemo(() => {
    const resolved = resolveMysteryRoomId(activeRoomId);
    return MYSTERY_ROOMS.find((r) => r.id === resolved) || MYSTERY_ROOMS[0];
  }, [activeRoomId]);

  const linkedExhibits = useMemo(
    () => MUSEUM_EXHIBITS.filter((e) => activeRoom.exhibitIds.includes(e.id)),
    [activeRoom]
  );

  const isBookmarked = bookmarkedRooms.includes(activeRoom.id);

  const handleRoomPick = (roomId: string) => {
    onSelectRoom(roomId);
    updateSessionCoordinates({ lastRoomId: roomId });
    setSelectedExhibitPreview(null);
    soundEngine.playChime(493.88, 0.16);
  };

  return (
    <section
      id="mystery-rooms"
      className="py-24 px-6 lg:px-12 border-t border-white/10 bg-[#05050A]"
    >
      <div className="max-w-7xl mx-auto space-y-20">
        {/* ========================================================
            CINEMATIC IMMERSIVE 2046 WORLDS LAUNCHER STRIP
           ======================================================== */}
        <div className="p-8 md:p-10 rounded-3xl bg-gradient-to-br from-[#0c0a24]/90 via-[#070618]/90 to-[#04030d]/90 border border-white/15 shadow-2xl space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-white/10">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-mono text-cyan-300">
                <Sparkles size={14} />
                <span>NEXORA 2046 · EXTREME IMMERSIVE EXPERIENCE</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
                Six Cinematic Worlds
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed font-light">
                Step beyond traditional webpages into living 3D environments featuring animated neural brains, 2046 megacities with autonomous flight grids, holographic human anatomy, rotating O’Neill space habitats, 6-axis precision robotics, and magnetic confinement fusion cores.
              </p>
            </div>

            {onOpenCinematicRoom && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playWarpEntrance();
                  onOpenCinematicRoom(activeRoomId);
                }}
                className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-sky-400 to-violet-600 hover:from-cyan-400 hover:to-violet-500 text-slate-950 font-mono text-xs font-black inline-flex items-center gap-2 transition-all shadow-xl hover:shadow-cyan-400/25 shrink-0"
              >
                <span>Enter Full-Screen Cinematic World</span>
                <Maximize2 size={16} />
              </button>
            )}
          </div>

          {/* 6 World Quick-Launch Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {CINEMATIC_ROOMS.map((cr) => {
              const isCardActive = normalizeRoomId(activeRoomId) === cr.id;
              return (
                <button
                  key={cr.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playWarpEntrance();
                    handleRoomPick(cr.id);
                    if (onOpenCinematicRoom) {
                      onOpenCinematicRoom(cr.id);
                    }
                  }}
                  className={`group relative text-left rounded-2xl overflow-hidden border transition-all duration-300 flex flex-col justify-between p-3.5 space-y-3 ${
                    isCardActive
                      ? 'bg-[#121026] border-cyan-400/70 shadow-lg'
                      : 'bg-black/50 border-white/15 hover:border-white/40'
                  }`}
                >
                <div className="space-y-1">
                  <div className="text-[10px] font-mono" style={{ color: cr.accentColor }}>
                    CHAMBER {cr.index}
                  </div>
                  <div className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors truncate">
                    {cr.title}
                  </div>
                </div>

                <div className="relative aspect-[16/10] rounded-xl overflow-hidden border border-white/10">
                  <img
                    src={cr.heroImage}
                    alt={cr.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-1.5">
                    <span className="text-[9px] font-mono text-slate-300 truncate">{cr.horizonYear}</span>
                  </div>
                </div>

                  <div className="text-[10px] font-mono text-slate-400 group-hover:text-white flex items-center justify-between">
                    <span>Immerse</span>
                    <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* ========================================================
            PRIMARY EXPERIENCE: VISUAL ENCYCLOPEDIA OF THE FUTURE
            Full-Screen High-Resolution Concept Exhibition Showcase
           ======================================================== */}
        <FutureExhibitionExperience
          activeRoomId={activeRoomId}
          onSelectRoom={onSelectRoom}
          onJumpTo3DWorld={onJumpTo3DWorld}
          onOpenCinematicRoom={onOpenCinematicRoom}
        />

        {/* ========================================================
            SECONDARY EXPERIENCE: 3D CHAMBER SPECIMENS & INTERACTIVE PHYSICS
           ======================================================== */}
        <div className="pt-12 border-t border-white/10 space-y-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.45 }}
            className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
          >
            <div className="max-w-3xl space-y-3">
              <p className="text-xs font-mono text-violet-300 tracking-wide">
                PHYSICAL CHAMBERS &amp; LIVE DOMAIN APPARATUS
              </p>
              <h3 className="text-2xl sm:text-4xl font-bold tracking-tight text-white">
                Procedural 3D Geometry &amp; Physics Testing Benches
              </h3>
              <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
                Inspect the real-time kinetic apparatus inside each wing and test mathematical formulas governing attention weights, surface-code distances, and relativistic orbits.
              </p>
            </div>

            <div className="text-xs font-mono text-slate-400 shrink-0">
              Bookmarked Chambers:{' '}
              <span className="text-white tabular-nums">
                {bookmarkedRooms.length}/{MYSTERY_ROOMS.length}
              </span>
            </div>
          </motion.div>

          {/* 6 Room Selector Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {MYSTERY_ROOMS.map((room) => {
              const active = room.id === activeRoom.id;
              const saved = bookmarkedRooms.includes(room.id);
              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => handleRoomPick(room.id)}
                  className={`text-left p-5 rounded-2xl border transition-all duration-200 ${
                    active
                      ? 'bg-[#111022] border-violet-400/65 shadow-lg'
                      : 'bg-[#0B0B14] border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono mb-2">
                    <span style={{ color: room.themeColor }}>CHAMBER {room.index}</span>
                    {saved && <span className="text-emerald-300">Bookmarked</span>}
                  </div>
                  <div className="text-lg font-bold text-white mb-1">{room.title}</div>
                  <div className="text-xs text-slate-400 line-clamp-2">{room.subtitle}</div>
                </button>
              );
            })}
          </div>

          {/* Active 3D Chamber View */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left: Dedicated Interactive 3D Chamber */}
            <div className="lg:col-span-5 rounded-2xl bg-[#070710] border border-white/15 overflow-hidden flex flex-col">
              <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-mono" style={{ color: activeRoom.themeColor }}>
                    WING {activeRoom.index} · INTERACTIVE SPECIMEN
                  </div>
                  <div className="text-base font-bold text-white">{activeRoom.title}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    toggleBookmarkRoom(activeRoom.id);
                    soundEngine.playChime(659.25, 0.14);
                  }}
                  aria-label={isBookmarked ? 'Remove chamber bookmark' : 'Bookmark chamber'}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                    isBookmarked
                      ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-200'
                      : 'bg-white/10 hover:bg-white/15 border border-white/15 text-white'
                  }`}
                >
                  {isBookmarked ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
                  {isBookmarked ? 'Bookmarked' : 'Bookmark'}
                </button>
              </div>

              <div className="relative flex-1 min-h-[320px]">
                <Room3DCanvas motif={activeRoom.motif} themeColor={activeRoom.themeColor} />
              </div>

              <div className="px-5 py-3 border-t border-white/10 text-[11px] font-mono text-slate-400 flex items-center justify-between">
                <span>Move pointer over chamber to inspect 3D geometry</span>
                {onOpenCinematicRoom && (
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playWarpEntrance();
                      onOpenCinematicRoom(activeRoom.id);
                    }}
                    className="text-cyan-300 hover:text-white font-bold inline-flex items-center gap-1 transition-colors"
                  >
                    <span>Full 2046 World</span>
                    <Maximize2 size={12} />
                  </button>
                )}
              </div>
            </div>

            {/* Right: Verified Curatorial Dossier + Live Domain Lab */}
            <div className="lg:col-span-7 p-7 rounded-2xl bg-[#0B0B14] border border-white/15 space-y-6 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="space-y-2">
                  <div className="text-xs font-mono text-slate-400">{activeRoom.subtitle}</div>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-white">{activeRoom.title}</h3>
                  <p className="text-sm sm:text-base text-slate-300 leading-relaxed">{activeRoom.overview}</p>
                </div>

                <div className="p-4 rounded-xl bg-[#05050A] border border-white/10 space-y-1.5">
                  <div className="text-xs font-semibold text-sky-300 flex items-center gap-1.5">
                    <Compass size={13} /> Verified Curatorial Fact
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{activeRoom.verifiedFact}</p>
                  <p className="text-[11px] font-mono text-slate-400 pt-1">Source: {activeRoom.citation}</p>
                </div>

                {/* Real Scientific Interactive Simulator */}
                <div className="p-5 rounded-xl bg-[#080814] border border-violet-500/25 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-bold text-white flex items-center gap-2">
                      <FlaskConical size={15} style={{ color: activeRoom.themeColor }} />
                      {activeRoom.interactiveLabTitle}
                    </div>
                    <span className="text-[11px] font-mono text-slate-400">Live Simulation</span>
                  </div>
                  <DomainInteractiveLab room={activeRoom} />
                </div>
              </div>

              {/* Linked Archive Exhibits */}
              <div className="pt-4 border-t border-white/10 space-y-3">
                <div className="text-xs font-mono text-slate-400 flex items-center gap-1.5">
                  <Layers size={13} className="text-violet-400" /> Linked Museum Archive Exhibits
                </div>
                <div className="flex flex-wrap gap-2">
                  {linkedExhibits.map((ex) => {
                    const expanded = selectedExhibitPreview === ex.id;
                    return (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() => setSelectedExhibitPreview(expanded ? null : ex.id)}
                        className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                          expanded
                            ? 'bg-violet-600 border-violet-500 text-white'
                            : 'bg-[#05050A] border-white/10 text-slate-300 hover:border-white/30'
                        }`}
                      >
                        {ex.year} · {ex.title}
                      </button>
                    );
                  })}
                </div>

                {selectedExhibitPreview && (() => {
                  const chosen = linkedExhibits.find((e) => e.id === selectedExhibitPreview);
                  if (!chosen) return null;
                  return (
                    <div className="p-3.5 rounded-xl bg-[#05050A] border border-white/10 text-xs text-slate-300 space-y-1">
                      <div className="font-mono text-violet-300">
                        {chosen.accessionNumber} · {chosen.contributors}
                      </div>
                      <p className="leading-relaxed">{chosen.summary}</p>
                      <div className="text-[11px] font-mono text-slate-400">{chosen.sourceCitation}</div>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
