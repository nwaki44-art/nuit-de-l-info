export type ChallengeCategory =
  | 'National Subject'
  | 'AI & Agents'
  | 'UX & Accessibility'
  | 'Frugal & Offline'
  | 'Interoperability';

export type ChallengeDifficulty = 'Explorer' | 'Builder' | 'Architect' | 'Vanguard';

export interface ChallengeObjective {
  id: string;
  title: string;
  detail: string;
}

export interface ChallengeItem {
  id: string;
  index: string;
  slug: string;
  title: string;
  tagline: string;
  partner: string;
  edition: string;
  sourceUrl: string;
  category: ChallengeCategory;
  difficulty: ChallengeDifficulty;
  duration: string;
  points: number;
  accentHex: string;
  overview: string;
  scenario: string;
  objectives: ChallengeObjective[];
  constraints: string[];
  deliverables: string[];
  recommendedStack: string[];
}

export interface ChallengeSubmission {
  submissionId: string;
  challengeId: string;
  authorName: string;
  authorEmail?: string;
  solutionUrl: string;
  approachSummary: string;
  stack: string[];
  submittedAt: string;
  aiReview?: string;
}

export const CHALLENGES: ChallengeItem[] = [
  {
    id: 'musee-reussites-humanite',
    index: '01',
    slug: 'musee-reussites-humanite',
    title: 'Le Musée des réussites de l’Humanité',
    tagline: '20th Edition National Subject — Virtual museum of human progress from 2006 to 2046.',
    partner: 'Nuit de l’Info — Sujet National',
    edition: 'Nuit de l’Info 2026',
    sourceUrl: 'https://www.nuitdelinfo.com',
    category: 'National Subject',
    difficulty: 'Architect',
    duration: 'All Night',
    points: 800,
    accentHex: '#8B5CF6',
    overview:
      'Following a temporal leap to 2046 via a mysterious AI, teams return to 2026 with a mission: design and build an accessible virtual museum showcasing the inventions, discoveries, and innovations that helped humanity develop intelligently between 2006 and 2046.',
    scenario:
      'For the 20th edition of Nuit de l’Info (December 3–4, 2026), teams craft an open, inspiring web museum structured around guided tours, thematic rooms, and permanent or ephemeral exhibitions.',
    objectives: [
      {
        id: 'mrh-1',
        title: 'Thematic Exhibition Rooms',
        detail: 'Organize curated rooms and collections highlighting verified scientific, digital, and societal breakthroughs.',
      },
      {
        id: 'mrh-2',
        title: 'Interactive Guided Tours',
        detail: 'Provide structured visitor journeys that adapt to curious students, researchers, and general audiences.',
      },
      {
        id: 'mrh-3',
        title: 'Universal Accessibility',
        detail: 'Ensure the virtual museum remains readable, keyboard-navigable, and welcoming for every visitor.',
      },
    ],
    constraints: [
      'Accessible web application published by the end of the competition night',
      'Clear navigation across thematic rooms and curated exhibits',
      'Attribution and factual clarity for featured human achievements',
    ],
    deliverables: [
      'Deployed interactive museum web application',
      'Guided tour & thematic room navigation',
      'Source repository under open license',
    ],
    recommendedStack: ['React', 'TypeScript', 'Three.js', 'Tailwind CSS'],
  },
  {
    id: 'copilote-responsable',
    index: '02',
    slug: 'copilote-responsable',
    title: 'Copilote Responsable',
    tagline: 'Targeted, transparent, and resilient AI copilot with graceful degraded mode.',
    partner: 'École Polytechnique de Sousse',
    edition: 'Nuit de l’Info 2026',
    sourceUrl: 'https://www.nuitdelinfo.com',
    category: 'AI & Agents',
    difficulty: 'Vanguard',
    duration: 'Official Challenge',
    points: 650,
    accentHex: '#38BDF8',
    overview:
      'Integrate a focused, genuinely useful AI copilot into the national application—prioritizing frugality, server-side key security, transparency about model limitations, interface accessibility, and a degraded fallback mode when AI is unavailable.',
    scenario:
      'Instead of dropping a generic chatbot onto a page, teams must prove their copilot serves a concrete user need safely and continues working gracefully even if the AI endpoint drops.',
    objectives: [
      {
        id: 'cr-1',
        title: 'Targeted Domain Utility',
        detail: 'Scope the copilot directly to assisting visitors inside the national subject experience rather than generic chatter.',
      },
      {
        id: 'cr-2',
        title: 'Zero Browser-Exposed API Keys',
        detail: 'Route all model requests exclusively through backend proxy routes with clean validation.',
      },
      {
        id: 'cr-3',
        title: 'Transparency & Degraded Mode',
        detail: 'Communicate model limits clearly and preserve core app usability if AI services are unreachable.',
      },
    ],
    constraints: [
      'Never expose API credentials in client bundles',
      'Accessible keyboard and screen-reader interface',
      'Explicit fallback / degraded state without crashing the main application',
    ],
    deliverables: [
      'Server-proxied targeted copilot interface',
      'Documented model scope and limitation disclosure',
      'Verified degraded-mode behavior',
    ],
    recommendedStack: ['Gemini API', 'Express', 'TypeScript', 'React'],
  },
  {
    id: 'frugal-ai-challenge',
    index: '03',
    slug: 'frugal-ai-challenge',
    title: 'Frugal AI Challenge 2026',
    tagline: 'Accessible, multilingual, offline-first AI built for constrained networks.',
    partner: 'Faculté des Sciences et Techniques — Université de Nouakchott',
    edition: 'Nuit de l’Info 2026',
    sourceUrl: 'https://www.nuitdelinfo.com',
    category: 'Frugal & Offline',
    difficulty: 'Vanguard',
    duration: 'Official Challenge',
    points: 700,
    accentHex: '#60A5FA',
    overview:
      'Promote inclusive, frugal generative AI that remains usable for everyone—even on modest hardware, multiple languages, or unstable and offline internet connections.',
    scenario:
      'Digital inclusion requires AI experiences that do not assume fiber connectivity or flagship devices. Teams design lightweight interaction flows and offline-first caching.',
    objectives: [
      {
        id: 'fa-1',
        title: 'Offline-First Resilience',
        detail: 'Cache essential knowledge assets locally so core guidance functions during intermittent connectivity.',
      },
      {
        id: 'fa-2',
        title: 'Frugal Compute & Payload Budget',
        detail: 'Minimize network payload size, token overhead, and unnecessary heavy asset transfers.',
      },
      {
        id: 'fa-3',
        title: 'Multilingual & Inclusive UX',
        detail: 'Support clear, low-friction interaction tailored for diverse linguistic and hardware contexts.',
      },
    ],
    constraints: [
      'Graceful behavior under throttled or offline network states',
      'Lightweight client footprint with restrained media weight',
      'Accessible controls across mobile and low-spec screens',
    ],
    deliverables: [
      'Offline-capable web architecture',
      'Multilingual assistance flow',
      'Resource-efficiency notes in submission',
    ],
    recommendedStack: ['TypeScript', 'LocalStorage / Cache API', 'Lightweight Prompts'],
  },
  {
    id: 'ia-qua-demander',
    index: '04',
    slug: 'ia-qua-demander',
    title: 'IA qu’à demander',
    tagline: 'Expose a Model Context Protocol (MCP) server for external AI agents.',
    partner: 'Campus Saint Denis',
    edition: 'Nuit de l’Info 2026',
    sourceUrl: 'https://www.nuitdelinfo.com',
    category: 'Interoperability',
    difficulty: 'Architect',
    duration: 'Official Challenge',
    points: 600,
    accentHex: '#A78BFA',
    overview:
      'Add a Model Context Protocol (MCP) server to the national application so external AI assistants (such as Claude, ChatGPT, or Cursor) can interact directly with the site as visitors—searching content, reading exhibits, and triggering actions in natural language.',
    scenario:
      'Modern web platforms serve both human visitors and interoperable AI agents. Teams expose clean, discoverable MCP tools and resources over structured schemas.',
    objectives: [
      {
        id: 'mcp-1',
        title: 'Structured MCP Tool Definitions',
        detail: 'Expose read/search tools allowing external assistants to query application content reliably.',
      },
      {
        id: 'mcp-2',
        title: 'Safe Natural-Language Actions',
        detail: 'Validate inputs and scope actions cleanly so AI clients cannot mutate unintended state.',
      },
      {
        id: 'mcp-3',
        title: 'Interoperability Documentation',
        detail: 'Provide connection instructions so standard MCP clients can attach and test tools immediately.',
      },
    ],
    constraints: [
      'Strict input schema validation on all exposed MCP endpoints',
      'Read-safe defaults and clear capability boundaries',
      'Compatibility with standard MCP client workflows',
    ],
    deliverables: [
      'Working MCP server endpoint or module',
      'JSON tool schemas & sample prompts',
      'Verification log from an MCP client',
    ],
    recommendedStack: ['TypeScript', 'MCP SDK', 'Express', 'JSON Schema'],
  },
  {
    id: 'all-in-experience-utilisateur',
    index: '05',
    slug: 'all-in-experience-utilisateur',
    title: 'All in sur l’expérience utilisateur',
    tagline: 'Craft fluid ergonomics, high legibility, and polished user journeys.',
    partner: 'CGI',
    edition: 'Nuit de l’Info 2026',
    sourceUrl: 'https://www.nuitdelinfo.com',
    category: 'UX & Accessibility',
    difficulty: 'Builder',
    duration: 'Official Challenge',
    points: 500,
    accentHex: '#C084FC',
    overview:
      'Deliver an exemplary user experience across desktop and mobile—combining intuitive navigation, responsive ergonomics, accessible contrast, and purposeful interactive feedback.',
    scenario:
      'Even the strongest technical backend fails if visitors cannot understand or navigate the interface effortlessly during their first 10 seconds.',
    objectives: [
      {
        id: 'ux-1',
        title: 'Ergonomic Information Architecture',
        detail: 'Structure content hierarchy so primary journeys are immediately discoverable without clutter.',
      },
      {
        id: 'ux-2',
        title: 'Accessibility & Contrast Compliance',
        detail: 'Maintain WCAG AA text contrast, visible keyboard focus states, and reduced-motion support.',
      },
      {
        id: 'ux-3',
        title: 'Responsive Cross-Device Flow',
        detail: 'Adapt layouts seamlessly from 375px mobile viewports to 1440px widescreen displays.',
      },
    ],
    constraints: [
      'Zero broken links or dead interactive affordances',
      'Touch targets >= 44px on mobile viewports',
      'Consistent typography and visual hierarchy',
    ],
    deliverables: [
      'End-to-end responsive web interface',
      'Accessible navigation and form feedback',
      'UX rationale summary',
    ],
    recommendedStack: ['React', 'Tailwind CSS', 'Framer Motion', 'WCAG AA'],
  },
  {
    id: 'nird-village-numerique-resistant',
    index: '06',
    slug: 'nird-village-numerique-resistant',
    title: 'NIRD — Le Village Numérique Résistant',
    tagline: '2025 Reference Subject — Inclusive, Responsible, and Sustainable Digital sovereignty.',
    partner: 'Nuit de l’Info — Sujet de Référence 2025',
    edition: 'Reference Subject (2025)',
    sourceUrl: 'https://www.nuitdelinfo.com/archives/2025',
    category: 'National Subject',
    difficulty: 'Explorer',
    duration: 'Reference Track',
    points: 550,
    accentHex: '#38BDF8',
    overview:
      'Proposed alongside the 20th anniversary edition as an official reference subject: help schools build inclusive, responsible, and sustainable digital independence using open-source software and hardware longevity.',
    scenario:
      'Schools face hardware obsolescence and proprietary lock-in. Teams create an interactive educational platform promoting open alternatives and digital sustainability.',
    objectives: [
      {
        id: 'nird-1',
        title: 'Digital Sovereignty Awareness',
        detail: 'Present clear, engaging pathways explaining open-source ecosystems for classrooms and families.',
      },
      {
        id: 'nird-2',
        title: 'Interactive Learning Tools',
        detail: 'Include practical quizzes, comparisons, or footprint awareness activities.',
      },
      {
        id: 'nird-3',
        title: 'Open-Source Publication',
        detail: 'Release the application under a free, open license for community reuse.',
      },
    ],
    constraints: [
      'Published under an open-source license',
      'Accessible to students, educators, and families',
      'Lightweight, sustainable web footprint',
    ],
    deliverables: [
      'Interactive educational web platform',
      'Open-source repository & license file',
      'Hosted live deployment',
    ],
    recommendedStack: ['React', 'TypeScript', 'Open-Source Stack'],
  },
];
