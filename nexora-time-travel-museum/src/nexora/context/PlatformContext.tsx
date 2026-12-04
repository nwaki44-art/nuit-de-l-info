import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { User } from '../lib/cloud';
import { CHALLENGES, ChallengeItem } from '../data/challenges';
import { ShowcaseProject } from '../components/ProjectPreviewModal';
import {
  loadExplorerProfile,
  signInExplorerWithGoogle,
  signOutExplorer,
  subscribeAuth,
  testConnection,
  upsertExplorerProfile,
} from '../lib/cloud';
import { EraKey } from '../data/museumArchive';

export interface ContactRequestItem {
  id: string;
  referenceCode: string;
  name: string;
  email: string;
  company: string;
  service: string;
  packageTier: string;
  budget: string;
  requirements: string;
  status: 'New' | 'In Review' | 'Resolved';
  createdAt: string;
}

export interface PlatformConfig {
  whatsappNumber: string;
  whatsappDefaultMessage: string;
  assistantWelcome: string;
}

export type PortalRoute = 'universe' | 'challenges' | 'studio' | 'admin';
export type SupportedLanguage = 'en' | 'fr' | 'es' | 'ar';

const DEFAULT_PROJECTS: ShowcaseProject[] = [
  {
    id: 'luxury-restaurant',
    title: 'Aura Prime — Michelin Dining Flagship',
    category: 'Luxury Restaurant Website',
    desc: 'Architectural hospitality platform with interactive table zone reservation, sommelier pairing preview, and instant concierge booking.',
    image: '/__l5e/assets-v1/a85489b8-3bd9-4f99-8d60-fb61d160cbe5/showcase_luxury_restaurant_1796336432918.jpg',
    metric: '+320% Direct Reservations in 90 Days',
    tech: ['React', 'Three.js', 'Tailwind CSS', 'Stripe'],
  },
  {
    id: 'beauty-center',
    title: 'Lumière Aesthetics & Sanctuary',
    category: 'Beauty Center Website',
    desc: 'Bespoke aesthetic clinic website featuring interactive treatment selection, specialist matching, and automated WhatsApp confirmations.',
    image: '/__l5e/assets-v1/941bf570-9751-4be8-b1e1-c34f5770d03c/showcase_beauty_center_1796336432119.jpg',
    metric: '94% Online Booking Completion',
    tech: ['TypeScript', 'n8n Automation', 'Calendar Sync'],
  },
  {
    id: 'ecommerce',
    title: 'Kouture — Avant-Garde Retail',
    category: 'E-commerce Website',
    desc: 'Headless luxury fashion flagship with rapid variant switching, editorial lookbooks, and frictionless international checkout.',
    image: '/__l5e/assets-v1/ebfe5e91-f886-446a-8434-862824ba11be/showcase_luxury_ecommerce_1796336433067.jpg',
    metric: '$2.4M Q1 Gross Merchandise Volume',
    tech: ['Vite', 'Headless Commerce', 'Global CDN'],
  },
  {
    id: 'ai-assistant',
    title: 'NovaCorp Enterprise Copilot',
    category: 'AI Business Assistant',
    desc: 'Private corporate AI assistant indexing 50,000+ contracts and support playbooks with sub-second citation retrieval.',
    image: '/__l5e/assets-v1/b0ee737a-9131-43ea-8632-12bc436265b2/showcase_ai_assistant_1796336433994.jpg',
    metric: '85% Support Ticket Deflection',
    tech: ['Gemini Interactions API', 'Express', 'RAG'],
  },
  {
    id: 'smart-booking',
    title: 'Veloce Private Jet & Fleet Portal',
    category: 'Smart Booking Platform',
    desc: 'Real-time private aviation charter portal with instant route quoting, fleet readiness tracking, and automated dispatch workflows.',
    image: '/__l5e/assets-v1/94cffdf0-26be-45e2-8225-e4690b6bcb39/showcase_smart_booking_1796336434009.jpg',
    metric: 'Zero Double-Bookings Across 18 Hubs',
    tech: ['React', 'Real-Time Sync', 'n8n Webhooks'],
  },
];

const DEFAULT_CONFIG: PlatformConfig = {
  whatsappNumber: '+15550192834',
  whatsappDefaultMessage:
    'Hello NEXORA, I would like to discuss a digital museum collaboration, AI system, or Nuit de l’Info challenge.',
  assistantWelcome:
    'Welcome to NEXORA. Ask me anything about our Time Machine exhibits, Mystery Rooms, or the verified Nuit de l’Info 2026 challenges—I cite archive sources directly and stay honest when a fact is outside my catalog.',
};

