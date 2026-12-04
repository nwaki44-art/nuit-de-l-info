export type MuseumLocationId =
  | 'arrival'
  | 'central-hall'
  | 'world-ai'
  | 'world-tech'
  | 'world-human'
  | 'world-cosmos'
  | 'world-ancient';

export interface MuseumInstallation {
  id: string;
  worldId: MuseumLocationId;
  exhibitId?: string;
  roomId: string;
  code: string;
  title: string;
  subtitle: string;
  year: string;
  accentHex: string;
  /** Offset relative to parent world origin */
  localPosition: [number, number, number];
  /** Camera offset relative to parent world origin when focused */
  focusCameraOffset: [number, number, number];
  sculptureType:
    | 'neural-node'
    | 'transformer-lattice'
    | 'turing-ring'
    | 'quantum-core'
    | 'fusion-torus'
    | 'frugal-prism'
    | 'dna-helix'
    | 'crispr-gate'
    | 'consciousness-orb'
    | 'jwst-mirror'
    | 'exoplanet-orrery'
    | 'apollo-beacon'
    | 'ancient-obelisk'
    | 'ligo-interferometer'
    | 'curie-chamber';
}

export interface ExhibitionWorldSpec {
  id: Exclude<MuseumLocationId, 'arrival' | 'central-hall'>;
  index: string;
  name: string;
  domain: string;
  tagline: string;
  accentHex: string;
  secondaryHex: string;
  /** Angle in radians around the Central Grand Hall (0 = -Z straight ahead) */
  angleRad: number;
  /** World center in global scene coordinates */
  center: [number, number, number];
  /** Portal position on the perimeter of the Central Grand Hall */
  portalPosition: [number, number, number];
  /** Default camera position inside this world */
  cameraPosition: [number, number, number];
  /** Default lookAt target inside this world */
  cameraTarget: [number, number, number];
  linkedRoomId: string;
  installations: MuseumInstallation[];
}

const WORLD_RADIUS = 72;
const PORTAL_RADIUS = 26;

function polarToXZ(radius: number, angleRad: number): [number, number, number] {
  return [
    Math.sin(angleRad) * radius,
    0,
    -Math.cos(angleRad) * radius,
  ];
}

// Angles arranged radially around the Grand Hall (avoiding +Z = Math.PI where the Grand Entrance arrives)
const WORLD_ANGLES = {
  ai: 0, // Straight ahead (-Z)
  tech: (Math.PI * 2) / 5.4, // Front-right (~66 deg)
  cosmos: -(Math.PI * 2) / 5.4, // Front-left (~-66 deg)
  human: (Math.PI * 4) / 5.5, // Back-right (~131 deg)
  ancient: -(Math.PI * 4) / 5.5, // Back-left (~-131 deg)
};

function buildWorldCamera(angleRad: number): {
  center: [number, number, number];
  portalPosition: [number, number, number];
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
} {
  const center = polarToXZ(WORLD_RADIUS, angleRad);
  const portalPosition = polarToXZ(PORTAL_RADIUS, angleRad);
  // Camera stands slightly toward the corridor mouth looking across the chamber centerpiece
  const camRadius = WORLD_RADIUS - 16;
  const targetRadius = WORLD_RADIUS + 2;
  const camXZ = polarToXZ(camRadius, angleRad);
  const tgtXZ = polarToXZ(targetRadius, angleRad);
  return {
    center,
    portalPosition,
    cameraPosition: [camXZ[0], 4.2, camXZ[2]],
    cameraTarget: [tgtXZ[0], 2.8, tgtXZ[2]],
  };
}

