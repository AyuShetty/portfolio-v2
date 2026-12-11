export type ShaderThemeId = "chrome" | "acid" | "wireframe" | "solar";

export interface ShaderThemeConfig {
  id: ShaderThemeId;
  label: string;
  shortCode: string;
  accentHex: string;
  secondaryHex: string;
  rimHex: string;
  baseHex: string;
  wireframe: boolean;
  displacementScale: number;
  speed: number;
}

export const SHADER_THEMES: Record<ShaderThemeId, ShaderThemeConfig> = {
  chrome: {
    id: "chrome",
    label: "LIQUID CHROME",
    shortCode: "CHR-01",
    accentHex: "#CCFF00",
    secondaryHex: "#94A3B8",
    rimHex: "#E2E8F0",
    baseHex: "#0B0D12",
    wireframe: false,
    displacementScale: 0.28,
    speed: 0.42,
  },
  acid: {
    id: "acid",
    label: "ACID TELEMETRY",
    shortCode: "ACD-02",
    accentHex: "#CCFF00",
    secondaryHex: "#00FFA3",
    rimHex: "#CCFF00",
    baseHex: "#061108",
    wireframe: false,
    displacementScale: 0.34,
    speed: 0.56,
  },
  wireframe: {
    id: "wireframe",
    label: "CYBER WIREFRAME",
    shortCode: "WIR-03",
    accentHex: "#00F0FF",
    secondaryHex: "#CCFF00",
    rimHex: "#00F0FF",
    baseHex: "#040A10",
    wireframe: true,
    displacementScale: 0.32,
    speed: 0.48,
  },
  solar: {
    id: "solar",
    label: "SOLAR FLARE",
    shortCode: "SLR-04",
    accentHex: "#FF4D00",
    secondaryHex: "#FFB800",
    rimHex: "#FF6B00",
    baseHex: "#140703",
    wireframe: false,
    displacementScale: 0.38,
    speed: 0.62,
  },
};

export const SHADER_THEME_ORDER: ShaderThemeId[] = [
  "chrome",
  "acid",
  "wireframe",
  "solar",
];
