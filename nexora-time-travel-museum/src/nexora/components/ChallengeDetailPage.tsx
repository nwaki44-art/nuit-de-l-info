// @ts-nocheck -- imported source; strict-index checks not yet applied
import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Cpu,
  ExternalLink,
  FlaskConical,
  Layers,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { ChallengeItem, ChallengeSubmission } from '../data/challenges';
import { MUSEUM_EXHIBITS } from '../data/museumArchive';
import { PortalScene } from './PortalScene';

interface ChallengeDetailPageProps {
  challenge: ChallengeItem;
  completedObjectiveIds: string[];
  onToggleObjective: (objectiveId: string) => void;
  submissions: ChallengeSubmission[];
  onAddSubmission: (submission: ChallengeSubmission) => void;
  onBack: () => void;
}

function relativeLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return 0;
  const rgb = [0, 2, 4].map((idx) => {
    const val = parseInt(clean.slice(idx, idx + 2), 16) / 255;
    return val <= 0.03928 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const ChallengeInteractiveDemo: React.FC<{ challenge: ChallengeItem }> = ({ challenge }) => {
  // 1. Museum National Subject: Offline Archive Search & Curatorial Audio Accessibility Check
  const [museumQuery, setMuseumQuery] = useState('DNA');
  // 2. Copilote Responsable: Degraded Fallback & Token Budget Guardrail Simulator
  const [copilotOffline, setCopilotOffline] = useState(false);
  const [copilotPrompt, setCopilotPrompt] = useState('List quantum exhibits in NEXORA');
  // 3. Frugal AI Challenge: Transfer Payload & Hardware Footprint Calculator
  const [bundleKb, setBundleKb] = useState(145);
  const [requestsPerVisit, setRequestsPerVisit] = useState(4);
  // 4. MCP Inspector: Live JSON-RPC 2.0 Tool Call Inspector querying MUSEUM_EXHIBITS
  const [mcpToolQuery, setMcpToolQuery] = useState('Fusion');
  // 5. All-in UX & Accessibility: Real WCAG 2.1 AA/AAA Contrast Verifier
  const [fgColor, setFgColor] = useState('#F1F5F9');
  const [bgColor, setBgColor] = useState('#0B0B14');
  // 6. NIRD Open-Source Longevity Estimator
  const [deviceFleet, setDeviceFleet] = useState(40);
  const [extraYears, setExtraYears] = useState(4);

  const mcpResults = useMemo(() => {
    const q = mcpToolQuery.trim().toLowerCase();
    return MUSEUM_EXHIBITS.filter(
      (e) =>
        !q ||
        e.title.toLowerCase().includes(q) ||
        e.domain.toLowerCase().includes(q) ||
        e.summary.toLowerCase().includes(q)
    ).slice(0, 3);
  }, [mcpToolQuery]);

  if (challenge.id === 'musee-reussites-humanite') {
    const matches = MUSEUM_EXHIBITS.filter(
      (e) =>
        e.title.toLowerCase().includes(museumQuery.trim().toLowerCase()) ||
        e.domain.toLowerCase().includes(museumQuery.trim().toLowerCase())
    );
    return (
      <div className="space-y-3 text-xs">
        <p className="text-slate-300">
          Test live offline-ready catalog indexing against verified NEXORA exhibits (2006–2046 museum alignment):
        </p>
        <input
          type="text"
          value={museumQuery}
          onChange={(e) => setMuseumQuery(e.target.value)}
          placeholder="Search exhibits (e.g., DNA, Turing, Fusion)..."
          className="w-full rounded-xl bg-[#05050A] border border-white/10 px-3.5 py-2 text-white focus:outline-none focus:border-violet-500"
        />
        <div className="space-y-1.5 font-mono">
          {matches.slice(0, 3).map((m) => (
            <div key={m.id} className="p-2.5 rounded-lg bg-[#05050A] border border-white/10 flex justify-between gap-3">
              <span className="text-slate-200 truncate">{m.title}</span>
              <span className="text-violet-300 shrink-0">{m.accessionNumber}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (challenge.id === 'copilote-responsable') {
    const tokensEst = Math.max(12, copilotPrompt.trim().split(/\s+/).length * 3);
    const inScope = /museum|exhibit|quantum|fusion|dna|nuit|challenge|nexora/i.test(copilotPrompt);
    return (
      <div className="space-y-3 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-slate-300">Simulate Copilote boundary &amp; degraded fallback mode:</span>
          <button
            type="button"
            onClick={() => setCopilotOffline((p) => !p)}
            className={`px-3 py-1.5 rounded-lg font-mono font-semibold border transition-colors ${
              copilotOffline
                ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
            }`}
          >
            {copilotOffline ? 'Mode: Degraded Deterministic' : 'Mode: Server API Proxy'}
          </button>
        </div>
        <input
          type="text"
          value={copilotPrompt}
          onChange={(e) => setCopilotPrompt(e.target.value)}
          className="w-full rounded-xl bg-[#05050A] border border-white/10 px-3.5 py-2 text-white focus:outline-none focus:border-sky-400"
        />
        <div className="p-3 rounded-xl bg-[#05050A] border border-white/10 font-mono space-y-1">
          <div className="text-slate-400">Est. Prompt Tokens: {tokensEst} · PII Shield: Active</div>
          <div className={inScope ? 'text-emerald-300' : 'text-amber-300'}>
            {copilotOffline
              ? 'Deterministic Fallback Active: Serving cached local JSON index with zero cloud token expenditure.'
              : inScope
                ? 'In-Scope Route: Forwarded cleanly through server-side /api/assistant proxy.'
                : 'Scope Guardrail Triggered: Outside museum domain—returns honest uncertainty prompt.'}
          </div>
        </div>
      </div>
    );
  }

  if (challenge.id === 'frugal-ai-challenge') {
    // Estimated Wh per 100 visits based on Sustainable Web Design benchmark (~0.81 kWh/GB transfer)
    const mbPer100 = (bundleKb * requestsPerVisit * 100) / 1024;
    const gCo2PerVisit = ((bundleKb * requestsPerVisit) / 1048576) * 442; // 442 gCO2e/kWh avg
    const compliant = bundleKb <= 250 && requestsPerVisit <= 6;
    return (
      <div className="space-y-3 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1">
            <span className="flex justify-between text-slate-300">
              <span>Initial Payload</span>
              <span className="font-mono text-sky-300">{bundleKb} KB</span>
            </span>
            <input
              type="range"
              min={40}
              max={1200}
              step={15}
              value={bundleKb}
              onChange={(e) => setBundleKb(Number(e.target.value))}
              className="w-full accent-sky-400"
            />
          </label>
          <label className="block space-y-1">
            <span className="flex justify-between text-slate-300">
              <span>Requests / Session</span>
              <span className="font-mono text-violet-300">{requestsPerVisit}</span>
            </span>
            <input
              type="range"
              min={1}
              max={25}
              value={requestsPerVisit}
              onChange={(e) => setRequestsPerVisit(Number(e.target.value))}
              className="w-full accent-violet-500"
            />
          </label>
        </div>
        <div className="p-3 rounded-xl bg-[#05050A] border border-white/10 font-mono flex flex-wrap justify-between gap-2">
          <span className="text-slate-300">100 Visits Transfer: {mbPer100.toFixed(1)} MB</span>
          <span className="text-slate-300">Est. CO2/visit: {gCo2PerVisit.toFixed(3)} g</span>
          <span className={compliant ? 'text-emerald-300 font-bold' : 'text-amber-300 font-bold'}>
            {compliant ? 'Frugal Budget Passed' : 'Reduce Asset Weight'}
          </span>
        </div>
      </div>
    );
  }

  if (challenge.id === 'ia-qua-demander') {
    const rpcPayload = {
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: {
        name: 'query_museum_archive',
        arguments: { query: mcpToolQuery, limit: 3 },
      },
    };
    return (
      <div className="space-y-3 text-xs">
        <p className="text-slate-300">
          Inspect a Model Context Protocol (MCP) JSON-RPC tool invocation against live NEXORA archive records:
        </p>
        <input
          type="text"
          value={mcpToolQuery}
          onChange={(e) => setMcpToolQuery(e.target.value)}
          placeholder="Tool argument query (e.g., Fusion, Quantum, 1952)..."
          className="w-full rounded-xl bg-[#05050A] border border-white/10 px-3.5 py-2 font-mono text-white focus:outline-none focus:border-violet-500"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-[11px]">
          <pre className="p-3 rounded-xl bg-[#05050A] border border-white/10 text-sky-300 overflow-x-auto">
            {JSON.stringify(rpcPayload, null, 2)}
          </pre>
          <pre className="p-3 rounded-xl bg-[#05050A] border border-white/10 text-emerald-300 overflow-x-auto">
            {JSON.stringify(
              {
                result: mcpResults.map((r) => ({
                  accession: r.accessionNumber,
                  title: r.title,
                  year: r.year,
                })),
              },
              null,
              2
            )}
          </pre>
        </div>
      </div>
    );
  }

  if (challenge.id === 'all-in-experience-utilisateur') {
    const ratio = contrastRatio(fgColor, bgColor);
    const passAA = ratio >= 4.5;
    const passAAA = ratio >= 7.0;
    return (
      <div className="space-y-3 text-xs">
        <div className="grid grid-cols-2 gap-4">
          <label className="flex items-center justify-between p-2.5 rounded-xl bg-[#05050A] border border-white/10">
            <span className="text-slate-300">Foreground</span>
            <input
              type="color"
              value={fgColor}
              onChange={(e) => setFgColor(e.target.value)}
              className="w-8 h-6 bg-transparent border-0 cursor-pointer"
            />
          </label>
          <label className="flex items-center justify-between p-2.5 rounded-xl bg-[#05050A] border border-white/10">
            <span className="text-slate-300">Background</span>
            <input
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="w-8 h-6 bg-transparent border-0 cursor-pointer"
            />
          </label>
        </div>
        <div
          className="p-4 rounded-xl border border-white/15 flex items-center justify-between gap-3"
          style={{ backgroundColor: bgColor, color: fgColor }}
        >
          <span className="font-semibold">Live WCAG 2.1 Contrast Sample</span>
          <span className="font-mono font-bold">
            {ratio.toFixed(2)}:1 · {passAAA ? 'AAA' : passAA ? 'AA' : 'Fail (<4.5:1)'}
          </span>
        </div>
      </div>
    );
  }

  // NIRD Sovereign Open-Source Hardware Longevity Estimator
  const savedKgCo2 = deviceFleet * 190 * (extraYears / 4); // ~190 kg CO2e embodied per laptop lifecycle avoided
  return (
    <div className="space-y-3 text-xs">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block space-y-1">
          <span className="flex justify-between text-slate-300">
            <span>School / Lab PCs Migrated to Open-Source</span>
            <span className="font-mono text-violet-300">{deviceFleet}</span>
          </span>
          <input
            type="range"
            min={10}
            max={300}
            step={10}
            value={deviceFleet}
            onChange={(e) => setDeviceFleet(Number(e.target.value))}
            className="w-full accent-violet-500"
          />
        </label>
        <label className="block space-y-1">
          <span className="flex justify-between text-slate-300">
            <span>Hardware Lifespan Extension</span>
            <span className="font-mono text-sky-300">+{extraYears} yrs</span>
          </span>
          <input
            type="range"
            min={1}
            max={8}
            value={extraYears}
            onChange={(e) => setExtraYears(Number(e.target.value))}
            className="w-full accent-sky-400"
          />
        </label>
      </div>
      <div className="p-3 rounded-xl bg-[#05050A] border border-white/10 font-mono flex flex-wrap justify-between gap-2">
        <span className="text-slate-300">Embodied Footprint Avoided:</span>
        <span className="text-emerald-300 font-bold tabular-nums">
          {Math.round(savedKgCo2).toLocaleString()} kg CO₂e
        </span>
      </div>
    </div>
  );
};

export const ChallengeDetailPage: React.FC<ChallengeDetailPageProps> = ({
  challenge,
  completedObjectiveIds,
  onToggleObjective,
  submissions,
  onAddSubmission,
  onBack,
}) => {
  const [authorName, setAuthorName] = useState('');
  const [authorEmail, setAuthorEmail] = useState('');
  const [solutionUrl, setSolutionUrl] = useState('');
  const [approachSummary, setApproachSummary] = useState('');
  const [selectedStack, setSelectedStack] = useState<string[]>(challenge.recommendedStack.slice(0, 2));

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [latestSubmission, setLatestSubmission] = useState<ChallengeSubmission | null>(null);

  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [aiReview, setAiReview] = useState('');

  const checkedCount = challenge.objectives.filter((o) =>
    completedObjectiveIds.includes(o.id)
  ).length;
  const objectiveProgress =
    challenge.objectives.length > 0
      ? Math.round((checkedCount / challenge.objectives.length) * 100)
      : 0;
  const isCompleted = submissions.length > 0;

  const toggleStackTag = (tag: string) => {
    setSelectedStack((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError('');
    try {
      const res = await fetch('/api/challenges/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          challengeId: challenge.id,
          challengeTitle: challenge.title,
          authorName,
          authorEmail,
          solutionUrl,
          approachSummary,
          stack: selectedStack,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submission failed');

      const record: ChallengeSubmission = {
        submissionId: data.submissionId,
        challengeId: challenge.id,
        authorName: data.authorName,
        authorEmail: data.authorEmail,
        solutionUrl: data.solutionUrl,
        approachSummary: data.approachSummary,
        stack: data.stack,
        submittedAt: data.submittedAt,
        aiReview: aiReview || undefined,
      };
      onAddSubmission(record);
      setLatestSubmission(record);
    } catch (err: any) {
      setSubmitError(err.message || 'Unable to submit solution.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRunAiReview = async () => {
    if (!approachSummary.trim()) {
      setReviewError('Write your technical approach summary first to request an AI architecture review.');
      return;
    }
    setReviewLoading(true);
    setReviewError('');
    try {
      const res = await fetch('/api/challenges/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          challengeTitle: challenge.title,
          objectives: challenge.objectives.map((o) => o.title),
          approachSummary,
          solutionUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Review failed');
      setAiReview(data.review);
    } catch (err: any) {
      setReviewError(err.message || 'Unable to run AI review.');
    } finally {
      setReviewLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.3 }}
      className="min-h-screen bg-[#04040A] text-[#F1F5F9]"
    >
      <section className="relative pt-28 pb-16 px-6 lg:px-12 border-b border-white/10 overflow-hidden">
        <PortalScene accentHex={challenge.accentHex} activeCategory={challenge.category} intensity="detail" />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              'linear-gradient(180deg, rgba(4,4,10,0.68) 0%, rgba(4,4,10,0.82) 60%, rgba(4,4,10,0.98) 100%)',
          }}
        />

        <div className="relative z-10 max-w-6xl mx-auto space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B0B14]/90 border border-white/15 hover:border-violet-400/50 text-xs font-semibold text-slate-200 hover:text-white transition-colors"
            >
              <ArrowLeft size={15} /> Back to Challenge Portal
            </button>

            {challenge.sourceUrl && (
              <a
                href={challenge.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-sky-300 hover:underline"
              >
                Official Nuit de l&apos;Info Portal <ExternalLink size={13} />
              </a>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
            <span className="font-mono text-violet-300">Challenge {challenge.index}</span>
            <span aria-hidden="true">·</span>
            <span className="text-white font-medium">{challenge.partner}</span>
            <span aria-hidden="true">·</span>
            <span>{challenge.edition}</span>
            <span aria-hidden="true">·</span>
            <span>{challenge.category}</span>
            <span aria-hidden="true">·</span>
            <span className="text-sky-300 font-medium">{challenge.difficulty}</span>
            {isCompleted && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-300 font-semibold inline-flex items-center gap-1">
                  <CheckCircle2 size={13} /> Submitted
                </span>
              </>
            )}
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white max-w-4xl">
            {challenge.title}
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-3xl leading-relaxed">
            {challenge.overview}
          </p>

          <div className="max-w-xl p-4 rounded-xl bg-[#0B0B14]/95 border border-white/15">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="text-slate-300 font-medium">
                Objectives Verified ({checkedCount} of {challenge.objectives.length})
              </span>
              <span className="font-mono tabular-nums text-violet-300 font-semibold">
                {objectiveProgress}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${objectiveProgress}%`,
                  background: `linear-gradient(90deg, ${challenge.accentHex}, #38BDF8)`,
                }}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 px-6 lg:px-12">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-10">
            <div className="p-7 rounded-2xl bg-[#0B0B14] border border-white/10 space-y-3">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Layers size={18} className="text-violet-400" /> Official Challenge Context
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {challenge.scenario}
              </p>
            </div>

            {/* Interactive Challenge Demonstration Sandbox */}
            <div className="p-7 rounded-2xl bg-[#080814] border border-violet-500/30 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <FlaskConical size={18} style={{ color: challenge.accentHex }} />
                  Interactive Challenge Demonstration
                </h2>
                <span className="text-[11px] font-mono text-slate-400">Live Verification Sandbox</span>
              </div>
              <ChallengeInteractiveDemo challenge={challenge} />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">Interactive Objectives Checklist</h2>
                <span className="text-xs text-slate-400">Click objectives to track progress</span>
              </div>

              <div className="space-y-3">
                {challenge.objectives.map((obj) => {
                  const checked = completedObjectiveIds.includes(obj.id);
                  return (
                    <button
                      key={obj.id}
                      type="button"
                      onClick={() => onToggleObjective(obj.id)}
                      className={`w-full text-left p-5 rounded-xl border transition-colors flex items-start gap-4 ${
                        checked
                          ? 'bg-violet-950/25 border-violet-500/50'
                          : 'bg-[#0B0B14] border-white/10 hover:border-white/25'
                      }`}
                    >
                      <span className="mt-0.5 shrink-0">
                        {checked ? (
                          <CheckCircle2 size={20} className="text-violet-400" />
                        ) : (
                          <Circle size={20} className="text-slate-500" />
                        )}
                      </span>
                      <div>
                        <div className={`text-sm font-semibold mb-1 ${checked ? 'text-white' : 'text-slate-200'}`}>
                          {obj.title}
                        </div>
                        <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{obj.detail}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 rounded-2xl bg-[#0B0B14] border border-white/10 space-y-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <ShieldCheck size={16} className="text-sky-400" /> Key Constraints
                </h3>
                <ul className="space-y-2.5 text-xs sm:text-sm text-slate-300">
                  {challenge.constraints.map((c) => (
                    <li key={c} className="flex items-start gap-2">
                      <span className="text-sky-400 mt-0.5">·</span>
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-6 rounded-2xl bg-[#0B0B14] border border-white/10 space-y-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Cpu size={16} className="text-violet-400" /> Expected Deliverables
                </h3>
                <ul className="space-y-2.5 text-xs sm:text-sm text-slate-300">
                  {challenge.deliverables.map((d) => (
                    <li key={d} className="flex items-start gap-2">
                      <span className="text-violet-400 mt-0.5">·</span>
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="p-7 rounded-2xl bg-[#0B0B14] border border-white/15 space-y-5">
              <div>
                <p className="text-xs text-violet-300 font-medium mb-1">Portal Transmission</p>
                <h2 className="text-xl font-bold text-white">Submit Your Solution</h2>
              </div>

              {submitError && (
                <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-500/30 text-rose-200 text-xs">
                  {submitError}
                </div>
              )}

              {latestSubmission && (
                <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/30 space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-emerald-300 font-semibold">
                    <span>Submission Verified</span>
                    <span className="font-mono">{latestSubmission.submissionId}</span>
                  </div>
                  <p className="text-xs text-slate-300">
                    Recorded for {latestSubmission.authorName}. Progress updated.
                  </p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="sub-name" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Team or Builder Name *
                  </label>
                  <input
                    id="sub-name"
                    type="text"
                    required
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Team Nova"
                    className="w-full rounded-xl bg-[#05050A] border border-white/10 px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
                  />
                </div>

                <div>
                  <label htmlFor="sub-email" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Contact Email (optional)
                  </label>
                  <input
                    id="sub-email"
                    type="email"
                    value={authorEmail}
                    onChange={(e) => setAuthorEmail(e.target.value)}
                    placeholder="team@university.edu"
                    className="w-full rounded-xl bg-[#05050A] border border-white/10 px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
                  />
                </div>

                <div>
                  <label htmlFor="sub-url" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Repository or Deployed URL *
                  </label>
                  <input
                    id="sub-url"
                    type="url"
                    required
                    value={solutionUrl}
                    onChange={(e) => setSolutionUrl(e.target.value)}
                    placeholder="https://github.com/team/nuit-de-linfo-2026"
                    className="w-full rounded-xl bg-[#05050A] border border-white/10 px-4 py-2.5 text-sm text-white focus:outline-none focus:border-violet-500"
                  />
                </div>

                <div>
                  <span className="block text-xs font-medium text-slate-300 mb-2">Stack Used</span>
                  <div className="flex flex-wrap gap-1.5">
                    {challenge.recommendedStack.map((tag) => {
                      const active = selectedStack.includes(tag);
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => toggleStackTag(tag)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                            active
                              ? 'bg-violet-600 text-white'
                              : 'bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10'
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label htmlFor="sub-summary" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Technical Approach Summary *
                  </label>
                  <textarea
                    id="sub-summary"
                    required
                    rows={4}
                    value={approachSummary}
                    onChange={(e) => setApproachSummary(e.target.value)}
                    placeholder="Describe your architecture, accessibility safeguards, and verification approach..."
                    className="w-full rounded-xl bg-[#05050A] border border-white/10 p-3.5 text-sm text-white focus:outline-none focus:border-violet-500 resize-none"
                  />
                </div>

                <div className="flex flex-col gap-2.5 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-xs font-semibold transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <Send size={14} />
                    {submitting ? 'Submitting Solution...' : 'Submit Solution'}
                  </button>

                  <button
                    type="button"
                    onClick={handleRunAiReview}
                    disabled={reviewLoading}
                    className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 disabled:opacity-50 text-white text-xs font-semibold transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <Sparkles size={14} className="text-sky-300" />
                    {reviewLoading ? 'Analyzing Architecture...' : 'Get AI Architect Feedback'}
                  </button>
                </div>
              </form>

              {reviewError && (
                <div className="p-3 rounded-lg bg-rose-950/40 border border-rose-500/30 text-rose-200 text-xs">
                  {reviewError}
                </div>
              )}

              {aiReview && (
                <div className="p-4 rounded-xl bg-[#05050A] border border-sky-500/30 space-y-2">
                  <div className="text-xs font-semibold text-sky-300">Principal Architect Review</div>
                  <div className="text-xs text-slate-300 whitespace-pre-wrap leading-relaxed max-h-56 overflow-y-auto">
                    {aiReview}
                  </div>
                </div>
              )}
            </div>

            {submissions.length > 0 && (
              <div className="p-6 rounded-2xl bg-[#0B0B14] border border-white/10 space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white">Your Submissions</span>
                  <span className="font-mono text-slate-400 tabular-nums">{submissions.length} logged</span>
                </div>
                <div className="space-y-3">
                  {submissions.map((sub) => (
                    <div
                      key={sub.submissionId}
                      className="p-3.5 rounded-xl bg-[#05050A] border border-white/10 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-white">{sub.authorName}</span>
                        <span className="font-mono text-violet-300">{sub.submissionId}</span>
                      </div>
                      <a
                        href={sub.solutionUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-sky-300 hover:underline inline-flex items-center gap-1 break-all"
                      >
                        {sub.solutionUrl} <ExternalLink size={11} />
                      </a>
                      <p className="text-xs text-slate-400 line-clamp-2">{sub.approachSummary}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </motion.div>
  );
};