export const EXHIBITION_WORLDS: ExhibitionWorldSpec[] = [
  {
    id: 'world-ai',
    index: '01',
    name: 'The Intelligence Core',
    domain: 'Artificial Intelligence',
    tagline: 'Synaptic architectures, universal computation, and self-attention lattices.',
    accentHex: '#8B5CF6',
    secondaryHex: '#38BDF8',
    angleRad: WORLD_ANGLES.ai,
    ...buildWorldCamera(WORLD_ANGLES.ai),
    linkedRoomId: 'room-ai',
    installations: [
      {
        id: 'inst-transformer',
        worldId: 'world-ai',
        exhibitId: 'ex-transformer-2017',
        roomId: 'room-ai',
        code: 'AI-01',
        title: 'Self-Attention Lattice',
        subtitle: 'Transformer Parallel Architecture (2017)',
        year: '2017',
        accentHex: '#8B5CF6',
        localPosition: [0, 0, -2],
        focusCameraOffset: [0, 3.8, 9.5],
        sculptureType: 'transformer-lattice',
      },
      {
        id: 'inst-turing',
        worldId: 'world-ai',
        exhibitId: 'ex-turing-1936',
        roomId: 'room-ai',
        code: 'AI-02',
        title: 'Universal Tape Engine',
        subtitle: 'Alan Turing · Computable Numbers (1936)',
        year: '1936',
        accentHex: '#38BDF8',
        localPosition: [-8.5, 0, 2.5],
        focusCameraOffset: [-3.2, 2.8, 8.2],
        sculptureType: 'turing-ring',
      },
      {
        id: 'inst-lovelace',
        worldId: 'world-ai',
        exhibitId: 'ex-lovelace-1843',
        roomId: 'room-ai',
        code: 'AI-03',
        title: 'Analytical Note G',
        subtitle: 'Ada Lovelace · First Algorithm (1843)',
        year: '1843',
        accentHex: '#A78BFA',
        localPosition: [8.5, 0, 2.5],
        focusCameraOffset: [3.2, 2.8, 8.2],
        sculptureType: 'neural-node',
      },
    ],
  },
  {
    id: 'world-tech',
    index: '02',
    name: 'The Technology Frontier',
    domain: 'Future Technology',
    tagline: 'Fault-tolerant quantum processors, burning plasmas, and frugal compute.',
    accentHex: '#38BDF8',
    secondaryHex: '#F59E0B',
    angleRad: WORLD_ANGLES.tech,
    ...buildWorldCamera(WORLD_ANGLES.tech),
    linkedRoomId: 'room-quantum',
    installations: [
      {
        id: 'inst-quantum-core',
        worldId: 'world-tech',
        exhibitId: 'ex-fut-qec',
        roomId: 'room-quantum',
        code: 'TECH-01',
        title: 'Logical Qubit Cryostat',
        subtitle: 'Surface-Code Error Correction',
        year: '2026–2035',
        accentHex: '#38BDF8',
        localPosition: [0, 0, 0],
        focusCameraOffset: [-7.5, 3.6, 5.5],
        sculptureType: 'quantum-core',
      },
      {
        id: 'inst-fusion-torus',
        worldId: 'world-tech',
        exhibitId: 'ex-fut-iter',
        roomId: 'room-energy',
        code: 'TECH-02',
        title: 'Burning Plasma Tokamak',
        subtitle: 'ITER & High-Field Superconductors',
        year: '2030s–2040s',
        accentHex: '#F59E0B',
        localPosition: [5, 0, -7],
        focusCameraOffset: [-2.5, 3.2, -1.5],
        sculptureType: 'fusion-torus',
      },
      {
        id: 'inst-frugal-prism',
        worldId: 'world-tech',
        exhibitId: 'ex-fut-frugal',
        roomId: 'room-discoveries',
        code: 'TECH-03',
        title: 'Neuromorphic Prism',
        subtitle: 'Frugal & Sovereign Open Compute',
        year: '2026–2046',
        accentHex: '#A78BFA',
        localPosition: [-5, 0, 7],
        focusCameraOffset: [-10.5, 2.8, 10.5],
        sculptureType: 'frugal-prism',
      },
    ],
  },
  {
    id: 'world-human',
    index: '03',
    name: 'The Human Odyssey',
    domain: 'Human Evolution',
    tagline: 'From crystallographic DNA helices to programmable biological repair.',
    accentHex: '#34D399',
    secondaryHex: '#38BDF8',
    angleRad: WORLD_ANGLES.human,
    ...buildWorldCamera(WORLD_ANGLES.human),
    linkedRoomId: 'room-biotech',
    installations: [
      {
        id: 'inst-dna-helix',
        worldId: 'world-human',
        exhibitId: 'ex-franklin-1952',
        roomId: 'room-biotech',
        code: 'BIO-01',
        title: 'Photo 51 Double Helix',
        subtitle: 'Rosalind Franklin · Structural Biology (1952)',
        year: '1952',
        accentHex: '#34D399',
        localPosition: [0, 0, 0],
        focusCameraOffset: [-7, 3.4, -5],
        sculptureType: 'dna-helix',
      },
      {
        id: 'inst-crispr-gate',
        worldId: 'world-human',
        exhibitId: 'ex-crispr-2012',
        roomId: 'room-biotech',
        code: 'BIO-02',
        title: 'CRISPR-Cas9 Guide Complex',
        subtitle: 'Programmable Genome Editing (2012)',
        year: '2012',
        accentHex: '#38BDF8',
        localPosition: [-6.5, 0, -4.5],
        focusCameraOffset: [-11.5, 2.8, -8.5],
        sculptureType: 'crispr-gate',
      },
      {
        id: 'inst-consciousness',
        worldId: 'world-human',
        exhibitId: 'ex-nif-2022',
        roomId: 'room-energy',
        code: 'BIO-03',
        title: 'Ignition & Vitality Chamber',
        subtitle: 'Clean Stellar Energy for Planetary Futures',
        year: '2022',
        accentHex: '#F59E0B',
        localPosition: [6.5, 0, 4.5],
        focusCameraOffset: [0.5, 3.0, 0.2],
        sculptureType: 'consciousness-orb',
      },
    ],
  },
  {
    id: 'world-cosmos',
    index: '04',
    name: 'The Cosmic Frontier',
    domain: 'Space Exploration',
    tagline: 'Segmented gold infrared optics, lunar guidance, and habitable worlds.',
    accentHex: '#60A5FA',
    secondaryHex: '#C084FC',
    angleRad: WORLD_ANGLES.cosmos,
    ...buildWorldCamera(WORLD_ANGLES.cosmos),
    linkedRoomId: 'room-space',
    installations: [
      {
        id: 'inst-jwst',
        worldId: 'world-cosmos',
        exhibitId: 'ex-jwst-2021',
        roomId: 'room-space',
        code: 'COS-01',
        title: 'JWST Segmented Array',
        subtitle: 'Lagrange L2 Infrared Observatory',
        year: '2021–2026',
        accentHex: '#F59E0B',
        localPosition: [0, 0, 0],
        focusCameraOffset: [7.5, 3.6, 5.5],
        sculptureType: 'jwst-mirror',
      },
      {
        id: 'inst-hwo',
        worldId: 'world-cosmos',
        exhibitId: 'ex-fut-hwo',
        roomId: 'room-space',
        code: 'COS-02',
        title: 'Habitable Worlds Orrery',
        subtitle: 'Exoplanet Biosignature Spectroscopy',
        year: '2040s Horizon',
        accentHex: '#60A5FA',
        localPosition: [-5.5, 0, -6.5],
        focusCameraOffset: [1.5, 3.4, -2.0],
        sculptureType: 'exoplanet-orrery',
      },
      {
        id: 'inst-apollo',
        worldId: 'world-cosmos',
        exhibitId: 'ex-apollo-1969',
        roomId: 'room-space',
        code: 'COS-03',
        title: 'Apollo Rope-Memory Beacon',
        subtitle: 'Margaret Hamilton · Priority Flight OS (1969)',
        year: '1969',
        accentHex: '#A78BFA',
        localPosition: [6.0, 0, 6.0],
        focusCameraOffset: [10.5, 2.8, 9.5],
        sculptureType: 'apollo-beacon',
      },
    ],
  },
  {
    id: 'world-ancient',
    index: '05',
    name: 'The Forgotten Dimension',
    domain: 'Lost Civilizations & Origins',
    tagline: 'Monumental monoliths, cosmic memory relays, and foundational empirical leaps.',
    accentHex: '#F59E0B',
    secondaryHex: '#C084FC',
    angleRad: WORLD_ANGLES.ancient,
    ...buildWorldCamera(WORLD_ANGLES.ancient),
    linkedRoomId: 'room-discoveries',
    installations: [
      {
        id: 'inst-obelisk',
        worldId: 'world-ancient',
        exhibitId: 'ex-ligo-2015',
        roomId: 'room-discoveries',
        code: 'ANC-01',
        title: 'Spacetime Monolith',
        subtitle: 'Gravitational Interferometry & Deep Echoes',
        year: '2015 / 2046',
        accentHex: '#F59E0B',
        localPosition: [0, 0, 0],
        focusCameraOffset: [7.2, 3.6, -5.0],
        sculptureType: 'ancient-obelisk',
      },
      {
        id: 'inst-curie',
        worldId: 'world-ancient',
        exhibitId: 'ex-curie-1898',
        roomId: 'room-discoveries',
        code: 'ANC-02',
        title: 'Subatomic Electrometer Relic',
        subtitle: 'Marie & Pierre Curie · Radioactivity (1898)',
        year: '1898',
        accentHex: '#38BDF8',
        localPosition: [6.5, 0, -4.5],
        focusCameraOffset: [11.5, 2.8, -8.0],
        sculptureType: 'curie-chamber',
      },
      {
        id: 'inst-ligo',
        worldId: 'world-ancient',
        exhibitId: 'ex-ligo-2015',
        roomId: 'room-discoveries',
        code: 'ANC-03',
        title: 'LIGO Metric Wave Bench',
        subtitle: 'Direct Spacetime Strain 10⁻²¹',
        year: '2015',
        accentHex: '#C084FC',
        localPosition: [-6.5, 0, 4.5],
        focusCameraOffset: [-0.5, 3.0, 0.2],
        sculptureType: 'ligo-interferometer',
      },
    ],
  },
];

export const HALL_CAMERA_POSE: {
  position: [number, number, number];
  target: [number, number, number];
} = {
  position: [0, 7.2, 23],
  target: [0, 4.8, 0],
};

export function getWorldById(id: MuseumLocationId): ExhibitionWorldSpec | undefined {
  return EXHIBITION_WORLDS.find((w) => w.id === id);
}

export function getInstallationWorldPosition(inst: MuseumInstallation): {
  position: [number, number, number];
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
} {
  const world = getWorldById(inst.worldId);
  const cx = world ? world.center[0] : 0;
  const cy = world ? world.center[1] : 0;
  const cz = world ? world.center[2] : 0;

  const px = cx + inst.localPosition[0];
  const py = cy + inst.localPosition[1];
  const pz = cz + inst.localPosition[2];

  return {
    position: [px, py, pz],
    cameraPosition: [
      cx + inst.focusCameraOffset[0],
      cy + inst.focusCameraOffset[1],
      cz + inst.focusCameraOffset[2],
    ],
    cameraTarget: [px, py + 2.2, pz],
  };
}
