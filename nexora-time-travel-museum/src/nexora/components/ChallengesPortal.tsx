import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Compass,
  ExternalLink,
  Search,
  Sparkles,
  Trophy,
} from 'lucide-react';
import {
  ChallengeCategory,
  ChallengeDifficulty,
  ChallengeItem,
  ChallengeSubmission,
} from '../data/challenges';
import { usePlatform } from '../context/PlatformContext';
import { PortalScene } from './PortalScene';
import { ChallengeDetailPage } from './ChallengeDetailPage';

interface ChallengesPortalProps {
  initialSlug?: string | null;
  onExitPortal: () => void;
  onSelectChallengeSlug?: (slug: string | null) => void;
}

const STORAGE_SUBMISSIONS_KEY = 'novara_challenges_submissions_v2';

const PortalEmblem: React.FC<{ category: ChallengeCategory; accent: string }> = ({
  category,
  accent,
}) => {
  return (
    <div
      className="w-11 h-11 rounded-xl flex items-center justify-center border border-white/15 shrink-0"
      style={{
        background: `radial-gradient(circle at 30% 30%, ${accent}33, rgba(11,11,20,0.9))`,
      }}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        {category === 'AI & Agents' && (
          <>
            <circle cx="12" cy="12" r="7" stroke={accent} strokeWidth="1.6" />
            <circle cx="12" cy="12" r="2.5" fill="#E2E8F0" />
          </>
        )}
        {category === 'National Subject' && (
          <>
            <polygon points="12,3 20,8 20,16 12,21 4,16 4,8" stroke={accent} strokeWidth="1.6" />
            <path d="M12 3v18M4 8l8 4 8-4" stroke="#94A3B8" strokeWidth="1.2" />
          </>
        )}
        {category === 'Interoperability' && (
          <>
            <rect x="4" y="5" width="5" height="5" rx="1" stroke={accent} strokeWidth="1.6" />
            <rect x="15" y="14" width="5" height="5" rx="1" stroke="#38BDF8" strokeWidth="1.6" />
            <path d="M9 7.5h4.5a2 2 0 0 1 2 2V14" stroke="#CBD5E1" strokeWidth="1.4" />
          </>
        )}
        {category === 'UX & Accessibility' && (
          <>
            <circle cx="12" cy="7" r="2.2" stroke={accent} strokeWidth="1.6" />
            <path d="M6 12h12M12 12v7M9 19l3-4 3 4" stroke="#CBD5E1" strokeWidth="1.5" />
          </>
        )}
        {category === 'Frugal & Offline' && (
          <>
            <rect x="4" y="12" width="4" height="7" stroke={accent} strokeWidth="1.6" />
            <rect x="10" y="7" width="4" height="12" stroke="#38BDF8" strokeWidth="1.6" />
            <rect x="16" y="4" width="4" height="15" stroke="#CBD5E1" strokeWidth="1.6" />
          </>
        )}
      </svg>
    </div>
  );
};

interface ChallengeCard3DProps {
  challenge: ChallengeItem;
  completedObjectivesCount: number;
  submissionCount: number;
  onEnter: () => void;
}

const ChallengeCard3D: React.FC<ChallengeCard3DProps> = ({
  challenge,
  completedObjectivesCount,
  submissionCount,
  onEnter,
}) => {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, mx: 50, my: 50 });

  const totalObj = Math.max(challenge.objectives.length, 1);
  const pct = Math.round((completedObjectivesCount / totalObj) * 100);
  const completed = submissionCount > 0;

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - y) * 10,
      ry: (x - 0.5) * 10,
      mx: x * 100,
      my: y * 100,
    });
  };

  return (
    <button
      type="button"
      onClick={onEnter}
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0, mx: 50, my: 50 })}
      style={{
        transform: `perspective(950px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition:
          tilt.rx === 0 && tilt.ry === 0
            ? 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)'
            : 'transform 60ms linear',
      }}
      className="group relative text-left rounded-3xl bg-[#0B0B16] border border-white/10 hover:border-violet-400/60 p-8 flex flex-col justify-between overflow-hidden shadow-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 min-h-[360px]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-70 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background: `radial-gradient(380px circle at ${tilt.mx}% ${tilt.my}%, ${challenge.accentHex}33, transparent 75%)`,
        }}
      />

      <div className="relative z-10 w-full space-y-5">
        <div className="flex items-center justify-between gap-4">
          <PortalEmblem category={challenge.category} accent={challenge.accentHex} />
          <div className="text-right font-mono text-xs text-slate-400">
            <span className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-white">
              {challenge.index}
            </span>
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <span style={{ color: challenge.accentHex }} className="font-semibold">
              {challenge.category}
            </span>
            <span className="text-slate-500">·</span>
            <span className="text-slate-400">{challenge.difficulty}</span>
          </div>

          <h3 className="text-2xl font-extrabold text-white group-hover:text-violet-200 transition-colors tracking-tight">
            {challenge.title}
          </h3>
          <p className="text-xs font-mono text-slate-400">{challenge.partner}</p>
          <p className="text-xs sm:text-sm text-slate-300 line-clamp-2 leading-relaxed">
            {challenge.tagline}
          </p>
        </div>
      </div>

      <div className="relative z-10 w-full pt-6 mt-6 border-t border-white/10 space-y-3.5">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-slate-400">
            {completed ? (
              <span className="text-emerald-300 font-semibold inline-flex items-center gap-1.5">
                <CheckCircle2 size={13} /> Verified
              </span>
            ) : (
              <span>Objectives: {completedObjectivesCount}/{challenge.objectives.length}</span>
            )}
          </span>
          <span className="text-slate-300">{pct}%</span>
        </div>

        <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${pct}%`,
              backgroundColor: completed ? '#34D399' : challenge.accentHex,
            }}
          />
        </div>

        <div className="flex items-center justify-between pt-1 text-xs font-semibold text-violet-300 group-hover:text-white transition-colors">
          <span>Enter Portal Dimension</span>
          <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
    </button>
  );
};

