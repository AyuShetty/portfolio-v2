export interface ProjectMetric {
  label: string;
  value: string;
}

export type ProjectPattern =
  | "telemetry-grid"
  | "agent-mesh"
  | "protocol-nodes"
  | "neural-cards"
  | "chassis-wire"
  | "civic-topo"
  | "citation-prism"
  | "x402-pulse";

export type ProjectCategoryGroup =
  | "AI / AGENTS"
  | "FULL-STACK"
  | "WEB3 / SYSTEMS";

export interface ProjectArtifact {
  id: string;
  index: string;
  title: string;
  category: string;
  categoryGroup: ProjectCategoryGroup;
  year: string;
  tagline: string;
  description: string;
  storyNote?: string;
  featuredBadge?: string;
  isWip?: boolean;
  ctaLabel?: string;
  ctaHref?: string;
  atAGlance?: {
    problem: string;
    solution: string;
    outcome: string;
  };
  archFlow: [string, string, string, string];
  architecture: string[];
  stack: string[];
  accentColor: string;
  secondaryColor: string;
  pattern: ProjectPattern;
  image?: string;
  imagePosition?: string;
  repoUrl?: string;
  liveUrl?: string;
  telemetryProof: {
    roleOwnership: string;
    systemArchitecture: string;
    measuredImpact: string;
  };
  metrics: ProjectMetric[];
}

