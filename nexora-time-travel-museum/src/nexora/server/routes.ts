// @ts-nocheck
// Ported from the original Express server. Express calls run through a small shim (./shim).
import { GoogleGenAI } from '@google/genai';
import { createApp } from './shim';
import { CINEMATIC_ROOMS, getCinematicRoomById, normalizeRoomId } from '../data/cinematicRoomsData';
import { DIGITAL_ANOMALIES, MUSEUM_EXHIBITS, MYSTERY_ROOMS } from '../data/museumArchive';

export const app = createApp();
let _ai: GoogleGenAI | null = null;
const ai: any = new Proxy({}, {
  get(_t, prop) {
    if (!_ai) _ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    return (_ai as any)[prop];
  },
});
// Groq OpenAI-compatible API configuration (reads GROQ_API_KEY strictly on server)
const GROQ_BASE_URL = 'https://api.groq.com/openai/v1';
const GROQ_PREFERRED_MODELS = [
  'llama-3.3-70b-versatile',
  'openai/gpt-oss-120b',
  'openai/gpt-oss-20b',
  'llama-3.1-8b-instant',
];
const GROQ_NON_CHAT_PATTERNS = /whisper|guard|tts|playai|orpheus|safeguard|prompt-guard/i;

interface CachedGroqModelInfo {
  selectedModel: string;
  availableModels: string[];
  fetchedAt: number;
}

let groqModelCache: CachedGroqModelInfo | null = null;
const GROQ_MODEL_CACHE_TTL_MS = 5 * 60 * 1000;

function getGroqApiKey(): string | null {
  const key = process.env.GROQ_API_KEY?.trim();
  if (!key || key === 'MY_GROQ_API_KEY' || key === 'YOUR_GROQ_API_KEY') {
    return null;
  }
  return key;
}