export const ChallengesPortal: React.FC<ChallengesPortalProps> = ({
  initialSlug = null,
  onExitPortal,
  onSelectChallengeSlug,
}) => {
  const { challenges, completedObjectives, toggleObjectiveProgress } = usePlatform();

  const [selectedSlug, setSelectedSlug] = useState<string | null>(initialSlug);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | ChallengeCategory>('All');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | ChallengeDifficulty>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'In Progress' | 'Completed'>('All');

  const [submissions, setSubmissions] = useState<ChallengeSubmission[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SUBMISSIONS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    setSelectedSlug(initialSlug);
  }, [initialSlug]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SUBMISSIONS_KEY, JSON.stringify(submissions));
    } catch {
      // Ignore storage quota
    }
  }, [submissions]);

  const toggleObjective = (objectiveId: string) => {
    toggleObjectiveProgress(objectiveId);
  };

  const addSubmission = (sub: ChallengeSubmission) => {
    setSubmissions((prev) => [sub, ...prev]);
  };

  const openChallenge = (slug: string | null) => {
    setSelectedSlug(slug);
    onSelectChallengeSlug?.(slug);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const categories = useMemo(() => {
    const unique = Array.from(new Set(challenges.map((c) => c.category)));
    return ['All', ...unique] as Array<'All' | ChallengeCategory>;
  }, [challenges]);

  const difficulties = useMemo(() => {
    const unique = Array.from(new Set(challenges.map((c) => c.difficulty)));
    return ['All', ...unique] as Array<'All' | ChallengeDifficulty>;
  }, [challenges]);

  const totalObjectives = challenges.reduce((acc, c) => acc + c.objectives.length, 0);
  const completedChallengeIds = useMemo(
    () => new Set(submissions.map((s) => s.challengeId)),
    [submissions]
  );
  const globalProgressPct = challenges.length
    ? Math.round(
        (completedObjectives.length / Math.max(totalObjectives, 1)) * 60 +
          (completedChallengeIds.size / challenges.length) * 40
      )
    : 0;

  const filteredChallenges = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return challenges.filter((c) => {
      if (categoryFilter !== 'All' && c.category !== categoryFilter) return false;
      if (difficultyFilter !== 'All' && c.difficulty !== difficultyFilter) return false;
      const isSubmitted = completedChallengeIds.has(c.id);
      if (statusFilter === 'Completed' && !isSubmitted) return false;
      if (statusFilter === 'In Progress' && isSubmitted) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.partner.toLowerCase().includes(q) ||
        c.tagline.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.recommendedStack.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [challenges, searchQuery, categoryFilter, difficultyFilter, statusFilter, completedChallengeIds]);

  const activeChallenge = selectedSlug
    ? challenges.find((c) => c.slug === selectedSlug) || null
    : null;

  if (activeChallenge) {
    return (
      <ChallengeDetailPage
        challenge={activeChallenge}
        completedObjectiveIds={completedObjectives}
        onToggleObjective={toggleObjective}
        submissions={submissions.filter((s) => s.challengeId === activeChallenge.id)}
        onAddSubmission={addSubmission}
        onBack={() => openChallenge(null)}
      />
    );
  }

  const portalAccent =
    categoryFilter === 'AI & Agents'
      ? '#38BDF8'
      : categoryFilter === 'Interoperability'
        ? '#A78BFA'
        : categoryFilter === 'UX & Accessibility'
          ? '#C084FC'
          : categoryFilter === 'Frugal & Offline'
            ? '#60A5FA'
            : '#8B5CF6';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="min-h-screen bg-[#04040A] text-[#F1F5F9]"
    >
      <section className="relative pt-28 pb-20 px-6 lg:px-12 overflow-hidden border-b border-white/10">
        <PortalScene accentHex={portalAccent} activeCategory={categoryFilter} intensity="hub" />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(4,4,10,0.34) 0%, rgba(4,4,10,0.78) 68%, rgba(4,4,10,0.98) 100%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
            <button
              type="button"
              onClick={onExitPortal}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B0B14]/95 border border-white/15 hover:border-violet-400/50 text-xs font-semibold text-slate-200 hover:text-white transition-colors"
            >
              <ArrowLeft size={14} /> Return to NOVARA Main
            </button>

            <a
              href="https://www.nuitdelinfo.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-mono text-sky-300 hover:underline inline-flex items-center gap-1.5"
            >
              Verified Source: nuitdelinfo.com <ExternalLink size={12} />
            </a>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-7 space-y-5">
              <p className="text-xs font-medium text-sky-300 tracking-wide">
                Nuit de l&apos;Info 2026 · 20th Edition Challenge Universe
              </p>
              <h1
                className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-[1.08]"
                style={{ textWrap: 'balance' }}
              >
                THE{' '}
                <span className="bg-gradient-to-r from-violet-400 via-slate-100 to-sky-400 bg-clip-text text-transparent">
                  CHALLENGES
                </span>
              </h1>
              <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
                Explore published Nuit de l&apos;Info 2026 subjects and partner challenges, track verified objectives, and submit working prototypes with live AI architecture feedback.
              </p>
            </div>

            <div className="lg:col-span-5 p-6 rounded-2xl bg-[#0B0B14]/95 border border-white/15 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Trophy size={18} className="text-violet-400" />
                  <span className="text-sm font-bold text-white">Team Progress</span>
                </div>
                <span className="font-mono text-xs tabular-nums text-sky-300 font-semibold">
                  {globalProgressPct}% Complete
                </span>
              </div>

              <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-sky-400 transition-all duration-300"
                  style={{ width: `${globalProgressPct}%` }}
                />
              </div>

              <div className="grid grid-cols-3 gap-4 pt-2 border-t border-white/10 text-xs">
                <div>
                  <div className="text-lg font-bold text-white tabular-nums">
                    {completedChallengeIds.size}/{challenges.length}
                  </div>
                  <div className="text-slate-400">Submitted</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-white tabular-nums">
                    {completedObjectives.length}/{totalObjectives}
                  </div>
                  <div className="text-slate-400">Objectives</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-violet-300 tabular-nums">
                    {challenges.length}
                  </div>
                  <div className="text-slate-400">Published Tracks</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 px-6 lg:px-12">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="p-6 rounded-2xl bg-[#0B0B14] border border-white/10 space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div className="lg:col-span-5 relative">
                <Search
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search challenges, partners, or tech..."
                  aria-label="Search challenges"
                  className="w-full rounded-xl bg-[#05050A] border border-white/10 pl-11 pr-4 py-3 text-sm text-white focus:outline-none focus:border-violet-500"
                />
              </div>

              <div className="lg:col-span-7 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#05050A] border border-white/10">
                  {difficulties.map((diff) => (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => setDifficultyFilter(diff)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                        difficultyFilter === diff
                          ? 'bg-violet-600 text-white'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {diff}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1 p-1 rounded-xl bg-[#05050A] border border-white/10">
                  {(['All', 'In Progress', 'Completed'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                        statusFilter === st
                          ? 'bg-sky-600 text-white'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      categoryFilter === cat
                        ? 'bg-white text-slate-950 font-semibold'
                        : 'bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <span className="text-xs font-mono text-slate-400 tabular-nums">
                Showing {filteredChallenges.length} of {challenges.length} challenges
              </span>
            </div>
          </div>

          {filteredChallenges.length === 0 ? (
            <div className="p-14 rounded-2xl bg-[#0B0B14] border border-white/10 text-center space-y-4">
              <Compass size={28} className="text-violet-400 mx-auto" />
              <h3 className="text-lg font-bold text-white">No Matching Challenges</h3>
              <p className="text-sm text-slate-400 max-w-md mx-auto">
                Adjust your search query, category, or difficulty filters to view available challenges.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setCategoryFilter('All');
                  setDifficultyFilter('All');
                  setStatusFilter('All');
                }}
                className="px-5 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold transition-colors"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredChallenges.map((challenge) => {
                const doneObj = challenge.objectives.filter((o) =>
                  completedObjectives.includes(o.id)
                ).length;
                const subCount = submissions.filter(
                  (s) => s.challengeId === challenge.id
                ).length;

                return (
                  <ChallengeCard3D
                    key={challenge.id}
                    challenge={challenge}
                    completedObjectivesCount={doneObj}
                    submissionCount={subCount}
                    onEnter={() => openChallenge(challenge.slug)}
                  />
                );
              })}
            </div>
          )}

          <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <Sparkles size={14} className="text-violet-400" />
              <span>Challenge data sourced from published Nuit de l&apos;Info records and editable via Admin.</span>
            </div>
            <button
              type="button"
              onClick={onExitPortal}
              className="text-slate-300 hover:text-white font-medium transition-colors"
            >
              Return to NOVARA Main Website
            </button>
          </div>
        </div>
      </section>
    </motion.div>
  );
};
