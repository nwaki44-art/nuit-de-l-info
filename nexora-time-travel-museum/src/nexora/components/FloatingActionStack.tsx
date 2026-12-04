// @ts-nocheck -- imported source; strict-index checks not yet applied
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  Bot,
  Compass,
  Globe2,
  MessageCircle,
  Mic,
  RotateCcw,
  RotateCw,
  Send,
  Sparkles,
  Square,
  X,
  Copy,
} from 'lucide-react';
import { SupportedLanguage, usePlatform } from '../context/PlatformContext';
import {
  DIGITAL_ANOMALIES,
  MUSEUM_EXHIBITS,
  MYSTERY_ROOMS,
} from '../data/museumArchive';
import {
  CINEMATIC_ROOMS,
  getCinematicRoomById,
  normalizeRoomId,
} from '../data/cinematicRoomsData';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'error';
  text: string;
  streaming?: boolean;
  retryPrompt?: string;
}

export interface FloatingActionStackProps {
  currentMuseumRoom?: string;
  activeRoomId?: string;
  cinematicRoomId?: string;
  activeEra?: string;
  activePortal?: string;
  challengeSlug?: string | null;
}

const LANG_OPTIONS: Array<{ code: 'en' | 'fr' | 'ar'; label: string }> = [
  { code: 'en', label: 'EN' },
  { code: 'fr', label: 'FR' },
  { code: 'ar', label: 'AR' },
];

interface LocalizedChatbotCopy {
  subtitle: string;
  welcome: string;
  connecting: string;
  streaming: string;
  placeholder: string;
  retry: string;
  stop: string;
  roomLabel: string;
  prompts: string[];
}

const CHATBOT_COPY: Record<'en' | 'fr' | 'ar', LocalizedChatbotCopy> = {
  en: {
    subtitle: 'Groq Streaming Museum Curator',
    welcome:
      'Welcome to NEXORA 2046. Ask me about your current museum room, Time Machine exhibits, 2046 Chambers, or the Nuit de l’Info 2026 challenges in English, French, or Arabic.',
    connecting: 'Connecting to NEXORA AI...',
    streaming: 'Streaming response...',
    placeholder: 'Ask NEXORA AI curator...',
    retry: 'Retry',
    stop: 'Stop',
    roomLabel: 'Active Room',
    prompts: [
      'Explain the current museum room',
      'What is the Nuit de l’Info 2026 subject?',
      'Summarize the Time Machine exhibits',
    ],
  },
  fr: {
    subtitle: 'Conservateur IA en direct · Groq',
    welcome:
      'Bienvenue à NEXORA 2046. Interrogez-moi sur votre salle actuelle, les expositions de la Machine à Remonter le Temps, les Chambres 2046 ou les défis de la Nuit de l’Info 2026.',
    connecting: 'Connexion à NEXORA IA...',
    streaming: 'Réponse en cours...',
    placeholder: 'Posez une question à NEXORA IA...',
    retry: 'Réessayer',
    stop: 'Arrêter',
    roomLabel: 'Salle active',
    prompts: [
      'Explique cette salle du musée',
      'Quel est le sujet Nuit de l’Info 2026 ?',
      'Résume les expositions Time Machine',
    ],
  },
  ar: {
    subtitle: 'المرشد الذكي الفوري للمتحف · Groq',
    welcome:
      'مرحباً بك في متحف NEXORA 2046. اسألني عن القاعة التي تزورها الآن، أو معروضات آلة الزمن، أو غرف المستقبل 2046، أو تحديات Nuit de l’Info 2026.',
    connecting: 'جارٍ الاتصال بمرشد NEXORA الذكي...',
    streaming: 'جارٍ بث الإجابة...',
    placeholder: 'اسأل مرشد NEXORA الذكي...',
    retry: 'إعادة المحاولة',
    stop: 'إيقاف',
    roomLabel: 'القاعة الحالية',
    prompts: [
      'اشرح لي هذه القاعة في المتحف',
      'ما هو موضوع Nuit de l’Info 2026؟',
      'لخّص معروضات آلة الزمن',
    ],
  },
};