export const PROJECTS: ProjectArtifact[] = [
  {
    id: "job-apply-pilot",
    index: "01",
    title: "Job Apply Pilot",
    category: "AUTOMATION ENGINE // CAREER INFRASTRUCTURE",
    categoryGroup: "AI / AGENTS",
    year: "2026",
    tagline:
      "Multi-platform job application autopilot built to reclaim hours lost to repetitive forms so builders can focus on solving real problems.",
    description:
      "In today's market, applying to a handful of roles manually yields almost nothing. Built out of firsthand frustration, Job Apply Pilot automates profile-grounded form filling, ATS navigation, and submission verification across platforms, giving engineers back their time to build, ship, and learn instead of copy-pasting the same fields.",
    storyNote:
      "Built from personal necessity: stop burning 4 hours a day on repetitive ATS forms and spend that energy engineering real systems.",
    featuredBadge: "FLAGSHIP // OPEN AUTOMATION",
    archFlow: [
      "Candidate Truth JSON",
      "CDP Browser Engine",
      "Platform-Specific Bots",
      "Verified Tracker Log",
    ],
    architecture: [
      "Chrome DevTools Protocol (CDP) orchestration driving real, visible browser sessions across Workday, LinkedIn, Naukri, Cutshort, and Wellfound.",
      "Single-source-of-truth candidate profile injection with React/Angular native value-setter hooks and synthetic event dispatch.",
      "Strict submission verification and deduplication checks preventing duplicate applications before logging.",
      "Modular platform runners designed so other job seekers can save hours of manual grinding and invest that time into building.",
    ],
    stack: [
      "Python",
      "Playwright / CDP",
      "FastAPI",
      "DOM Automation",
      "SQLite",
    ],
    accentColor: "#D6B48C",
    secondaryColor: "#F4F1EA",
    pattern: "agent-mesh",
    image: "/images/showcase/job-apply-pilot.png",
    imagePosition: "top center",
    liveUrl: "/showcase/job-apply-pilot",
    repoUrl: "https://github.com/AyuShetty/job-apply-pilot",
    atAGlance: {
      problem: "Applying to a few jobs manually yields zero responses while burning hours daily.",
      solution: "Visible Chrome CDP automation filling & verifying ATS forms from one JSON profile.",
      outcome: "Reclaims hours every day so builders can ship real projects & learn.",
    },
    telemetryProof: {
      roleOwnership: "Creator // Full Automation & CDP Engine",
      systemArchitecture: "Python + CDP + React Fiber Hooks + Deduplication",
      measuredImpact: "Hours Reclaimed Daily // Multi-Portal Verified Runs",
    },
    metrics: [
      { label: "PURPOSE", value: "RECLAIM TIME" },
      { label: "ENGINE", value: "VISIBLE CDP" },
      { label: "PLATFORMS", value: "5+ PORTALS" },
    ],
  },
  {
    id: "facial-keygen",
    index: "02",
    title: "Facial-Keygen",
    category: "BIOMETRIC CRYPTOGRAPHY // MAJOR PROJECT",
    categoryGroup: "WEB3 / SYSTEMS",
    year: "2025",
    tagline:
      "Engineering major project perfected over 2 years: deterministic cryptographic key generation from real-time facial geometry.",
    description:
      "My flagship engineering major project, refined over two years of research and iteration. Facial-Keygen derives reproducible cryptographic key material directly from normalized 3D facial landmark ratios, combining real-time Python computer vision with tolerance-banded quantization and salted key derivation.",
    storyNote:
      "Engineering Major Project | 2 years of iterative tuning across lighting variance, pose normalization, and KDF stability.",
    featuredBadge: "HIGHLIGHT // 2-YEAR MAJOR PROJECT",
    archFlow: [
      "Facial Mesh Capture",
      "Geometric Ratio Vector",
      "Tolerance Quantizer",
      "SHA-256 / PBKDF2 Key",
    ],
    architecture: [
      "Real-time facial landmark extraction computing scale- and pose-invariant inter-ocular and structural geometry ratios.",
      "Tolerance-banded feature quantization stabilizing minor camera angle and lighting variance into reproducible biometric vectors.",
      "Cryptographic hashing and salted key-derivation pipeline (SHA-256 / PBKDF2) converting stabilized embeddings into high-entropy keys.",
      "Live verification harness validating intra-subject consistency while rejecting unauthorized face geometry.",
    ],
    stack: [
      "Python",
      "OpenCV",
      "MediaPipe FaceMesh",
      "Cryptography",
      "NumPy",
    ],
    accentColor: "#F4F1EA",
    secondaryColor: "#D6B48C",
    pattern: "citation-prism",
    image: "/images/showcase/facial-keygen.png",
    imagePosition: "top center",
    liveUrl: "/showcase/facial-keygen",
    repoUrl: "https://github.com/AyuShetty/Facial-Keygen",
    atAGlance: {
      problem: "Biometric inputs vary slightly on every frame, breaking strict cryptographic hashes.",
      solution: "2 years of R&D in pose-invariant ratio normalization & tolerance-banded KDF.",
      outcome: "Deterministic SHA-256 / PBKDF2 keys generated directly from live facial geometry.",
    },
    telemetryProof: {
      roleOwnership: "Lead Researcher & Builder // 2-Year Major Project",
      systemArchitecture: "Python + FaceMesh + Ratio Quantizer + Salted KDF",
      measuredImpact: "Pose-Invariant Ratios // Deterministic Key Output",
    },
    metrics: [
      { label: "R&D SPAN", value: "2 YEARS" },
      { label: "DERIVATION", value: "SALTED KDF" },
      { label: "STATUS", value: "MAJOR PROJECT" },
    ],
  },
  {
    id: "avarch-tenure",
    index: "03",
    title: "3 Years at Avarch LLC",
    category: "PROTOCOL TOOLING // EIPSINSIGHT, ETH.ED & ETHERWORLD IOS",
    categoryGroup: "WEB3 / SYSTEMS",
    year: "2023–2026",
    tagline:
      "Three-year engineering arc across Ethereum governance (EIPsInsight v2/v4), Eth.Ed Academy, and the EtherWorld iOS app.",
    description:
      "Consolidated chronicle of my three years building production Web3 and mobile products at Avarch LLC. Spans core UI and data-pipeline engineering on EIPsInsight (backed by the Ethereum Ecosystem Support Program), building Eth.Ed / EIPsInsight Academy learning experiences, and shipping the native EtherWorld iOS application.",
    storyNote:
      "3 years shipping across Next.js governance dashboards, Ethereum education platforms, and native Swift iOS apps.",
    featuredBadge: "3-YEAR CHRONICLE // AVARCH LLC",
    archFlow: [
      "Ethereum EIPs & News",
      "Sync & REST Pipelines",
      "PostgreSQL + CMS",
      "Next.js Web + iOS App",
    ],
    architecture: [
      "EIPsInsight v2.0 & v4: Next.js + TypeScript analytics transforming raw Ethereum repository activity into live proposal lifecycle and editorial velocity dashboards.",
      "EIPsInsight Academy / Eth.Ed: Interactive Ethereum protocol learning modules, structured curriculum flows, and ENS credential workflows.",
      "EtherWorld iOS (Swift): Native iOS client delivering Ethereum ecosystem news, protocol updates, and mobile-first reading experiences.",
      "REST & PostgreSQL data pipelines normalizing GitHub commits, PR review states, and governance metadata for core devs and researchers.",
    ],
    stack: [
      "TypeScript",
      "Next.js",
      "React",
      "Swift / iOS",
      "PostgreSQL",
      "Ethereum",
    ],
    accentColor: "#E4E4E7",
    secondaryColor: "#C89B6E",
    pattern: "protocol-nodes",
    image: "/images/showcase/avarch-tenure.png",
    imagePosition: "top center",
    repoUrl: "https://github.com/AyuShetty/EtherWorld_App",
    liveUrl: "https://e-i-p-s-insight.vercel.app",
    atAGlance: {
      problem: "Ethereum protocol governance, education, and news were fragmented across raw repos.",
      solution: "3 years shipping EIPsInsight v2/v4, Eth.Ed Academy, and the native EtherWorld iOS app.",
      outcome: "ETH ESP-backed live analytics & mobile ecosystem tooling in production.",
    },
    telemetryProof: {
      roleOwnership: "Product Engineering Intern & Builder // Avarch LLC",
      systemArchitecture: "Next.js + PostgreSQL + Eth.Ed + Native Swift iOS",
      measuredImpact: "3 Years Shipped // ETH ESP Grant Backed Tooling",
    },
    metrics: [
      { label: "TENURE", value: "3 YEARS" },
      { label: "PRODUCTS", value: "EIPS + ETH.ED + IOS" },
      { label: "GRANT", value: "ETH ESP" },
    ],
  },
  {
    id: "airgesture",
    index: "04",
    title: "AirGesture",
    category: "COMPUTER VISION // TOUCHLESS CLASSROOM HCI",
    categoryGroup: "AI / AGENTS",
    year: "2025",
    tagline:
      "Built on a lecturer's request: touchless real-time computer-vision classroom & screen controller using MediaPipe & Python.",
    description:
      "Created specifically at the request of a lecturer who needed to control projected slides and classroom screens without being tethered to a podium. AirGesture extracts 21 3D hand landmarks from a standard webcam and translates smooth, jitter-free gestures into deterministic OS pointer and slide events.",
    storyNote:
      "Requested by a lecturer for live classroom control: zero extra hardware, just a webcam and smooth hand-tracking geometry.",
    archFlow: [
      "Webcam Frame Capture",
      "MediaPipe 21-Keypoints",
      "EMA Gesture Classifier",
      "OS Cursor & Slide Keys",
    ],
    architecture: [
      "OpenCV frame pipeline feeding MediaPipe Hands to extract 21 3D skeletal landmarks per frame at real-time speed.",
      "Exponential moving average (EMA) coordinate smoothing and pinch-threshold hysteresis eliminating cursor micro-jitter.",
      "Modular gesture state machine mapping finger topology to slide navigation, volume control, zoom, and click triggers.",
      "Lightweight Python OS automation bridge executing deterministic keyboard and pointer hooks without external hardware.",
    ],
    stack: [
      "Python",
      "MediaPipe",
      "OpenCV",
      "NumPy",
      "PyAutoGUI",
    ],
    accentColor: "#E4E4E7",
    secondaryColor: "#A1A1AA",
    pattern: "telemetry-grid",
    image: "/images/showcase/airgesture.png",
    imagePosition: "top center",
    liveUrl: "/showcase/airgesture",
    repoUrl: "https://github.com/AyuShetty/AirGesture",
    atAGlance: {
      problem: "A lecturer needed to control projected classroom slides without staying at the podium.",
      solution: "21-keypoint MediaPipe hand tracking with EMA smoothing driving OS cursor & keys.",
      outcome: "30+ FPS touchless presentation control using only a standard webcam.",
    },
    telemetryProof: {
      roleOwnership: "Creator // Built on Lecturer's Request",
      systemArchitecture: "Python + MediaPipe Hands + OpenCV + EMA Smoothing",
      measuredImpact: "30+ FPS Webcam Tracking // Zero-Hardware Control",
    },
    metrics: [
      { label: "LANDMARKS", value: "21 KEYPOINTS" },
      { label: "ORIGIN", value: "LECTURER REQ" },
      { label: "HARDWARE", value: "WEBCAM ONLY" },
    ],
  },
  {
    id: "local-ai-infrastructure",
    index: "05",
    title: "Local AI Infrastructure",
    category: "MULTI-AGENT ORCHESTRATION // MCP",
    categoryGroup: "AI / AGENTS",
    year: "2026",
    tagline:
      "My first AI orchestration project, building private, everyday local AI infrastructure before multi-agent tooling became mainstream.",
    description:
      "Started as my first deep dive into orchestrating AI for everyday personal and engineering workflows. Combines a persistent local control plane (FastAPI + MCP SSE + SQLite WAL) with a Next.js Mission Control dashboard so autonomous agents can share memory, hand off tasks across quotas, and stream live execution telemetry.",
    storyNote:
      "My first AI orchestration system, built to make local AI genuinely useful for everyday workflows before it was mainstream.",
    archFlow: [
      "Multi-Agent Workers",
      "MCP SSE Bus (:8001)",
      "FastAPI + SQLite WAL",
      "Next.js Mission Control",
    ],
    architecture: [
      "FastAPI backend with MCP Server-Sent Events (SSE) transport and shared SQLite WAL state store for concurrent agent locks.",
      "Cross-agent quota handoff protocol routing high-volume tasks to local workers via #handoffs channels.",
      "Mission Control live memory graph tracking verified state, engineering lessons, and chronological event streams.",
      "Dockerized local LLM orchestration with Next.js telemetry UI for live agent status and channel inspection.",
    ],
    stack: [
      "Python",
      "FastAPI",
      "Next.js",
      "MCP SSE",
      "Docker",
      "SQLite",
      "Local LLMs",
    ],
    accentColor: "#D6B48C",
    secondaryColor: "#C89B6E",
    pattern: "agent-mesh",
    image: "/images/showcase/local-ai-infrastructure.png",
    imagePosition: "top center",
    liveUrl: "/showcase/local-ai-infrastructure",
    repoUrl: "https://github.com/AyuShetty/local_ai_infrastructure",
    atAGlance: {
      problem: "Cloud AI tools were siloed, expensive, and lacked persistent cross-agent memory.",
      solution: "First AI orchestration control plane on FastAPI + MCP SSE (:8001) + SQLite WAL.",
      outcome: "4+ autonomous agents sharing context, handoffs, and live Mission Control telemetry.",
    },
    telemetryProof: {
      roleOwnership: "Creator // First AI Orchestration Control Plane",
      systemArchitecture: "FastAPI + MCP SSE (8001) + SQLite WAL + Next.js Hub",
      measuredImpact: "4+ Agents Linked // Sub-10ms Local Handoff Bus",
    },
    metrics: [
      { label: "AGENTS", value: "4+ LINKED" },
      { label: "PROTOCOL", value: "MCP / SSE" },
      { label: "RUNTIME", value: "LOCAL FIRST" },
    ],
  },
  {
    id: "agentip",
    index: "06",
    title: "AgenTip // x402 Protocol",
    category: "ONCHAIN PAYMENTS // HACKATHON & BLOCKCHAIN",
    categoryGroup: "WEB3 / SYSTEMS",
    year: "2026",
    tagline:
      "Hackathon build created under my guidance & flagship blockchain project: autonomous agentic tipping and x402 USDC micropayments on Base L2.",
    description:
      "Guided and architected for a hackathon as my flagship onchain payments project. AgenTip implements the HTTP 402 payment-required standard on Base L2, enabling autonomous AI workers and human users to negotiate, sign, and settle instant sub-cent USDC micropayments for API calls and digital work.",
    storyNote:
      "Built under my guidance for a hackathon, turning HTTP 402 into a working Base L2 micropayment rail for AI agents.",
    archFlow: [
      "Agent / Client Request",
      "HTTP 402 Challenge",
      "USDC Signed Proof",
      "Base L2 + Prisma Ledger",
    ],
    architecture: [
      "x402 protocol middleware intercepting gated endpoints with machine-readable payment challenges and Base L2 verification.",
      "Dual TypeScript and Python SDK flows enabling autonomous agents to sign and attach USDC payment proofs mid-request.",
      "Prisma-backed ledger tracking creator balances, settlement receipts, and cryptographic transaction hashes.",
      "Sub-cent L2 execution path engineered for high-frequency agent-to-agent and human-to-creator tipping.",
    ],
    stack: [
      "TypeScript",
      "Python",
      "Base L2",
      "x402",
      "Prisma",
      "USDC",
    ],
    accentColor: "#C89B6E",
    secondaryColor: "#D6B48C",
    pattern: "x402-pulse",
    image: "/images/showcase/agentip.png",
    imagePosition: "top center",
    liveUrl: "/showcase/agentip",
    repoUrl: "https://github.com/AyuShetty/AgenTip",
    atAGlance: {
      problem: "Autonomous AI agents cannot pay for APIs or creators with traditional card rails.",
      solution: "HTTP 402 payment-required middleware + TS/Python SDKs settling USDC on Base L2.",
      outcome: "Sub-cent machine-signed micropayments built under my guidance for a hackathon.",
    },
    telemetryProof: {
      roleOwnership: "Project Lead & Architect // Hackathon & Web3",
      systemArchitecture: "TS/Python SDKs + HTTP 402 Middleware + Base L2 + Prisma",
      measuredImpact: "Sub-Cent Base L2 Settlement // Machine-Signed USDC",
    },
    metrics: [
      { label: "NETWORK", value: "BASE L2" },
      { label: "STANDARD", value: "HTTP x402" },
      { label: "SETTLEMENT", value: "USDC" },
    ],
  },
  {
    id: "customised-tutors",
    index: "07",
    title: "Customised AI Tutors",
    category: "CLIENT SYSTEMS // ADAPTIVE EDTECH BOTS",
    categoryGroup: "AI / AGENTS",
    year: "2026",
    tagline:
      "Bespoke curriculum-grounded AI study partners and two-way Telegram/Web bots engineered for private clients.",
    description:
      "Designed and shipped multiple customised AI tutor platforms tailored to each client's exact syllabus, textbooks, and daily routine. Combines retrieval-grounded Q&A so explanations never hallucinate outside reference material, an auto-rebalancing study scheduler in PostgreSQL, active-recall flashcards, and seamless two-way Telegram + Web sync.",
    storyNote:
      "Client identities and private deployments are redacted. Want a customised AI tutor or workflow bot built for your domain? Use the request button below.",
    ctaLabel: "REQUEST A CUSTOMISED BOT",
    ctaHref: "mailto:ayush.avarch@gmail.com?subject=Customised%20AI%20Tutor%20Bot%20Request",
    archFlow: [
      "Client Syllabus & Books",
      "FastAPI + Grounded RAG",
      "PostgreSQL Scheduler",
      "Web + Telegram Sync",
    ],
    architecture: [
      "Textbook-grounded RAG pipeline indexing client-provided PDFs and competencies so every answer cites the exact source material.",
      "Auto-rebalancing PostgreSQL study-plan engine that recalculates daily topic loads automatically when sessions are missed.",
      "Active-recall flashcard loop with mastery scoring synced in real time between the web workspace and a dedicated Telegram bot.",
      "Private, isolated per-client deployments with custom persona tuning, progress telemetry, and zero cross-tenant data leakage.",
    ],
    stack: [
      "Python",
      "FastAPI",
      "PostgreSQL",
      "Gemini RAG",
      "Telegram Bot",
      "Next.js",
    ],
    accentColor: "#C89B6E",
    secondaryColor: "#F4F1EA",
    pattern: "neural-cards",
    image: "/images/showcase/customised-tutors.png",
    imagePosition: "top center",
    liveUrl: "/showcase/customised-tutors",
    atAGlance: {
      problem: "Generic chatbots hallucinate outside the syllabus and don't adapt when days slip.",
      solution: "Textbook-grounded RAG, auto-rebalancing Postgres schedule & two-way Telegram sync.",
      outcome: "Private, client-isolated AI study partners built to order for any domain.",
    },
    telemetryProof: {
      roleOwnership: "Lead Systems Builder // Private Client Builds",
      systemArchitecture: "FastAPI + Grounded RAG + PostgreSQL + Telegram Bot",
      measuredImpact: "Zero-Hallucination Syllabus Sync // Auto-Rebalanced Plans",
    },
    metrics: [
      { label: "GROUNDING", value: "TEXTBOOK RAG" },
      { label: "CHANNELS", value: "WEB + TELEGRAM" },
      { label: "PRIVACY", value: "CLIENT ISOLATED" },
    ],
  },
  {
    id: "diecast-hotwheels-market",
    index: "08",
    title: "DieCast HotWheels Market",
    category: "CLIENT BLUEPRINT // 1:64 COMMERCE",
    categoryGroup: "FULL-STACK",
    year: "2025",
    tagline:
      "The architectural blueprint used to build a 1:64 HotWheels collector marketplace tailored to a client's preferred tech stack.",
    description:
      "Created as the full-stack blueprint for a collector-grade 1:64 HotWheels marketplace experience, subsequently adapted to match a client's preferred technology stack. Covers relational inventory modeling, rarity-indexed search, persistent garage cart state, RBAC admin controls, and transactional checkout.",
    storyNote:
      "Served as the core architectural blueprint before migrating into the client's preferred production stack.",
    archFlow: [
      "Collector Catalog UI",
      "ASP.NET Core MVC",
      "EF Core + RBAC Auth",
      "SQL Server Garage DB",
    ],
    architecture: [
      "ASP.NET Core MVC architecture separating domain models, service contracts, and presentation layers.",
      "Entity Framework Core code-first migrations driving normalized SQL Server tables for SKUs, carts, and order line-items.",
      "Session-backed authentication and role guards protecting admin inventory mutations and checkout state transitions.",
      "Indexed search and rarity filtering tuned for low-latency catalog browsing across collector series.",
    ],
    stack: [
      "C#",
      "ASP.NET Core MVC",
      "Entity Framework Core",
      "SQL Server",
      "TypeScript",
    ],
    accentColor: "#D6B48C",
    secondaryColor: "#A1A1AA",
    pattern: "chassis-wire",
    image: "/images/showcase/diecast-hotwheels-market.png",
    imagePosition: "top center",
    repoUrl: "https://github.com/AyuShetty/diecast-hotwheels-market",
    liveUrl: "https://diecast-hotwheels-market.vercel.app",
    atAGlance: {
      problem: "Collector marketplaces need rarity indexing, strict stock guards, and fast checkout.",
      solution: "ASP.NET Core MVC + EF Core + SQL Server blueprint adapted to client's preferred stack.",
      outcome: "Deployed 1:64 marketplace architecture with transactional garage checkout.",
    },
    telemetryProof: {
      roleOwnership: "End-to-End Architect // Client Stack Blueprint",
      systemArchitecture: "C# + ASP.NET Core MVC + EF Core + SQL Server",
      measuredImpact: "Indexed SKU Search // Transactional Garage Checkout",
    },
    metrics: [
      { label: "ROLE", value: "CLIENT BLUEPRINT" },
      { label: "DATABASE", value: "SQL SERVER" },
      { label: "STATUS", value: "LIVE DEMO" },
    ],
  },
];