async function resolveAvailableGroqModel(apiKey: string, forceRefresh = false): Promise<{
  selectedModel: string;
  availableModels: string[];
}> {
  if (
    !forceRefresh &&
    groqModelCache &&
    Date.now() - groqModelCache.fetchedAt < GROQ_MODEL_CACHE_TTL_MS
  ) {
    return {
      selectedModel: groqModelCache.selectedModel,
      availableModels: groqModelCache.availableModels,
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(`${GROQ_BASE_URL}/models`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      let detail = response.statusText || `HTTP ${response.status}`;
      try {
        const errJson: any = await response.json();
        if (errJson?.error?.message) {
          detail = String(errJson.error.message);
        }
      } catch {
        // ignore JSON parse failure
      }
      const err: any = new Error(
        response.status === 401 || response.status === 403
          ? 'Groq authentication failed. Verify GROQ_API_KEY in Settings > Secrets for this project.'
          : `Failed to verify available Groq models (${response.status}): ${detail}`
      );
      err.status = response.status;
      throw err;
    }

    const payload: any = await response.json();
    const rawList: string[] = Array.isArray(payload?.data)
      ? payload.data
          .map((m: any) => (typeof m?.id === 'string' ? m.id : ''))
          .filter(Boolean)
      : [];

    const chatModels = rawList.filter((id) => !GROQ_NON_CHAT_PATTERNS.test(id));
    const preferredMatch = GROQ_PREFERRED_MODELS.find((candidate) => chatModels.includes(candidate));
    const selectedModel = preferredMatch || chatModels[0] || GROQ_PREFERRED_MODELS[0];

    groqModelCache = {
      selectedModel,
      availableModels: chatModels,
      fetchedAt: Date.now(),
    };

    return {
      selectedModel,
      availableModels: chatModels,
    };
  } finally {
    clearTimeout(timeout);
  }
}

function formatGroqSafeError(status: number, rawMessage?: string): string {
  const safeMsg = String(rawMessage || '')
    .replace(/gsk_[A-Za-z0-9_-]+/g, '[REDACTED]')
    .trim();

  if (status === 401 || status === 403) {
    return 'Groq API authentication failed. Verify GROQ_API_KEY in Settings > Secrets for this project.';
  }
  if (status === 429) {
    return 'Groq rate limit reached temporarily. Please wait a moment and click Retry.';
  }
  if (status === 404 || /model.*not.*found|decommissioned/i.test(safeMsg)) {
    groqModelCache = null;
    return 'Selected Groq model was unavailable. Click Retry to auto-select a supported model.';
  }
  return safeMsg || `Groq service error (${status}). Please try again.`;
}

function formatGeminiError(error: any, paidModelRequired = false): { status: number; message: string } {
  const rawMessage = String(error?.message || error || 'Unexpected server error');
  const status = Number(error?.status || error?.statusCode || 500);

  if (
    paidModelRequired &&
    (status === 403 || status === 429 || /PERMISSION_DENIED|RESOURCE_EXHAUSTED|quota|billing|paid/i.test(rawMessage))
  ) {
    return {
      status: status === 429 ? 429 : 403,
      message:
        'This capability uses a paid-tier Gemini model. Please configure a billing-enabled GEMINI_API_KEY in Settings > Secrets to execute it.',
    };
  }

  if (status === 400 || /API_KEY_INVALID/i.test(rawMessage)) {
    return {
      status: 400,
      message: 'API key is missing or invalid. Verify GEMINI_API_KEY in Settings > Secrets.',
    };
  }

  return { status: status >= 400 && status < 600 ? status : 500, message: rawMessage };
}

// Smart Business Experience (Free-tier Gemini 4 Hydrogen via Interactions API)
app.post('/api/business-ai', async (req, res) => {
  try {
    const { module, input, context } = req.body;
    if (!module || !input) {
      return res.status(400).json({ error: 'Module and input are required.' });
    }

    const systemPrompts: Record<string, string> = {
      support:
        'You are an autonomous enterprise customer support AI built by NOVARA. Respond clearly, empathetically, and concisely with an actionable resolution, ticket priority, and next step.',
      reservation:
        'You are a smart hospitality & clinic reservation manager built by NOVARA. Confirm availability options, suggest optimal time slots, specify capacity/staffing, and draft a crisp booking confirmation.',
      email:
        'You are an executive email automation engine built by NOVARA. Draft a polished, ready-to-send client reply with Subject line, personalized body, and clear call to action.',
      triage:
        'You are an intelligent customer request routing assistant built by NOVARA. Classify the request into Category, Urgency (Low/Medium/High/Critical), Assigned Department, Suggested SLA, and Automated Summary.',
      analytics:
        'You are a business intelligence analyst built by NOVARA. Interpret the provided operational metrics and deliver 3 concrete, quantified growth recommendations.',
    };

    const instruction = systemPrompts[module] || systemPrompts.support;
    const promptText = context ? `Business Context: ${context}\n\nIncoming Request:\n${input}` : input;

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: promptText,
      system_instruction: instruction,
      generation_config: {
        thinking_level: 'low',
      },
    });

    let fullText = interaction.output_text || '';
    if (!fullText && interaction.steps) {
      for (const step of interaction.steps) {
        if (step.type === 'model_output' && step.content) {
          for (const c of step.content) {
            if (c.type === 'text' && c.text) {
              fullText += c.text;
            }
          }
        }
      }
    }

    res.json({ output: fullText || 'No response generated.' });
  } catch (error: any) {
    console.error('Business AI error:', error);
    const formatted = formatGeminiError(error, false);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// Health check for NEXORA AI Curator (never exposes GROQ_API_KEY)
app.get('/api/assistant/health', async (_req, res) => {
  const apiKey = getGroqApiKey();
  if (!apiKey) {
    return res.json({
      configured: false,
      provider: 'groq',
      baseUrl: GROQ_BASE_URL,
      model: null,
    });
  }

  try {
    const { selectedModel, availableModels } = await resolveAvailableGroqModel(apiKey);
    return res.json({
      configured: true,
      provider: 'groq',
      baseUrl: GROQ_BASE_URL,
      model: selectedModel,
      availableModelsCount: availableModels.length,
    });
  } catch (error: any) {
    const status = Number(error?.status || 502);
    return res.status(status >= 400 && status < 600 ? status : 502).json({
      configured: true,
      provider: 'groq',
      baseUrl: GROQ_BASE_URL,
      model: null,
      error: formatGroqSafeError(status, error?.message),
    });
  }
});

// Grounded NEXORA AI Museum & Challenge Assistant (Groq OpenAI-Compatible Real Streaming)
app.post('/api/assistant', async (req, res) => {
  const apiKey = getGroqApiKey();
  if (!apiKey) {
    return res.status(503).json({
      error:
        'GROQ_API_KEY is not configured in the server environment. Configure GROQ_API_KEY in Settings > Secrets for this project.',
    });
  }

  const {
    message,
    history,
    currentRoom,
    activeContext,
    preferredLanguage,
    stream = true,
  } = req.body || {};

  if (!message || typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ error: 'Message is required.' });
  }

  const trimmedMessage = message.trim().slice(0, 4000);

  // Sanitize conversation history (only allow validated 'user' | 'assistant' turns)
  const sanitizedHistory: Array<{ role: 'user' | 'assistant'; content: string }> = Array.isArray(history)
    ? history
        .filter(
          (item: any) =>
            item &&
            (item.role === 'user' || item.role === 'assistant') &&
            typeof item.content === 'string' &&
            item.content.trim().length > 0
        )
        .slice(-8)
        .map((item: any) => ({
          role: item.role as 'user' | 'assistant',
          content: item.content.trim().slice(0, 1200),
        }))
    : [];

  const langNames: Record<string, string> = {
    en: 'English',
    fr: 'French',
    ar: 'Arabic',
    es: 'Spanish',
  };
  const requestedLang =
    typeof preferredLanguage === 'string' && langNames[preferredLanguage]
      ? langNames[preferredLanguage]
      : 'English';

  // Resolve authoritative server-side museum archive + 2046 chamber context
  const safeRoomId =
    typeof currentRoom?.focusedChamberId === 'string'
      ? currentRoom.focusedChamberId
      : typeof currentRoom?.roomId === 'string'
        ? currentRoom.roomId
        : 'room-ai';
  const activeChamber = getCinematicRoomById(normalizeRoomId(safeRoomId));

  const searchCorpus = `${trimmedMessage}\n${sanitizedHistory.map((h) => h.content).join('\n')}`.toUpperCase();

  const matched2046Objects = CINEMATIC_ROOMS.flatMap((room) =>
    room.objects
      .filter(
        (obj) =>
          searchCorpus.includes(obj.code.toUpperCase()) ||
          searchCorpus.includes(obj.id.toUpperCase()) ||
          searchCorpus.includes(obj.title.toUpperCase())
      )
      .map((obj) => ({
        classification: 'SPECULATIVE_2046_MUSEUM_CONCEPT',
        chamberId: room.id,
        chamberTitle: `${room.index} · ${room.title}`,
        horizonYear: room.horizonYear,
        code: obj.code,
        title: obj.title,
        category: obj.category,
        subtitle: obj.subtitle,
        museumRecord: {
          whatIsIt: obj.whatIsIt,
          howItWorks: obj.howItWorks,
          problemSolved: obj.problemSolved,
          impact2046: obj.impact2046,
          specs: obj.specs,
          diagramMetric: obj.diagram.metricLabel,
        },
        archiveBoundaryNote:
          'Only the details recorded above exist in the NEXORA catalog; deeper hardware schematics, wavelengths, clinical validation, or equations are NOT specified in the archive.',
      }))
  );

  const matchedVerifiedExhibits = MUSEUM_EXHIBITS.filter(
    (ex) =>
      searchCorpus.includes(ex.accessionNumber.toUpperCase()) ||
      searchCorpus.includes(ex.id.toUpperCase()) ||
      searchCorpus.includes(ex.title.toUpperCase())
  ).map((ex) => ({
    classification: 'VERIFIED_MUSEUM_ARCHIVE_RECORD',
    ...ex,
  }));

  const currentChamberRecord = {
    portal: typeof currentRoom?.portal === 'string' ? currentRoom.portal : 'universe',
    mode: typeof currentRoom?.mode === 'string' ? currentRoom.mode : 'museum-universe',
    visitorLocationTitle:
      typeof currentRoom?.title === 'string'
        ? currentRoom.title
        : `${activeChamber.index} · ${activeChamber.title}`,
    activeTimeMachineEra:
      typeof currentRoom?.activeTimeMachineEra === 'string'
        ? currentRoom.activeTimeMachineEra
        : 'present',
    chamberClassification: 'SPECULATIVE_2046_EXHIBITION_CHAMBER',
    chamberId: activeChamber.id,
    chamberTitle: `${activeChamber.index} · ${activeChamber.title}`,
    domain: activeChamber.domain,
    horizonYear: activeChamber.horizonYear,
    curatorBrief: activeChamber.curatorBrief,
    interactiveObjectsInActiveChamber: activeChamber.objects.map((o) => ({
      classification: 'SPECULATIVE_2046_MUSEUM_CONCEPT',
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

  // Include full verified records for exhibits linked to the active chamber or explicitly asked about; keep others compact
  const relatedMysteryRoom = MYSTERY_ROOMS.find(
    (r) =>
      r.id === activeChamber.id ||
      r.slug.includes(activeChamber.id.replace('room-', '')) ||
      activeChamber.title.toLowerCase().includes(r.title.toLowerCase()) ||
      (activeChamber.id === 'room-medicine' && r.id === 'room-biotech') ||
      (activeChamber.id === 'room-cities' && r.id === 'room-discoveries') ||
      (activeChamber.id === 'room-robotics' && r.id === 'room-quantum')
  );
  const relatedExhibitIds = new Set(relatedMysteryRoom?.exhibitIds || []);

  const authoritativeArchivePayload = {
    verifiedHistoricalAndScientificExhibits: MUSEUM_EXHIBITS.map((e) => {
      const includeFull =
        relatedExhibitIds.has(e.id) ||
        searchCorpus.includes(e.accessionNumber.toUpperCase()) ||
        searchCorpus.includes(e.title.toUpperCase());
      return includeFull
        ? {
            classification:
              e.era === 'future' ? 'VERIFIED_SCIENTIFIC_ROADMAP' : 'VERIFIED_HISTORICAL_SCIENCE_RECORD',
            accessionNumber: e.accessionNumber,
            era: e.era,
            year: e.year,
            title: e.title,
            domain: e.domain,
            contributors: e.contributors,
            summary: e.summary,
            scientificBasis: e.scientificBasis,
            sourceCitation: e.sourceCitation,
          }
        : {
            classification:
              e.era === 'future' ? 'VERIFIED_SCIENTIFIC_ROADMAP' : 'VERIFIED_HISTORICAL_SCIENCE_RECORD',
            accessionNumber: e.accessionNumber,
            year: e.year,
            title: e.title,
            domain: e.domain,
          };
    }),
    verifiedMysteryRoomFacts: MYSTERY_ROOMS.map((r) => ({
      classification: 'VERIFIED_CURATED_ROOM_FACT',
      index: r.index,
      title: r.title,
      verifiedFact: r.verifiedFact,
      citation: r.citation,
    })),
    speculative2046ChambersIndex: CINEMATIC_ROOMS.map((cr) => ({
      classification: 'SPECULATIVE_2046_MUSEUM_CONCEPT',
      id: cr.id,
      title: `${cr.index} · ${cr.title}`,
      horizonYear: cr.horizonYear,
      objectCodes: cr.objects.map((o) => o.code),
    })),
    digitalAnomaliesIndex: DIGITAL_ANOMALIES.map((a) => ({
      classification: 'MUSEUM_NARRATIVE_ANOMALY',
      code: a.code,
      title: a.title,
    })),
    challengesPortal: Array.isArray(activeContext?.challenges)
      ? activeContext.challenges.slice(0, 8).map((c: any) => ({
          index: c.index,
          title: c.title,
          partner: c.partner,
          category: c.category,
        }))
      : [],
    explicitlyReferenced2046Exhibits: matched2046Objects,
    explicitlyReferencedArchiveRecords: matchedVerifiedExhibits,
  };

  const systemInstruction = `You are NEXORA AI Guide, the authoritative multilingual curator and science communicator for "NEXORA — The Future Is Not What You Expect" (powered by NOVARA Studio).

STRICT EPISTEMIC & FACTUAL RELIABILITY RULES (HIGHEST PRIORITY):
1. Prioritize the Museum Archive First:
   - Always anchor your answer in the authoritative NEXORA museum data provided below before offering broader context.
   - Cite only exact exhibit/accession/object codes present in the data (e.g., BIO-HOLO-01, ACC-PAST-1952, ACC-PRES-2012, SIG-2046-A). Never invent codes, citations, numbers, or specs.
   - Never mention internal JSON key names (such as "recordedMuseumPlacard" or camelCase schema identifiers) in your answer.
2. Never Present Invented Mechanisms as Verified Facts:
   - Do NOT invent laser wavelengths, circuit architectures, biochemical pathways, clinical sensitivity rates, mathematical proofs, or engineering details to "fill in" missing museum specs.
   - Treat every 2046 chamber installation (codes like AI-*, URB-*, BIO-*, SP-*, ROB-*, ENG-*) strictly as a speculative/fictional museum scenario inspired by real research directions—never as an existing proven product.
3. Always Clearly Distinguish Three Knowledge Layers:
   When explaining any exhibit, technology, or scientific question, make sure the visitor can immediately tell apart:
   - Verified Museum Information: What the NEXORA archive or exhibit placard actually states (exact title, code, era/horizon, recorded specs, and historical citations like ACC-* records). Explicitly note whether the entry is a verified historical/peer-reviewed record or a 2046 speculative exhibition placard.
   - Established Scientific Knowledge: Real-world physics, biology, medicine, or engineering principles proven today (kept strictly accurate—for example, optical coherence tomography uses non-ionizing near-infrared light and is depth-limited to ~1-3 mm in scattering tissue; OPM-MEG and diamond NV sensors measure tiny neural magnetic fields in constrained settings; real CRISPR-Cas9 relies on PAM recognition).
   - Fictional or Speculative Future Technology (2046+): The futuristic extrapolations imagined in the NEXORA 2046 scenarios (for example, whole-body 4.8-micron 240 Hz volumetric neural-vascular holography, lossless room-temperature HVDC grids, or 5 km O'Neill cylinders) that do not currently exist.
4. Explicitly Identify Archive Gaps:
   - Whenever the archive lacks deeper technical specifications (e.g., optical wavelengths, deep-tissue scattering compensation, sensor topologies, reconstruction algorithms, clinical validation, power budgets, or material tolerances), explicitly state what the NEXORA archive does NOT specify instead of guessing.
5. Tone, Depth & Chat-Drawer Formatting:
   - Be intelligent, engaging, clear, and natural. Adapt depth to the visitor's request while staying focused and complete.
   - NEVER use Markdown tables (| ... |), HTML tags (<br>), or horizontal rules (---); format cleanly using short bold section headers (**Verified Museum Information**, **Established Science Today**, **Speculative 2046 Elements**, **Missing Archive Details**) and crisp bullet points that read cleanly inside a compact chat drawer.
6. Room Awareness & Multilingual Fluency (English, French, Arabic):
   - UI Preferred Language: ${requestedLang}. Reply in natural Modern Standard Arabic if the visitor writes in Arabic, refined French if in French, or natural English if in English (falling back to ${requestedLang} if ambiguous like an exhibit code alone).
   - Stay aware of ACTIVE VISITOR LOCATION & ROOM below so "this room", "here", or "what am I looking at" resolves to the exact chamber and objects.

ACTIVE VISITOR LOCATION & ROOM:
${JSON.stringify(currentChamberRecord)}

AUTHORITATIVE NEXORA MUSEUM ARCHIVE & 2046 EXHIBITION DATA:
${JSON.stringify(authoritativeArchivePayload)}`;

  const abortController = new AbortController();
  let clientClosed = false;
  res.on('close', () => {
    if (!res.writableEnded) {
      clientClosed = true;
      abortController.abort();
    }
  });

  try {
    const { selectedModel } = await resolveAvailableGroqModel(apiKey);

    const requestBody = {
      model: selectedModel,
      messages: [
        { role: 'system', content: systemInstruction },
        ...sanitizedHistory,
        { role: 'user', content: trimmedMessage },
      ],
      temperature: 0.25,
      max_completion_tokens: 900,
      ...(String(selectedModel).startsWith('openai/gpt-oss') ? { reasoning_effort: 'low' } : {}),
      stream: Boolean(stream),
    };

    // Up to two automatic retries for temporary errors (429/5xx/network), honoring Retry-After.
    let groqResponse: Response | null = null;
    for (let attempt = 0; attempt <= 2; attempt++) {
      try {
        groqResponse = await fetch(`${GROQ_BASE_URL}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify(requestBody),
          signal: abortController.signal,
        });
      } catch (netErr) {
        if (attempt === 2 || abortController.signal.aborted) throw netErr;
        await new Promise((r) => setTimeout(r, 500 * 2 ** attempt));
        continue;
      }
      const retriable = [429, 500, 502, 503].includes(groqResponse.status);
      if (!retriable || attempt === 2) break;
      const ra = Number(groqResponse.headers.get('retry-after'));
      const waitMs = Number.isFinite(ra) && ra > 0 ? Math.min(ra * 1000, 8000) : 500 * 2 ** attempt;
      if (waitMs > 8000) break;
      await new Promise((r) => setTimeout(r, waitMs));
    }

    if (!groqResponse.ok) {
      let rawErrMsg = groqResponse.statusText;
      try {
        const errPayload: any = await groqResponse.json();
        rawErrMsg = errPayload?.error?.message || rawErrMsg;
      } catch {
        // ignore JSON parse errors
      }
      console.error('Groq upstream error', groqResponse.status, String(rawErrMsg).replace(/gsk_[A-Za-z0-9_-]+/g, '[REDACTED]').slice(0, 400));
      const safeStatus = groqResponse.status >= 400 && groqResponse.status < 600 ? groqResponse.status : 502;
      return res.status(safeStatus).json({
        error: formatGroqSafeError(safeStatus, rawErrMsg),
      });
    }

    // Non-streaming JSON mode fallback
    if (!stream) {
      const json: any = await groqResponse.json();
      const reply = json?.choices?.[0]?.message?.content || '';
      if (!reply) {
        return res.status(502).json({ error: 'Groq returned an empty response.' });
      }
      return res.json({ reply, model: selectedModel });
    }

    // Real Server-Sent Events (SSE) Streaming
    res.status(200);
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    res.write(`data: ${JSON.stringify({ type: 'meta', model: selectedModel })}\n\n`);

    if (!groqResponse.body) {
      res.write(`data: ${JSON.stringify({ type: 'error', error: 'Upstream stream body unavailable.' })}\n\n`);
      return res.end();
    }

    const reader = groqResponse.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (clientClosed) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line || !line.startsWith('data:')) continue;
        const payload = line.slice(5).trim();
        if (payload === '[DONE]') {
          continue;
        }
        try {
          const parsed = JSON.parse(payload);
          const deltaText = parsed?.choices?.[0]?.delta?.content;
          if (typeof deltaText === 'string' && deltaText.length > 0) {
            res.write(`data: ${JSON.stringify({ type: 'delta', content: deltaText })}\n\n`);
          }
        } catch {
          // Ignore malformed partial keepalive chunks
        }
      }
    }

    // Process any trailing line left in buffer
    const trailing = buffer.trim();
    if (!clientClosed && trailing.startsWith('data:')) {
      const payload = trailing.slice(5).trim();
      if (payload && payload !== '[DONE]') {
        try {
          const parsed = JSON.parse(payload);
          const deltaText = parsed?.choices?.[0]?.delta?.content;
          if (typeof deltaText === 'string' && deltaText.length > 0) {
            res.write(`data: ${JSON.stringify({ type: 'delta', content: deltaText })}\n\n`);
          }
        } catch {
          // ignore
        }
      }
    }

    if (!clientClosed) {
      res.write(`data: ${JSON.stringify({ type: 'done', model: selectedModel })}\n\n`);
      res.end();
    }
  } catch (error: any) {
    if (error?.name === 'AbortError' || clientClosed) {
      if (!res.writableEnded) res.end();
      return;
    }

    const status = Number(error?.status || 502);
    const safeError = formatGroqSafeError(status, error?.message);
    console.error('NEXORA Groq assistant error:', safeError);

    if (!res.headersSent) {
      return res.status(status >= 400 && status < 600 ? status : 500).json({ error: safeError });
    }
    if (!res.writableEnded) {
      res.write(`data: ${JSON.stringify({ type: 'error', error: safeError })}\n\n`);
      res.end();
    }
  }
});

// Autonomous Deep Research Agent
app.post('/api/research/start', async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const interaction = await ai.interactions.create({
      input: prompt,
      agent: 'deep-research-preview-04-2026',
      background: true,
      agent_config: {
        type: 'deep-research',
        thinking_summaries: 'auto',
      },
    });

    res.json({ interactionId: interaction.id, status: interaction.status });
  } catch (error: any) {
    console.error('Research start error:', error);
    const formatted = formatGeminiError(error, true);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.get('/api/research/status/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await ai.interactions.get(id);

    let fullText = '';
    const thoughtSummaries: string[] = [];
    const searchQueries: string[] = [];

    if (result.steps) {
      for (const step of result.steps) {
        if (step.type === 'thought' && Array.isArray((step as any).summary)) {
          const text = (step as any).summary.map((c: any) => c.text || '').join('');
          if (text) thoughtSummaries.push(text);
        } else if (step.type === 'google_search_call' && (step as any).arguments) {
          const q = (step as any).arguments.queries || (step as any).arguments.query;
          if (Array.isArray(q)) searchQueries.push(...q);
          else if (typeof q === 'string') searchQueries.push(q);
        } else if (step.type === 'model_output' && step.content) {
          for (const c of step.content) {
            if (c.type === 'text' && c.text) {
              fullText += c.text;
            }
          }
        }
      }
    }

    res.json({
      status: result.status,
      output: fullText,
      thoughts: thoughtSummaries,
      searches: searchQueries,
      error: (result as any).error,
    });
  } catch (error: any) {
    console.error('Research status error:', error);
    const formatted = formatGeminiError(error, true);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// Create or Edit Image with gemini-nano-banana-2.1
app.post('/api/generate-image', async (req, res) => {
  try {
    const { prompt, imageBase64, mimeType, aspectRatio } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const inputPayload = imageBase64
      ? [
          {
            type: 'image' as const,
            data: imageBase64,
            mime_type: mimeType || 'image/png',
          },
          {
            type: 'text' as const,
            text: prompt,
          },
        ]
      : prompt;

    const interaction = await ai.interactions.create({
      model: 'gemini-nano-banana-2.1',
      input: inputPayload,
      response_modalities: ['image', 'text'],
      generation_config: {
        image_config: {
          aspect_ratio: aspectRatio || '16:9',
          image_size: '1K',
        },
      },
    });

    let outputImage = interaction.output_image;
    if (!outputImage && interaction.steps) {
      for (const step of interaction.steps) {
        if (step.type === 'model_output' && step.content) {
          const img = step.content.find((c: any) => c.type === 'image' && c.data);
          if (img) {
            outputImage = img as any;
            break;
          }
        }
      }
    }

    if (!outputImage || !outputImage.data) {
      return res.status(500).json({ error: 'No image was returned by the model.' });
    }

    res.json({
      base64: outputImage.data,
      mimeType: outputImage.mime_type || 'image/png',
    });
  } catch (error: any) {
    console.error('Image generation error:', error);
    const formatted = formatGeminiError(error, true);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// Animate Image into Video with gemini-omni-1.2-flash (16:9 or 9:16)
app.post('/api/generate-video', async (req, res) => {
  try {
    const { prompt, imageBase64, mimeType, aspectRatio } = req.body;
    if (!prompt && !imageBase64) {
      return res.status(400).json({ error: 'A prompt or source image is required' });
    }

    const safeAspectRatio = aspectRatio === '9:16' ? '9:16' : '16:9';

    const inputPayload = imageBase64
      ? [
          {
            type: 'image' as const,
            mime_type: mimeType || 'image/png',
            data: imageBase64,
          },
          {
            type: 'text' as const,
            text: prompt || 'Smoothly animate this scene with subtle cinematic camera motion and ambient lighting.',
          },
        ]
      : prompt;

    const interaction = await ai.interactions.create(
      {
        model: 'gemini-omni-1.2-flash',
        input: inputPayload,
        background: false,
        store: false,
        stream: false,
        response_format: {
          type: 'video',
          aspect_ratio: safeAspectRatio,
          duration: '8s',
          resolution: '720p',
        },
      },
      { timeout: 300000 }
    );

    const outputVideo = interaction.output_video;
    if (!outputVideo || !outputVideo.data) {
      return res.status(500).json({ error: 'No video was returned by the model.' });
    }

    res.json({
      base64: outputVideo.data,
      mimeType: outputVideo.mime_type || 'video/mp4',
    });
  } catch (error: any) {
    console.error('Video generation error:', error);
    const formatted = formatGeminiError(error, true);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// Challenge Submission & AI Architecture Review
app.post('/api/challenges/submit', async (req, res) => {
  try {
    const { challengeId, challengeTitle, authorName, authorEmail, solutionUrl, approachSummary, stack } = req.body;
    if (!challengeId || !authorName || !solutionUrl || !approachSummary) {
      return res.status(400).json({
        error: 'Name, solution URL, and technical approach summary are required.',
      });
    }

    try {
      const parsed = new URL(solutionUrl);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return res.status(400).json({ error: 'Solution URL must start with http:// or https://.' });
      }
    } catch {
      return res.status(400).json({ error: 'Please enter a valid URL (e.g., https://github.com/...).' });
    }

    const submissionId = `CHL-${Math.floor(100000 + Math.random() * 900000)}`;
    res.json({
      success: true,
      submissionId,
      submittedAt: new Date().toISOString(),
      challengeId,
      challengeTitle,
      authorName,
      authorEmail,
      solutionUrl,
      approachSummary,
      stack: Array.isArray(stack) ? stack : [],
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to record challenge submission.' });
  }
});

app.post('/api/challenges/review', async (req, res) => {
  try {
    const { challengeTitle, objectives, approachSummary, solutionUrl } = req.body;
    if (!challengeTitle || !approachSummary) {
      return res.status(400).json({ error: 'Challenge title and approach summary are required.' });
    }

    const prompt = `Challenge: ${challengeTitle}
Objectives: ${(Array.isArray(objectives) ? objectives : []).join('; ')}
Candidate Solution URL: ${solutionUrl || 'Not provided'}
Candidate Technical Approach:
${approachSummary}

Provide a concise, senior engineering review covering:
1. Architectural Strengths
2. Potential Edge Cases or Bottlenecks
3. One High-Impact Next Optimization`;

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: prompt,
      system_instruction:
        'You are a Principal Systems Architect at NOVARA evaluating engineering challenge submissions. Be direct, constructive, and specific.',
      generation_config: {
        thinking_level: 'low',
      },
    });

    let reviewText = interaction.output_text || '';
    if (!reviewText && interaction.steps) {
      for (const step of interaction.steps) {
        if (step.type === 'model_output' && step.content) {
          for (const c of step.content) {
            if (c.type === 'text' && c.text) {
              reviewText += c.text;
            }
          }
        }
      }
    }

    res.json({ review: reviewText || 'Review completed.' });
  } catch (error: any) {
    console.error('Challenge review error:', error);
    const formatted = formatGeminiError(error, false);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// Contact & Lead Generation Submission
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, company, service, packageTier, budget, requirements } = req.body;
    if (!name || !email || !requirements) {
      return res.status(400).json({ error: 'Name, email, and project requirements are required.' });
    }
    const referenceCode = `NOV-${Math.floor(100000 + Math.random() * 900000)}`;
    console.log('Project inquiry received:', {
      referenceCode,
      service,
    });
    res.json({
      success: true,
      referenceCode,
      message: 'Project request received. Our managing director will contact you within 2 hours.',
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to submit inquiry' });
  }
});


