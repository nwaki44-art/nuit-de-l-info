export type EraKey = 'past' | 'present' | 'future';

export interface MuseumExhibit {
  id: string;
  accessionNumber: string;
  era: EraKey;
  year: string;
  title: string;
  domain: string;
  contributors: string;
  summary: string;
  scientificBasis: string;
  impact: string;
  sourceCitation: string;
  accentHex: string;
}

export interface MysteryRoom {
  id: string;
  index: string;
  slug: string;
  title: string;
  subtitle: string;
  themeColor: string;
  motif: 'ai' | 'quantum' | 'space' | 'energy' | 'biotech' | 'discoveries';
  overview: string;
  verifiedFact: string;
  citation: string;
  interactiveLabTitle: string;
  exhibitIds: string[];
}

export interface DigitalAnomaly {
  id: string;
  code: string;
  title: string;
  frequency: string;
  originEra: EraKey;
  linkedRoomId: string;
  transmissionText: string;
  cipherHint: string;
  decodedInsight: string;
}

export const MUSEUM_EXHIBITS: MuseumExhibit[] = [
  // PAST DISCOVERIES (Verified Historical Records)
  {
    id: 'ex-lovelace-1843',
    accessionNumber: 'ACC-PAST-1843',
    era: 'past',
    year: '1843',
    title: 'First Published Computer Algorithm',
    domain: 'Computation',
    contributors: 'Ada Lovelace · Analytical Engine Note G',
    summary:
      'In her 1843 notes on Charles Babbage’s Analytical Engine, Ada Lovelace authored the first published step-by-step algorithm intended for execution by a mechanical computer, calculating Bernoulli numbers.',
    scientificBasis:
      'Recognized that symbolic operations on punched cards could manipulate numbers, music, or formal logic beyond pure arithmetic.',
    impact: 'Established software programming as an independent scientific discipline a century before electronic computers.',
    sourceCitation: 'Lovelace, A. A. (1843). Notes on L. F. Menabrea’s Sketch of the Analytical Engine. Taylor’s Scientific Memoirs.',
    accentHex: '#A78BFA',
  },
  {
    id: 'ex-curie-1898',
    accessionNumber: 'ACC-PAST-1898',
    era: 'past',
    year: '1898',
    title: 'Isolation of Polonium & Radium',
    domain: 'Nuclear Physics & Chemistry',
    contributors: 'Marie Skłodowska Curie & Pierre Curie',
    summary:
      'Coined the term "radioactivity" and demonstrated that radiation is an atomic property rather than a chemical interaction, isolating polonium and radium in Paris in 1898.',
    scientificBasis:
      'Precision electrometer ionization measurements revealed spontaneous atomic decay independent of molecular state.',
    impact: 'Laid the foundation for nuclear medicine, radiotherapy, and modern subatomic physics.',
    sourceCitation: 'Curie, M., & Curie, P. (1898). Comptes Rendus de l’Académie des Sciences, Paris.',
    accentHex: '#38BDF8',
  },
  {
    id: 'ex-turing-1936',
    accessionNumber: 'ACC-PAST-1936',
    era: 'past',
    year: '1936',
    title: 'The Universal Turing Machine',
    domain: 'Theoretical Computer Science',
    contributors: 'Alan M. Turing · Cambridge',
    summary:
      'Defined an abstract tape-reading mathematical model capable of simulating any algorithmic computation, resolving Hilbert’s Entscheidungsproblem.',
    scientificBasis:
      'Demonstrated that stored instructions and data can share memory on a single universal computing architecture.',
    impact: 'Provides the theoretical bedrock for every modern microprocessor, compiler, and operating system.',
    sourceCitation: 'Turing, A. M. (1936). On Computable Numbers. Proceedings of the London Mathematical Society.',
    accentHex: '#8B5CF6',
  },
  {
    id: 'ex-franklin-1952',
    accessionNumber: 'ACC-PAST-1952',
    era: 'past',
    year: '1952',
    title: 'Photo 51 & DNA Helical Diffraction',
    domain: 'Structural Biology',
    contributors: 'Rosalind Franklin & Raymond Gosling · King’s College London',
    summary:
      'Captured crisp X-ray fiber diffraction patterns of hydrated B-form DNA, revealing the unmistakable X-shaped cross of a double-stranded helical macromolecule.',
    scientificBasis:
      'Calculated helical pitch (3.4 nm per turn) and phosphate-backbone exterior geometry via Bessel function diffraction analysis.',
    impact: 'Enabled precise modeling of biological heredity and ignited modern molecular genomics.',
    sourceCitation: 'Franklin, R. E., & Gosling, R. G. (1953). Molecular Configuration in Sodium Thymonucleate. Nature 171.',
    accentHex: '#34D399',
  },
  {
    id: 'ex-apollo-1969',
    accessionNumber: 'ACC-PAST-1969',
    era: 'past',
    year: '1969',
    title: 'Apollo Guidance Computer & Priority Scheduling',
    domain: 'Aerospace Systems',
    contributors: 'Margaret Hamilton & MIT Instrumentation Laboratory / NASA',
    summary:
      'Engineered real-time asynchronous executive software housed in 72 KB of woven core-rope memory that successfully restarted overloaded tasks during the Apollo 11 lunar descent.',
    scientificBasis:
      'Priority-driven interrupt scheduling shed non-critical radar tasks while preserving thrust and attitude control.',
    impact: 'Pioneered fault-tolerant mission-critical software engineering.',
    sourceCitation: 'NASA Apollo 11 Flight Journal & MIT Instrumentation Laboratory Luminary 099 Archive (1969).',
    accentHex: '#60A5FA',
  },

  // PRESENT TECHNOLOGIES (2012–2026 Verified Breakthroughs)
  {
    id: 'ex-crispr-2012',
    accessionNumber: 'ACC-PRES-2012',
    era: 'present',
    year: '2012',
    title: 'CRISPR-Cas9 Programmable Genome Editing',
    domain: 'Biotechnology',
    contributors: 'Jennifer Doudna, Emmanuelle Charpentier & Collaborators',
    summary:
      'Demonstrated that bacterial CRISPR-Cas9 defense complexes can be programmed with a synthetic single-guide RNA to cleave double-stranded DNA at chosen genomic coordinates.',
    scientificBasis:
      'Guide RNA hybridizes to a 20-nucleotide target adjacent to a PAM motif (5’-NGG-3’), triggering site-specific Cas9 endonuclease cleavage.',
    impact: 'Accelerated sickle-cell gene therapies, precision diagnostics, and resilient crop research worldwide.',
    sourceCitation: 'Jinek, M., Chylinski, K., Fonfara, I., Hauer, M., Doudna, J. A., & Charpentier, E. (2012). Science 337.',
    accentHex: '#34D399',
  },
  {
    id: 'ex-ligo-2015',
    accessionNumber: 'ACC-PRES-2015',
    era: 'present',
    year: '2015',
    title: 'Direct Observation of Gravitational Waves',
    domain: 'Astrophysics',
    contributors: 'LIGO Scientific Collaboration & Virgo',
    summary:
      'Measured metric spacetime ripples emitted by two inspiraling black holes 1.3 billion light-years away using twin 4-km laser interferometers.',
    scientificBasis:
      'Detected fractional arm-length displacement delta-L / L ~ 10^-21, smaller than one-thousandth the width of a proton.',
    impact: 'Opened gravitational-wave astronomy as a wholly new observational window on the cosmos.',
    sourceCitation: 'Abbott, B. P. et al. (2016). Observation of Gravitational Waves from a Binary Black Hole Merger. Phys. Rev. Lett. 116.',
    accentHex: '#38BDF8',
  },
  {
    id: 'ex-transformer-2017',
    accessionNumber: 'ACC-PRES-2017',
    era: 'present',
    year: '2017',
    title: 'Self-Attention & The Transformer Architecture',
    domain: 'Artificial Intelligence',
    contributors: 'Vaswani, Shazeer, Parmar, Uszkoreit, Jones, Gomez, Kaiser, Polosukhin',
    summary:
      'Replaced recurrent sequential state bottlenecks with multi-head scaled dot-product self-attention, enabling massive parallel training across long context windows.',
    scientificBasis:
      'Computes pairwise token relevance weights Softmax(QK^T / sqrt(d_k))V across arbitrary sequence distances in O(1) sequential steps.',
    impact: 'Underpins contemporary multimodal AI systems, protein structure predictors, and scientific reasoning assistants.',
    sourceCitation: 'Vaswani, A. et al. (2017). Attention Is All You Need. NeurIPS 30.',
    accentHex: '#8B5CF6',
  },
  {
    id: 'ex-jwst-2021',
    accessionNumber: 'ACC-PRES-2021',
    era: 'present',
    year: '2021–2026',
    title: 'James Webb Space Telescope Deep-Field Infrared Observatory',
    domain: 'Space Exploration',
    contributors: 'NASA · ESA · CSA',
    summary:
      'Positioned 1.5 million km from Earth at the Sun-Earth L2 point behind a five-layer Kapton sunshield, observing high-redshift galaxies and exoplanet atmospheric spectra.',
    scientificBasis:
      '18 hexagonal gold-coated beryllium mirror segments actively phased to nanometer precision capture wavelengths from 0.6 to 28.5 micrometers.',
    impact: 'Revealed galaxies formed within 300 million years of the Big Bang and quantified water and CO2 on distant exoplanets.',
    sourceCitation: 'Rigby, J. et al. (2023). The Science Performance of JWST as Characterized in Commissioning. PASP 135.',
    accentHex: '#60A5FA',
  },
  {
    id: 'ex-nif-2022',
    accessionNumber: 'ACC-PRES-2022',
    era: 'present',
    year: '2022',
    title: 'Controlled Fusion Scientific Energy Breakeven',
    domain: 'Fusion Energy',
    contributors: 'National Ignition Facility · Lawrence Livermore National Laboratory',
    summary:
      'Achieved target gain Q > 1 in laboratory inertial confinement fusion for the first time, delivering 3.15 MJ of fusion output from 2.05 MJ of ultraviolet laser energy.',
    scientificBasis:
      '192 synchronized laser beams compressed a cryogenic deuterium-tritium fuel capsule, initiating self-heating alpha-particle ignition.',
    impact: 'Validated core plasma physics equations essential for future carbon-free baseload fusion power plants.',
    sourceCitation: 'Abu-Shawareb, H. et al. (2024). Achievement of Target Gain Larger than Unity. Phys. Rev. Lett. 132.',
    accentHex: '#F59E0B',
  },

  // FUTURE HORIZONS (2026–2046 Active Peer-Reviewed Roadmaps)
  {
    id: 'ex-fut-qec',
    accessionNumber: 'ACC-FUT-QEC',
    era: 'future',
    year: '2026–2035',
    title: 'Fault-Tolerant Logical Quantum Processors',
    domain: 'Quantum Information',
    contributors: 'Global Quantum Error Correction Consortia',
    summary:
      'Transitioning from noisy intermediate-scale physical qubits to below-threshold surface and qLDPC error-corrected logical qubits capable of deep quantum chemistry simulation.',
    scientificBasis:
      'Redundant syndrome parity measurements suppress logical bit-flip and phase-flip error rates exponentially as code distance increases.',
    impact: 'Unlocks exact simulation of nitrogen fixation catalysts, superconducting materials, and lattice gauge physics.',
    sourceCitation: 'Google Quantum AI & Collaborators (2024). Quantum error correction below the surface code threshold. Nature.',
    accentHex: '#38BDF8',
  },
  {
    id: 'ex-fut-iter',
    accessionNumber: 'ACC-FUT-ITER',
    era: 'future',
    year: '2030s–2040s',
    title: 'Burning Plasma Tokamak Engineering (ITER & High-Field Magnets)',
    domain: 'Future Energy',
    contributors: 'ITER Organization (35 Partner Nations) · High-Tc Superconductor Labs',
    summary:
      'Scaling magnetic confinement tokamaks with REBCO high-temperature superconducting coils and tritium-breeding blankets toward sustained Q >= 10 burning plasma regimes.',
    scientificBasis:
      'Strong toroidal magnetic fields (B^4 confinement scaling) stabilize 150-million-kelvin deuterium-tritium plasmas satisfying the Lawson triple product.',
    impact: 'Targets dense, dispatchable, zero-carbon energy independent of weather or fissile fuel chains.',
    sourceCitation: 'ITER Physics Basis & IAEA Fusion Energy Research Archives.',
    accentHex: '#F59E0B',
  },
  {
    id: 'ex-fut-hwo',
    accessionNumber: 'ACC-FUT-HWO',
    era: 'future',
    year: '2040s Horizon',
    title: 'Habitable Worlds Observatory & Biosignature Imaging',
    domain: 'Exoplanet Astrophysics',
    contributors: 'NASA Astrophysics Decadal Survey Roadmap',
    summary:
      'Next-generation ultraviolet-optical-infrared space telescope designed to suppress host starlight by 10 billion times to directly spectrum-image Earth-analog exoplanets.',
    scientificBasis:
      'Vector vortex coronagraphs and picometer-stable deformable mirrors isolate planetary reflected spectra for O2, O3, CH4, and H2O bands.',
    impact: 'Aims to survey dozens of habitable-zone rocky worlds for statistical signs of atmospheric disequilibrium.',
    sourceCitation: 'National Academies Astro2020 Decadal Survey · Pathways to Discovery in Astronomy and Astrophysics.',
    accentHex: '#60A5FA',
  },
  {
    id: 'ex-fut-frugal',
    accessionNumber: 'ACC-FUT-FRUGAL',
    era: 'future',
    year: '2026–2046',
    title: 'Frugal, Open & Neuromorphic Sustainable Compute',
    domain: 'Sustainable Computing',
    contributors: 'Nuit de l’Info 2026 / NIRD & Frugal AI Open Research',
    summary:
      'Aligns digital infrastructure with planetary boundaries through quantized edge models, event-driven neuromorphic silicon, open-source software longevity, and low-bandwidth accessibility.',
    scientificBasis:
      'Sparse event-based computation and local model distillation cut inference watt-hours by orders of magnitude while widening global inclusion.',
    impact: 'Ensures advanced knowledge and AI tools remain accessible on modest hardware and intermittent networks worldwide.',
    sourceCitation: 'Nuit de l’Info 2026 Subject Track · Frugal AI & NIRD Open Digital Sovereignty Specification.',
    accentHex: '#A78BFA',
  },
];