const MUSEUM_STAGE_LABELS: Record<string, { title: string; detail: string }> = {
  'central-hall': {
    title: 'Central Grand Hall (2046)',
    detail: 'Main monumental atrium featuring the central holographic planet, orbital rings, and entrances to all exhibition chambers.',
  },
  'room-ai': {
    title: 'Chamber 01 · Artificial Intelligence',
    detail: 'Living neural network sculpture, latent data streams, and holographic AI core.',
  },
  'room-cities': {
    title: 'Chamber 02 · Future Cities',
    detail: '2046 vertical bio-digital megacity, skybridges, and autonomous aerial transit corridors.',
  },
  'room-medicine': {
    title: 'Chamber 03 · Future Medicine',
    detail: 'Holographic human anatomy lab, precision gene editing, and regenerative nanomedicine.',
  },
  'room-space': {
    title: 'Chamber 04 · Space Exploration',
    detail: 'Centrifugal O’Neill orbital habitat, ringed exoplanet horizon, and deep-space transit dock.',
  },
  'room-robotics': {
    title: 'Chamber 05 · Robotics & Autonomy',
    detail: 'Articulated 6-axis precision cybernetic systems and tactile human-robot collaboration.',
  },
  'room-energy': {
    title: 'Chamber 06 · Future Energy',
    detail: 'Magnetic confinement Tokamak fusion core and zero-loss global energy lattice.',
  },
};

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/[^\d]/g, '') || '15550192834';
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

