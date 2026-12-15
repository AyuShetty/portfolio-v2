export interface ProjectTheme {
  id: string;
  motifLabel: string;
  bg: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  accent: string;
  secondary: string;
  text: string;
  muted: string;
  ambientGradient: string;
  gridPattern: string;
  gridSize: string;
}

const DEFAULT_THEME: ProjectTheme = {
  id: "default",
  motifLabel: "ATELIER://ARTIFACT",
  bg: "#09090B",
  surface: "#111114",
  surfaceAlt: "#0D0D11",
  border: "rgba(255, 255, 255, 0.1)",
  accent: "#C89B6E",
  secondary: "#D6B48C",
  text: "#F4F1EA",
  muted: "#A1A1AA",
  ambientGradient:
    "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(200, 155, 110, 0.12), transparent 70%)",
  gridPattern:
    "linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)",
  gridSize: "56px 56px",
};

export const PROJECT_THEMES: Record<string, ProjectTheme> = {
  "job-apply-pilot": {
    id: "job-apply-pilot",
    motifLabel: "CDP://AUTOPILOT-ENGINE",
    bg: "#050B08",
    surface: "#0B1611",
    surfaceAlt: "#08100C",
    border: "rgba(52, 211, 153, 0.22)",
    accent: "#34D399",
    secondary: "#A7F3D0",
    text: "#ECFDF5",
    muted: "#9CA3AF",
    ambientGradient:
      "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(52, 211, 153, 0.14), transparent 70%)",
    gridPattern:
      "linear-gradient(to right, rgba(52,211,153,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(52,211,153,0.05) 1px, transparent 1px)",
    gridSize: "44px 44px",
  },
  "facial-keygen": {
    id: "facial-keygen",
    motifLabel: "KDF://2YR-BIOMETRIC-CRYPTO",
    bg: "#040914",
    surface: "#0A1428",
    surfaceAlt: "#070E1D",
    border: "rgba(56, 189, 248, 0.26)",
    accent: "#38BDF8",
    secondary: "#BAE6FD",
    text: "#F0F9FF",
    muted: "#94A3B8",
    ambientGradient:
      "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(56, 189, 248, 0.16), transparent 70%)",
    gridPattern:
      "radial-gradient(rgba(56, 189, 248, 0.16) 1px, transparent 1px)",
    gridSize: "28px 28px",
  },
  "avarch-tenure": {
    id: "avarch-tenure",
    motifLabel: "ETH://AVARCH-3YR-CHRONICLE",
    bg: "#090614",
    surface: "#120D24",
    surfaceAlt: "#0D091B",
    border: "rgba(167, 139, 250, 0.24)",
    accent: "#A78BFA",
    secondary: "#DDD6FE",
    text: "#F5F3FF",
    muted: "#A1A1AA",
    ambientGradient:
      "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(167, 139, 250, 0.16), transparent 70%)",
    gridPattern:
      "linear-gradient(to right, rgba(167,139,250,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(167,139,250,0.05) 1px, transparent 1px)",
    gridSize: "64px 64px",
  },
  airgesture: {
    id: "airgesture",
    motifLabel: "CV://21-KEYPOINT-HCI",
    bg: "#070B05",
    surface: "#10180B",
    surfaceAlt: "#0B1108",
    border: "rgba(163, 230, 53, 0.24)",
    accent: "#A3E635",
    secondary: "#D9F99D",
    text: "#F7FEE7",
    muted: "#9CA3AF",
    ambientGradient:
      "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(163, 230, 53, 0.13), transparent 70%)",
    gridPattern:
      "radial-gradient(rgba(163, 230, 53, 0.14) 1px, transparent 1px)",
    gridSize: "32px 32px",
  },
  "local-ai-infrastructure": {
    id: "local-ai-infrastructure",
    motifLabel: "MCP://SSE-8001-ORCHESTRATOR",
    bg: "#0C0905",
    surface: "#171109",
    surfaceAlt: "#110C06",
    border: "rgba(245, 158, 11, 0.25)",
    accent: "#F59E0B",
    secondary: "#FDE68A",
    text: "#FFFBEB",
    muted: "#A8A29E",
    ambientGradient:
      "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(245, 158, 11, 0.15), transparent 70%)",
    gridPattern:
      "linear-gradient(to right, rgba(245,158,11,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(245,158,11,0.05) 1px, transparent 1px)",
    gridSize: "48px 48px",
  },
  agentip: {
    id: "agentip",
    motifLabel: "X402://BASE-L2-SETTLEMENT",
    bg: "#040917",
    surface: "#0A1530",
    surfaceAlt: "#071024",
    border: "rgba(59, 130, 246, 0.28)",
    accent: "#3B82F6",
    secondary: "#93C5FD",
    text: "#EFF6FF",
    muted: "#94A3B8",
    ambientGradient:
      "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(59, 130, 246, 0.18), transparent 70%)",
    gridPattern:
      "linear-gradient(to right, rgba(59,130,246,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(59,130,246,0.06) 1px, transparent 1px)",
    gridSize: "52px 52px",
  },
  "customised-tutors": {
    id: "customised-tutors",
    motifLabel: "RAG://ADAPTIVE-STUDY-ENGINE",
    bg: "#120A0D",
    surface: "#1C1014",
    surfaceAlt: "#150C10",
    border: "rgba(251, 113, 133, 0.25)",
    accent: "#FB7185",
    secondary: "#FECDD3",
    text: "#FFF1F2",
    muted: "#A1A1AA",
    ambientGradient:
      "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(251, 113, 133, 0.15), transparent 70%)",
    gridPattern:
      "radial-gradient(rgba(251, 113, 133, 0.14) 1px, transparent 1px)",
    gridSize: "34px 34px",
  },
  "diecast-hotwheels-market": {
    id: "diecast-hotwheels-market",
    motifLabel: "SQL://1:64-MOTORSPORT-GARAGE",
    bg: "#120607",
    surface: "#1D0B0D",
    surfaceAlt: "#15080A",
    border: "rgba(239, 68, 68, 0.26)",
    accent: "#EF4444",
    secondary: "#FCA5A5",
    text: "#FEF2F2",
    muted: "#A1A1AA",
    ambientGradient:
      "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(239, 68, 68, 0.16), transparent 70%)",
    gridPattern:
      "repeating-linear-gradient(45deg, rgba(239,68,68,0.03) 0px, rgba(239,68,68,0.03) 1px, transparent 1px, transparent 28px)",
    gridSize: "auto",
  },
  cityos: {
    id: "cityos",
    motifLabel: "OPS://CITY-INFRA-TRIAGE",
    bg: "#050E10",
    surface: "#0B1B1E",
    surfaceAlt: "#071417",
    border: "rgba(45, 212, 191, 0.25)",
    accent: "#2DD4BF",
    secondary: "#99F6E4",
    text: "#F0FDFA",
    muted: "#94A3B8",
    ambientGradient:
      "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(45, 212, 191, 0.15), transparent 70%)",
    gridPattern:
      "linear-gradient(to right, rgba(45,212,191,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(45,212,191,0.05) 1px, transparent 1px)",
    gridSize: "40px 40px",
  },
  tracegrid: {
    id: "tracegrid",
    motifLabel: "INTEL://OSINT-CYBER-GRAPH",
    bg: "#0B0509",
    surface: "#170A12",
    surfaceAlt: "#11070D",
    border: "rgba(244, 63, 94, 0.28)",
    accent: "#F43F5E",
    secondary: "#FDA4AF",
    text: "#FFF1F2",
    muted: "#94A3B8",
    ambientGradient:
      "radial-gradient(ellipse 80% 50% at 50% 0%, rgba(244, 63, 94, 0.16), transparent 70%)",
    gridPattern:
      "radial-gradient(rgba(244, 63, 94, 0.16) 1px, transparent 1px)",
    gridSize: "26px 26px",
  },
};

export function getProjectTheme(id: string): ProjectTheme {
  return PROJECT_THEMES[id] ?? DEFAULT_THEME;
}
