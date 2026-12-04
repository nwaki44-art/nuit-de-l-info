// @ts-nocheck -- imported source; strict-index checks not yet applied
export type CinematicRoomKey =
  | 'room-ai'
  | 'room-cities'
  | 'room-medicine'
  | 'room-space'
  | 'room-robotics'
  | 'room-energy';

export interface TechDiagramData {
  type:
    | 'attention-matrix'
    | 'vertical-arcology'
    | 'crispr-nuclease'
    | 'orbital-gravity'
    | 'kinematic-joints'
    | 'fusion-confinement';
  metricLabel: string;
  defaultVal: number;
  minVal: number;
  maxVal: number;
  unit: string;
}

export interface CinematicHotspotObject {
  id: string;
  code: string;
  title: string;
  category: string;
  subtitle: string;
  /** 3D scene coordinate where the interactive marker floats */
  position: [number, number, number];
  /** Camera offset when focused on this object */
  cameraOffset: [number, number, number];
  /** What is this technology? */
  whatIsIt: string;
  /** How does it work? */
  howItWorks: string;
  /** What problem does it solve? */
  problemSolved: string;
  /** What could it change by 2046? */
  impact2046: string;
  diagram: TechDiagramData;
  specs: Array<{ label: string; value: string }>;
}

export interface CinematicRoomSpec {
  id: CinematicRoomKey;
  index: string;
  title: string;
  subtitle: string;
  domain: string;
  horizonYear: string;
  heroImage: string;
  secondaryImage: string;
  accentColor: string;
  secondaryColor: string;
  motif: 'ai' | 'cities' | 'medicine' | 'space' | 'robotics' | 'energy';
  curatorBrief: string;
  ambientFreq: number;
  cameraDefaultPos: [number, number, number];
  cameraDefaultTarget: [number, number, number];
  objects: CinematicHotspotObject[];
  secretDiscovery: {
    id: string;
    code: string;
    title: string;
    description: string;
    interactiveAction: string;
    certificateName: string;
  };
}

