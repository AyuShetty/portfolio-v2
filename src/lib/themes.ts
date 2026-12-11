export type ShaderThemeId = "titanium" | "obsidian" | "alabaster" | "bronze";

export interface ShaderThemeConfig {
  id: ShaderThemeId;
  label: string;
  shortCode: string;
  subtitle: string;
  accentHex: string;
  secondaryHex: string;
  rimHex: string;
  baseHex: string;
  wireframe: boolean;
  displacementScale: number;
  speed: number;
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