export const MYSTERY_ROOMS: MysteryRoom[] = [
  {
    id: 'room-ai',
    index: '01',
    slug: 'artificial-intelligence',
    title: 'Artificial Intelligence',
    subtitle: 'From Symbolic Algorithms to Attention Lattices',
    themeColor: '#8B5CF6',
    motif: 'ai',
    overview:
      'Examine how mathematical formalism (Lovelace 1843, Turing 1936) converged with parallel self-attention architectures (2017) to enable multi-step reasoning and archival synthesis.',
    verifiedFact:
      'Scaled dot-product attention computes relevance across all context tokens simultaneously, reducing sequential path length between distant concepts to O(1).',
    citation: 'Vaswani et al. (2017), Attention Is All You Need; Turing (1936), On Computable Numbers.',
    interactiveLabTitle: 'Attention Weight Calibration Probe',
    exhibitIds: ['ex-lovelace-1843', 'ex-turing-1936', 'ex-transformer-2017'],
  },
  {
    id: 'room-quantum',
    index: '02',
    slug: 'quantum-computing',
    title: 'Quantum Computing',
    subtitle: 'Coherence, Superposition & Surface Error Correction',
    themeColor: '#38BDF8',
    motif: 'quantum',
    overview:
      'Step inside a cryogenically shielded quantum lattice chamber exploring Bloch-sphere state geometry, entanglement, and fault-tolerant logical error suppression.',
    verifiedFact:
      'Increasing surface-code lattice distance cuts logical error rates exponentially once physical gate infidelity stays below the ~1% fault-tolerance threshold.',
    citation: 'Google Quantum AI (2024), Nature — Below-threshold surface code error correction.',
    interactiveLabTitle: 'Qubit Superposition & Code Distance Simulator',
    exhibitIds: ['ex-fut-qec'],
  },
  {
    id: 'room-space',
    index: '03',
    slug: 'space-exploration',
    title: 'Space Exploration',
    subtitle: 'Lunar Guidance to Lagrange L2 Deep-Field Optics',
    themeColor: '#60A5FA',
    motif: 'space',
    overview:
      'Traverse humanity’s orbital reach from the Apollo 11 core-rope guidance computer to segmented infrared mirrors at Earth-Sun Lagrange Point L2.',
    verifiedFact:
      'JWST operates 1.5 million km from Earth in a halo orbit around L2, keeping its infrared detectors passively cooled near 40 K behind a tennis-court-sized sunshield.',
    citation: 'NASA / ESA / CSA JWST Commissioning Report (2023); NASA Apollo 11 Flight Journal.',
    interactiveLabTitle: 'Lagrange Optics & Orbital Delta-V Estimator',
    exhibitIds: ['ex-apollo-1969', 'ex-jwst-2021', 'ex-fut-hwo'],
  },
  {
    id: 'room-energy',
    index: '04',
    slug: 'future-energy',
    title: 'Future Energy',
    subtitle: 'Ignition Breakeven & Magnetic Confinement Plasmas',
    themeColor: '#F59E0B',
    motif: 'energy',
    overview:
      'Inspect the physics of thermonuclear ignition—where light deuterium and tritium nuclei overcome Coulomb repulsion inside laser hohlraums and toroidal magnetic fields.',
    verifiedFact:
      'On December 5, 2022, NIF produced 3.15 MJ of fusion energy from 2.05 MJ of UV laser input (target gain G = 1.54).',
    citation: 'Abu-Shawareb et al. (2024), Physical Review Letters 132.',
    interactiveLabTitle: 'Lawson Triple Product Plasma Calibrator',
    exhibitIds: ['ex-nif-2022', 'ex-fut-iter'],
  },
  {
    id: 'room-biotech',
    index: '05',
    slug: 'biotechnology',
    title: 'Biotechnology',
    subtitle: 'From X-Ray Helices to Programmable RNA Guides',
    themeColor: '#34D399',
    motif: 'biotech',
    overview:
      'Follow the arc from Rosalind Franklin’s 1952 crystallographic Photo 51 to Cas9 nucleases guided to exact DNA coordinates for targeted therapeutic repair.',
    verifiedFact:
      'Wild-type Streptococcus pyogenes Cas9 recognizes a 5’-NGG-3’ Protospacer Adjacent Motif (PAM) before unwinding DNA for guide-RNA hybridization.',
    citation: 'Franklin & Gosling (1953), Nature 171; Jinek et al. (2012), Science 337.',
    interactiveLabTitle: 'CRISPR PAM Motif & Guide Complement Checker',
    exhibitIds: ['ex-franklin-1952', 'ex-crispr-2012'],
  },
  {
    id: 'room-discoveries',
    index: '06',
    slug: 'scientific-discoveries',
    title: 'Scientific Discoveries',
    subtitle: 'Fundamental Physics from Atomic Decay to Spacetime Waves',
    themeColor: '#C084FC',
    motif: 'discoveries',
    overview:
      'Honor the empirical discipline linking Marie Curie’s ionization chambers in 1898 with LIGO’s picometer-scale laser interferometry in 2015.',
    verifiedFact:
      'LIGO measured a gravitational-wave strain amplitude of 1.0 x 10^-21 during GW150914, confirming binary black hole mergers predicted by General Relativity.',
    citation: 'Curie (1898), Académie des Sciences; Abbott et al. (2016), Phys. Rev. Lett. 116.',
    interactiveLabTitle: 'Interferometer Phase Strain Visualizer',
    exhibitIds: ['ex-curie-1898', 'ex-ligo-2015', 'ex-fut-frugal'],
  },
];

