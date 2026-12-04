import React from 'react';
import {
  BookmarkCheck,
  CheckCircle2,
  Compass,
  Globe2,
  LogIn,
  LogOut,
  Radio,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import {
  DIGITAL_ANOMALIES,
  EraKey,
  MUSEUM_EXHIBITS,
  MYSTERY_ROOMS,
} from '../data/museumArchive';
import { SupportedLanguage, usePlatform } from '../context/PlatformContext';

interface ExplorerAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJumpToEra: (era: EraKey) => void;
  onJumpToRoom: (roomId: string) => void;
  onJumpToChallenges: () => void;
}

const LANGUAGES: Array<{ code: SupportedLanguage; label: string }> = [
  { code: 'en', label: 'English' },
  { code: 'fr', label: 'Français' },
  { code: 'es', label: 'Español' },
  { code: 'ar', label: 'العربية' },
];

export const ExplorerAccountModal: React.FC<ExplorerAccountModalProps> = ({
  isOpen,
  onClose,
  onJumpToEra,
  onJumpToRoom,
  onJumpToChallenges,
}) => {
  const {
    user,
    authReady,
    authError,
    clearAuthError,
    signInExplorer,
    signOutVisitor,
    savedDiscoveries,
    bookmarkedRooms,
    unlockedAnomalies,
    completedObjectives,
    challenges,
    lastPortal,
    lastEra,
    lastRoomId,
    preferredLanguage,
    updateSessionCoordinates,
  } = usePlatform();

  if (!isOpen) return null;

  const totalObjectives = challenges.reduce((acc, c) => acc + c.objectives.length, 0);
  const savedExhibitItems = MUSEUM_EXHIBITS.filter((ex) => savedDiscoveries.includes(ex.id));
  const bookmarkedRoomItems = MYSTERY_ROOMS.filter((rm) => bookmarkedRooms.includes(rm.id));
  const unlockedAnomalyItems = DIGITAL_ANOMALIES.filter((an) => unlockedAnomalies.includes(an.id));

  const continueSession = () => {
    onClose();
    if (lastPortal === 'challenges') {
      onJumpToChallenges();
      return;
    }
    if (lastRoomId) {
      onJumpToRoom(lastRoomId);
    } else {
      onJumpToEra(lastEra);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="NEXORA Explorer Passport"
      onClick={onClose}
    >
      <div
        className="relative max-w-3xl w-full max-h-[90vh] overflow-y-auto rounded-2xl bg-[#0B0B14] border border-white/15 p-6 sm:p-8 space-y-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/10">
          <div>
            <p className="text-xs font-mono text-violet-300">EXPERIENCE 07 · PERSONALIZED EXPLORATION</p>
            <h2 className="text-2xl font-extrabold text-white mt-1">NEXORA Explorer Passport</h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {user
                ? `Synced to cloud archive as ${user.displayName || 'Explorer'}`
                : 'Exploring as Guest (stored locally). Sign in with Google to sync across devices.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Explorer Passport"
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Auth Error Banner */}
        {authError && (
          <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/35 text-rose-200 text-xs flex items-center justify-between gap-3">
            <span>{authError}</span>
            <button
              type="button"
              onClick={clearAuthError}
              className="text-rose-300 hover:text-white underline shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Firebase Google Auth & Continue Session */}
        <div className="p-5 rounded-xl bg-[#05050A] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-sm font-bold text-white flex items-center gap-2">
              {user ? (
                <>
                  <CheckCircle2 size={16} className="text-emerald-300" />
                  <span>{user.displayName || 'Authenticated Explorer'}</span>
                </>
              ) : (
                <>
                  <Compass size={16} className="text-violet-400" />
                  <span>Guest Session Active</span>
                </>
              )}
            </div>
            <div className="text-xs font-mono text-slate-400">
              Last coordinates: {lastPortal.toUpperCase()} · {lastEra.toUpperCase()} · {lastRoomId}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={continueSession}
              className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-semibold text-white transition-colors"
            >
              Continue Previous Session
            </button>

            {authReady && (
              user ? (
                <button
                  type="button"
                  onClick={signOutVisitor}
                  className="px-4 py-2 rounded-lg bg-rose-950/40 hover:bg-rose-900/50 border border-rose-500/30 text-xs font-semibold text-rose-200 inline-flex items-center gap-1.5 transition-colors"
                >
                  <LogOut size={14} /> Sign Out
                </button>
              ) : (
                <button
                  type="button"
                  onClick={signInExplorer}
                  className="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white inline-flex items-center gap-1.5 transition-colors"
                >
                  <LogIn size={14} /> Sign In with Google
                </button>
              )
            )}
          </div>
        </div>

        {/* Metrics Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-[#05050A] border border-white/10">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <BookmarkCheck size={14} className="text-emerald-300" /> Saved Exhibits
            </div>
            <div className="text-xl font-bold text-white tabular-nums mt-1">
              {savedDiscoveries.length}/{MUSEUM_EXHIBITS.length}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-[#05050A] border border-white/10">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Sparkles size={14} className="text-violet-300" /> Bookmarked Rooms
            </div>
            <div className="text-xl font-bold text-white tabular-nums mt-1">
              {bookmarkedRooms.length}/{MYSTERY_ROOMS.length}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-[#05050A] border border-white/10">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Radio size={14} className="text-amber-300" /> Anomalies
            </div>
            <div className="text-xl font-bold text-white tabular-nums mt-1">
              {unlockedAnomalies.length}/{DIGITAL_ANOMALIES.length}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-[#05050A] border border-white/10">
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Trophy size={14} className="text-sky-300" /> Challenge Steps
            </div>
            <div className="text-xl font-bold text-white tabular-nums mt-1">
              {completedObjectives.length}/{totalObjectives}
            </div>
          </div>
        </div>

        {/* Multilingual Assistant Preference */}
        <div className="p-4 rounded-xl bg-[#05050A] border border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-medium text-slate-300 flex items-center gap-2">
            <Globe2 size={15} className="text-sky-300" />
            <span>NEXORA AI Assistant Language</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => updateSessionCoordinates({ preferredLanguage: lang.code })}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  preferredLanguage === lang.code
                    ? 'bg-violet-600 text-white'
                    : 'bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>

        {/* Saved Discoveries & Bookmarked Chambers */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="p-4 rounded-xl bg-[#05050A] border border-white/10 space-y-3">
            <div className="text-xs font-bold text-white">Saved Museum Discoveries</div>
            {savedExhibitItems.length === 0 ? (
              <p className="text-xs text-slate-400">
                Save any exhibit in the Time Machine to build your personal curation log.
              </p>
            ) : (
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {savedExhibitItems.map((ex) => (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onJumpToEra(ex.era);
                    }}
                    className="w-full text-left p-2.5 rounded-lg bg-[#0B0B14] hover:bg-white/5 border border-white/10 text-xs transition-colors"
                  >
                    <div className="font-mono text-violet-300">{ex.accessionNumber} · {ex.year}</div>
                    <div className="font-semibold text-white">{ex.title}</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="p-4 rounded-xl bg-[#05050A] border border-white/10 space-y-3">
            <div className="text-xs font-bold text-white">Bookmarked Chambers &amp; Decoded Signals</div>
            {bookmarkedRoomItems.length === 0 && unlockedAnomalyItems.length === 0 ? (
              <p className="text-xs text-slate-400">
                Bookmark Mystery Rooms or decode Digital Anomalies to access shortcuts here.
              </p>
            ) : (
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {bookmarkedRoomItems.map((rm) => (
                  <button
                    key={rm.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      onJumpToRoom(rm.id);
                    }}
                    className="w-full text-left p-2.5 rounded-lg bg-[#0B0B14] hover:bg-white/5 border border-white/10 text-xs transition-colors"
                  >
                    <div className="font-mono" style={{ color: rm.themeColor }}>
                      CHAMBER {rm.index}
                    </div>
                    <div className="font-semibold text-white">{rm.title}</div>
                  </button>
                ))}
                {unlockedAnomalyItems.map((an) => (
                  <div
                    key={an.id}
                    className="p-2.5 rounded-lg bg-amber-950/20 border border-amber-500/25 text-xs"
                  >
                    <div className="font-mono text-amber-300">{an.code} · Decoded</div>
                    <div className="text-slate-200">{an.title}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
