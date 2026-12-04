import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Compass,
  Cpu,
  Layers,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { CinematicHotspotObject, CinematicRoomSpec } from '../../data/cinematicRoomsData';
import { usePlatform } from '../../context/PlatformContext';
import { soundEngine } from '../../lib/soundEngine';

interface TechnologyBreakdownModalProps {
  object: CinematicHotspotObject;
  room: CinematicRoomSpec;
  onClose: () => void;
}

export const TechnologyBreakdownModal: React.FC<TechnologyBreakdownModalProps> = ({
  object,
  room,
  onClose,
}) => {
  const { savedDiscoveries, toggleDiscovery } = usePlatform();
  const [activeTab, setActiveTab] = useState<'what' | 'how' | 'problem' | 'impact'>('how');
  const [sliderVal, setSliderVal] = useState<number>(object.diagram.defaultVal);

  const isSaved = savedDiscoveries.includes(object.id);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
      aria-label={`${object.title} Breakdown`}
      className="fixed inset-0 z-50 bg-[#03030A]/94 flex items-center justify-center p-4 sm:p-6 md:p-10 pointer-events-auto"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.94, opacity: 0, y: 16 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.94, opacity: 0, y: 16 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="relative max-w-4xl w-full bg-[#080716] border border-white/20 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header Bar */}
        <div className="flex items-center justify-between p-5 md:p-6 border-b border-white/10 bg-black/40">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono text-cyan-300">
              <span>{object.code}</span>
              <span className="text-white/40">·</span>
              <span>{object.category}</span>
              <span className="text-white/40">·</span>
              <span className="text-violet-300">{room.horizonYear}</span>
            </div>
            <h3 className="text-xl md:text-2xl font-black text-white">{object.title}</h3>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                toggleDiscovery(object.id);
                soundEngine.playChime(659.25, 0.16);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-mono font-semibold inline-flex items-center gap-1.5 transition-colors ${
                isSaved
                  ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-200'
                  : 'bg-white/10 hover:bg-white/20 border border-white/15 text-white'
              }`}
            >
              {isSaved ? <BookmarkCheck size={14} /> : <Bookmark size={14} />}
              <span>{isSaved ? 'Saved to Passport' : 'Save Object'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close technology breakdown"
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* 4 Interactive Inquiry Tabs */}
        <div className="flex items-center gap-2 px-6 py-3 border-b border-white/10 bg-[#060512] overflow-x-auto text-xs font-mono">
          <button
            type="button"
            onClick={() => {
              setActiveTab('how');
              soundEngine.playModeSwitch();
            }}
            className={`px-3.5 py-1.5 rounded-xl transition-colors whitespace-nowrap ${
              activeTab === 'how'
                ? 'bg-cyan-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:bg-white/5'
            }`}
          >
            How Does It Work?
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('what');
              soundEngine.playModeSwitch();
            }}
            className={`px-3.5 py-1.5 rounded-xl transition-colors whitespace-nowrap ${
              activeTab === 'what'
                ? 'bg-cyan-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:bg-white/5'
            }`}
          >
            What Is This Technology?
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('problem');
              soundEngine.playModeSwitch();
            }}
            className={`px-3.5 py-1.5 rounded-xl transition-colors whitespace-nowrap ${
              activeTab === 'problem'
                ? 'bg-cyan-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:bg-white/5'
            }`}
          >
            What Problem Does It Solve?
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('impact');
              soundEngine.playModeSwitch();
            }}
            className={`px-3.5 py-1.5 rounded-xl transition-colors whitespace-nowrap ${
              activeTab === 'impact'
                ? 'bg-cyan-500 text-slate-950 font-bold'
                : 'text-slate-300 hover:bg-white/5'
            }`}
          >
            Impact by 2046
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 md:p-8 overflow-y-auto space-y-6 text-slate-200">
          {activeTab === 'how' && (
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-[#0d0c24] border border-cyan-400/30 space-y-2">
                <div className="text-xs font-mono text-cyan-300 flex items-center gap-1.5">
                  <Activity size={14} />
                  <span>Interactive Operational Calculus</span>
                </div>
                <p className="text-sm leading-relaxed text-slate-200">{object.howItWorks}</p>
              </div>

              {/* Live Parameter Slider Simulation */}
              <div className="p-5 rounded-2xl bg-black/60 border border-white/10 space-y-4">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-300">{object.diagram.metricLabel}</span>
                  <span className="text-cyan-300 font-bold tabular-nums">
                    {sliderVal.toFixed(1)} {object.diagram.unit}
                  </span>
                </div>
                <input
                  type="range"
                  min={object.diagram.minVal}
                  max={object.diagram.maxVal}
                  step={(object.diagram.maxVal - object.diagram.minVal) / 100}
                  value={sliderVal}
                  onChange={(e) => setSliderVal(parseFloat(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />

                {/* Animated Interactive SVG Diagram */}
                <div className="h-44 w-full rounded-xl bg-[#04030a] border border-white/10 flex items-center justify-center p-4 relative overflow-hidden">
                  {object.diagram.type === 'attention-matrix' && (
                    <div className="w-full flex items-center justify-around gap-2 text-center font-mono text-xs">
                      {[0.1, 0.45, 0.88, 0.25, 0.65].map((w, idx) => {
                        const dynamicH = Math.min(100, Math.max(15, (w * sliderVal * 60) % 100));
                        return (
                          <div key={idx} className="flex flex-col items-center gap-2 flex-1">
                            <div
                              className="w-full rounded-md bg-gradient-to-t from-violet-600 to-cyan-400 transition-all duration-150"
                              style={{ height: `${dynamicH}%` }}
                            />
                            <span className="text-[10px] text-slate-400">Head {idx + 1}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {object.diagram.type === 'vertical-arcology' && (
                    <div className="relative w-full h-full flex items-center justify-center">
                      <div className="w-24 h-full border border-cyan-400/40 rounded-t-xl bg-gradient-to-t from-cyan-950/40 to-transparent flex flex-col justify-around p-2">
                        <div className="text-[9px] font-mono text-center text-cyan-300">Upper Sky-port</div>
                        <div className="h-0.5 bg-cyan-400/50" />
                        <div className="text-[9px] font-mono text-center text-emerald-300">Biophilic Tier</div>
                        <div className="h-0.5 bg-cyan-400/50" />
                        <div className="text-[9px] font-mono text-center text-slate-400">Foundation</div>
                      </div>
                      <div className="ml-6 space-y-1 font-mono text-xs">
                        <div className="text-cyan-300">Draft Inflow: {(sliderVal * 1.8).toFixed(1)} m³/s</div>
                        <div className="text-emerald-300">Passive Cooling: -8.4 °C</div>
                        <div className="text-slate-400">Grid Neutral: 100% Certified</div>
                      </div>
                    </div>
                  )}

                  {object.diagram.type === 'crispr-nuclease' && (
                    <div className="w-full flex flex-col items-center justify-center gap-2 font-mono text-xs">
                      <div className="flex gap-2">
                        {['5’', 'N', 'G', 'G', '—', 'A', 'T', 'G', 'C', '3’'].map((char, i) => (
                          <span
                            key={i}
                            className={`px-2 py-1 rounded ${
                              i >= 1 && i <= 3
                                ? 'bg-cyan-500 text-slate-950 font-bold'
                                : 'bg-white/10 text-white'
                            }`}
                          >
                            {char}
                          </span>
                        ))}
                      </div>
                      <div className="text-[11px] text-emerald-300 mt-2">
                        Target Cleavage Precision: {(100 - sliderVal * 0.1).toFixed(2)}%
                      </div>
                    </div>
                  )}

                  {object.diagram.type === 'orbital-gravity' && (
                    <div className="flex items-center gap-6 font-mono text-xs">
                      <div className="relative w-24 h-24 rounded-full border-2 border-dashed border-cyan-400 animate-spin flex items-center justify-center [animation-duration:8s]">
                        <div className="w-3 h-3 rounded-full bg-cyan-400" />
                      </div>
                      <div className="space-y-1">
                        <div className="text-cyan-300 font-bold">
                          Effective Gravity: {(sliderVal / 9.81).toFixed(2)} G
                        </div>
                        <div className="text-slate-400">Centripetal: a = ω² · r</div>
                        <div className="text-emerald-300">Bone Density Retention: 99.4%</div>
                      </div>
                    </div>
                  )}

                  {object.diagram.type === 'kinematic-joints' && (
                    <div className="w-full flex items-center justify-center gap-4 font-mono text-xs">
                      <div className="space-y-1 text-slate-300">
                        <div>Joint θ1: {sliderVal.toFixed(1)}°</div>
                        <div>Joint θ2: {(sliderVal * 0.75).toFixed(1)}°</div>
                        <div>Joint θ3: {(-sliderVal * 0.5).toFixed(1)}°</div>
                      </div>
                      <div className="h-16 w-0.5 bg-white/20" />
                      <div className="space-y-1 text-cyan-300 font-bold">
                        <div>End-Effector X: {(Math.cos((sliderVal * Math.PI) / 180) * 1.8).toFixed(3)} m</div>
                        <div>End-Effector Y: {(Math.sin((sliderVal * Math.PI) / 180) * 1.8 + 0.4).toFixed(3)} m</div>
                        <div className="text-emerald-300 text-[10px]">Repeatability: ±0.8 µm</div>
                      </div>
                    </div>
                  )}

                  {object.diagram.type === 'fusion-confinement' && (
                    <div className="w-full flex items-center justify-around font-mono text-xs">
                      <div className="relative w-28 h-28 rounded-full border-4 border-amber-400/60 flex items-center justify-center bg-radial from-violet-600/40 via-transparent to-transparent">
                        <span className="text-[10px] text-amber-300 font-bold">PLASMA</span>
                      </div>
                      <div className="space-y-1 text-slate-300">
                        <div className="text-amber-300">Lawson Index: n · T · τ &gt; 3×10²¹</div>
                        <div className="text-cyan-300 font-bold">
                          Q Gain: {(sliderVal / 10).toFixed(1)}
                        </div>
                        <div className="text-emerald-300">Thermal Output: {(sliderVal * 14).toFixed(0)} MW</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'what' && (
            <div className="space-y-6">
              <p className="text-base sm:text-lg leading-relaxed text-slate-100 font-light">
                {object.whatIsIt}
              </p>

              {/* Technical Specifications Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-white/10">
                {object.specs.map((spec) => (
                  <div key={spec.label} className="p-3.5 rounded-2xl bg-white/5 border border-white/10">
                    <div className="text-[10px] font-mono text-slate-400 uppercase">{spec.label}</div>
                    <div className="text-sm font-bold text-cyan-300 font-mono mt-1">{spec.value}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'problem' && (
            <div className="space-y-6">
              <div className="p-5 rounded-2xl bg-rose-950/20 border border-rose-500/30 space-y-2">
                <div className="text-xs font-mono text-rose-300 uppercase">
                  Historical Bottleneck Prior to 2046
                </div>
                <p className="text-sm leading-relaxed text-slate-200">{object.problemSolved}</p>
              </div>

              <div className="p-5 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-2">
                <div className="text-xs font-mono text-emerald-300 uppercase flex items-center gap-1.5">
                  <CheckCircle2 size={14} />
                  <span>Verified 2046 Technological Solution</span>
                </div>
                <p className="text-sm leading-relaxed text-slate-200">
                  {object.title} bridges theoretical mathematics with industrial-scale reality, solving the core physical bottleneck through zero-loss quantum coordination and bio-engineered materials.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'impact' && (
            <div className="space-y-6">
              <p className="text-base sm:text-lg leading-relaxed text-slate-100 font-light">
                {object.impact2046}
              </p>

              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between text-xs font-mono text-slate-400">
                <span>Domain: {room.domain}</span>
                <span className="text-cyan-300">{room.horizonYear}</span>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};