interface ExplorerLocalState {
  savedDiscoveries: string[];
  bookmarkedRooms: string[];
  unlockedAnomalies: string[];
  lastPortal: PortalRoute;
  lastEra: EraKey;
  lastRoomId: string;
  preferredLanguage: SupportedLanguage;
}

const DEFAULT_EXPLORER_LOCAL: ExplorerLocalState = {
  savedDiscoveries: [],
  bookmarkedRooms: [],
  unlockedAnomalies: [],
  lastPortal: 'universe',
  lastEra: 'present',
  lastRoomId: 'room-ai',
  preferredLanguage: 'en',
};

interface PlatformContextValue {
  challenges: ChallengeItem[];
  projects: ShowcaseProject[];
  contactRequests: ContactRequestItem[];
  config: PlatformConfig;
  addChallenge: (item: ChallengeItem) => void;
  updateChallenge: (id: string, patch: Partial<ChallengeItem>) => void;
  deleteChallenge: (id: string) => void;
  addProject: (item: ShowcaseProject) => void;
  updateProject: (id: string, patch: Partial<ShowcaseProject>) => void;
  deleteProject: (id: string) => void;
  addContactRequest: (req: Omit<ContactRequestItem, 'id' | 'status' | 'createdAt'>) => void;
  updateContactStatus: (id: string, status: ContactRequestItem['status']) => void;
  deleteContactRequest: (id: string) => void;
  updateConfig: (patch: Partial<PlatformConfig>) => void;
  resetPlatformDefaults: () => void;

