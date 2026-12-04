export interface VisualHotspot {
  id: string;
  xPct: number; // Percentage from left 0..100
  yPct: number; // Percentage from top 0..100
  title: string;
  detail: string;
  metric?: string;
}

export interface ConceptSpec {
  label: string;
  value: string;
  accent?: boolean;
}

export interface FutureExhibitionConcept {
  id: string;
  title: string;
  category: string;
  horizonYear: string;
  image: string;
  tagline: string;
  summary: string;
  scientificContext: string;
  specs: ConceptSpec[];
  hotspots: VisualHotspot[];
  simulationType: 'neural-flow' | 'smart-grid' | 'aerodynamics' | 'bionic-diagnostics' | 'orbital-physics';
}

export interface FutureExhibitionRoom {
  id: string;
  index: string;
  slug: string;
  title: string;
  tagline: string;
  accentColor: string;
  secondaryColor: string;
  horizonSpan: string;
  curatorNote: string;
  linked3DWorldId?: string;
  concepts: FutureExhibitionConcept[];
}

export const FUTURE_EXHIBITIONS: FutureExhibitionRoom[] = [
  // ==========================================
  // ROOM 01: ARTIFICIAL INTELLIGENCE — THE NEXT INTELLIGENCE
  // ==========================================
  {
    id: 'room-ai',
    index: '01',
    slug: 'next-intelligence',
    title: 'Artificial Intelligence — The Next Intelligence',
    tagline: 'From symbolic computation to ambient synthetic cognition and co-creative autonomy.',
    accentColor: '#8B5CF6',
    secondaryColor: '#38BDF8',
    horizonSpan: '2046 — 2070+',
    linked3DWorldId: 'world-ai',
    curatorNote:
      'Explore how non-anthropomorphic cognitive systems, grounded multimodal assistants, and autonomous civic fabrics redefine human capability.',
    concepts: [
      {
        id: 'ai-assistants',
        title: 'Holographic Personal Assistants',
        category: 'Personal AI Cognition',
        horizonYear: '2046 Horizon',
        image: '/__l5e/assets-v1/de74e662-b335-4e47-b437-7fa10124213d/ai_assistant_holo_1796349566558.jpg',
        tagline: 'Volumetric holographic agents operating with multimodal semantic memory and empathic calibration.',
        summary:
          'Next-generation personal intelligence systems project room-scale volumetric holographic avatars that manipulate architectural schematics, synthesize complex research, and converse naturally in real time.',
        scientificContext:
          'Utilizes dense photonic field projection combined with locally distilled 600B-parameter reasoning models and zero-latency contextual RAG indexing.',
        specs: [
          { label: 'Latency', value: '< 12 ms', accent: true },
          { label: 'Volumetric Density', value: '48M Photons/cm³' },
          { label: 'Memory Retention', value: 'Episodic + Continuous' },
          { label: 'Security Boundary', value: 'Post-Quantum Vault' },
        ],
        hotspots: [
          {
            id: 'hs-ai-1',
            xPct: 68,
            yPct: 35,
            title: 'Volumetric Photonic Projection',
            detail: 'Interference laser lattice creating solid-appearing holographic avatar without eyegear.',
            metric: '8K Spatial DPI',
          },
          {
            id: 'hs-ai-2',
            xPct: 52,
            yPct: 30,
            title: 'Holographic Architecture Lintel',
            detail: 'Real-time structural stress simulation rendered as live interactive volumetric wireframe.',
            metric: 'FEM Real-Time Solver',
          },
          {
            id: 'hs-ai-3',
            xPct: 28,
            yPct: 42,
            title: 'Neural-Link Haptic Wristband',
            detail: 'Micro-EMG sensors capturing sub-millimeter finger gestures and micro-intentions.',
            metric: 'Sub-millimeter tracking',
          },
        ],
        simulationType: 'neural-flow',
      },
      {
        id: 'ai-smart-cities',
        title: 'Cognitive Smart Cities',
        category: 'Autonomous Urban Fabrics',
        horizonYear: '2070 Civilization',
        image: '/__l5e/assets-v1/4ffa3a31-db4d-41f5-8719-a20ad5a313a9/ai_smart_city_1796349566728.jpg',
        tagline: 'Gigantic metropolitan nerve centers optimizing power, autonomous mobility, and ecology.',
        summary:
          'Cities in 2070 are living organisms: distributed neural cores coordinate renewable energy microgrids, dynamic multi-tier traffic rivers, and automated waste reclamation with zero traffic jams.',
        scientificContext:
          'Employs multi-agent reinforcement learning across millions of connected edge nodes to allocate gigawatts of clean fusion and solar energy without human bottlenecking.',
        specs: [
          { label: 'Traffic Efficiency', value: '+380% vs 2026', accent: true },
          { label: 'Energy Waste', value: '< 0.4% Overall' },
          { label: 'Emergency Response', value: 'Under 90 Seconds' },
          { label: 'Decentralized Nodes', value: '4.2B IoT Sensors' },
        ],
        hotspots: [
          {
            id: 'hs-city-1',
            xPct: 50,
            yPct: 28,
            title: 'Central Autonomous Arcology Core',
            detail: 'Kilometer-high central tower hosting the city municipal neural operating cluster.',
            metric: '100% Zero Emission',
          },
          {
            id: 'hs-city-2',
            xPct: 48,
            yPct: 68,
            title: 'Inductive Luminous Transit Loops',
            detail: 'Continuous wireless vehicle charging embedded into dynamic light lanes.',
            metric: '850 kW/vehicle Induction',
          },
          {
            id: 'hs-city-3',
            xPct: 82,
            yPct: 45,
            title: 'Vertical Biosphere Terraces',
            detail: 'Automated aeroponic towers producing food and filtering urban atmospheric particulate.',
            metric: 'Carbon Negative',
          },
        ],
        simulationType: 'smart-grid',
      },
      {
        id: 'ai-medicine',
        title: 'Robotic-Assisted Healthcare & Diagnostics',
        category: 'Intelligent Surgery & Bio-Labs',
        horizonYear: '2055 Horizon',
        image: '/__l5e/assets-v1/86b83e28-90e4-4750-8381-c8c69c303148/ai_medicine_lab_1796349583481.jpg',
        tagline: 'Sub-micron microrobotic surgery suites guided by real-time holographic cellular tomography.',
        summary:
          'Medical cleanrooms feature autonomous multi-joint robotic arms capable of cellular repair and microvascular anastomosis while holographic monitors project live genomic sequencing and organ hemodynamics.',
        scientificContext:
          'Integrates femtosecond laser ablation with computer vision tracked down to 10 nanometers, minimizing surgical trauma and achieving sub-millimeter precision.',
        specs: [
          { label: 'Robotic Precision', value: '10 Nanometers', accent: true },
          { label: 'Incision Scale', value: 'Sub-cellular' },
          { label: 'Diagnostic Speed', value: '0.4 Sec Whole-Genome' },
          { label: 'Post-Op Recovery', value: 'Reduced by 85%' },
        ],
        hotspots: [
          {
            id: 'hs-med-1',
            xPct: 58,
            yPct: 58,
            title: 'Hexa-Axis Microrobotic Surgical Arm',
            detail: 'Multi-joint carbon-fiber manipulator performing micron-scale organ reconstruction.',
            metric: 'Zero Hand-Tremor Noise',
          },
          {
            id: 'hs-med-2',
            xPct: 48,
            yPct: 22,
            title: 'Holographic Organ Hemodynamics',
            detail: 'Live volumetric reconstruction of myocardial blood flow and molecular perfusion.',
            metric: '120 FPS 3D Diagnostic',
          },
          {
            id: 'hs-med-3',
            xPct: 20,
            yPct: 35,
            title: 'Sterile Biocontainment Gantry',
            detail: 'Laminar air ionization curtains sterilizing operating theatre at microbial scale.',
            metric: 'ISO Class 1 Purity',
          },
        ],
        simulationType: 'bionic-diagnostics',
      },
      {
        id: 'ai-education',
        title: 'Personalized Holographic Classrooms',
        category: 'Adaptive Knowledge Immersion',
        horizonYear: '2048 Horizon',
        image: '/__l5e/assets-v1/256b987d-9289-45af-8838-cc0f245400ae/ai_education_holo_1796349584211.jpg',
        tagline: 'Volumetric pedagogical environments tailoring difficulty and spatial models to every mind.',
        summary:
          'Classrooms become architectural amphitheaters where students collaborate with luminous holographic instructors and physically touch revolving solar systems and atomic quantum clouds.',
        scientificContext:
          'Cognitive load tracking dynamically balances intuitive spatial demonstrations with mathematical rigor, adapting explanations to individual neurodivergent learning patterns.',
        specs: [
          { label: 'Retention Rate', value: '94% (vs 32% text)', accent: true },
          { label: 'Student Engagement', value: 'Continuous Flow' },
          { label: 'Spatial Models', value: 'Subatomic to Cosmic' },
          { label: 'Linguistic Coverage', value: 'Instant 140+ Dialects' },
        ],
        hotspots: [
          {
            id: 'hs-edu-1',
            xPct: 50,
            yPct: 45,
            title: 'Volumetric Socratic Instructor',
            detail: 'Multilingual pedagogical AI facilitating critical debate without cognitive fatigue.',
            metric: 'Real-Time Dynamic Dialogue',
          },
          {
            id: 'hs-edu-2',
            xPct: 68,
            yPct: 35,
            title: 'Orbital Mechanics Simulation',
            detail: 'Accurate N-body planetary gravitational trajectory model students manipulate with gesture.',
            metric: 'Interactive Kepler Physics',
          },
          {
            id: 'hs-edu-3',
            xPct: 39,
            yPct: 35,
            title: 'Quantum Electron Orbitals',
            detail: 'Visual probability density wavefunctions illustrating atomic electron cloud geometry.',
            metric: 'Schrödinger Field Visualizer',
          },
        ],
        simulationType: 'neural-flow',
      },
      {
        id: 'ai-human-collab',
        title: 'Human-Machine Co-Creation Hangars',
        category: 'Advanced Collaborative Engineering',
        horizonYear: '2060 Horizon',
        image: '/__l5e/assets-v1/d3c01deb-ddc2-404d-9c4a-e969b223e029/ai_human_collab_1796349602034.jpg',
        tagline: 'High-energy engineering where human intuition and synthetic precision build the impossible.',
        summary:
          'In monumental aerospace development docks, human physicists and humanoid android engineers co-assemble fusion warp drives, cross-referencing holographic blueprints in real-time synergy.',
        scientificContext:
          'Symbiotic human-AI teaming utilizes non-invasive BCI (Brain-Computer Interfaces) alongside tactile telepresence to safely operate in high-radiation magnetic test facilities.',
        specs: [
          { label: 'Design Velocity', value: '18x Acceleration', accent: true },
          { label: 'Structural Safety', value: 'Six-Sigma Precision' },
          { label: 'Torque Precision', value: '0.001 N·m Calibration' },
          { label: 'Synthetic Agents', value: 'Direct Co-Presence' },
        ],
        hotspots: [
          {
            id: 'hs-collab-1',
            xPct: 62,
            yPct: 42,
            title: 'Magnetic Fusion Confinement Ring',
            detail: 'High-field superconductor coil housing capable of holding 150-million-degree plasma.',
            metric: '24 Tesla Field Strength',
          },
          {
            id: 'hs-collab-2',
            xPct: 44,
            yPct: 62,
            title: 'Autonomous Precision Android',
            detail: 'Bipedal titanium-composite unit executing micron-tolerance wiring and magnetic seals.',
            metric: 'Haptic Force-Feedback',
          },
          {
            id: 'hs-collab-3',
            xPct: 24,
            yPct: 32,
            title: 'Live Holographic Telemetry Desk',
            detail: 'Real-time plasma flow vector mapping and magnetic field stability telemetry.',
            metric: 'Sub-millisecond Simulation',
          },
        ],
        simulationType: 'neural-flow',
      },
    ],
  },

  // ==========================================
  // ROOM 02: FUTURE CITIES — CIVILIZATION 2070
  // ==========================================
  {
    id: 'room-cities',
    index: '02',
    slug: 'future-cities',
    title: 'Future Cities — Civilization 2070',
    tagline: 'Biophilic arcologies, floating marine metropolises, and vertical carbon-negative architecture.',
    accentColor: '#38BDF8',
    secondaryColor: '#34D399',
    horizonSpan: '2060 — 2085+',
    linked3DWorldId: 'world-tech',
    curatorNote:
      'Human settlement expands upward and onto the seas. Discover how civilization in 2070 synthesizes urban density with ecological restoration.',
    concepts: [
      {
        id: 'city-vertical-arcology',
        title: 'Mile-High Vertical Arcologies',
        category: 'Hyper-Dense Sustainable Living',
        horizonYear: '2070 Civilization',
        image: '/__l5e/assets-v1/f0895c24-6a0e-4f4a-9b9f-497f34a10c0a/city_vertical_arcology_1796349567566.jpg',
        tagline: 'Self-sufficient vertical cities containing housing, universities, and vertical farms for 300,000 residents.',
        summary:
          'Towering interconnected skyscrapers rise above ancient skylines. Suspended skybridges host pedestrian parks, while multi-level maglev tubes thread through buildings without ground disruption.',
        scientificContext:
          'Constructed from carbon-nanotube reinforced geopolymers and self-healing bio-concrete, with central thermal buoyancy shafts generating continuous clean convective ventilation.',
        specs: [
          { label: 'Height', value: '1,450 Meters', accent: true },
          { label: 'Resident Capacity', value: '320,000 People' },
          { label: 'Net Energy', value: '+14% Export to Grid' },
          { label: 'Skybridge Spans', value: 'Up to 340 Meters' },
        ],
        hotspots: [
          {
            id: 'hs-va-1',
            xPct: 68,
            yPct: 45,
            title: 'Suspended Skybridge Gardens',
            detail: 'Cantilevered botanical walkways connecting towers at 600m altitude.',
            metric: 'Public Green Space',
          },
          {
            id: 'hs-va-2',
            xPct: 52,
            yPct: 62,
            title: 'Multi-Tier Elevated Transit Arteries',
            detail: 'Autonomous light-rail and pedestrian tubes hovering above ground street grids.',
            metric: 'Zero Traffic Incidents',
          },
          {
            id: 'hs-va-3',
            xPct: 32,
            yPct: 22,
            title: 'Photovoltaic Glazing Skin',
            detail: 'High-transparency perovskite solar glass covering millions of square meters.',
            metric: '32% Conversion Efficiency',
          },
        ],
        simulationType: 'smart-grid',
      },
      {
        id: 'city-floating-ocean',
        title: 'Floating Oceanic Metropolises',
        category: 'Marine Resilient Settlements',
        horizonYear: '2068 Horizon',
        image: '/__l5e/assets-v1/8b43fac0-7d79-462a-87dd-4f540b5a3f89/city_floating_ocean_1796349602052.jpg',
        tagline: 'Modular hexagonal marine settlements powered by thermal energy conversion and offshore solar sails.',
        summary:
          'As sea levels stabilize, self-governing oceanic cities float in protected archipelagos. Giant tensioned solar sails shield deep-water aquaculture domes while desalinating ocean water naturally.',
        scientificContext:
          'Floating platforms utilize submerged ballast stabilizers modeled on deep-sea kelp roots, remaining steady even during Category 5 typhoons.',
        specs: [
          { label: 'Storm Resilience', value: 'Category 5 Typhoon', accent: true },
          { label: 'Desalination Output', value: '2.4M m³/day' },
          { label: 'Ocean Thermal Power', value: '1.2 GW Baseload' },
          { label: 'Marine Biodiversity', value: '+240% Reef Growth' },
        ],
        hotspots: [
          {
            id: 'hs-fo-1',
            xPct: 38,
            yPct: 32,
            title: 'Bifacial Solar Sail Arc',
            detail: 'Tensile photovoltaic canopy capturing direct sunlight and oceanic sea glare.',
            metric: '450 MW Peak Power',
          },
          {
            id: 'hs-fo-2',
            xPct: 33,
            yPct: 68,
            title: 'Submerged Biosphere Domes',
            detail: 'Underwater research domes cultivating resilient coral genetics and spirulina bio-crops.',
            metric: 'Closed-Loop Aquaculture',
          },
          {
            id: 'hs-fo-3',
            xPct: 62,
            yPct: 48,
            title: 'Hexagonal Floating Foundation',
            detail: 'Interlocking hollow modular marine concrete buoyant hulls with flexible wave joints.',
            metric: '100-Year Life Cycle',
          },
        ],
        simulationType: 'smart-grid',
      },
      {
        id: 'city-vertical-forest',
        title: 'Vertical Forests & Climate Skyscrapers',
        category: 'Biophilic Urban Architecture',
        horizonYear: '2058 Horizon',
        image: '/__l5e/assets-v1/39ff2fbb-6498-477d-92cc-f209931e395e/city_vertical_forest_1796349650009.jpg',
        tagline: 'Living architectural lungs holding 18,000 trees on residential balconies, cooling entire districts by 4°C.',
        summary:
          'Towering towers wrapped in cascading green terraces function as living biodiversity sanctuaries. Automated misting systems recycle greywater to nurture endemic songbirds and pollinating insects.',
        scientificContext:
          'Selected hybrid bio-flora absorb 45 tons of carbon dioxide per building annually while vegetative evapotranspiration mitigates urban heat island effects.',
        specs: [
          { label: 'Local Cooling', value: '3.8°C Reduction', accent: true },
          { label: 'Tree Population', value: '18,500 Trees/Tower' },
          { label: 'Greywater Recycled', value: '100% On-Site' },
          { label: 'Air Filtration', value: '78 kg PM2.5/Year' },
        ],
        hotspots: [
          {
            id: 'hs-vf-1',
            xPct: 52,
            yPct: 38,
            title: 'High-Altitude Mist Irrigation',
            detail: 'Automated hygroscopic nozzles dispensing nutrient-rich recycled water on timer.',
            metric: '90% Water Savings',
          },
          {
            id: 'hs-vf-2',
            xPct: 62,
            yPct: 55,
            title: 'Engineered Soil Matrix Balcony',
            detail: 'Ultralight volcanic pumice growing medium anchoring deep tree root structures safely.',
            metric: 'Wind-Load Resistant',
          },
          {
            id: 'hs-vf-3',
            xPct: 15,
            yPct: 78,
            title: 'Integrated Electric Maglev Loop',
            detail: 'Silent transit line threading through building breezeways directly into residential lobbies.',
            metric: 'Zero Acoustic Footprint',
          },
        ],
        simulationType: 'smart-grid',
      },
    ],
  },

  // ==========================================
  // ROOM 03: FUTURE TRANSPORTATION
  // ==========================================
  {
    id: 'room-transportation',
    index: '03',
    slug: 'future-transportation',
    title: 'Future Transportation',
    tagline: 'Vacuum-tube maglev, autonomous aerial skycars, and Mach 8 hypersonic suborbital flight.',
    accentColor: '#38BDF8',
    secondaryColor: '#8B5CF6',
    horizonSpan: '2046 — 2075+',
    linked3DWorldId: 'world-tech',
    curatorNote:
      'Frictionless transit networks compress continental journeys to minutes while clean aeronautics and orbital liners expand human velocity.',
    concepts: [
      {
        id: 'trans-maglev-evtol',
        title: 'Vacuum Maglev & Urban eVTOL Terminal',
        category: 'High-Speed Ground & Sky Transit',
        horizonYear: '2055 Horizon',
        image: '/__l5e/assets-v1/81f9bb74-b369-4558-8f3e-d2f1fca8dd29/trans_maglev_evtol_1796349567416.jpg',
        tagline: '1,200 km/h hyperloop trains connecting city centers in 20 minutes alongside quiet electric air taxis.',
        summary:
          'Urban transport combines elevated transparent vacuum tubes carrying levitating passenger pods across continents with automated aerial mobility aerocars serving door-to-door destinations.',
        scientificContext:
          'Pods travel through low-pressure tubes (100 Pa) using magnetic levitation and linear induction motors, eliminating air resistance and surface friction entirely.',
        specs: [
          { label: 'Tube Speed', value: '1,220 km/h (Mach 0.99)', accent: true },
          { label: 'eVTOL Range', value: '450 km per Charge' },
          { label: 'Acoustic Signature', value: '< 45 dB at 50m' },
          { label: 'Energy per Passenger', value: '1/8th of Jet Aircraft' },
        ],
        hotspots: [
          {
            id: 'hs-tm-1',
            xPct: 32,
            yPct: 28,
            title: 'Evacuated Low-Pressure Tube',
            detail: 'Aerodynamic carbon pod suspended by superconductor repulsion inside clear tube.',
            metric: '1,200 km/h Cruise',
          },
          {
            id: 'hs-tm-2',
            xPct: 22,
            yPct: 62,
            title: 'Autonomous Passenger eVTOL',
            detail: 'Vector-thrust tilt-rotor skycar providing on-demand point-to-point urban flight.',
            metric: 'Electric Quad-Duct',
          },
          {
            id: 'hs-tm-3',
            xPct: 54,
            yPct: 78,
            title: 'Inductive Curbside Terminal',
            detail: 'Self-parking multi-passenger autonomous shuttles recharging through induction pads.',
            metric: '3-Minute Turnaround',
          },
        ],
        simulationType: 'aerodynamics',
      },
      {
        id: 'trans-autonomous-net',
        title: 'Biophilic Multimodal Transit Hubs',
        category: 'Autonomous Urban Logistics',
        horizonYear: '2070 Civilization',
        image: '/__l5e/assets-v1/b29b5223-bc28-435d-833b-917799cae58b/trans_autonomous_net_1796349649234.jpg',
        tagline: 'Light-filled glass bio-terminals where autonomous pods dock seamlessly across multi-level tracks.',
        summary:
          'Future transit terminals are green public oases. Thousands of automated electric pods transport citizens between elevated sky-rails, subway layers, and aerocar landing platforms with sub-second synchronization.',
        scientificContext:
          'Cooperative vehicle-to-infrastructure (V2X) communication ensures zero intersection stops, forming dynamic moving convoys that split and merge at speed.',
        specs: [
          { label: 'Wait Time', value: '< 20 Seconds On-Demand', accent: true },
          { label: 'Throughput', value: '180,000 Commuters/hr' },
          { label: 'Safety Record', value: '100% Collision-Free' },
          { label: 'Architectural Biophilia', value: '80% Living Plants' },
        ],
        hotspots: [
          {
            id: 'hs-an-1',
            xPct: 62,
            yPct: 68,
            title: 'High-Capacity Autonomous Shuttles',
            detail: 'Modular pod units that link together into dynamic road-trains during rush hour.',
            metric: '8-Seat Modular Cabin',
          },
          {
            id: 'hs-an-2',
            xPct: 64,
            yPct: 18,
            title: 'Elevated Monorail Skyways',
            detail: 'Upper-deck express pods carrying regional passengers directly between districts.',
            metric: '180 km/h Urban Transit',
          },
          {
            id: 'hs-an-3',
            xPct: 18,
            yPct: 35,
            title: 'Terraced Greenhouse Walkways',
            detail: 'Lush pedestrian ramps allowing commuters to walk among sub-tropical flora.',
            metric: 'Natural Air Scrubbing',
          },
        ],
        simulationType: 'aerodynamics',
      },
      {
        id: 'trans-hypersonic-space',
        title: 'Mach 8 Hypersonic Suborbital Liners',
        category: 'Continental & Space Transportation',
        horizonYear: '2065 Horizon',
        image: '/__l5e/assets-v1/7b152d9c-ecab-4abf-b5fa-238e4774c368/trans_hypersonic_space_1796349602525.jpg',
        tagline: 'Connecting London to Tokyo in 90 minutes across the edge of the stratosphere.',
        summary:
          'Commercial scramjet aerospacecraft climb to 35,000 meters, igniting supersonic combustion ramjets to ride plasma shockwaves above the aurora borealis before gliding to distant continents.',
        scientificContext:
          'Utilizes liquid hydrogen fuel actively circulated through carbon-silicon carbide wing leading edges to withstand frictional temperatures exceeding 1,800°C.',
        specs: [
          { label: 'Cruise Velocity', value: 'Mach 8.2 (9,800 km/h)', accent: true },
          { label: 'Cruise Altitude', value: '35,000 Meters' },
          { label: 'London to Tokyo', value: '1 Hour 28 Minutes' },
          { label: 'Engine Cycle', value: 'Combined Turbo-Scramjet' },
        ],
        hotspots: [
          {
            id: 'hs-hs-1',
            xPct: 75,
            yPct: 40,
            title: 'Active Plasma Shockwave Bow',
            detail: 'Aerodynamic wave-rider nose utilizing compression lift to ride its own supersonic shock.',
            metric: '1,800°C Actively Cooled',
          },
          {
            id: 'hs-hs-2',
            xPct: 24,
            yPct: 48,
            title: 'Dual-Mode Scramjet Propulsion',
            detail: 'Air-breathing engine burning hydrogen directly inside supersonic airstream.',
            metric: 'No Moving Rotor Parts',
          },
          {
            id: 'hs-hs-3',
            xPct: 45,
            yPct: 72,
            title: 'Stratospheric Aurora Horizon',
            detail: 'Passengers view Earth’s curvature and polar geomagnetic auroras from suborbital space.',
            metric: 'Microgravity Gliding Phase',
          },
        ],
        simulationType: 'aerodynamics',
      },
    ],
  },

  // ==========================================
  // ROOM 04: FUTURE MEDICINE — THE HUMAN OF TOMORROW
  // ==========================================
  {
    id: 'room-medicine',
    index: '04',
    slug: 'human-of-tomorrow',
    title: 'Future Medicine — The Human of Tomorrow',
    tagline: 'Neural bionic interfaces, 3D anatomical holography, and personalized longevity therapeutics.',
    accentColor: '#34D399',
    secondaryColor: '#38BDF8',
    horizonSpan: '2046 — 2075+',
    linked3DWorldId: 'world-human',
    curatorNote:
      'Explore how non-invasive neural integration, programmable gene therapies, and precision bio-synthetics extend healthy human lifespan.',
    concepts: [
      {
        id: 'med-bionic-anatomy',
        title: '3D Anatomical Holography & Neural Bionics',
        category: 'Prosthetic & Neural Augmentation',
        horizonYear: '2060 Horizon',
        image: '/__l5e/assets-v1/1a8166e7-fe30-4f36-bd93-69c65830864b/med_bionic_anatomy_1796349584426.jpg',
        tagline: 'Carbon-fiber cybernetic limbs with bi-directional sensory feedback and floating neural vascular holograms.',
        summary:
          'Advanced clinical suites display translucent 3D holograms of the complete human nervous and circulatory systems alongside cybernetic carbon-fiber limbs that connect directly to peripheral nerves.',
        scientificContext:
          'Micro-electrode array cuffs interface with motor and sensory axons, restoring 100% natural touch sensation, temperature feedback, and sub-millisecond reflex movement.',
        specs: [
          { label: 'Neural Latency', value: '< 2 Milliseconds', accent: true },
          { label: 'Touch Resolution', value: '4,096 Sensor Points' },
          { label: 'Grip Strength', value: '0.05 N to 450 N Dynamic' },
          { label: 'Biocompatibility', value: 'Lifelong Titanium-Graphene' },
        ],
        hotspots: [
          {
            id: 'hs-ba-1',
            xPct: 28,
            yPct: 35,
            title: 'Neural Pathway Hologram',
            detail: 'Real-time bioluminescent mapping of autonomic and central nervous system signaling.',
            metric: 'Sub-Cellular Resolution',
          },
          {
            id: 'hs-ba-2',
            xPct: 68,
            yPct: 52,
            title: 'Carbon-Fiber Bionic Arm',
            detail: 'Direct osseointegrated prosthetic limb with fluid artificial muscle actuators.',
            metric: '22 Degrees of Freedom',
          },
          {
            id: 'hs-ba-3',
            xPct: 54,
            yPct: 48,
            title: 'Bi-Directional Nerve Coupler',
            detail: 'Neural gateway translating thoughts into motor actuation and touch signals back to brain.',
            metric: 'Afferent Sensory Feedback',
          },
        ],
        simulationType: 'bionic-diagnostics',
      },
      {
        id: 'med-robotic-surgery',
        title: 'Autonomous Nanorobotic Surgery Suites',
        category: 'Precision Medical Robotics',
        horizonYear: '2050 Horizon',
        image: '/__l5e/assets-v1/86b83e28-90e4-4750-8381-c8c69c303148/ai_medicine_lab_1796349583481.jpg',
        tagline: 'Multi-arm robotic surgeons performing zero-blood-loss microscopic interventions in sterile chambers.',
        summary:
          'Medical cleanrooms feature autonomous multi-joint robotic arms capable of cellular repair and microvascular anastomosis while holographic monitors project live genomic sequencing and organ hemodynamics.',
        scientificContext:
          'Real-time optical coherence tomography combined with magnetic micro-swimmers navigates capillaries to dissolve thrombi and deliver targeted gene-repair vectors directly into tumors.',
        specs: [
          { label: 'Vascular Precision', value: '5 Microns', accent: true },
          { label: 'Blood Loss', value: 'Zero (Laser Cautery)' },
          { label: 'Cellular Targeting', value: 'Single-Cell Affinity' },
          { label: 'Infection Risk', value: '< 0.0001% Sterile Field' },
        ],
        hotspots: [
          {
            id: 'hs-ns-1',
            xPct: 58,
            yPct: 58,
            title: 'Autonomous Surgical Manipulators',
            detail: 'Hexa-axis articulated micro-instruments operating beyond human motor tremors.',
            metric: '100% Computer-Guided',
          },
          {
            id: 'hs-ns-2',
            xPct: 45,
            yPct: 22,
            title: 'Real-Time CRISPR Diagnostic HUD',
            detail: 'Sequences patient genetic mutations during surgery to formulate on-demand targeted mRNA.',
            metric: 'Instant On-Site Synthesis',
          },
          {
            id: 'hs-ns-3',
            xPct: 88,
            yPct: 48,
            title: 'Cryogenic Organ Preservation Units',
            detail: 'Bio-printed replacement organs vitrified with cryoprotectants ready for immediate grafting.',
            metric: 'Zero-Rejection Matching',
          },
        ],
        simulationType: 'bionic-diagnostics',
      },
    ],
  },

  // ==========================================
  // ROOM 05: SPACE AND THE UNIVERSE
  // ==========================================
  {
    id: 'room-space',
    index: '05',
    slug: 'space-and-universe',
    title: 'Space and the Universe',
    tagline: 'Rotating O’Neill cylinder habitats, exoplanet bio-explorers, and deep space megastructures.',
    accentColor: '#60A5FA',
    secondaryColor: '#C084FC',
    horizonSpan: '2046 — 2100+',
    linked3DWorldId: 'world-cosmos',
    curatorNote:
      'Humanity crosses the gravitational threshold. Step into permanent rotating orbital colonies and witness the search for life around distant stars.',
    concepts: [
      {
        id: 'space-habitat-exoplanet',
        title: 'O’Neill Rotating Space Habitats',
        category: 'Orbital Megastructure Colonies',
        horizonYear: '2085 Horizon',
        image: '/__l5e/assets-v1/920e4716-c908-4d8b-b46f-604c9cca965b/space_habitat_exoplanet_1796349583600.jpg',
        tagline: 'A 5-kilometer rotating cylinder with artificial 1G gravity, rivers, and cities orbiting distant exoplanets.',
        summary:
          'From the observation bridge of a monumental rotating orbital habitat, citizens watch an exoplanet with sparkling turquoise oceans and twin moons drift past panoramic transparent viewports.',
        scientificContext:
          'Centrifugal rotation generates artificial Earth gravity along the interior hull while radiation shielding composed of asteroidal regolith protects 50,000 permanent space residents.',
        specs: [
          { label: 'Diameter', value: '4.8 Kilometers', accent: true },
          { label: 'Artificial Gravity', value: '0.98 G (Centrifugal)' },
          { label: 'Atmospheric Depth', value: 'Standard Earth Sea-Level' },
          { label: 'Radiation Shielding', value: '3m Regolith + Magnetic Field' },
        ],
        hotspots: [
          {
            id: 'hs-sh-1',
            xPct: 18,
            yPct: 35,
            title: 'Curved Habitat Terrain & River',
            detail: 'Interior cylindrical landscape featuring deciduous forests, parks, and sustainable communities.',
            metric: 'Artificial Gravity at Rim',
          },
          {
            id: 'hs-sh-2',
            xPct: 68,
            yPct: 38,
            title: 'Exoplanet Exploration Target',
            detail: 'Habitable-zone rocky world displaying atmospheric water vapor and bio-pigment reflection.',
            metric: '1.04 Earth Masses',
          },
          {
            id: 'hs-sh-3',
            xPct: 75,
            yPct: 78,
            title: 'Observation Bridge Platform',
            detail: 'Command observatory with multi-spectral holographic displays tracking planetary probes.',
            metric: 'Deep-Space Telemetry Hub',
          },
        ],
        simulationType: 'orbital-physics',
      },
      {
        id: 'space-nebula-telescope',
        title: 'Segmented Deep-Space Megatelescopes',
        category: 'Cosmic Observatories & Astrophysics',
        horizonYear: '2075 Horizon',
        image: '/__l5e/assets-v1/ab202bf3-74f0-41c6-a163-ed2e569cbfaa/space_nebula_telescope_1796349602275.jpg',
        tagline: 'Kilometer-baseline space observatories capturing direct images of exoplanet continents and cosmic stellar nurseries.',
        summary:
          'Gigantic hexagonal gold-beryllium mirror arrays drift in deep gravitational silence at solar Lagrange points, imaging swirling stellar nurseries and resolving light emitted during cosmic dawn.',
        scientificContext:
          'Combines synthetic aperture interferometry across multiple formation-flying satellite nodes to achieve the light-gathering equivalent of a 100-meter primary mirror.',
        specs: [
          { label: 'Mirror Baseline', value: '45 Meters Synthetic', accent: true },
          { label: 'Spectral Range', value: '0.1 — 30 Microns' },
          { label: 'Starlight Contrast', value: '10⁻¹⁰ Coronagraph Suppression' },
          { label: 'Operating Temp', value: '35 Kelvin (Passive Cooling)' },
        ],
        hotspots: [
          {
            id: 'hs-st-1',
            xPct: 44,
            yPct: 48,
            title: 'Segmented Hexagonal Gold Mirror',
            detail: 'Actively phased beryllium segments aligned with picometer laser interferometry.',
            metric: '98.5% IR Reflectivity',
          },
          {
            id: 'hs-st-2',
            xPct: 18,
            yPct: 52,
            title: 'Ultraviolet Cosmic Nebula',
            detail: 'Ionized hydrogen gas and cosmic dust clouds birthing new star systems.',
            metric: '1,400 Light-Years Distant',
          },
          {
            id: 'hs-st-3',
            xPct: 72,
            yPct: 60,
            title: 'Service & Propulsion Truss',
            detail: 'Ion propulsion reaction wheels maintaining ultra-stable pointing precision.',
            metric: '0.001 Arcsecond Stability',
          },
        ],
        simulationType: 'orbital-physics',
      },
    ],
  },
];

export function getExhibitionRoomById(id: string): FutureExhibitionRoom | undefined {
  return FUTURE_EXHIBITIONS.find((r) => r.id === id);
}

export function getAllFutureConcepts(): FutureExhibitionConcept[] {
  return FUTURE_EXHIBITIONS.flatMap((r) => r.concepts);
}
