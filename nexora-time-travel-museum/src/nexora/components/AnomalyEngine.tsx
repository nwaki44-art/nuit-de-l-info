// @ts-nocheck -- imported source; strict-index checks not yet applied
import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  Compass,
  Radio,
  Sparkles,
  Unlock,
  X,
} from 'lucide-react';
import { DIGITAL_ANOMALIES, DigitalAnomaly, EraKey } from '../data/museumArchive';
import { usePlatform } from '../context/PlatformContext';
import { soundEngine } from '../lib/soundEngine';

interface AnomalyEngineProps {
  anomalyResonance: boolean;
  onToggleResonance: () => void;
  onNavigateToEra: (era: EraKey) => void;
  onNavigateToRoom: (roomId: string) => void;
}

const TARGET_FREQUENCIES: Record<string, number> = {
  'anom-2046-beacon': 74,
  'anom-diffraction-harmonic': 36,
  'anom-frugal-protocol': 62,
};

export const AnomalyEngine: React.FC<AnomalyEngineProps> = ({
  anomalyResonance,
  onToggleResonance,
  onNavigateToEra,
  onNavigateToRoom,
}) => {
  const { unlockedAnomalies, unlockAnomaly } = usePlatform();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string>(DIGITAL_ANOMALIES[0].id);
  const [tunerValue, setTunerValue] = useState<number>(50);

  const selectedAnomaly: DigitalAnomaly = useMemo(
    () => DIGITAL_ANOMALIES.find((a) => a.id === selectedId) || DIGITAL_ANOMALIES[0],
    [selectedId]
  );

  const target = TARGET_FREQUENCIES[selectedAnomaly.id] ?? 50;
  const delta = Math.abs(tunerValue - target);
  const aligned = delta <= 4;
  const alreadyUnlocked = unlockedAnomalies.includes(selectedAnomaly.id);

  const handleDecode = () => {
    if (!aligned && !alreadyUnlocked) return;
    unlockAnomaly(selectedAnomaly.id);
    soundEngine.playAnomalySignal();
  };

  return (
    <section
      aria-label="Digital Anomalies Telemetry"
      className="border-t border-b border-white/10 bg-[#070612] px-6 lg:px-12 py-4"
    >
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-2 font-mono text-amber-300 font-semibold">
            <Radio size={15} />
            EXPERIENCE 05 · DIGITAL ANOMALIES
          </span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span className="text-slate-300">
            {unlockedAnomalies.length}/{DIGITAL_ANOMALIES.length} archive transmissions decoded
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              onToggleResonance();
              soundEngine.playChime(anomalyResonance ? 392 : 698.46, 0.2);
            }}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              anomalyResonance
                ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                : 'bg-white/5 border-white/15 text-slate-300 hover:text-white'
            }`}
          >
            {anomalyResonance ? 'Atmospheric Surge: Active' : 'Shift Universe Lighting'}
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
          >
            <Sparkles size={14} />
            {drawerOpen ? 'Hide Signal Decoder' : 'Inspect Transmissions'}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22 }}
            className="overflow-hidden"
          >
            <div className="max-w-7xl mx-auto pt-6 pb-2 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Signal List */}
              <div className="lg:col-span-5 space-y-2.5">
                {DIGITAL_ANOMALIES.map((item) => {
                  const unlocked = unlockedAnomalies.includes(item.id);
                  const active = item.id === selectedAnomaly.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedId(item.id);
                        setTunerValue(50);
                      }}
                      className={`w-full text-left p-4 rounded-xl border transition-colors ${
                        active
                          ? 'bg-[#121024] border-amber-400/50'
                          : 'bg-[#0B0B14] border-white/10 hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-mono mb-1">
                        <span className="text-amber-300">{item.code}</span>
                        <span className={unlocked ? 'text-emerald-300' : 'text-slate-400'}>
                          {unlocked ? 'Decoded' : 'Encrypted'}
                        </span>
                      </div>
                      <div className="text-sm font-bold text-white">{item.title}</div>
                      <div className="text-[11px] font-mono text-slate-400 mt-0.5">{item.frequency}</div>
                    </button>
                  );
                })}
              </div>

              {/* Cipher Console */}
              <div className="lg:col-span-7 p-6 rounded-2xl bg-[#0B0B14] border border-white/15 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-xs font-mono text-amber-300">
                      {selectedAnomaly.code} · {selectedAnomaly.frequency}
                    </div>
                    <h3 className="text-lg font-bold text-white mt-0.5">{selectedAnomaly.title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close signal decoder"
                    className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
                  >
                    <X size={16} />
                  </button>
                </div>

                <p className="text-xs sm:text-sm font-mono text-slate-300 bg-[#05050A] border border-white/10 p-4 rounded-xl leading-relaxed">
                  {selectedAnomaly.transmissionText}
                </p>

                <div className="text-xs text-slate-400">
                  Hint: <span className="text-slate-200">{selectedAnomaly.cipherHint}</span>
                </div>

                {alreadyUnlocked ? (
                  <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/35 space-y-2">
                    <div className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
                      <CheckCircle2 size={15} /> Signal Verified &amp; Logged to Explorer Passport
                    </div>
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                      {selectedAnomaly.decodedInsight}
                    </p>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-[#05050A] border border-white/10 space-y-3">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-slate-300">Calibrate Carrier Harmonic</span>
                      <span className={aligned ? 'text-emerald-300 font-bold' : 'text-amber-300'}>
                        {aligned ? 'Carrier Lock (±4 Hz)' : `Offset: ${delta} Hz`}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={90}
                      value={tunerValue}
                      onChange={(e) => setTunerValue(Number(e.target.value))}
                      aria-label="Carrier frequency tuner"
                      className="w-full accent-amber-400"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-[11px] font-mono text-slate-400">
                        Target lock band: {target - 4}–{target + 4} Hz · Current: {tunerValue} Hz
                      </span>
                      <button
                        type="button"
                        disabled={!aligned}
                        onClick={handleDecode}
                        className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                      >
                        <Unlock size={13} /> Decode Transmission
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/10 text-xs">
                  <button
                    type="button"
                    onClick={() => onNavigateToEra(selectedAnomaly.originEra)}
                    className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 inline-flex items-center gap-1.5 transition-colors"
                  >
                    <Compass size={13} className="text-sky-300" /> Inspect {selectedAnomaly.originEra.toUpperCase()} Era
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateToRoom(selectedAnomaly.linkedRoomId)}
                    className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 inline-flex items-center gap-1.5 transition-colors"
                  >
                    Open Linked Mystery Room
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