export const DIGITAL_ANOMALIES: DigitalAnomaly[] = [
  {
    id: 'anom-2046-beacon',
    code: 'SIG-2046-A',
    title: 'Temporal Relay Telemetry Echo',
    frequency: '432.08 THz · Optical Infrared',
    originEra: 'future',
    linkedRoomId: 'room-space',
    transmissionText:
      'Unscheduled telemetry carrier detected on archive channel 2046: "Preserve the catalog of breakthroughs built for every citizen between 2006 and 2046."',
    cipherHint: 'Sync with the Future Horizons era or inspect JWST / HWO inside Space Exploration.',
    decodedInsight:
      'Relay Note Verified: The 20th Nuit de l’Info national briefing links our 2026 digital museum directly with long-horizon planetary preservation.',
  },
  {
    id: 'anom-diffraction-harmonic',
    code: 'SIG-1952-B',
    title: 'Hidden X-Ray Diffraction Harmonic',
    frequency: '0.154 nm · Cu K-alpha',
    originEra: 'past',
    linkedRoomId: 'room-biotech',
    transmissionText:
      'Phase interference ghost recorded across Archive Layer B. Cross-axis symmetry indicates 3.4 nm helical periodicity.',
    cipherHint: 'Calibrate Photo 51 diffraction geometry in Biotechnology or Past Discoveries.',
    decodedInsight:
      'Harmonic Decoded: Precision measurement—from Curie’s quadrant electrometer to Franklin’s X-ray camera—precedes every paradigm shift.',
  },
  {
    id: 'anom-frugal-protocol',
    code: 'SIG-2026-C',
    title: 'Sovereign Low-Bandwidth Beacon',
    frequency: '2.40 GHz · Mesh Burst',
    originEra: 'present',
    linkedRoomId: 'room-discoveries',
    transmissionText:
      'Resilient packet header recovered from offline cache layer: "Knowledge must survive hardware limits and broken networks."',
    cipherHint: 'Inspect Frugal AI Challenge 2026 or the Scientific Discoveries wing.',
    decodedInsight:
      'Protocol Confirmed: Inclusive access is an engineering invariant, connecting Museum accessibility with NIRD & Frugal AI tracks.',
  },
];