export const WIP_PROJECTS: ProjectArtifact[] = [
  {
    id: "cityos",
    index: "W1",
    title: "CityOS",
    category: "WORK IN PROGRESS // CIVIC INFRASTRUCTURE OS",
    categoryGroup: "FULL-STACK",
    year: "2026 | WIP",
    isWip: true,
    tagline:
      "Operating system for streamlining and resolving civic infrastructure problems across my city as a whole.",
    description:
      "Currently in active development to unify how urban issues (roadways, drainage, power, and public works) are reported, routed, verified, and tracked to resolution. Built on lessons from shipping real civic review tooling, expanded to city-scale triage and accountability.",
    storyNote:
      "Active Build: turning fragmented municipal complaints into structured, auditable city-wide resolution pipelines.",
    featuredBadge: "WORK IN PROGRESS // CIVIC OS",
    archFlow: [
      "Citizen Geo-Report",
      "Triage & Ward Router",
      "Contractor SLA Ledger",
      "Citywide Ops Map",
    ],
    architecture: [
      "Geo-tagged issue ingestion pipeline clustering duplicate civic reports by ward, severity, and infrastructure layer.",
      "Role-based ward routing assigning tickets to municipal departments and field inspectors with SLA timers.",
      "Before/after photographic verification and public audit trails so citizens can track real resolution progress.",
      "Real-time citywide telemetry view surfacing bottlenecks, recurring hotspots, and departmental turnaround times.",
    ],
    stack: [
      "TypeScript",
      "Next.js",
      "PostgreSQL",
      "PostGIS",
      "FastAPI",
    ],
    accentColor: "#C89B6E",
    secondaryColor: "#E4E4E7",
    pattern: "civic-topo",
    image: "/images/showcase/cityos.png",
    imagePosition: "top center",
    liveUrl: "/showcase/cityos",
    atAGlance: {
      problem: "City infrastructure complaints get lost across fragmented municipal departments.",
      solution: "Geo-tagged civic triage routing ward issues with contractor SLAs & photo proof.",
      outcome: "Active WIP build streamlining end-to-end urban problem resolution.",
    },
    telemetryProof: {
      roleOwnership: "Founder & Architect // Active Development",
      systemArchitecture: "Next.js + Geo-Triage Engine + PostgreSQL Audit Trail",
      measuredImpact: "Citywide Issue Routing // Auditable Civic SLAs",
    },
    metrics: [
      { label: "PHASE", value: "IN PROGRESS" },
      { label: "SCOPE", value: "CITY-WIDE OPS" },
      { label: "FOCUS", value: "CIVIC TRIAGE" },
    ],
  },
  {
    id: "tracegrid",
    index: "W2",
    title: "TraceGrid",
    category: "WORK IN PROGRESS // OSINT & CYBERCRIME INTEL",
    categoryGroup: "AI / AGENTS",
    year: "2026 | WIP",
    isWip: true,
    tagline:
      "OSINT and cybercrime investigation workbench correlating digital footprints, domains, wallets, and threat signals.",
    description:
      "Currently building an open-source intelligence (OSINT) and cybercrime investigation platform, applying graph correlation, infrastructure enrichment, and automated entity resolution to help trace online fraud, phishing rings, and malicious infrastructure.",
    storyNote:
      "Active Build: learning deep OSINT workflows and engineering an entity-graph workbench for cybercrime analysis.",
    featuredBadge: "WORK IN PROGRESS // OSINT LAB",
    archFlow: [
      "Seed Entity Input",
      "OSINT Collectors",
      "Graph Correlation",
      "Case Evidence Dossier",
    ],
    architecture: [
      "Modular OSINT collector runners enriching domains, IPs, social handles, and onchain wallet addresses.",
      "Entity-relationship graph engine linking shared infrastructure, WHOIS/DNS overlaps, and behavioral clusters.",
      "Timeline reconstruction and confidence-scored evidence cards built for structured cybercrime case reporting.",
      "Local-first privacy-preserving storage with exportable investigation dossiers.",
    ],
    stack: [
      "Python",
      "OSINT Pipelines",
      "Graph Analysis",
      "FastAPI",
      "Next.js",
    ],
    accentColor: "#F4F1EA",
    secondaryColor: "#C89B6E",
    pattern: "telemetry-grid",
    image: "/images/showcase/tracegrid.png",
    imagePosition: "top center",
    liveUrl: "/showcase/tracegrid",
    atAGlance: {
      problem: "Cybercrime & fraud traces span scattered domains, IPs, handles, and wallets.",
      solution: "Modular OSINT collector pipelines feeding an interactive entity-correlation graph.",
      outcome: "Active WIP workbench for structured cybercrime investigation & evidence dossiers.",
    },
    telemetryProof: {
      roleOwnership: "Creator // OSINT & Cybercrime Workbench",
      systemArchitecture: "Python Collectors + Entity Graph + Next.js Dossier UI",
      measuredImpact: "Automated Footprint Correlation // Case Evidence Graph",
    },
    metrics: [
      { label: "PHASE", value: "IN PROGRESS" },
      { label: "DOMAIN", value: "OSINT / CYBER" },
      { label: "ENGINE", value: "ENTITY GRAPH" },
    ],
  },
];

export const ALL_PROJECT_PAGES: ProjectArtifact[] = [
  ...PROJECTS,
  ...WIP_PROJECTS,
];
