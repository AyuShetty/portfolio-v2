export type ShaderThemeId = "titanium" | "obsidian" | "alabaster" | "bronze";
export type AmbientTone = "day" | "night";

export interface ShaderThemeConfig {
  id: ShaderThemeId;
  label: string;
  shortCode: string;
  subtitle: string;
  accentHex: string;
  secondaryHex: string;
  rimHex: string;
  baseHex: string;
  canvasBgHex: string;
  ambientGlow: string;
  wireframe: boolean;
  displacementScale: number;
  speed: number;
}

export function getIstAmbientTone(): AmbientTone {
  try {
    const hourStr = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      hour12: false,
    }).format(new Date());
    const hour = Number.parseInt(hourStr, 10);
    if (!Number.isNaN(hour)) {
      return hour >= 6 && hour < 19 ? "day" : "night";
    }
  } catch {
    // Fallback to night tone
  }
  return "night";
}

export const SHADER_THEMES: Record<ShaderThemeId, ShaderThemeConfig> = {
  titanium: {
    id: "titanium",
    label: "TITANIUM",
    shortCode: "TI-01",
    subtitle: "LIQUID MERCURY / BRUSHED SILVER",
    accentHex: "#E4E4E7",
    secondaryHex: "#A1A1AA",
    rimHex: "#F4F1EA",
    baseHex: "#09090B",
    canvasBgHex: "#09090B",
    ambientGlow:
      "radial-gradient(ellipse 68% 54% at 50% 42%, rgba(228, 228, 231, 0.05) 0%, transparent 72%)",
    wireframe: false,
    displacementScale: 0.26,
    speed: 0.36,
  },
  obsidian: {
    id: "obsidian",
    label: "OBSIDIAN",
    shortCode: "OB-02",
    subtitle: "VOLCANIC GLASS / COPPER RIM",
    accentHex: "#C89B6E",
    secondaryHex: "#52525B",
    rimHex: "#D6B48C",
    baseHex: "#09090B",
    canvasBgHex: "#09090B",
    ambientGlow:
      "radial-gradient(ellipse 68% 54% at 50% 42%, rgba(200, 155, 110, 0.06) 0%, transparent 72%)",
    wireframe: false,
    displacementScale: 0.3,
    speed: 0.32,
  },
  alabaster: {
    id: "alabaster",
    label: "ALABASTER",
    shortCode: "AL-03",
    subtitle: "PORCELAIN / PEARL IRIDESCENCE",
    accentHex: "#F4F1EA",
    secondaryHex: "#D6B48C",
    rimHex: "#F4F1EA",
    baseHex: "#191815",
    canvasBgHex: "#121110",
    ambientGlow:
      "radial-gradient(ellipse 72% 58% at 50% 40%, rgba(244, 241, 234, 0.09) 0%, rgba(214, 180, 140, 0.045) 48%, transparent 76%)",
    wireframe: false,
    displacementScale: 0.24,
    speed: 0.3,
  },
  bronze: {
    id: "bronze",
    label: "BRONZE",
    shortCode: "BR-04",
    subtitle: "BURNISHED COPPER / STUDIO GOLD",
    accentHex: "#D6B48C",
    secondaryHex: "#C89B6E",
    rimHex: "#F4F1EA",
    baseHex: "#120E0A",
    canvasBgHex: "#0D0B09",
    ambientGlow:
      "radial-gradient(ellipse 68% 54% at 50% 42%, rgba(214, 180, 140, 0.075) 0%, transparent 72%)",
    wireframe: false,
    displacementScale: 0.32,
    speed: 0.4,
  },
};

export const SHADER_THEME_ORDER: ShaderThemeId[] = [
  "titanium",
  "obsidian",
  "alabaster",
  "bronze",
];
