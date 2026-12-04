import React, { useState } from 'react';
import { ArrowRight, Calendar, CheckCircle2, Layers, ShoppingBag, Sparkles, X } from 'lucide-react';

export interface ShowcaseProject {
  id: string;
  title: string;
  category: string;
  desc: string;
  image: string;
  metric: string;
  tech: string[];
}

interface ProjectPreviewModalProps {
  project: ShowcaseProject | null;
  onClose: () => void;
  onRequestSimilar: (projectTitle: string) => void;
}

export const ProjectPreviewModal: React.FC<ProjectPreviewModalProps> = ({
  project,
  onClose,
  onRequestSimilar,
}) => {
  const [imgError, setImgError] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'interactive'>('interactive');

  // Interactive demo states for each showcase category
  const [guests, setGuests] = useState(2);
  const [seating, setSeating] = useState('Chef Counter');
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  const [treatment, setTreatment] = useState('Cellular Hydra-Sculpt');
  const [coatSize, setCoatSize] = useState('M');
  const [cartAdded, setCartAdded] = useState(false);

  const [aiQuery, setAiQuery] = useState('Summarize Q3 enterprise renewal risks across EMEA accounts');
  const [flightRoute, setFlightRoute] = useState('London (FAB) → Zurich (ZRH)');

  if (!project) return null;

  const renderInteractivePreview = () => {
    switch (project.id) {
      case 'luxury-restaurant':
        return (
          <div className="rounded-xl bg-black/50 border border-white/10 p-5 space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Live Reservation Widget Preview</span>
              <span className="font-mono text-violet-300">Aura Prime · Mayfair</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Party Size</label>
                <div className="flex gap-2">
                  {[2, 4, 6].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => {
                        setGuests(n);
                        setBookingConfirmed(false);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        guests === n ? 'bg-violet-600 text-white' : 'bg-white/5 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {n} Guests
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Experience Zone</label>
                <div className="flex gap-2">
                  {['Chef Counter', 'Private Vault'].map((zone) => (
                    <button
                      key={zone}
                      type="button"
                      onClick={() => {
                        setSeating(zone);
                        setBookingConfirmed(false);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        seating === zone ? 'bg-violet-600 text-white' : 'bg-white/5 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {zone}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-white/10">
              <span className="text-xs text-slate-300">
                {bookingConfirmed
                  ? `Confirmed: ${guests} guests · ${seating} at 20:00`
                  : `Available tonight: 20:00 · ${seating}`}
              </span>
              <button
                type="button"
                onClick={() => setBookingConfirmed(true)}
                className="px-4 py-2 rounded-lg bg-white text-slate-950 text-xs font-semibold hover:bg-slate-200 transition-colors"
              >
                {bookingConfirmed ? 'Table Held' : 'Hold Table'}
              </button>
            </div>
          </div>
        );

      case 'beauty-center':
        return (
          <div className="rounded-xl bg-black/50 border border-white/10 p-5 space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Interactive Treatment Configurator</span>
              <span className="font-mono text-sky-300">Lumière Aesthetics</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {['Cellular Hydra-Sculpt', 'Laser Luminance', 'Cryo Lift'].map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setTreatment(item);
                    setBookingConfirmed(false);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    treatment === item ? 'bg-violet-600 text-white' : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
              <span className="text-slate-300">
                {bookingConfirmed
                  ? `Consultation scheduled for ${treatment}`
                  : `Selected: ${treatment} · 60 min · Specialist Dr. Moreau`}
              </span>
              <button
                type="button"
                onClick={() => setBookingConfirmed(true)}
                className="px-4 py-2 rounded-lg bg-violet-600 text-white font-semibold hover:bg-violet-500 transition-colors"
              >
                {bookingConfirmed ? 'Booked' : 'Reserve Slot'}
              </button>
            </div>
          </div>
        );

      case 'ecommerce':
        return (
          <div className="rounded-xl bg-black/50 border border-white/10 p-5 space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Headless Commerce Quick-Configure</span>
              <span className="font-mono text-slate-200 tabular-nums">$1,480 USD</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex gap-2">
                {['XS', 'S', 'M', 'L'].map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => {
                      setCoatSize(sz);
                      setCartAdded(false);
                    }}
                    className={`w-9 h-9 rounded-lg text-xs font-semibold transition-colors ${
                      coatSize === sz ? 'bg-white text-slate-950' : 'bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setCartAdded(true)}
                className="px-4 py-2 rounded-lg bg-violet-600 text-white text-xs font-semibold hover:bg-violet-500 transition-colors inline-flex items-center gap-2"
              >
                <ShoppingBag size={14} />
                {cartAdded ? `Added Size ${coatSize}` : 'Add to Bag'}
              </button>
            </div>
          </div>
        );

      case 'ai-assistant':
        return (
          <div className="rounded-xl bg-black/50 border border-white/10 p-5 space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Enterprise Knowledge Copilot Preview</span>
              <span className="font-mono text-violet-300">RAG Latency · 180ms</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                'Summarize Q3 enterprise renewal risks across EMEA accounts',
                'Check SOC2 vendor compliance clauses in Master Agreement',
              ].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setAiQuery(q)}
                  className={`px-3 py-1.5 rounded-lg text-xs text-left transition-colors ${
                    aiQuery === q ? 'bg-violet-600/30 border border-violet-400/50 text-white' : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
            <div className="p-3 rounded-lg bg-[#05050A] border border-white/10 text-xs text-slate-300 leading-relaxed">
              <span className="text-violet-300 font-semibold">Synthesized Answer: </span>
              {aiQuery.includes('EMEA')
                ? '3 EMEA enterprise accounts show contract expansion opportunities (+24% ARR) with 1 pending security addendum due in 14 days.'
                : 'Section 14.2 mandates AES-256 encryption at rest and 24-hour incident notification across all EU/US sub-processors.'}
            </div>
          </div>
        );

      default:
        return (
          <div className="rounded-xl bg-black/50 border border-white/10 p-5 space-y-4">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Live Charter Route Estimator</span>
              <span className="font-mono text-sky-300">Veloce Fleet Portal</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {['London (FAB) → Zurich (ZRH)', 'New York (TEB) → Miami (OPF)', 'Dubai (DWC) → Geneva (GVA)'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setFlightRoute(r)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    flightRoute === r ? 'bg-violet-600 text-white' : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
              <span className="text-slate-300">
                <Calendar size={13} className="inline mr-1.5 text-violet-300" />
                {flightRoute} · Heavy Jet Ready in 3 hrs
              </span>
              <span className="font-mono text-white font-semibold tabular-nums">Est. $14,200</span>
            </div>
          </div>
        );
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
    >
      <div
        className="relative max-w-3xl w-full rounded-2xl bg-[#0B0B14] border border-white/15 overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close project preview"
          className="absolute top-4 right-4 z-20 text-slate-300 hover:text-white p-2 rounded-lg bg-black/70 hover:bg-black transition-colors"
        >
          <X size={18} />
        </button>

        <div className="relative h-64 sm:h-72 bg-[#070710]">
          {!imgError ? (
            <img
              src={project.image}
              alt={project.title}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-violet-950/60 via-[#0B0B14] to-sky-950/40 text-slate-300 gap-2">
              <Layers size={28} className="text-violet-400" />
              <span className="text-sm font-semibold">{project.title}</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B14] via-[#0B0B14]/35 to-transparent" />
        </div>

        <div className="p-7 sm:p-8 -mt-10 relative z-10 space-y-5">
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
            <span className="text-violet-300 font-semibold">{project.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-sky-300 tabular-nums">{project.metric}</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h3 className="text-2xl sm:text-3xl font-bold text-white">{project.title}</h3>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-white/5 border border-white/10 self-start">
              <button
                type="button"
                onClick={() => setActiveTab('interactive')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  activeTab === 'interactive' ? 'bg-violet-600 text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                Live Preview
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('overview')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  activeTab === 'overview' ? 'bg-violet-600 text-white' : 'text-slate-300 hover:text-white'
                }`}
              >
                Architecture
              </button>
            </div>
          </div>

          {activeTab === 'interactive' ? (
            renderInteractivePreview()
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-slate-300 leading-relaxed">{project.desc}</p>
              <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-slate-400">
                {project.tech.map((t, i) => (
                  <React.Fragment key={t}>
                    {i > 0 && <span aria-hidden="true">/</span>}
                    <span className="text-slate-200">{t}</span>
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-3 border-t border-white/10">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <CheckCircle2 size={15} className="text-violet-400" />
              <span>Production Deployment Ready</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-200 text-xs font-medium transition-colors"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => onRequestSimilar(project.title)}
                className="px-5 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold transition-colors inline-flex items-center gap-2"
              >
                <Sparkles size={14} /> Build Similar Flagship <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
