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
    category: "BROWSER AUTOMATION // CDP ENGINE",
    categoryGroup: "AI / AGENTS",
    year: "2026",
    tagline:
      "Visible Chrome DevTools Protocol engine orchestrating multi-platform SPA form execution and verified submission tracking.",
    description:
      "Built an autonomous browser-automation framework that attaches directly to live authenticated Chrome via CDP. Designed to bypass brittle DOM assumptions across Workday React Fiber synthetic props, Angular forms, and multi-drawer startup portals while maintaining strict deduplication and submission verification.",
    architecture: [
      "Direct Chrome DevTools Protocol (CDP) session attachment over port 9222 with Playwright fallback for zero-bot-detection execution.",
      "React Fiber synthetic handler invocation and native prototype value setters for Workday, Angular, and dynamic SPA inputs.",
      "Pre-flight Mission Control deduplication API check and post-submit platform tracker verification before state persistence.",
      "Multi-agent platform orchestration isolating Cutshort, LinkedIn, Naukri, Wellfound, and enterprise ATS pipelines.",
    ],
    stack: [
      "Python",
      "Playwright",
      "CDP",
      "React Fiber DOM",
      "SQLite",
      "FastAPI",
    ],
    accentColor: "#E4E4E7",
    secondaryColor: "#A1A1AA",
    pattern: "telemetry-grid",
    image: "/images/hackathon-studio.jpeg",
    repoUrl: "https://github.com/AyuShetty/job-apply-pilot",
    telemetryProof: {
      roleOwnership: "Sole Architect // CDP & Multi-Agent Engine",
      systemArchitecture: "Python + Playwright CDP (9222) + React Fiber DOM + FastAPI",
      measuredImpact: "7+ Live ATS Portals // Tracker-Verified Submissions",
    },
    metrics: [
      { label: "PLATFORMS", value: "7+ PORTALS" },
      { label: "TRANSPORT", value: "CDP NATIVE" },
      { label: "VERIFICATION", value: "TRACKER LOCKED" },
    ],
  },
  {
    id: "intertalk-local-ai",
    index: "02",
    title: "InterTalk Local AI",
    category: "MULTI-AGENT INFRASTRUCTURE // MCP",
    categoryGroup: "AI / AGENTS",
    year: "2026",
    tagline:
      "Cross-agent coordination backbone linking Antigravity, Hermes, Claude Code, and local LLMs over FastAPI, SSE, and SQLite.",
    description:
      "Engineered a persistent local AI control plane and Mission Control hub enabling autonomous agents to share context, delegate quota-heavy tasks, record verified facts, and broadcast real-time execution telemetry across an interactive Next.js command dashboard.",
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
  {
    id: "eipsinsight-v2",
    index: "03",
    title: "EIPsInsight v2.0",
    category: "WEB3 GOVERNANCE // ANALYTICS",
    categoryGroup: "WEB3 / SYSTEMS",
    year: "2025",
    tagline:
      "Ethereum protocol governance analytics engine backed by the Ethereum Ecosystem Support Program (ESP).",
    description:
      "Contributed production architecture and UI engineering to the Ethereum Improvement Proposals intelligence platform at Avarch LLC. Transforms raw protocol repository activity into real-time status analytics, editorial velocity dashboards, and structured governance reporting.",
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
    id: "oinkymd",
    index: "04",
    title: "OinkyMD",
    category: "AI STUDY ENGINE // HEALTHCARE EDTECH",
    categoryGroup: "AI / AGENTS",
    year: "2026",
    tagline:
      "Textbook-grounded 3rd-year MBBS (RGUHS CBME) adaptive study companion with auto-rescheduling and synced Telegram tutor.",
    description:
      "Designed an adaptive medical study system tailored to the RGUHS CBME syllabus. Combines retrieval-grounded Q&A against core medical textbooks with spaced-repetition flashcards, missed-session schedule rebalancing, and a two-way synced Telegram bot.",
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
    index: "05",
    title: "DieCast HotWheels Market",
    category: "FULL-STACK COMMERCE // .NET ENGINE",
    categoryGroup: "FULL-STACK",
    year: "2025",
    tagline:
      "Relational e-commerce marketplace for die-cast collectors built on C#, ASP.NET Core MVC, and SQL Server.",
    description:
      "Engineered a complete collector marketplace from database schema to deployed checkout. Features role-secured inventory management, multi-criteria catalog search, persistent cart state, transactional order processing, and RESTful service endpoints.",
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
      measuredImpact: "Indexed SKU Search // Transactional RBAC Checkout",
    },
    metrics: [
      { label: "ENGINE", value: "ASP.NET CORE" },
      { label: "DATABASE", value: "SQL SERVER" },
      { label: "ORM", value: "EF CORE" },
    ],
  },
  {
    id: "sankalpa-bda-gunjuru",
    index: "06",
    title: "Sankalpa BDA Gunjuru",
    category: "CIVIC PLATFORM // RBAC",
    categoryGroup: "FULL-STACK",
    year: "2026",
    tagline:
      "Production civic work-review and committee portal with role-based access control and PostgreSQL serverless APIs.",
    description:
      "Shipped a real-world community operations platform for BDA Gunjuru committee workflows. Enables residents and committee reviewers to log, audit, and track civic infrastructure work orders with strict permission boundaries and auditable state history.",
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
    id: "virallens-rag",
    index: "07",
    title: "ViralLens RAG",
    category: "CITATION-FIRST RAG // DOCUMENT AI",
    categoryGroup: "AI / AGENTS",
    year: "2026",
    tagline:
      "Multi-tenant citation-first document Q&A engine with table-preserving PDF ingestion and zero-config TF-IDF fallback.",
    description:
      "Built a deterministic, tenant-isolated retrieval platform where every generated answer links directly to exact document pages and preserved table cells. Engineered to work seamlessly even offline or without external embedding APIs via a local TF-IDF ranking engine.",
    architecture: [
      "Table-preserving PDF ingestion pipeline extracting structured rows and multi-column layouts without losing cell context.",
      "Document versioning and tenant-scoped SQLite indices preventing cross-workspace leakage across revisions.",
      "Hybrid retrieval layer combining vector similarity with a zero-config local TF-IDF fallback for deterministic uptime.",
      "Next.js + Express workspace rendering inline verifiable citations and side-by-side source span highlights.",
    ],
    stack: [
      "TypeScript",
      "Next.js",
      "Express",
      "SQLite",
      "TF-IDF",
      "PDF Ingestion",
    ],
    accentColor: "#F4F1EA",
    secondaryColor: "#A1A1AA",
    pattern: "citation-prism",
    image: "/images/conference-hall.jpeg",
    repoUrl: "https://github.com/AyuShetty/virallens-rag",
    telemetryProof: {
      roleOwnership: "Systems Architect // Ingestion & Retrieval Core",
      systemArchitecture: "TypeScript + Next.js + Express + SQLite + TF-IDF",
      measuredImpact: "Zero-Config Offline Fallback // Exact Span Citations",
    },
    metrics: [
      { label: "ISOLATION", value: "MULTI-TENANT" },
      { label: "FALLBACK", value: "LOCAL TF-IDF" },
      { label: "PARSING", value: "TABLE-AWARE" },
    ],
  },
  {
    id: "agentip",
    index: "08",
    title: "AgenTip",
    category: "ONCHAIN PAYMENTS // X402 PROTOCOL",
    categoryGroup: "WEB3 / SYSTEMS",
    year: "2026",
    tagline:
      "x402 micropayment rail on Base L2 where humans tip, AI agents pay programmatically, and creators settle USDC.",
    description:
      "Architected an agent-native settlement layer leveraging the HTTP 402 payment-required standard on Base. Allows autonomous AI workers and human users to negotiate, sign, and settle instant USDC micropayments for API calls, content, and digital services.",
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
];