function renderCuratorText(text: string): React.ReactNode {
  const lines = text.split('\n');
  return lines.map((rawLine, lineIdx) => {
    const headingMatch = rawLine.match(/^#{1,4}\s+(.+)$/);
    const cleanLine = headingMatch ? headingMatch[1] : rawLine;
    const parts = cleanLine.split(/(\*\*[^*\n]+\*\*)/g);

    const renderedParts = parts.map((part, idx) => {
      if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
        return (
          <strong key={idx} className="font-semibold text-white">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });

    return (
      <React.Fragment key={lineIdx}>
        {headingMatch ? (
          <span className="font-semibold text-cyan-200 block mt-1">{renderedParts}</span>
        ) : (
          renderedParts
        )}
        {lineIdx < lines.length - 1 ? '\n' : null}
      </React.Fragment>
    );
  });
}

export const FloatingActionStack: React.FC<FloatingActionStackProps> = ({
  currentMuseumRoom = 'central-hall',
  activeRoomId = 'room-ai',
  cinematicRoomId,
  activeEra = 'present',
  activePortal = 'universe',
  challengeSlug = null,
}) => {
  const {
    challenges,
    config,
    preferredLanguage,
    updateSessionCoordinates,
    unlockedAnomalies,
  } = usePlatform();

  const effectiveLang: 'en' | 'fr' | 'ar' =
    preferredLanguage === 'fr' || preferredLanguage === 'ar' ? preferredLanguage : 'en';
  const copy = CHATBOT_COPY[effectiveLang];

  const [assistantOpen, setAssistantOpen] = useState(false);
  const [input, setInput] = useState('');
  const [streamPhase, setStreamPhase] = useState<'idle' | 'connecting' | 'streaming'>('idle');
  const [voiceActive, setVoiceActive] = useState(false);

  const initialWelcomeText =
    effectiveLang === 'en' && config.assistantWelcome
      ? config.assistantWelcome
      : copy.welcome;

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: initialWelcomeText,
    },
  ]);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Sync welcome greeting text when user changes language before starting a conversation
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        const nextText =
          effectiveLang === 'en' && config.assistantWelcome
            ? config.assistantWelcome
            : CHATBOT_COPY[effectiveLang].welcome;
        if (prev[0].text === nextText) return prev;
        return [{ id: 'welcome', role: 'assistant', text: nextText }];
      }
      return prev;
    });
  }, [effectiveLang, config.assistantWelcome]);

  // Abort active SSE request on unmount
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  // Resolve detailed current museum room context
  const roomContext = useMemo(() => {
    if (activePortal === 'challenges') {
      const selectedChallenge = challengeSlug
        ? challenges.find((c) => c.id === challengeSlug)
        : null;
      return {
        portal: 'challenges',
        roomId: selectedChallenge ? `challenge-${selectedChallenge.id}` : 'challenges-portal',
        title: selectedChallenge
          ? `Challenge · ${selectedChallenge.title}`
          : 'Nuit de l’Info 2026 Challenges Portal',
        domain: selectedChallenge?.category || 'Engineering Challenges',
        horizonYear: '2026',
        description: selectedChallenge
          ? selectedChallenge.overview
          : 'Interactive portal showcasing verified Nuit de l’Info 2026 engineering challenges and submission tools.',
      };
    }

    if (activePortal === 'admin') {
      return {
        portal: 'admin',
        roomId: 'admin-dashboard',
        title: 'NEXORA Curator Admin Console',
        domain: 'Platform Governance',
        horizonYear: '2026–2046',
        description: 'Administrative console managing challenges, exhibits, and AI welcome configuration.',
      };
    }

    const targetChamberId = cinematicRoomId || activeRoomId || currentMuseumRoom;
    const chamber = getCinematicRoomById(normalizeRoomId(targetChamberId));
    const stageMeta =
      MUSEUM_STAGE_LABELS[currentMuseumRoom] || MUSEUM_STAGE_LABELS['central-hall'];

    const isInsideCinematicChamber = Boolean(cinematicRoomId);

    return {
      portal: 'universe',
      mode: isInsideCinematicChamber ? '2046-cinematic-chamber' : 'museum-universe',
      roomId: isInsideCinematicChamber ? chamber.id : currentMuseumRoom,
      title: isInsideCinematicChamber ? `${chamber.index} · ${chamber.title}` : stageMeta.title,
      focusedChamberId: chamber.id,
      focusedChamberTitle: chamber.title,
      domain: chamber.domain,
      horizonYear: chamber.horizonYear,
      activeTimeMachineEra: activeEra,
      description: isInsideCinematicChamber ? chamber.curatorBrief : stageMeta.detail,
      interactiveObjectsInChamber: chamber.objects.map((o) => ({
        code: o.code,
        title: o.title,
        category: o.category,
        subtitle: o.subtitle,
        whatIsIt: o.whatIsIt,
        howItWorks: o.howItWorks,
        problemSolved: o.problemSolved,
        impact2046: o.impact2046,
        specs: o.specs,
      })),
    };
  }, [activePortal, challengeSlug, challenges, cinematicRoomId, activeRoomId, currentMuseumRoom, activeEra]);

  const clip = (s: string, max = 140) => (s.length > max ? `${s.slice(0, max - 1)}…` : s);

  const liveContext = useMemo(
    () => ({
      platform: 'NEXORA — The Future Is Not What You Expect (Digital Museum & Nuit de l’Info 2026)',
      museumExhibits: MUSEUM_EXHIBITS.map((e) => ({
        accessionNumber: e.accessionNumber,
        era: e.era,
        year: e.year,
        title: e.title,
        domain: e.domain,
        summary: clip(e.summary, 140),
      })),
      cinematicChambers2046: CINEMATIC_ROOMS.map((cr) => ({
        id: cr.id,
        index: cr.index,
        title: cr.title,
        domain: cr.domain,
        horizonYear: cr.horizonYear,
        objects: cr.objects.map((obj) => ({
          code: obj.code,
          title: obj.title,
          whatIsIt: clip(obj.whatIsIt, 110),
        })),
      })),
      mysteryRooms: MYSTERY_ROOMS.map((r) => ({
        index: r.index,
        title: r.title,
        verifiedFact: clip(r.verifiedFact, 140),
        citation: r.citation,
      })),
      digitalAnomalies: DIGITAL_ANOMALIES.map((a) => ({
        code: a.code,
        title: a.title,
        decodedInsight: unlockedAnomalies.includes(a.id) ? clip(a.decodedInsight, 120) : 'Encrypted',
      })),
      challenges: challenges.map((c) => ({
        index: c.index,
        title: c.title,
        partner: c.partner,
        category: c.category,
        difficulty: c.difficulty,
        overview: clip(c.overview, 140),
        objectives: c.objectives.map((o) => o.title),
      })),
    }),
    [challenges, unlockedAnomalies]
  );

  const stopGeneration = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setStreamPhase('idle');
    setVoiceActive(false);
    setMessages((prev) =>
      prev.map((m) => (m.streaming ? { ...m, streaming: false } : m))
    );
  };

  const sendMessage = async (textToSend: string, retryErrorMsgId?: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || streamPhase !== 'idle') return;

    // Build clean history excluding welcome banner, error entries, and empty drafts
    const baseMessages = retryErrorMsgId
      ? messages.filter((m) => m.id !== retryErrorMsgId)
      : messages;

    const lastMsg = baseMessages[baseMessages.length - 1];
    const alreadyHasSameUserPrompt =
      Boolean(retryErrorMsgId) && lastMsg?.role === 'user' && lastMsg.text.trim() === trimmed;

    const historySource = alreadyHasSameUserPrompt
      ? baseMessages.slice(0, -1)
      : baseMessages;

    const conversationHistory = historySource
      .filter((m) => m.id !== 'welcome' && (m.role === 'user' || m.role === 'assistant') && m.text.trim().length > 0)
      .slice(-14)
      .map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.text,
      }));

    const assistantMsgId = `a-${Date.now()}`;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextMessages: ChatMessage[] = alreadyHasSameUserPrompt
      ? [...baseMessages, { id: assistantMsgId, role: 'assistant', text: '', streaming: true }]
      : [...baseMessages, userMsg, { id: assistantMsgId, role: 'assistant', text: '', streaming: true }];

    setMessages(nextMessages);
    if (!retryErrorMsgId) {
      setInput('');
    }
    setStreamPhase('connecting');

    window.setTimeout(() => listEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 30);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: conversationHistory,
          currentRoom: roomContext,
          preferredLanguage: effectiveLang,
          activeContext: liveContext,
          stream: true,
        }),
        signal: controller.signal,
      });

      const contentType = res.headers.get('content-type') || '';

      if (!res.ok) {
        let errorMessage = `Request failed (${res.status})`;
        try {
          const errJson = await res.json();
          if (errJson?.error) errorMessage = errJson.error;
        } catch {
          // ignore parse failure
        }
        throw new Error(errorMessage);
      }

      // Handle non-streamed JSON response defensively if returned
      if (contentType.includes('application/json')) {
        const data = await res.json();
        const reply = data?.reply || '';
        if (!reply) throw new Error('Empty response received from NEXORA AI.');
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId ? { ...m, text: reply, streaming: false } : m
          )
        );
        return;
      }

      if (!res.body) {
        throw new Error('Streaming response body unavailable.');
      }

      setStreamPhase('streaming');
      setVoiceActive(true);

      const reader = res.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let sseBuffer = '';
      let accumulatedText = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        sseBuffer += decoder.decode(value, { stream: true });
        const lines = sseBuffer.split('\n');
        sseBuffer = lines.pop() ?? '';

        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line || !line.startsWith('data:')) continue;
          const payloadStr = line.slice(5).trim();
          if (!payloadStr || payloadStr === '[DONE]') continue;

          try {
            const event = JSON.parse(payloadStr);
            if (event.type === 'delta' && typeof event.content === 'string') {
              accumulatedText += event.content;
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId ? { ...m, text: accumulatedText } : m
                )
              );
              listEndRef.current?.scrollIntoView({ behavior: 'auto' });
            } else if (event.type === 'error') {
              throw new Error(event.error || 'Streaming interrupted by server.');
            }
          } catch (parseErr: any) {
            if (parseErr?.message && !/JSON/i.test(parseErr.message)) {
              throw parseErr;
            }
          }
        }
      }

      if (!accumulatedText.trim()) {
        throw new Error('NEXORA AI stream completed without text output. Please retry.');
      }

      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMsgId ? { ...m, text: accumulatedText, streaming: false } : m
        )
      );
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        setMessages((prev) =>
          prev
            .map((m) => (m.id === assistantMsgId ? { ...m, streaming: false } : m))
            .filter((m) => !(m.id === assistantMsgId && !m.text.trim()))
        );
        return;
      }

      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMsgId
            ? {
                id: `e-${Date.now()}`,
                role: 'error',
                text: err?.message || 'Unable to reach the NEXORA AI streaming endpoint.',
                retryPrompt: trimmed,
                streaming: false,
              }
            : m
        )
      );
    } finally {
      abortControllerRef.current = null;
      setStreamPhase('idle');
      setVoiceActive(false);
      window.setTimeout(() => listEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
    }
  };

  const resetConversation = () => {
    stopGeneration();
    const welcomeText =
      effectiveLang === 'en' && config.assistantWelcome
        ? config.assistantWelcome
        : copy.welcome;
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        text: welcomeText,
      },
    ]);
  };

  const whatsappHref = buildWhatsAppUrl(config.whatsappNumber, config.whatsappDefaultMessage);
  const isBusy = streamPhase !== 'idle';

  return (
    <div
      className={`fixed bottom-6 right-6 ${
        cinematicRoomId || assistantOpen ? 'z-[55]' : 'z-40'
      } flex flex-col items-end gap-3.5`}
    >
      <AnimatePresence>
        {assistantOpen && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="w-[min(94vw,430px)] rounded-3xl bg-[#0B0B16] border border-violet-500/40 shadow-2xl overflow-hidden flex flex-col"
            role="dialog"
            aria-label="NEXORA AI Orb Assistant"
          >
            {/* Header */}
            <div className="px-5 py-3.5 bg-gradient-to-r from-[#0C0B18] via-[#120F24] to-[#0A0914] border-b border-white/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative w-9 h-9 rounded-full bg-gradient-to-tr from-violet-600 via-sky-400 to-indigo-500 flex items-center justify-center text-white shadow-[0_0_16px_rgba(139,92,246,0.45)] shrink-0">
                  <Bot size={18} />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-white truncate">
                    NEXORA Neural Orb
                  </div>
                  <div className="text-[11px] font-mono text-slate-400 truncate">
                    {copy.subtitle}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <div className="flex items-center gap-0.5 bg-[#05050A] border border-white/10 rounded-lg p-0.5 mr-1">
                  <Globe2 size={11} className="text-sky-300 mx-1" aria-hidden="true" />
                  {LANG_OPTIONS.map((l) => (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() =>
                        updateSessionCoordinates({ preferredLanguage: l.code as SupportedLanguage })
                      }
                      aria-label={`Language ${l.label}`}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold transition-colors ${
                        effectiveLang === l.code
                          ? 'bg-violet-600 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={resetConversation}
                  title="Reset conversation"
                  aria-label="Reset conversation"
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
                >
                  <RotateCcw size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => setAssistantOpen(false)}
                  aria-label="Close AI Orb"
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
                >
                  <X size={17} />
                </button>
              </div>
            </div>

            {/* Active Room Context & Voice-Wave Bar */}
            <div className="px-4 py-2 bg-[#070610] border-b border-white/10 flex items-center justify-between gap-2 text-[11px] font-mono">
              <div className="flex items-center gap-1.5 text-cyan-300 min-w-0">
                <Compass size={13} className="shrink-0" />
                <span className="text-slate-400 shrink-0">{copy.roomLabel}:</span>
                <span className="truncate font-semibold text-white">{roomContext.title}</span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {[10, 20, 14, 22, 14, 18].map((h, i) => (
                  <motion.div
                    key={i}
                    animate={{ height: voiceActive || isBusy ? [6, h, 5] : 6 }}
                    transition={{ repeat: Infinity, duration: 0.55, delay: i * 0.08 }}
                    className="w-1 rounded-full bg-gradient-to-t from-violet-500 to-sky-400"
                    style={{ height: 6 }}
                  />
                ))}
              </div>
            </div>

            {/* Messages */}
            <div
              dir={effectiveLang === 'ar' ? 'rtl' : 'ltr'}
              className="p-4 space-y-3.5 h-72 overflow-y-auto bg-[#05050A]"
            >
              {messages.map((msg) => {
                if (msg.role === 'assistant' && msg.streaming && !msg.text) {
                  return null;
                }
                return (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      dir="auto"
                      className={`max-w-[88%] rounded-2xl px-4 py-3 text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap ${
                        msg.role === 'user'
                          ? 'bg-violet-600 text-white rounded-br-xs'
                          : msg.role === 'error'
                            ? 'bg-rose-950/60 border border-rose-500/40 text-rose-200 space-y-2'
                            : 'bg-[#0F0E1C] border border-white/10 text-slate-200 rounded-bl-xs'
                      }`}
                    >
                      {msg.role === 'error' ? (
                        <div className="space-y-2.5">
                          <div className="flex items-start gap-2">
                            <AlertTriangle size={15} className="text-rose-300 shrink-0 mt-0.5" />
                            <span>{msg.text}</span>
                          </div>
                          {msg.retryPrompt && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => sendMessage(msg.retryPrompt!, msg.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-xs font-mono font-semibold text-white transition-colors"
                            >
                              <RotateCw size={12} />
                              <span>{copy.retry}</span>
                            </button>
                          )}
                        </div>
                      ) : (
                        <>
                          {msg.role === 'assistant' ? renderCuratorText(msg.text) : msg.text}
                          {msg.streaming && (
                            <span className="inline-block w-1.5 h-3.5 bg-cyan-300 align-middle ml-1 rounded-xs" />
                          )}
                          {msg.role === 'assistant' && !msg.streaming && msg.id !== 'welcome' && msg.text && (
                            <button
                              type="button"
                              onClick={() => navigator.clipboard?.writeText(msg.text).catch(() => {})}
                              aria-label="Copy answer"
                              className="mt-2 flex items-center gap-1 text-[10px] font-mono text-slate-400 hover:text-white transition-colors"
                            >
                              <Copy size={11} /> Copy
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })}

              {streamPhase === 'connecting' && (
                <div className="flex justify-start">
                  <div className="rounded-2xl px-4 py-2.5 bg-[#0F0E1C] border border-white/10 text-xs font-mono text-violet-300 flex items-center gap-2">
                    <Sparkles size={13} className="text-cyan-300" />
                    <span>{copy.connecting}</span>
                  </div>
                </div>
              )}
              <div ref={listEndRef} />
            </div>

            {/* Quick Prompts */}
            <div
              dir={effectiveLang === 'ar' ? 'rtl' : 'ltr'}
              className="px-3 py-2 bg-[#070610] border-t border-white/10 flex gap-1.5 overflow-x-auto"
            >
              {copy.prompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={isBusy}
                  onClick={() => sendMessage(prompt)}
                  className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-45 border border-white/10 text-[11px] text-slate-300 hover:text-white whitespace-nowrap shrink-0 transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage(input);
              }}
              className="p-3 bg-[#0B0B16] border-t border-white/10 flex items-center gap-2"
            >
              <textarea
                rows={1}
                dir="auto"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    sendMessage(input);
                  }
                }}
                placeholder={copy.placeholder}
                aria-label={copy.placeholder}
                className="flex-1 resize-none max-h-28 rounded-2xl bg-[#05050A] border border-white/10 px-4 py-3 text-xs text-white focus:outline-none focus:border-violet-500"
              />
              <button
                type="button"
                onClick={() => setVoiceActive((prev) => !prev)}
                title="Voice visualizer"
                aria-label="Toggle voice visualizer"
                className={`w-10 h-10 rounded-2xl border flex items-center justify-center transition-colors ${
                  voiceActive
                    ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                    : 'bg-white/5 border-white/10 text-slate-300 hover:text-white'
                }`}
              >
                <Mic size={16} />
              </button>
              {isBusy ? (
                <button
                  type="button"
                  onClick={stopGeneration}
                  title={copy.stop}
                  aria-label={copy.stop}
                  className="w-10 h-10 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center shrink-0 transition-colors"
                >
                  <Square size={14} />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!input.trim()}
                  aria-label="Send message"
                  className="w-10 h-10 rounded-2xl bg-violet-600 hover:bg-violet-500 disabled:opacity-45 text-white flex items-center justify-center shrink-0 transition-colors shadow-[0_0_12px_rgba(139,92,246,0.4)]"
                >
                  <Send size={15} />
                </button>
              )}
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Action Stack: WhatsApp + Glowing AI Orb */}
      <div className="flex items-center gap-3">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="h-12 px-4 rounded-2xl bg-[#0B0B16] hover:bg-[#131224] border border-emerald-500/40 text-emerald-300 hover:text-emerald-200 text-xs font-semibold inline-flex items-center gap-2 shadow-[0_4px_24px_rgba(0,0,0,0.6)] transition-colors whitespace-nowrap"
        >
          <MessageCircle size={17} />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>

        {/* Floating Futuristic AI Orb button */}
        <button
          type="button"
          onClick={() => setAssistantOpen((prev) => !prev)}
          aria-label={assistantOpen ? 'Close AI Orb' : 'Open AI Orb Assistant'}
          className="group relative w-14 h-14 rounded-full bg-gradient-to-tr from-violet-700 via-indigo-600 to-sky-400 p-0.5 shadow-[0_0_24px_rgba(139,92,246,0.5)] flex items-center justify-center hover:scale-105 transition-transform duration-300"
        >
          <div className="w-full h-full rounded-full bg-[#0B0B16] flex items-center justify-center text-white group-hover:bg-transparent transition-colors">
            <Bot size={22} className="text-violet-300 group-hover:text-white transition-colors" />
          </div>
        </button>
      </div>
    </div>
  );
};
