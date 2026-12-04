// @ts-nocheck -- imported source; strict-index checks not yet applied
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { Menu, UserCheck, X } from 'lucide-react';
import { Museum3DExperience, MuseumRoomId } from './components/Museum3DExperience';
import { getWorldById } from './components/museum/museumData';
import { TimeMachineSection } from './components/TimeMachineSection';
import { MysteryRoomsSection } from './components/MysteryRoomsSection';
import { AnomalyEngine } from './components/AnomalyEngine';
import { ExplorerAccountModal } from './components/ExplorerAccountModal';
import { SmartBusinessHub } from './components/SmartBusinessHub';
import { ChallengesPortal } from './components/ChallengesPortal';
import { AdminDashboard } from './components/AdminDashboard';
import { FloatingActionStack } from './components/FloatingActionStack';
import { CinematicRoomModal } from './components/cinematic/CinematicRoomModal';
import { PlatformProvider, PortalRoute, usePlatform } from './context/PlatformContext';
import { EraKey } from './data/museumArchive';
import { soundEngine } from './lib/soundEngine';

function AppContent() {
  const {
    user,
    savedDiscoveries,
    lastEra,
    lastRoomId,
    updateSessionCoordinates,
  } = usePlatform();

  const [activePortal, setActivePortal] = useState<PortalRoute>(() => {
    if (typeof window !== 'undefined') {
      if (window.location.hash === '#admin') return 'admin';
      if (window.location.hash.startsWith('#challenges')) return 'challenges';
    }
    return 'universe';
  });
  const [challengeSlug, setChallengeSlug] = useState<string | null>(() => {
    if (typeof window !== 'undefined' && window.location.hash.startsWith('#challenges/')) {
      return window.location.hash.replace('#challenges/', '') || null;
    }
    return null;
  });

  const [currentMuseumRoom, setCurrentMuseumRoom] = useState<MuseumRoomId>('central-hall');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [passportOpen, setPassportOpen] = useState(false);
  const [cinematicRoomOpen, setCinematicRoomOpen] = useState(false);
  const [cinematicRoomId, setCinematicRoomId] = useState<string>(lastRoomId || 'room-ai');
  const [audioMuted, setAudioMuted] = useState<boolean>(() => soundEngine.isMuted());
  const [anomalyResonance, setAnomalyResonance] = useState(false);
  const [activeEra, setActiveEra] = useState<EraKey>(lastEra || 'present');
  const [activeRoomId, setActiveRoomId] = useState<string>(lastRoomId || 'room-ai');

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash;
      if (hash === '#admin') {
        setActivePortal('admin');
        setChallengeSlug(null);
      } else if (hash.startsWith('#challenges/')) {
        setActivePortal('challenges');
        setChallengeSlug(hash.replace('#challenges/', '') || null);
      } else if (hash === '#challenges') {
        setActivePortal('challenges');
        setChallengeSlug(null);
      } else {
        setActivePortal('universe');
        setChallengeSlug(null);
      }
    };
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  const enterChallengesPortal = (slug: string | null = null) => {
    setActivePortal('challenges');
    setChallengeSlug(slug);
    setMobileMenuOpen(false);
    updateSessionCoordinates({ lastPortal: 'challenges' });
    window.location.hash = slug ? `#challenges/${slug}` : '#challenges';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const enterAdminPortal = () => {
    setActivePortal('admin');
    setChallengeSlug(null);
    setMobileMenuOpen(false);
    window.location.hash = '#admin';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateUniverseSection = (sectionId: string) => {
    setMobileMenuOpen(false);
    updateSessionCoordinates({ lastPortal: 'universe' });
    if (activePortal !== 'universe') {
      setActivePortal('universe');
      setChallengeSlug(null);
      window.location.hash = `#${sectionId}`;
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectEra = (era: EraKey) => {
    setActiveEra(era);
    updateSessionCoordinates({ lastEra: era });
  };

  const handleJumpToEra = (era: EraKey) => {
    handleSelectEra(era);
    navigateUniverseSection('time-machine');
  };

  const handleJumpToRoom = (roomId: string) => {
    setActiveRoomId(roomId);
    updateSessionCoordinates({ lastRoomId: roomId });
    soundEngine.playChime(587.33, 0.16);
    navigateUniverseSection('mystery-rooms');
  };

  const handleSelectMuseumRoom = (room: MuseumRoomId) => {
    setCurrentMuseumRoom(room);
    const world = getWorldById(room);
    if (world?.linkedRoomId) {
      setActiveRoomId(world.linkedRoomId);
      setCinematicRoomId(world.linkedRoomId);
      updateSessionCoordinates({ lastRoomId: world.linkedRoomId });
    }
  };

  const handleJumpTo3DWorld = (worldId: string) => {
    const validWorld = getWorldById(worldId as MuseumRoomId);
    const target: MuseumRoomId = validWorld ? validWorld.id : 'central-hall';
    handleSelectMuseumRoom(target);
    navigateUniverseSection('home');
  };

  const handleOpenCinematicRoom = (roomId?: string) => {
    if (roomId) {
      setCinematicRoomId(roomId);
      setActiveRoomId(roomId);
    }
    setCinematicRoomOpen(true);
  };

  const handleToggleAudio = () => {
    const nextMuted = soundEngine.toggleMute();
    setAudioMuted(nextMuted);
  };

  return (
    <div className="min-h-screen text-[#F1F5F9] relative overflow-x-hidden bg-[#03030A]">
      {/* Minimal Architectural Header (3-zone layout, zero backdrop-blur over WebGL) */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-[#05040E]/92 border-b border-white/10 px-6 lg:px-12 py-3.5 flex items-center justify-between gap-6">
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            setCurrentMuseumRoom('central-hall');
            navigateUniverseSection('home');
          }}
          className="text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0 flex items-center gap-2.5"
        >
          <span>NEXORA</span>
          <span className="hidden xl:inline text-[11px] font-mono font-normal text-cyan-300">
            / MUSEUM 2046
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-6 text-xs font-mono text-slate-300 uppercase tracking-widest whitespace-nowrap">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              navigateUniverseSection('home');
            }}
            className="hover:text-cyan-300 transition-colors"
          >
            Infinite Hall
          </a>
          <a
            href="#time-machine"
            onClick={(e) => {
              e.preventDefault();
              navigateUniverseSection('time-machine');
            }}
            className="hover:text-cyan-300 transition-colors"
          >
            Time Machine
          </a>
          <a
            href="#mystery-rooms"
            onClick={(e) => {
              e.preventDefault();
              navigateUniverseSection('mystery-rooms');
            }}
            className="hover:text-cyan-300 transition-colors"
          >
            Exhibitions
          </a>
          <a
            href="#challenges"
            onClick={(e) => {
              e.preventDefault();
              enterChallengesPortal(null);
            }}
            className="text-violet-300 hover:text-white transition-colors"
          >
            Challenges
          </a>
          <a
            href="#admin"
            onClick={(e) => {
              e.preventDefault();
              enterAdminPortal();
            }}
            className="text-sky-300 hover:text-white transition-colors"
          >
            Admin
          </a>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleOpenCinematicRoom(activeRoomId)}
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 hover:from-cyan-400 hover:to-violet-500 text-slate-950 font-black text-xs font-mono transition-all shadow-md whitespace-nowrap"
          >
            <span>2046 Chambers</span>
          </button>

          <button
            type="button"
            onClick={() => setPassportOpen(true)}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-mono tracking-wider transition-colors whitespace-nowrap border border-violet-400/30"
          >
            <UserCheck size={14} />
            <span>
              {user
                ? user.displayName?.split(' ')[0] || 'Explorer'
                : `Passport (${savedDiscoveries.length})`}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            className="md:hidden text-slate-200 hover:text-white p-2 rounded-xl bg-white/10"
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-30 bg-[#04030A]/98 flex flex-col items-center justify-center gap-6 text-lg font-semibold md:hidden pt-16">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              navigateUniverseSection('home');
            }}
            className="hover:text-cyan-300 font-mono"
          >
            Infinite Hall
          </a>
          <a
            href="#time-machine"
            onClick={(e) => {
              e.preventDefault();
              navigateUniverseSection('time-machine');
            }}
            className="hover:text-cyan-300 font-mono"
          >
            Time Machine
          </a>
          <a
            href="#mystery-rooms"
            onClick={(e) => {
              e.preventDefault();
              navigateUniverseSection('mystery-rooms');
            }}
            className="hover:text-cyan-300 font-mono"
          >
            Exhibitions
          </a>
          <a
            href="#challenges"
            onClick={(e) => {
              e.preventDefault();
              enterChallengesPortal(null);
            }}
            className="text-violet-300 font-mono"
          >
            Challenges
          </a>
          <a
            href="#admin"
            onClick={(e) => {
              e.preventDefault();
              enterAdminPortal();
            }}
            className="text-sky-300 font-mono"
          >
            Admin
          </a>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              handleOpenCinematicRoom(activeRoomId);
            }}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 text-slate-950 text-sm font-black font-mono"
          >
            2046 Chambers
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setPassportOpen(true);
            }}
            className="px-6 py-3 rounded-xl bg-violet-600 text-white text-sm font-semibold font-mono"
          >
            Explorer Passport
          </button>
        </div>
      )}

      {activePortal === 'admin' ? (
        <AdminDashboard onExitAdmin={() => navigateUniverseSection('home')} />
      ) : activePortal === 'challenges' ? (
        <ChallengesPortal
          initialSlug={challengeSlug}
          onExitPortal={() => navigateUniverseSection('home')}
          onSelectChallengeSlug={(slug) => {
            setChallengeSlug(slug);
            window.location.hash = slug ? `#challenges/${slug}` : '#challenges';
          }}
        />
      ) : (
        <>
          {/* FULL-VIEWPORT INTERACTIVE 3D INFINITE MUSEUM STAGE */}
          <section
            id="home"
            className="relative h-screen w-full z-10 overflow-hidden"
          >
            <Museum3DExperience
              currentRoom={currentMuseumRoom}
              onSelectRoom={handleSelectMuseumRoom}
              onOpenLabRoom={handleJumpToRoom}
              onOpenChallenges={() => enterChallengesPortal(null)}
              onOpenCinematicRoom={handleOpenCinematicRoom}
              anomalySurge={anomalyResonance}
              audioMuted={audioMuted}
              onToggleAudio={handleToggleAudio}
            />
          </section>

          {/* DIGITAL ANOMALIES TELEMETRY */}
          <div className="relative z-10">
            <AnomalyEngine
              anomalyResonance={anomalyResonance}
              onToggleResonance={() => setAnomalyResonance((prev) => !prev)}
              onNavigateToEra={handleJumpToEra}
              onNavigateToRoom={handleJumpToRoom}
            />
          </div>

          {/* TIME MACHINE EXHIBITION */}
          <div className="relative z-10">
            <TimeMachineSection
              activeEra={activeEra}
              onSelectEra={handleSelectEra}
              onJumpToRoom={handleJumpToRoom}
            />
          </div>

          {/* MYSTERY ROOMS EXHIBITIONS */}
          <div className="relative z-10">
            <MysteryRoomsSection
              activeRoomId={activeRoomId}
              onSelectRoom={(id) => {
                setActiveRoomId(id);
                updateSessionCoordinates({ lastRoomId: id });
              }}
              onOpenCinematicRoom={handleOpenCinematicRoom}
              onJumpTo3DWorld={handleJumpTo3DWorld}
            />
          </div>

          {/* SMART BUSINESS AI HUB */}
          <section className="relative z-10 py-24 px-6 lg:px-12 border-t border-white/10 bg-[#04030A]">
            <div className="max-w-7xl mx-auto space-y-12">
              <div className="max-w-3xl">
                <p className="text-xs font-mono text-cyan-300 mb-2">APPLIED NEURAL SYSTEMS</p>
                <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-4">
                  Museum AI Core Experience
                </h2>
                <p className="text-slate-400 text-base sm:text-lg leading-relaxed">
                  Experience intelligent visitor support and autonomous archival retrieval.
                </p>
              </div>
              <SmartBusinessHub />
            </div>
          </section>

          {/* QUIET FOOTER */}
          <footer className="relative z-10 py-12 px-6 lg:px-12 border-t border-white/10 bg-[#030206] text-xs font-mono text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="font-bold text-white tracking-wider">
              NEXORA — THE INFINITE MUSEUM | 2046 <span className="text-cyan-400 font-normal">· NOVARA</span>
            </div>
            <div>© {new Date().getFullYear()} NEXORA Museum 2046. All rights reserved.</div>
            <div className="flex flex-wrap items-center gap-6">
              <a
                href="#home"
                onClick={(e) => {
                  e.preventDefault();
                  navigateUniverseSection('home');
                }}
                className="hover:text-white transition-colors"
              >
                Infinite Hall
              </a>
              <a
                href="#time-machine"
                onClick={(e) => {
                  e.preventDefault();
                  navigateUniverseSection('time-machine');
                }}
                className="hover:text-white transition-colors"
              >
                Time Machine
              </a>
              <a
                href="#mystery-rooms"
                onClick={(e) => {
                  e.preventDefault();
                  navigateUniverseSection('mystery-rooms');
                }}
                className="hover:text-white transition-colors"
              >
                Exhibitions
              </a>
              <a
                href="#challenges"
                onClick={(e) => {
                  e.preventDefault();
                  enterChallengesPortal(null);
                }}
                className="hover:text-white transition-colors"
              >
                Challenges
              </a>
            </div>
          </footer>
        </>
      )}

      {/* Explorer Passport Modal */}
      <ExplorerAccountModal
        isOpen={passportOpen}
        onClose={() => setPassportOpen(false)}
        onJumpToEra={handleJumpToEra}
        onJumpToRoom={handleJumpToRoom}
        onJumpToChallenges={() => enterChallengesPortal(null)}
      />

      {/* 2046 Cinematic Immersive Room Experience */}
      <CinematicRoomModal
        isOpen={cinematicRoomOpen}
        initialRoomId={cinematicRoomId}
        onClose={() => setCinematicRoomOpen(false)}
        onRoomChange={(roomId) => {
          setCinematicRoomId(roomId);
          setActiveRoomId(roomId);
        }}
        onJumpTo3DWorld={(worldId) => {
          setCinematicRoomOpen(false);
          handleJumpTo3DWorld(worldId);
        }}
      />

      <FloatingActionStack
        currentMuseumRoom={currentMuseumRoom}
        activeRoomId={activeRoomId}
        cinematicRoomId={cinematicRoomOpen ? cinematicRoomId : undefined}
        activeEra={activeEra}
        activePortal={activePortal}
        challengeSlug={challengeSlug}
      />
    </div>
  );
}

export default function App() {
  return (
    <PlatformProvider>
      <AppContent />
    </PlatformProvider>
  );
}
