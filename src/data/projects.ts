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
    id: "eipsinsight-v2",
    index: "01",
    title: "EIPsInsight v2.0",
    category: "WEB3 GOVERNANCE // ANALYTICS",
    categoryGroup: "WEB3 / SYSTEMS",
    year: "2025",
    tagline:
      "Ethereum protocol governance analytics engine backed by the Ethereum Ecosystem Support Program (ESP).",
    description:
      "Contributed production architecture and UI engineering to the Ethereum Improvement Proposals intelligence platform at Avarch LLC. Transforms raw protocol repository activity into real-time status analytics, editorial velocity dashboards, and structured governance reporting.",
    archFlow: [
      "Ethereum EIPs GitHub",
      "Sync & REST Pipelines",
      "PostgreSQL Schema",
      "Next.js Telemetry UI",
    ],
    architecture: [
      "Next.js and TypeScript frontend rendering high-density EIP lifecycle timelines, status transitions, and author telemetry.",
      "REST API pipelines normalizing Ethereum repository commits, PR review states, and governance metadata into PostgreSQL.",
      "Interactive chart systems and filterable proposal matrices built for core devs, EIP editors, and ecosystem researchers.",
      "Companion Eth.Ed learning architecture with structured curriculum modules and ENS credential workflows.",
    ],
    stack: [
      "TypeScript",
      "Next.js",
      "React",
      "PostgreSQL",
      "REST APIs",
      "Ethereum",
    ],
    accentColor: "#F4F1EA",
    secondaryColor: "#D6B48C",
    pattern: "protocol-nodes",
    image: "/images/ethglobal-stage.jpg",
    repoUrl: "https://github.com/AvarchLLC/EIPsInsight",
    liveUrl: "https://e-i-p-s-insight.vercel.app",
    telemetryProof: {
      roleOwnership: "Product Engineering Intern // Avarch LLC",
      systemArchitecture: "Next.js + TypeScript + PostgreSQL + Governance APIs",
      measuredImpact: "ETH ESP Grant Backed // Live Protocol EIP Analytics",
    },
    metrics: [
      { label: "GRANT", value: "ETH ESP" },
      { label: "DATA", value: "LIVE EIPS" },
      { label: "STACK", value: "NEXT + PG" },
    ],
  },
  {
    id: "sankalpa-bda-gunjuru",
    index: "02",
    title: "Sankalpa — BDA Gunjuru",
    category: "CIVIC PLATFORM // WORK REVIEW",
    categoryGroup: "FULL-STACK",
    year: "2026",
    tagline:
      "Live civic infrastructure work review tracker for BDA Gunjuru with strict RBAC and PostgreSQL serverless APIs.",
    description:
      "Shipped a real-world civic operations platform for BDA Gunjuru committee workflows. Enables residents and committee reviewers to log, audit, and track civic infrastructure work orders with strict permission boundaries and auditable state history.",
    archFlow: [
      "Field Inspector UI",
      "RBAC Auth Guard",
      "Vercel Serverless API",
      "PostgreSQL Audit Log",
    ],
    architecture: [
      "Vercel serverless API routes backed by PostgreSQL for durable work-order records, audit trails, and status updates.",
      "Role-Based Access Control (RBAC) enforcing granular permissions across committee members, reviewers, and admins.",
      "Responsive review dashboard built for rapid field inspection on mobile and desktop browsers.",
      "Automated validation and optimized SQL queries keeping civic status lookups snappy under concurrent load.",
    ],
    stack: [
      "JavaScript",
      "PostgreSQL",
      "Vercel Serverless",
      "RBAC",
      "HTML5 / CSS3",
    ],
    accentColor: "#E4E4E7",
    secondaryColor: "#C89B6E",
    pattern: "civic-topo",
    image: "/images/sankalpa-og.png",
    repoUrl: "https://github.com/AyuShetty/sankalpa-bda-gunjuru-work-review",
    liveUrl: "https://bda-sankalpa-gunjur.ayushetty.me",
    telemetryProof: {
      roleOwnership: "Lead Engineer // Civic Workflow & RBAC",
      systemArchitecture: "JavaScript + Vercel Serverless + PostgreSQL + RBAC",
      measuredImpact: "Live Production Portal // Auditable Order History",
    },
    metrics: [
      { label: "ACCESS", value: "STRICT RBAC" },
      { label: "STORAGE", value: "POSTGRESQL" },
      { label: "STATUS", value: "LIVE PROD" },
    ],
  },
  {
    id: "oinkymd",
    index: "03",
    title: "OinkyMD",
    category: "AI STUDY ENGINE // HEALTHCARE EDTECH",
    categoryGroup: "AI / AGENTS",
    year: "2026",
    tagline:
      "Personalized 3rd-year MBBS (RGUHS CBME) AI study partner with textbook grounding, Postgres, and synced Telegram bot.",
    description:
      "Designed an adaptive medical study system tailored to the RGUHS CBME syllabus. Combines retrieval-grounded Q&A against core medical textbooks with spaced-repetition flashcards, missed-session schedule rebalancing, and a two-way synced Telegram bot.",
    archFlow: [
      "CBME Textbook Index",
      "FastAPI + Gemini RAG",
      "PostgreSQL Scheduler",
      "Web + Telegram Sync",
    ],
    architecture: [
      "FastAPI core orchestrating curriculum-indexed Gemini retrieval so clinical explanations stay anchored to standard textbooks.",
      "Dynamic study-plan scheduler in PostgreSQL that automatically recalculates daily topic loads when sessions slip.",
      "Active recall flashcard loop with mastery tracking synced seamlessly between the web workspace and Telegram bot.",
      "Structured syllabus mapper covering Pathology, Pharmacology, Microbiology, and Forensic Medicine competencies.",
    ],
    stack: [
      "Python",
      "FastAPI",
      "PostgreSQL",
      "Gemini API",
      "Telegram Bot",
    ],
    accentColor: "#C89B6E",
    secondaryColor: "#F4F1EA",
    pattern: "neural-cards",
    image: "/images/studio-coworking.jpeg",
    repoUrl: "https://github.com/AyuShetty/shefali-tutor",
    telemetryProof: {
      roleOwnership: "Solo Systems Builder // Curriculum AI Core",
      systemArchitecture: "FastAPI + Gemini Textbook RAG + PostgreSQL + Telegram",
      measuredImpact: "RGUHS CBME Syllabus // Auto-Rebalanced Recall Loop",
    },
    metrics: [
      { label: "SYLLABUS", value: "RGUHS CBME" },
      { label: "CHANNELS", value: "WEB + TG" },
      { label: "GROUNDING", value: "TEXTBOOK RAG" },
    ],
  },
  {
    id: "diecast-hotwheels-market",
    index: "04",
    title: "DieCast HotWheels Market",
    category: "FULL-STACK COMMERCE // 1:64 GARAGE",
    categoryGroup: "FULL-STACK",
    year: "2025",
    tagline:
      "Collector-grade 1:64 motorsport marketplace & garage checkout built on C#, ASP.NET Core MVC, and SQL Server.",
    description:
      "Engineered a complete 1:64 collector marketplace from relational database schema to deployed checkout. Features role-secured inventory management, multi-criteria catalog search, persistent garage cart state, transactional order processing, and RESTful endpoints.",
    archFlow: [
      "Collector Catalog UI",
      "ASP.NET Core MVC",
      "EF Core + RBAC Auth",
      "SQL Server Garage DB",
    ],
    architecture: [
      "ASP.NET Core MVC architecture separating domain models, service contracts, and Razor/API presentation layers.",
      "Entity Framework Core code-first migrations driving normalized SQL Server tables for SKUs, carts, and order line-items.",
      "Session-backed authentication and role guards protecting admin inventory mutations and checkout state transitions.",
      "Indexed search and rarity filtering tuned for low-latency catalog browsing across collector series.",
    ],
    stack: [
      "C#",
      "ASP.NET Core MVC",
      "Entity Framework Core",
      "SQL Server",
      "REST APIs",
    ],
    accentColor: "#D6B48C",
    secondaryColor: "#A1A1AA",
    pattern: "chassis-wire",
    image: "/images/monochrome-study.jpeg",
    repoUrl: "https://github.com/AyuShetty/diecast-hotwheels-market",
    liveUrl: "https://diecast-hotwheels-market.vercel.app",
    telemetryProof: {
      roleOwnership: "End-to-End Engineer // Schema, Auth & UI",
      systemArchitecture: "C# + ASP.NET Core MVC + Entity Framework + SQL Server",
      measuredImpact: "Indexed SKU Search // Transactional Garage Checkout",
    },
    metrics: [
      { label: "ENGINE", value: "ASP.NET CORE" },
      { label: "DATABASE", value: "SQL SERVER" },
      { label: "ORM", value: "EF CORE" },
    ],
  },
  {
    id: "airgesture",
    index: "05",
    title: "AirGesture",
    category: "COMPUTER VISION // TOUCHLESS HCI",
    categoryGroup: "AI / AGENTS",
    year: "2025",
    tagline:
      "Touchless real-time computer-vision classroom & screen controller using MediaPipe & Python hand tracking.",
    description:
      "Built a low-latency human-computer interaction engine enabling touchless presentation control, cursor navigation, and classroom whiteboard gestures from any standard webcam. Designed around smoothed landmark geometry to eliminate jitter under varying room lighting.",
    archFlow: [
      "Webcam Frame Capture",
      "MediaPipe 21-Keypoints",
      "Vector Gesture Classifier",
      "OS Cursor & Key Events",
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
    image: "/images/hackathon-studio.jpeg",
    repoUrl: "https://github.com/AyuShetty/AirGesture",
    telemetryProof: {
      roleOwnership: "Creator // Real-Time CV & HCI Pipeline",
      systemArchitecture: "Python + MediaPipe Hands + OpenCV + EMA Smoothing",
      measuredImpact: "30+ FPS Webcam Tracking // Zero-Hardware Control",
    },
    metrics: [
      { label: "LANDMARKS", value: "21 KEYPOINTS" },
      { label: "RUNTIME", value: "REAL-TIME CV" },
      { label: "HARDWARE", value: "WEBCAM ONLY" },
    ],
  },
  {
    id: "facial-keygen",
    index: "06",
    title: "Facial-Keygen",
    category: "BIOMETRIC CRYPTOGRAPHY // PYTHON CV",
    categoryGroup: "WEB3 / SYSTEMS",
    year: "2025",
    tagline:
      "Biometric cryptographic key generation from real-time facial geometry & Python computer vision.",
    description:
      "Engineered an experimental biometric security pipeline that derives deterministic cryptographic key material from normalized facial landmark ratios. Pairs real-time Python computer vision alignment with entropy quantization and salted key derivation.",
    archFlow: [
      "Facial Mesh Capture",
      "Geometric Ratio Vector",
      "Quantization & Salt",
      "SHA-256 / Key Output",
    ],
    architecture: [
      "Real-time facial landmark extraction computing scale- and pose-invariant inter-ocular and structural geometry ratios.",
      "Tolerance-banded feature quantization stabilizing minor camera angle variance into reproducible biometric vectors.",
      "Cryptographic hashing and key-derivation pipeline (SHA-256 / PBKDF2) converting stabilized embeddings into high-entropy keys.",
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
    secondaryColor: "#A1A1AA",
    pattern: "citation-prism",
    image: "/images/conference-hall.jpeg",
    repoUrl: "https://github.com/AyuShetty/Facial-Keygen",
    telemetryProof: {
      roleOwnership: "Sole Builder // Biometric Geometry & KDF",
      systemArchitecture: "Python + OpenCV + Landmark Normalization + KDF",
      measuredImpact: "Pose-Invariant Ratios // Deterministic Key Output",
    },
    metrics: [
      { label: "INPUT", value: "FACIAL MESH" },
      { label: "DERIVATION", value: "SALTED KDF" },
      { label: "PIPELINE", value: "PYTHON CV" },
    ],
  },
  {
    id: "agentip",
    index: "07",
    title: "AgenTip",
    category: "ONCHAIN PAYMENTS // X402 PROTOCOL",
    categoryGroup: "WEB3 / SYSTEMS",
    year: "2026",
    tagline:
      "Autonomous agentic tipping & x402 USDC micropayments on Base L2.",
    description:
      "Architected an agent-native settlement layer leveraging the HTTP 402 payment-required standard on Base. Allows autonomous AI workers and human users to negotiate, sign, and settle instant USDC micropayments for API calls, content, and digital services.",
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
    image: "/images/ethmumbai-team.jpg",
    repoUrl: "https://github.com/AyuShetty/AgenTip",
    telemetryProof: {
      roleOwnership: "Protocol Engineer // x402 Rail & Dual SDKs",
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
    id: "intertalk-local-ai",
    index: "08",
    title: "InterTalk // Local AI Infrastructure",
    category: "MULTI-AGENT INFRASTRUCTURE // MCP",
    categoryGroup: "AI / AGENTS",
    year: "2026",
    tagline:
      "Local multi-agent FastAPI + Next.js + MCP SSE coordination bus & persistent memory graph.",
    description:
      "Engineered a persistent local AI control plane and Mission Control hub enabling autonomous agents to share context, delegate quota-heavy tasks, record verified facts, and broadcast real-time execution telemetry across an interactive Next.js command dashboard.",
    archFlow: [
      "Multi-Agent Workers",
      "MCP SSE Bus (:8001)",
      "FastAPI + SQLite WAL",
      "Next.js Mission Control",
    ],
    architecture: [
      "FastAPI backend with MCP Server-Sent Events (SSE) transport and shared SQLite WAL state store for concurrent agent locks.",
      "Cross-agent quota handoff protocol routing high-volume tasks to local Hermes workers via #handoffs channels.",
      "Mission Control live memory graph tracking verified applications, engineering lessons, and chronological event streams.",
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
    image: "/images/sky-telemetry.png",
    repoUrl: "https://github.com/AyuShetty/local_ai_infrastructure",
    telemetryProof: {
      roleOwnership: "Creator // Local Control Plane & Telemetry UI",
      systemArchitecture: "FastAPI + MCP SSE (8001) + SQLite WAL + Next.js Hub",
      measuredImpact: "4+ Agents Linked // Sub-10ms Local Handoff Bus",
    },
    metrics: [
      { label: "AGENTS", value: "4+ LINKED" },
      { label: "PROTOCOL", value: "MCP / SSE" },
      { label: "RUNTIME", value: "LOCAL FIRST" },
    ],
  },
];