export const CINEMATIC_ROOMS: CinematicRoomSpec[] = [
  // ==========================================
  // 01. ARTIFICIAL INTELLIGENCE
  // ==========================================
  {
    id: 'room-ai',
    index: '01',
    title: 'Artificial Intelligence',
    subtitle: 'The Living Neural Network & Ambient Synthetic Mind',
    domain: 'Neural Systems & Autonomous Cognition',
    horizonYear: '2046 — 2070+',
    heroImage: '/__l5e/assets-v1/de74e662-b335-4e47-b437-7fa10124213d/ai_assistant_holo_1796349566558.jpg',
    secondaryImage: '/__l5e/assets-v1/d3c01deb-ddc2-404d-9c4a-e969b223e029/ai_human_collab_1796349602034.jpg',
    accentColor: '#8B5CF6',
    secondaryColor: '#38BDF8',
    motif: 'ai',
    ambientFreq: 110,
    cameraDefaultPos: [0, 2.5, 9.5],
    cameraDefaultTarget: [0, 0.4, 0],
    curatorBrief:
      'Step into a pulsating 3D neural lattice where multi-head attention weights circulate across billions of volumetric photonic pathways.',
    objects: [
      {
        id: 'ai-core',
        code: 'AI-CORE-01',
        title: 'Holographic Self-Attention Core',
        category: 'Cognitive Architecture',
        subtitle: 'Matrix attention weights computing pairwise relevance in O(1)',
        position: [0, 1.2, 0],
        cameraOffset: [0, 1.4, 4.2],
        whatIsIt:
          'A three-dimensional photonic self-attention processor that projects floating cortical tensor maps, dynamically routing semantic representations in real time.',
        howItWorks:
          'Computes Attention(Q, K, V) = softmax(QK^T / √d_k)V across 256 parallel attention heads simultaneously, allowing the system to grasp intricate contextual nuance without sequential delays.',
        problemSolved:
          'Overcomes the catastrophic memory bottleneck of recurrent neural architectures, enabling continuous lifelong learning and verified archival synthesis.',
        impact2046:
          'Forms the cognitive backbone for ambient museum curators, planetary climate coordinators, and autonomous scientific hypothesis generators.',
        diagram: {
          type: 'attention-matrix',
          metricLabel: 'Attention Temperature (T)',
          defaultVal: 0.85,
          minVal: 0.2,
          maxVal: 2.0,
          unit: 'T',
        },
        specs: [
          { label: 'Active Heads', value: '256 Photonic' },
          { label: 'Tensor Latency', value: '0.14 ms' },
          { label: 'Context Horizon', value: '100M Tokens' },
          { label: 'Energy Draw', value: '18 W Neuromorphic' },
        ],
      },
      {
        id: 'ai-streams',
        code: 'AI-STREAM-02',
        title: 'Synaptic Latent Flow Ribbons',
        category: 'Multimodal Manifold',
        subtitle: 'Continuous vector streams binding text, audio, and spatial geometry',
        position: [-3.2, 0.4, -0.8],
        cameraOffset: [-2.2, 0.8, 3.8],
        whatIsIt:
          'Luminous particle trajectories representing latent space vectors flowing into the central cognitive core from museum archives, live visitor telemetry, and global scientific databases.',
        howItWorks:
          'High-dimensional vector embeddings are projected down to 3D manifold coordinates using topological manifold approximation, preserving cosine similarity relationships.',
        problemSolved:
          'Bridges semantic gaps across disparate scientific languages, allowing researchers to discover unexpected parallels between 19th-century thermodynamics and 21st-century neural dynamics.',
        impact2046:
          'Enables instant cross-disciplinary breakthroughs by detecting hidden analogical patterns across centuries of verified human discovery.',
        diagram: {
          type: 'attention-matrix',
          metricLabel: 'Manifold Convergence',
          defaultVal: 94,
          minVal: 40,
          maxVal: 99,
          unit: '%',
        },
        specs: [
          { label: 'Dimensions', value: '8,192D Projected' },
          { label: 'Embedding Throughput', value: '4.2 TB/s' },
          { label: 'Vector Similarity', value: 'Cosine Metric' },
          { label: 'Manifold Fidelity', value: '99.8%' },
        ],
      },
      {
        id: 'ai-agent',
        code: 'AI-AGENT-03',
        title: 'Ambient Co-Creative Synthesizer',
        category: 'Empathic Agent',
        subtitle: 'Volumetric conversational companion with grounded archival citations',
        position: [3.2, 0.8, -0.6],
        cameraOffset: [2.2, 1.0, 3.8],
        whatIsIt:
          'A room-scale holographic intelligence avatar capable of multilingual dialogue, deep museum retrieval, and real-time generation of spatial explanations.',
        howItWorks:
          'Integrates server-side Retrieval-Augmented Generation (RAG) directly against the verified NEXORA museum catalog, citing historical papers and scientific laws with zero hallucinations.',
        problemSolved:
          'Replaces generic, untruthful chatbots with an accountable cultural guide that grounds every assertion in verified peer-reviewed provenance.',
        impact2046:
          'Provides personalized lifelong education tailored to every visitor’s curiosity, from school children to Nobel laureates.',
        diagram: {
          type: 'attention-matrix',
          metricLabel: 'Retrieval Grounding Confidence',
          defaultVal: 98.4,
          minVal: 80,
          maxVal: 99.9,
          unit: '%',
        },
        specs: [
          { label: 'Languages', value: '140+ Fluent' },
          { label: 'Hallucination Rate', value: '< 0.001%' },
          { label: 'Audio Synthesis', value: 'Web Audio Procedural' },
          { label: 'Provenance Source', value: 'NEXORA Archive' },
        ],
      },
    ],
    secretDiscovery: {
      id: 'disc-ai-sync',
      code: 'NEX-SYNAPSE-2046',
      title: 'Neural Resonance Synchronization',
      description: 'Harmonize the photonic attention core with the latent data stream.',
      interactiveAction: 'Calibrate Attention Core',
      certificateName: 'Synthetic Mind Research Clearance',
    },
  },

  // ==========================================
  // 02. FUTURE CITIES — CIVILIZATION 2070
  // ==========================================
  {
    id: 'room-cities',
    index: '02',
    title: 'Future Cities',
    subtitle: 'Civilization 2070 & Autonomous Biophilic Arcologies',
    domain: 'Urban Architecture & Ecological Civilizations',
    horizonYear: '2060 — 2085+',
    heroImage: '/__l5e/assets-v1/f0895c24-6a0e-4f4a-9b9f-497f34a10c0a/city_vertical_arcology_1796349567566.jpg',
    secondaryImage: '/__l5e/assets-v1/8b43fac0-7d79-462a-87dd-4f540b5a3f89/city_floating_ocean_1796349602052.jpg',
    accentColor: '#38BDF8',
    secondaryColor: '#34D399',
    motif: 'cities',
    ambientFreq: 130.81,
    cameraDefaultPos: [0, 4.5, 13.5],
    cameraDefaultTarget: [0, 1.2, 0],
    curatorBrief:
      'Explore a towering 2046 megacity where carbon-nanotube arcologies rise 1,800 meters and autonomous eVTOL skycars navigate multi-layer transit corridors.',
    objects: [
      {
        id: 'city-arcology',
        code: 'URB-TWR-01',
        title: 'Mile-High Vertical Arcology',
        category: 'Hyper-Dense Architecture',
        subtitle: 'Self-sufficient vertical city housing 300,000 residents in closed-loop harmony',
        position: [0, 2.4, -1.2],
        cameraOffset: [0, 2.8, 5.5],
        whatIsIt:
          'A colossal 1,800-meter skyscraper constructed with bio-mineralized carbon composite, featuring integrated vertical farms, university rings, and closed-loop hydro-recirculation.',
        howItWorks:
          'Central convective solar chimney drafts draw cooler air from upper tropospheric levels down through biophilic living walls, generating passive cooling and zero HVAC emissions.',
        problemSolved:
          'Stops the endless destruction of agricultural land and rainforests by consolidating city footprints 90% upward while purifying surrounding air.',
        impact2046:
          'Allows global nature to re-wild 70% of previously urbanized continental surface while providing citizens with panoramic views and 5-minute commute radii.',
        diagram: {
          type: 'vertical-arcology',
          metricLabel: 'Convective Chimney Inflow',
          defaultVal: 65,
          minVal: 20,
          maxVal: 100,
          unit: 'm/s',
        },
        specs: [
          { label: 'Height', value: '1,840 Meters' },
          { label: 'Capacity', value: '320,000 Citizens' },
          { label: 'Net Carbon', value: '-42,000 Tons/Yr' },
          { label: 'Food Self-Sufficiency', value: '88% On-Site' },
        ],
      },
      {
        id: 'city-skyway',
        code: 'URB-SKY-02',
        title: 'Autonomous eVTOL Skyway Grid',
        category: '3D Transit Corridor',
        subtitle: 'Algorithmic flight paths eliminating congestion through altitude multiplexing',
        position: [-3.8, 1.2, 1.4],
        cameraOffset: [-2.4, 1.6, 4.2],
        whatIsIt:
          'A multi-level skyway navigation lattice guiding autonomous electric air taxis and passenger pods between building sky-ports at speeds up to 340 km/h.',
        howItWorks:
          'Decentralized vehicular swarm mesh networks maintain microsecond collision avoidance bubbles using millimeter-wave radar and optical LiDAR arrays.',
        problemSolved:
          'Completely eliminates ground gridlock, traffic fatalities, and acoustic noise pollution in ground-level pedestrian parks.',
        impact2046:
          'Reduces metropolitan commute times from 90 minutes to 7 minutes door-to-door across entire megaregions.',
        diagram: {
          type: 'vertical-arcology',
          metricLabel: 'Skyway Pod Density',
          defaultVal: 820,
          minVal: 200,
          maxVal: 1500,
          unit: 'pods/km³',
        },
        specs: [
          { label: 'Cruising Velocity', value: '340 km/h' },
          { label: 'Acoustic Signature', value: '< 42 dBA' },
          { label: 'Safety Factor', value: 'Zero-Collision Swarm' },
          { label: 'Propulsion', value: 'Distributed Electric Fans' },
        ],
      },
      {
        id: 'city-ocean',
        code: 'URB-OCEAN-03',
        title: 'Floating Marine Metropolis Module',
        category: 'Oceanic Expansion',
        subtitle: 'Wave-stabilized buoyant modules powered by ocean thermal energy conversion',
        position: [3.8, 0.4, 0.8],
        cameraOffset: [2.5, 0.9, 4.2],
        whatIsIt:
          'Modular hexagonal floating islands that harvest deep ocean currents, desalinate seawater, and cultivate marine kelp permaculture.',
        howItWorks:
          'Tension-leg submerged dampening columns counteract 30-meter storm swells while Ocean Thermal Energy Conversion (OTEC) extracts megawatts from temperature differentials.',
        problemSolved:
          'Provides resilient, sea-level-rise-proof sanctuary for coastal communities threatened by changing climate realities.',
        impact2046:
          'Over 40 million people inhabit thriving blue ocean metropolises producing clean hydrogen, fresh water, and sustainable aquaculture.',
        diagram: {
          type: 'vertical-arcology',
          metricLabel: 'OTEC Thermal Delta',
          defaultVal: 22,
          minVal: 14,
          maxVal: 30,
          unit: '°C',
        },
        specs: [
          { label: 'Diameter', value: '1.2 km Hexagon' },
          { label: 'Wave Dampening', value: '98% Attenuation' },
          { label: 'Power Output', value: '180 MW OTEC' },
          { label: 'Desalination Rate', value: '1.4M L/Day' },
        ],
      },
    ],
    secretDiscovery: {
      id: 'disc-city-grid',
      code: 'NEX-SKYWAY-2046',
      title: 'Skyway Swarm Dispatch Protocol',
      description: 'Optimize autonomous flight altitude corridors for zero delay.',
      interactiveAction: 'Synchronize Skyway Lattice',
      certificateName: 'Urban Skyway Master Architect Clearance',
    },
  },

  // ==========================================
  // 03. FUTURE MEDICINE — THE HUMAN OF TOMORROW
  // ==========================================
  {
    id: 'room-medicine',
    index: '03',
    title: 'Future Medicine',
    subtitle: 'The Human of Tomorrow & Precision Biological Architecture',
    domain: 'Biotechnology, Neural Bionics & Cellular Repair',
    horizonYear: '2046 — 2075+',
    heroImage: '/__l5e/assets-v1/1a8166e7-fe30-4f36-bd93-69c65830864b/med_bionic_anatomy_1796349584426.jpg',
    secondaryImage: '/__l5e/assets-v1/86b83e28-90e4-4750-8381-c8c69c303148/ai_medicine_lab_1796349583481.jpg',
    accentColor: '#10B981',
    secondaryColor: '#06B6D4',
    motif: 'medicine',
    ambientFreq: 146.83,
    cameraDefaultPos: [0, 2.2, 8.8],
    cameraDefaultTarget: [0, 0.6, 0],
    curatorBrief:
      'Witness translucent 3D human anatomy holograms where glowing neural pathways, autonomous micro-surgical rings, and direct bionic nerve interfaces redefine life.',
    objects: [
      {
        id: 'med-holo-anatomy',
        code: 'BIO-HOLO-01',
        title: 'Translucent 3D Neural-Vascular Hologram',
        category: 'Diagnostic Holography',
        subtitle: 'Sub-cellular biometric mapping with picosecond photonic resonance',
        position: [0, 1.1, 0],
        cameraOffset: [0, 1.2, 3.6],
        whatIsIt:
          'A life-size volumetric holographic projection of the living human anatomy, revealing micro-capillary flow, action potential propagation, and cellular metabolic states.',
        howItWorks:
          'Multi-angle optical coherence tomography combined with quantum magnetic sensor caps measures micro-magnetic pulses along neural axons without ionizing radiation.',
        problemSolved:
          'Detects oncological mutations and vascular micro-aneurysms years before physical symptoms arise, allowing prophylactic intervention.',
        impact2046:
          'Transforms medical diagnosis from reactive trauma intervention to predictive cellular maintenance.',
        diagram: {
          type: 'crispr-nuclease',
          metricLabel: 'Vascular Perfusion Flow',
          defaultVal: 98,
          minVal: 50,
          maxVal: 120,
          unit: '%',
        },
        specs: [
          { label: 'Spatial Resolution', value: '4.8 Microns' },
          { label: 'Frame Refresh', value: '240 Hz Volumetric' },
          { label: 'Radiation Dose', value: '0.000 mSv (Non-Ionizing)' },
          { label: 'Axonal Mapping', value: '100% Peripheral' },
        ],
      },
      {
        id: 'med-surgery-ring',
        code: 'BIO-SURG-02',
        title: 'Autonomous Nanorobotic Surgical Ring',
        category: 'Microsurgical Robotics',
        subtitle: 'Sub-millimeter multi-beam laser excision and cellular bioprinting',
        position: [-2.8, 0.6, -0.6],
        cameraOffset: [-1.8, 0.9, 3.6],
        whatIsIt:
          'A suspended robotic toroid containing 8 laser-guided micro-manipulators and extracellular biopolymer deposition needles.',
        howItWorks:
          'Guided by real-time neural imaging, the ring performs micro-vascular anastomoses and in-situ collagen cross-linking with 50-nanometer positional accuracy.',
        problemSolved:
          'Eliminates human surgeon hand tremor and tissue trauma, cutting organ transplant and cardiac surgery recovery times to hours instead of months.',
        impact2046:
          'Enables complex neurosurgical repairs and vascular reconstruction on an outpatient basis worldwide.',
        diagram: {
          type: 'crispr-nuclease',
          metricLabel: 'Laser Precision Tolerance',
          defaultVal: 18,
          minVal: 5,
          maxVal: 50,
          unit: 'nm',
        },
        specs: [
          { label: 'Actuator Axes', value: '8 Independent' },
          { label: 'Precision', value: '±25 Nanometers' },
          { label: 'Hemostasis', value: 'Instant Coagulation' },
          { label: 'Tissue Suture', value: 'Bio-Adhesive Printing' },
        ],
      },
      {
        id: 'med-bionic-hand',
        code: 'BIO-BION-03',
        title: 'Direct Neural Bionic Interface',
        category: 'Prosthetic Augmentation',
        subtitle: 'Carbon-fiber cybernetic hand with bi-directional sensory transduction',
        position: [2.8, 0.7, -0.4],
        cameraOffset: [1.8, 1.0, 3.6],
        whatIsIt:
          'An articulated titanium and carbon-fiber bionic hand connected directly to the user’s radial and median nerves via biocompatible multi-electrode cuffs.',
        howItWorks:
          'Converts tactile surface texture and temperature into encoded action potentials matching natural sensory neuro-transmissions, providing true feeling.',
        problemSolved:
          'Restores 100% natural touch perception, heat discrimination, and subconscious reflex response to individuals with limb loss.',
        impact2046:
          'Bionic limbs surpass biological limbs in durability, strength, and tactile discrimination without requiring lifelong immunosuppressive drugs.',
        diagram: {
          type: 'crispr-nuclease',
          metricLabel: 'Sensory Feedback Latency',
          defaultVal: 1.4,
          minVal: 0.5,
          maxVal: 8.0,
          unit: 'ms',
        },
        specs: [
          { label: 'Degrees of Freedom', value: '26 Articulated' },
          { label: 'Tactile Density', value: '4,000 Sensors/cm²' },
          { label: 'Grip Force', value: '650 N' },
          { label: 'Neural Bandwidth', value: '1.2 Gbps Bidirectional' },
        ],
      },
    ],
    secretDiscovery: {
      id: 'disc-med-repair',
      code: 'NEX-GENOME-2046',
      title: 'CRISPR Target Lock & Axonal Re-Gen',
      description: 'Align the 5’-NGG PAM sequence to activate the Genetic Longevity Matrix.',
      interactiveAction: 'Initiate Cellular Repair Sequence',
      certificateName: 'Human Longevity Science Clearance',
    },
  },

  // ==========================================
  // 04. SPACE EXPLORATION — THE COSMIC FRONTIER
  // ==========================================
  {
    id: 'room-space',
    index: '04',
    title: 'Space Exploration',
    subtitle: 'The Cosmic Frontier & Permanent Orbital Civilization',
    domain: 'Astrophysics, Orbital Megastructures & Exoplanet Science',
    horizonYear: '2046 — 2100+',
    heroImage: '/__l5e/assets-v1/920e4716-c908-4d8b-b46f-604c9cca965b/space_habitat_exoplanet_1796349583600.jpg',
    secondaryImage: '/__l5e/assets-v1/ab202bf3-74f0-41c6-a163-ed2e569cbfaa/space_nebula_telescope_1796349602275.jpg',
    accentColor: '#3B82F6',
    secondaryColor: '#A855F7',
    motif: 'space',
    ambientFreq: 87.31,
    cameraDefaultPos: [0, 3.2, 11.5],
    cameraDefaultTarget: [0, 0.5, 0],
    curatorBrief:
      'Gaze upon an enormous rotating O’Neill cylinder space colony, a glowing ringed exoplanet, and laser-guided deep space observatories orbiting distant stars.',
    objects: [
      {
        id: 'space-habitat',
        code: 'SP-HAB-01',
        title: '5km O’Neill Centrifugal Habitat',
        category: 'Orbital Megastructure',
        subtitle: 'Rotating cylinder creating artificial 1G Earth gravity through centripetal acceleration',
        position: [0, 1.4, -0.8],
        cameraOffset: [0, 1.8, 5.2],
        whatIsIt:
          'A 5-kilometer-long rotating space habitat housing 150,000 colonists with interior mountains, agricultural valleys, and atmospheric cloud layers.',
        howItWorks:
          'Rotates at 1.4 RPM to generate a = ω²r = 9.81 m/s² centrifugal force along its inner hull, preserving human bone density and cardiovascular muscle tone.',
        problemSolved:
          'Overcomes zero-gravity physical degeneration, cosmic radiation exposure (via lunar regolith shielding), and planetary ecological vulnerability.',
        impact2046:
          'Establishes permanent multi-planetary civilization with closed-loop ecosystems that survive independent of Earth.',
        diagram: {
          type: 'orbital-gravity',
          metricLabel: 'Centrifugal Hull Acceleration',
          defaultVal: 9.81,
          minVal: 3.71,
          maxVal: 12.0,
          unit: 'm/s²',
        },
        specs: [
          { label: 'Cylinder Length', value: '5.2 km' },
          { label: 'Radius', value: '500 Meters' },
          { label: 'Spin Velocity', value: '1.41 RPM' },
          { label: 'Radiation Shielding', value: '3m Regolith Slag' },
        ],
      },
      {
        id: 'space-telescope',
        code: 'SP-TEL-02',
        title: 'Lagrange L2 Coronagraph Array',
        category: 'Deep Space Optics',
        subtitle: 'Segmented beryllium mirrors suppressing starlight by 10 billion times',
        position: [-3.4, 0.8, 0.6],
        cameraOffset: [-2.2, 1.2, 4.2],
        whatIsIt:
          'A 30-meter optical-infrared space observatory stationed at Earth-Sun Lagrange Point L2, designed to image atmospheric biosignatures on exoplanets.',
        howItWorks:
          'Vector vortex coronagraphs and picometer-scale deformable wavefront mirrors block parent star photons to resolve faint reflected planet light.',
        problemSolved:
          'Resolves the extreme contrast problem where a host star outshines its rocky planet by 10 orders of magnitude, making direct life detection possible.',
        impact2046:
          'Discovers verified atmospheric disequilibrium (oxygen, ozone, methane) on three Earth-sized worlds within 50 light-years.',
        diagram: {
          type: 'orbital-gravity',
          metricLabel: 'Starlight Contrast Rejection',
          defaultVal: 10,
          minVal: 8,
          maxVal: 11,
          unit: '10^x',
        },
        specs: [
          { label: 'Primary Aperture', value: '28.4 Meters' },
          { label: 'Operating Temp', value: '35 K Passive' },
          { label: 'Interferometer Arm', value: 'Picometer Stable' },
          { label: 'Target Worlds', value: '184 Habitable Zone' },
        ],
      },
      {
        id: 'space-shuttle',
        code: 'SP-SHUT-03',
        title: 'VASIMR Fusion Interplanetary Shuttle',
        category: 'Propulsion Mechanics',
        subtitle: 'Variable specific impulse magnetoplasma rocket compressing Earth-Mars transit',
        position: [3.4, 0.6, 1.0],
        cameraOffset: [2.2, 1.0, 4.2],
        whatIsIt:
          'An interplanetary cargo and crew shuttle propelled by high-power radio-frequency plasma heating and magnetic nozzle expansion.',
        howItWorks:
          'Injects argon gas into an RF helicon coupler, heating plasma to 1 million degrees Kelvin and accelerating ions out a magnetic nozzle at 50 km/s exhaust velocity.',
        problemSolved:
          'Shortens Earth-Mars transit from 9 months to 38 days, dramatically reducing crew exposure to deep space cosmic radiation.',
        impact2046:
          'Enables routine, safe transit between Earth, Lunar Orbit, and Martian bases with reusable fusion fuel cartridges.',
        diagram: {
          type: 'orbital-gravity',
          metricLabel: 'Specific Impulse (Isp)',
          defaultVal: 5200,
          minVal: 2000,
          maxVal: 8000,
          unit: 'Seconds',
        },
        specs: [
          { label: 'Exhaust Velocity', value: '52 km/s' },
          { label: 'Reactor Core', value: '10 MW Aneutronic' },
          { label: 'Mars Transit', value: '38 Days' },
          { label: 'Specific Impulse', value: '5,200 s' },
        ],
      },
    ],
    secretDiscovery: {
      id: 'disc-space-telemetry',
      code: 'NEX-EXOPLANET-2046',
      title: 'Exoplanet Transmission Lock',
      description: 'Align the coronagraph optical array to decode candidate biosignature spectra.',
      interactiveAction: 'Lock Optical Coordinates',
      certificateName: 'Deep Space Navigation Commander',
    },
  },

  // ==========================================
  // 05. ROBOTICS — ADVANCED MACHINES & KINEMATICS
  // ==========================================
  {
    id: 'room-robotics',
    index: '05',
    title: 'Robotics',
    subtitle: 'Autonomous Kinetics & Biomechanical Manipulators',
    domain: 'Kinematics, Harmonic Drives & Artificial Dexterity',
    horizonYear: '2046 — 2075+',
    heroImage: '/__l5e/assets-v1/25e3ac8c-b3fb-4740-a4c7-5e000b2dd23f/robotics_humanoid.jpg',
    secondaryImage: '/__l5e/assets-v1/d3c01deb-ddc2-404d-9c4a-e969b223e029/ai_human_collab_1796349602034.jpg',
    accentColor: '#F59E0B',
    secondaryColor: '#38BDF8',
    motif: 'robotics',
    ambientFreq: 164.81,
    cameraDefaultPos: [0, 2.8, 9.8],
    cameraDefaultTarget: [0, 0.8, 0],
    curatorBrief:
      'Inspect an articulated 6-axis precision robotic arm with titanium joint knuckles, carbon-nanotube tendons, and sub-millimeter dexterity.',
    objects: [
      {
        id: 'rob-actuator',
        code: 'ROB-ACT-01',
        title: '6-Axis Carbon-Nanotube Actuator',
        category: 'Precision Kinematics',
        subtitle: 'Zero-backlash harmonic drive motors with micro-radian positioning',
        position: [0, 1.4, 0],
        cameraOffset: [0, 1.6, 4.4],
        whatIsIt:
          'An articulated robotic manipulator arm constructed from woven carbon fiber and titanium alloys, delivering high torque-to-weight ratios for delicate assembly and heavy lifting.',
        howItWorks:
          'Uses elliptical wave generators flexed inside flexible splines (strain-wave gearing) to achieve 160:1 gear reduction with absolute zero rotational backlash.',
        problemSolved:
          'Eliminates mechanical hysteresis and vibration, allowing surgical robots and semiconductor assemblers to place atoms and wires with sub-micron repeat accuracy.',
        impact2046:
          'Powers humanoid robotic assistants that build lunar structures, repair satellites, and assist surgeons with superhuman steadiness.',
        diagram: {
          type: 'kinematic-joints',
          metricLabel: 'Joint Kinematic Flex',
          defaultVal: 45,
          minVal: 0,
          maxVal: 90,
          unit: 'Degrees',
        },
        specs: [
          { label: 'Degrees of Freedom', value: '6 Joints (6-DOF)' },
          { label: 'Repeatability', value: '±0.8 Microns' },
          { label: 'Torque Density', value: '240 Nm/kg' },
          { label: 'Chassis Material', value: 'Forged Carbon Matrix' },
        ],
      },
      {
        id: 'rob-gripper',
        code: 'ROB-GRIP-02',
        title: 'Tactile Array End-Effector',
        category: 'Adaptive Sensory Gripper',
        subtitle: 'Dynamic friction-sensing fingertips handling glass eggs or steel girders',
        position: [-2.6, 0.7, 0.8],
        cameraOffset: [-1.8, 1.1, 3.8],
        whatIsIt:
          'A three-finger bio-inspired mechanical gripper equipped with dense micro-piezoelectric tactile grids and fluidic shear-stress sensors.',
        howItWorks:
          'Measures local slip velocities in 0.2 milliseconds and dynamically modulates hydraulic micro-actuators to grip fragile objects without crushing them.',
        problemSolved:
          'Solves the longstanding robotic grasping paradox where robots either dropped soft objects or crushed delicate materials.',
        impact2046:
          'Enables robots to handle raw eggs, fragile glass optical components, and soft fruit with gentle human-like touch.',
        diagram: {
          type: 'kinematic-joints',
          metricLabel: 'Contact Pressure Sensitivity',
          defaultVal: 1.2,
          minVal: 0.1,
          maxVal: 5.0,
          unit: 'kPa',
        },
        specs: [
          { label: 'Finger Count', value: '3 Independent' },
          { label: 'Tactile Grid', value: '12,000 Cells' },
          { label: 'Slip Response', value: '0.2 ms' },
          { label: 'Payload Range', value: '0.01 g to 85 kg' },
        ],
      },
      {
        id: 'rob-cryo-controller',
        code: 'ROB-CRYO-03',
        title: 'Cryo-Cooled Neuromorphic Co-Processor',
        category: 'Reflex Computation',
        subtitle: 'Zero-latency edge silicon executing inverse kinematic calculus in hardware',
        position: [2.6, 0.8, -0.6],
        cameraOffset: [1.8, 1.1, 3.8],
        whatIsIt:
          'A localized superconducting compute unit mounted directly on the robotic base, executing matrix Jacobians for inverse kinematics.',
        howItWorks:
          'Computes inverse kinematics J(θ) dθ/dt = v in real time using dedicated analog hardware accelerators rather than CPU instruction loops.',
        problemSolved:
          'Eliminates control loop latency, allowing the robot to react dynamically to moving obstacles, falling tools, or human gestures.',
        impact2046:
          'Makes industrial and surgical robots completely safe to collaborate alongside human workers in shared physical spaces.',
        diagram: {
          type: 'kinematic-joints',
          metricLabel: 'Control Loop Frequency',
          defaultVal: 10,
          minVal: 1,
          maxVal: 50,
          unit: 'kHz',
        },
        specs: [
          { label: 'Cycle Frequency', value: '10,000 Hz' },
          { label: 'Reaction Latency', value: '< 100 Microseconds' },
          { label: 'Safety Integrity', value: 'SIL 4 Certified' },
          { label: 'Thermal Envelope', value: 'Passive Heat Pipe' },
        ],
      },
    ],
    secretDiscovery: {
      id: 'disc-rob-align',
      code: 'NEX-ROBOTICS-2046',
      title: 'Zero-Backlash Mechanical Harmonization',
      description: 'Tune the harmonic gear drive ratios to achieve 99.999% robotic positioning fidelity.',
      interactiveAction: 'Calibrate Harmonic Drives',
      certificateName: 'Advanced Robotics Engineering Fellow',
    },
  },

  // ==========================================
  // 06. FUTURE ENERGY — CLEAN-ENERGY INFRASTRUCTURE
  // ==========================================
  {
    id: 'room-energy',
    index: '06',
    title: 'Future Energy',
    subtitle: 'Magnetic Confinement Fusion & Superconducting Power Networks',
    domain: 'Thermonuclear Plasmas & Lossless Power Grids',
    horizonYear: '2046 — 2070+',
    heroImage: '/__l5e/assets-v1/c8a8122f-63ac-40b6-a623-6e583a0a20bc/energy_core.jpg',
    secondaryImage: '/__l5e/assets-v1/81f9bb74-b369-4558-8f3e-d2f1fca8dd29/trans_maglev_evtol_1796349567416.jpg',
    accentColor: '#F59E0B',
    secondaryColor: '#8B5CF6',
    motif: 'energy',
    ambientFreq: 98.0,
    cameraDefaultPos: [0, 3.4, 11.2],
    cameraDefaultTarget: [0, 0.4, 0],
    curatorBrief:
      'Stand inside a monumental magnetic confinement Tokamak fusion reactor where a glowing 150-million-degree plasma torus burns with the power of a miniature star.',
    objects: [
      {
        id: 'energy-tokamak',
        code: 'ENG-FUS-01',
        title: 'Toroidal Tokamak Magnetic Core',
        category: 'Thermonuclear Reactor',
        subtitle: '150-million-degree deuterium-tritium plasma confined by magnetic bottles',
        position: [0, 1.3, 0],
        cameraOffset: [0, 1.5, 4.6],
        whatIsIt:
          'A monumental doughnut-shaped vacuum vessel where magnetic fields confine hydrogen isotopes hotter than the center of the Sun to harvest net energy.',
        howItWorks:
          'Deuterium and tritium nuclei overcome electrostatic Coulomb repulsion under intense magnetic pressure: D + T → ⁴He (3.5 MeV) + n (14.1 MeV). High-energy neutrons heat the lithium blanket.',
        problemSolved:
          'Provides truly limitless, carbon-free, safe baseload power without long-lived radioactive nuclear waste, fuel shortages, or weather dependence.',
        impact2046:
          'Completely replaces fossil-fuel thermal plants worldwide, driving global carbon dioxide capture and ocean desalination plants.',
        diagram: {
          type: 'fusion-confinement',
          metricLabel: 'Plasma Core Temperature',
          defaultVal: 150,
          minVal: 50,
          maxVal: 200,
          unit: 'Million K',
        },
        specs: [
          { label: 'Core Temp', value: '150M °C' },
          { label: 'Net Gain Q', value: 'Q = 16.4' },
          { label: 'Thermal Output', value: '2,200 MW' },
          { label: 'Fuel Source', value: 'Seawater Deuterium' },
        ],
      },
      {
        id: 'energy-magnets',
        code: 'ENG-MAG-02',
        title: 'Superconducting Poloidal Coils',
        category: 'High-Temperature Magnetics',
        subtitle: 'YBCO superconductor tapes generating 21-Tesla magnetic containment cages',
        position: [-3.2, 0.8, -0.6],
        cameraOffset: [-2.2, 1.1, 4.0],
        whatIsIt:
          'Massive D-shaped superconducting magnetic coils enclosing the fusion chamber, cooled with liquid nitrogen to achieve zero electrical resistance.',
        howItWorks:
          'Yttrium Barium Copper Oxide (YBCO) rare-earth tape coils carry mega-amperes of current, generating 21-Tesla magnetic fields that prevent 150-million-degree plasma from touching the walls.',
        problemSolved:
          'Avoids expensive liquid helium cryogenics, drastically cutting the physical size and capital cost of commercial fusion power reactors.',
        impact2046:
          'Enables modular 500-megawatt fusion reactors that fit within standard urban substations and industrial harbors.',
        diagram: {
          type: 'fusion-confinement',
          metricLabel: 'Magnetic Confinement Field',
          defaultVal: 21.4,
          minVal: 10,
          maxVal: 26,
          unit: 'Tesla',
        },
        specs: [
          { label: 'Magnetic Field', value: '21.4 Tesla' },
          { label: 'Conductor', value: 'REBCO Tape' },
          { label: 'Operating Temp', value: '77 K Liquid N2' },
          { label: 'Coil Weight', value: '18 Tons' },
        ],
      },
      {
        id: 'energy-grid',
        code: 'ENG-GRID-03',
        title: 'Lossless Superconducting Grid Pylon',
        category: 'Continental Transmission',
        subtitle: 'Room-temperature superconducting HVDC conduits with zero line resistance',
        position: [3.2, 0.9, -0.4],
        cameraOffset: [2.2, 1.2, 4.0],
        whatIsIt:
          'High-voltage direct current (HVDC) power transmission pylons carrying gigawatts of electricity with 0.00% resistive line loss across thousands of kilometers.',
        howItWorks:
          'Uses carbon-composite stabilized room-temperature superconductors inside vacuum-insulated conduit jackets, eliminating the 8-15% line loss of copper lines.',
        problemSolved:
          'Allows clean solar power from Sahara arrays and geothermal power from volcanic rifts to power cities across entire continents without waste.',
        impact2046:
          'Unifies global electrical grids into an instantaneous planetary energy network where shortages in one hemisphere are instantly balanced by another.',
        diagram: {
          type: 'fusion-confinement',
          metricLabel: 'Transmission Voltage',
          defaultVal: 800,
          minVal: 400,
          maxVal: 1200,
          unit: 'kV HVDC',
        },
        specs: [
          { label: 'Line Losses', value: '0.00% DC' },
          { label: 'Capacity', value: '12 GW per Conduit' },
          { label: 'Span Distance', value: '6,400 km' },
          { label: 'Grid Stability', value: 'Sub-Cycle Sync' },
        ],
      },
    ],
    secretDiscovery: {
      id: 'disc-energy-breakeven',
      code: 'NEX-FUSION-2046',
      title: 'Thermonuclear Breakeven Ignition',
      description: 'Stabilize the magnetic confinement field to trigger an ignition pulse with Q > 15.',
      interactiveAction: 'Initiate Fusion Breakeven Pulse',
      certificateName: 'Planetary Energy Systems Master',
    },
  },
];

/** Helper to retrieve a cinematic room specification by ID with fallback */
export function getCinematicRoomById(id: string): CinematicRoomSpec {
  const norm = normalizeRoomId(id);
  return CINEMATIC_ROOMS.find((r) => r.id === norm) || CINEMATIC_ROOMS[0];
}

/** Normalize legacy room IDs (e.g. room-quantum, room-biotech) to the 6 cinematic rooms */
export function normalizeRoomId(rawId: string): CinematicRoomKey {
  if (!rawId) return 'room-ai';
  if (rawId === 'room-ai') return 'room-ai';
  if (rawId === 'room-cities' || rawId === 'room-discoveries' || rawId === 'room-transportation') {
    return 'room-cities';
  }
  if (rawId === 'room-medicine' || rawId === 'room-biotech') {
    return 'room-medicine';
  }
  if (rawId === 'room-space') return 'room-space';
  if (rawId === 'room-robotics' || rawId === 'room-quantum') {
    return 'room-robotics';
  }
  if (rawId === 'room-energy') return 'room-energy';
  return 'room-ai';
}