  // Experience 07: Explorer Auth & Persistent Museum Exploration
  user: User | null;
  authReady: boolean;
  authError: string;
  clearAuthError: () => void;
  signInExplorer: () => Promise<void>;
  signOutVisitor: () => Promise<void>;
  savedDiscoveries: string[];
  bookmarkedRooms: string[];
  unlockedAnomalies: string[];
  completedObjectives: string[];
  lastPortal: PortalRoute;
  lastEra: EraKey;
  lastRoomId: string;
  preferredLanguage: SupportedLanguage;
  toggleDiscovery: (exhibitId: string) => void;
  toggleBookmarkRoom: (roomId: string) => void;
  unlockAnomaly: (anomalyId: string) => void;
  toggleObjectiveProgress: (objectiveId: string) => void;
  updateSessionCoordinates: (patch: Partial<Pick<ExplorerLocalState, 'lastPortal' | 'lastEra' | 'lastRoomId' | 'preferredLanguage'>>) => void;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

const KEYS = {
  challenges: 'novara_store_challenges_v2',
  projects: 'novara_store_projects_v2',
  contacts: 'novara_store_contacts_v2',
  config: 'novara_store_config_v2',
  explorer: 'nexora_explorer_state_v1',
  objectives: 'novara_challenges_objectives_v2',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const PlatformProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [challenges, setChallenges] = useState<ChallengeItem[]>(() =>
    readStorage(KEYS.challenges, CHALLENGES)
  );
  const [projects, setProjects] = useState<ShowcaseProject[]>(() =>
    readStorage(KEYS.projects, DEFAULT_PROJECTS)
  );
  const [contactRequests, setContactRequests] = useState<ContactRequestItem[]>(() =>
    readStorage(KEYS.contacts, [])
  );
  const [config, setConfig] = useState<PlatformConfig>(() =>
    readStorage(KEYS.config, DEFAULT_CONFIG)
  );

  // Explorer progress state (persisted locally and synced to Firestore when signed in)
  const [explorerState, setExplorerState] = useState<ExplorerLocalState>(() =>
    readStorage(KEYS.explorer, DEFAULT_EXPLORER_LOCAL)
  );
  const [completedObjectives, setCompletedObjectives] = useState<string[]>(() =>
    readStorage(KEYS.objectives, [])
  );

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');
  const cloudDocExistsRef = useRef(false);
  const syncingFromCloudRef = useRef(false);

  // Validate Firestore connectivity once on boot
  useEffect(() => {
    testConnection().catch(() => {});
  }, []);

  // Subscribe to Firebase Auth & hydrate Explorer Profile
  useEffect(() => {
    const unsubscribe = subscribeAuth(async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);

      if (!firebaseUser) {
        cloudDocExistsRef.current = false;
        return;
      }

      try {
        const cloud = await loadExplorerProfile(firebaseUser.uid);
        if (cloud) {
          cloudDocExistsRef.current = true;
          syncingFromCloudRef.current = true;
          setExplorerState((local) => {
            const mergedDiscoveries = Array.from(
              new Set([...cloud.savedDiscoveries, ...local.savedDiscoveries])
            ).slice(0, 64);
            const mergedRooms = Array.from(
              new Set([...cloud.bookmarkedRooms, ...local.bookmarkedRooms])
            ).slice(0, 20);
            const mergedAnomalies = Array.from(
              new Set([...cloud.unlockedAnomalies, ...local.unlockedAnomalies])
            ).slice(0, 20);

            return {
              savedDiscoveries: mergedDiscoveries,
              bookmarkedRooms: mergedRooms,
              unlockedAnomalies: mergedAnomalies,
              lastPortal: cloud.lastPortal || local.lastPortal,
              lastEra: cloud.lastEra || local.lastEra,
              lastRoomId: cloud.lastRoomId || local.lastRoomId,
              preferredLanguage: cloud.preferredLanguage || local.preferredLanguage,
            };
          });
          setCompletedObjectives((localObj) =>
            Array.from(new Set([...(cloud.completedObjectives || []), ...localObj])).slice(0, 64)
          );
          window.setTimeout(() => {
            syncingFromCloudRef.current = false;
          }, 150);
        } else {
          cloudDocExistsRef.current = false;
          await upsertExplorerProfile(
            firebaseUser.uid,
            {
              uid: firebaseUser.uid,
              displayName: firebaseUser.displayName || 'NEXORA Explorer',
              savedDiscoveries: explorerState.savedDiscoveries,
              bookmarkedRooms: explorerState.bookmarkedRooms,
              unlockedAnomalies: explorerState.unlockedAnomalies,
              completedObjectives,
              lastPortal: explorerState.lastPortal,
              lastEra: explorerState.lastEra,
              lastRoomId: explorerState.lastRoomId,
              preferredLanguage: explorerState.preferredLanguage,
            },
            true
          );
          cloudDocExistsRef.current = true;
        }
      } catch (err: unknown) {
        console.error('Explorer profile sync error:', err);
      }
    });

    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // LocalStorage sync
  useEffect(() => {
    try {
      localStorage.setItem(KEYS.challenges, JSON.stringify(challenges));
    } catch {}
  }, [challenges]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.projects, JSON.stringify(projects));
    } catch {}
  }, [projects]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.contacts, JSON.stringify(contactRequests));
    } catch {}
  }, [contactRequests]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.config, JSON.stringify(config));
    } catch {}
  }, [config]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.explorer, JSON.stringify(explorerState));
    } catch {}
  }, [explorerState]);

  useEffect(() => {
    try {
      localStorage.setItem(KEYS.objectives, JSON.stringify(completedObjectives));
    } catch {}
  }, [completedObjectives]);

  // Cloud Firestore write sync whenever explorerState or completedObjectives change while authenticated
  useEffect(() => {
    if (!user || !user.emailVerified || syncingFromCloudRef.current) return;
    const isNew = !cloudDocExistsRef.current;
    upsertExplorerProfile(
      user.uid,
      {
        uid: user.uid,
        displayName: user.displayName || 'NEXORA Explorer',
        savedDiscoveries: explorerState.savedDiscoveries,
        bookmarkedRooms: explorerState.bookmarkedRooms,
        unlockedAnomalies: explorerState.unlockedAnomalies,
        completedObjectives,
        lastPortal: explorerState.lastPortal,
        lastEra: explorerState.lastEra,
        lastRoomId: explorerState.lastRoomId,
        preferredLanguage: explorerState.preferredLanguage,
      },
      isNew
    )
      .then(() => {
        cloudDocExistsRef.current = true;
      })
      .catch((err) => {
        console.error('Failed to persist explorer profile:', err);
      });
  }, [user, explorerState, completedObjectives]);

  const signInExplorer = useCallback(async () => {
    setAuthError('');
    try {
      await signInExplorerWithGoogle();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in.';
      setAuthError(msg);
    }
  }, []);

  const signOutVisitor = useCallback(async () => {
    setAuthError('');
    try {
      await signOutExplorer();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to sign out.';
      setAuthError(msg);
    }
  }, []);

  const clearAuthError = useCallback(() => setAuthError(''), []);

  const toggleDiscovery = useCallback((exhibitId: string) => {
    setExplorerState((prev) => ({
      ...prev,
      savedDiscoveries: prev.savedDiscoveries.includes(exhibitId)
        ? prev.savedDiscoveries.filter((id) => id !== exhibitId)
        : [...prev.savedDiscoveries, exhibitId].slice(0, 64),
    }));
  }, []);

  const toggleBookmarkRoom = useCallback((roomId: string) => {
    setExplorerState((prev) => ({
      ...prev,
      bookmarkedRooms: prev.bookmarkedRooms.includes(roomId)
        ? prev.bookmarkedRooms.filter((id) => id !== roomId)
        : [...prev.bookmarkedRooms, roomId].slice(0, 20),
    }));
  }, []);

  const unlockAnomaly = useCallback((anomalyId: string) => {
    setExplorerState((prev) => ({
      ...prev,
      unlockedAnomalies: prev.unlockedAnomalies.includes(anomalyId)
        ? prev.unlockedAnomalies
        : [...prev.unlockedAnomalies, anomalyId].slice(0, 20),
    }));
  }, []);

  const toggleObjectiveProgress = useCallback((objectiveId: string) => {
    setCompletedObjectives((prev) =>
      prev.includes(objectiveId)
        ? prev.filter((id) => id !== objectiveId)
        : [...prev, objectiveId].slice(0, 64)
    );
  }, []);

  const updateSessionCoordinates = useCallback(
    (
      patch: Partial<
        Pick<ExplorerLocalState, 'lastPortal' | 'lastEra' | 'lastRoomId' | 'preferredLanguage'>
      >
    ) => {
      setExplorerState((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const addChallenge = (item: ChallengeItem) => setChallenges((prev) => [item, ...prev]);
  const updateChallenge = (id: string, patch: Partial<ChallengeItem>) =>
    setChallenges((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  const deleteChallenge = (id: string) =>
    setChallenges((prev) => prev.filter((c) => c.id !== id));

  const addProject = (item: ShowcaseProject) => setProjects((prev) => [item, ...prev]);
  const updateProject = (id: string, patch: Partial<ShowcaseProject>) =>
    setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const deleteProject = (id: string) =>
    setProjects((prev) => prev.filter((p) => p.id !== id));

  const addContactRequest = (req: Omit<ContactRequestItem, 'id' | 'status' | 'createdAt'>) => {
    const newItem: ContactRequestItem = {
      ...req,
      id: `req-${Date.now()}`,
      status: 'New',
      createdAt: new Date().toISOString(),
    };
    setContactRequests((prev) => [newItem, ...prev]);
  };

  const updateContactStatus = (id: string, status: ContactRequestItem['status']) =>
    setContactRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));

  const deleteContactRequest = (id: string) =>
    setContactRequests((prev) => prev.filter((r) => r.id !== id));

  const updateConfig = (patch: Partial<PlatformConfig>) =>
    setConfig((prev) => ({ ...prev, ...patch }));

  const resetPlatformDefaults = () => {
    setChallenges(CHALLENGES);
    setProjects(DEFAULT_PROJECTS);
    setConfig(DEFAULT_CONFIG);
  };

  return (
    <PlatformContext.Provider
      value={{
        challenges,
        projects,
        contactRequests,
        config,
        addChallenge,
        updateChallenge,
        deleteChallenge,
        addProject,
        updateProject,
        deleteProject,
        addContactRequest,
        updateContactStatus,
        deleteContactRequest,
        updateConfig,
        resetPlatformDefaults,
        user,
        authReady,
        authError,
        clearAuthError,
        signInExplorer,
        signOutVisitor,
        savedDiscoveries: explorerState.savedDiscoveries,
        bookmarkedRooms: explorerState.bookmarkedRooms,
        unlockedAnomalies: explorerState.unlockedAnomalies,
        completedObjectives,
        lastPortal: explorerState.lastPortal,
        lastEra: explorerState.lastEra,
        lastRoomId: explorerState.lastRoomId,
        preferredLanguage: explorerState.preferredLanguage,
        toggleDiscovery,
        toggleBookmarkRoom,
        unlockAnomaly,
        toggleObjectiveProgress,
        updateSessionCoordinates,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
};

export function usePlatform(): PlatformContextValue {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform must be used within PlatformProvider');
  return ctx;
}
