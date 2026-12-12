"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
} from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Gauge,
  MapPin,
  Move,
  Pause,
  Play,
  RefreshCw,
  Sparkles,
  X,
} from "lucide-react";
import { audioEngine } from "@/lib/audio";

type FrameKind = "portrait" | "landscape" | "tall" | "polaroid";
type CardTone = "obsidian" | "copper" | "ivory";

interface BaseVortexItem {
  id: string;
  index: string;
  title: string;
  serifAccent: string;
  category: string;
  location: string;
  year: string;
  frame: FrameKind;
}

export interface PhotoVortexItem extends BaseVortexItem {
  kind: "photo";
  image: string;
  objectPosition?: string;
  medium: string;
  caption: string;
}

export interface AchievementVortexItem extends BaseVortexItem {
  kind: "achievement";
  subtitle: string;
  tone: CardTone;
  eyebrow: string;
  story: string;
  highlights: string[];
  tags: string[];
}

export type VortexItem = PhotoVortexItem | AchievementVortexItem;

const VORTEX_ITEMS: VortexItem[] = [
  {
    id: "ayush-atelier-portrait",
    index: "01",
    kind: "photo",
    frame: "portrait",
    title: "Ayush Shetty",
    serifAccent: "Portrait",
    category: "STUDIO FRAME",
    location: "Bengaluru, India",
    year: "2026",
    medium: "Portrait Study",
    caption:
      "Quiet focus in Bengaluru between late-night creative projects, photography walks, and community gatherings.",
    image: "/images/ayush-portrait.jpeg",
    objectPosition: "50% 20%",
  },
  {
    id: "ethglobal-main-stage",
    index: "02",
    kind: "photo",
    frame: "landscape",
    title: "ETHGlobal",
    serifAccent: "Main Stage",
    category: "GLOBAL STAGE",
    location: "Global Stage",
    year: "2025",
    medium: "Live Community Showcase",
    caption:
      "Sharing ideas on stage with builders, researchers, and curious minds from around the world.",
    image: "/images/ethglobal-stage.jpg",
    objectPosition: "50% 35%",
  },
  {
    id: "card-cope-nmamit",
    index: "03",
    kind: "achievement",
    frame: "portrait",
    tone: "copper",
    eyebrow: "LEADERSHIP · MENTAL WELLNESS",
    title: "COPE",
    serifAccent: "NMAMIT",
    subtitle: "President & VP · 25+ Member Mental Health Org",
    category: "STUDENT LEADERSHIP",
    location: "Nitte, Karnataka",
    year: "2024–2025",
    story:
      "Served as President and Vice-President of a 25+ member student mental health organization dedicated to breaking stigma, hosting open circles, and building empathetic peer spaces across campus.",
    highlights: [
      "Directed campus-wide wellness drives, creative awareness campaigns, and safe listening circles",
      "Mentored a 25+ volunteer team across outreach, storytelling, and community care",
      "Created an approachable culture where students felt heard without judgment",
    ],
    tags: ["25+ Member Team", "Mental Health", "Safe Spaces", "Campus Care"],
  },
  {
    id: "ethmumbai-crew",
    index: "04",
    kind: "photo",
    frame: "landscape",
    title: "ETHMumbai",
    serifAccent: "Crew",
    category: "MUMBAI",
    location: "Mumbai, India",
    year: "2026",
    medium: "Community & Friends",
    caption:
      "High-energy days in Mumbai with friends, shared meals, and unforgettable moments on and off the stage.",
    image: "/images/ethmumbai-team.jpg",
    objectPosition: "50% 30%",
  },
  {
    id: "devcon-india-dispatch",
    index: "05",
    kind: "photo",
    frame: "polaroid",
    title: "Devcon",
    serifAccent: "India",
    category: "DISPATCH",
    location: "India",
    year: "2025",
    medium: "Research & Editorial",
    caption:
      "Documenting conversations, workshops, and community energy alongside global contributors.",
    image: "/images/devcon-india.jpeg",
    objectPosition: "50% 30%",
  },
  {
    id: "card-diya-ghar",
    index: "06",
    kind: "achievement",
    frame: "polaroid",
    tone: "ivory",
    eyebrow: "GRASSROOTS MENTORSHIP",
    title: "Diya",
    serifAccent: "Ghar",
    subtitle: "Community & Education Mentor",
    category: "COMMUNITY CARE",
    location: "Bengaluru, India",
    year: "2024",
    story:
      "Spent hands-on time mentoring young learners at Diya Ghar, organizing creative classroom sessions, storytelling circles, and playful learning activities for underserved children.",
    highlights: [
      "Guided children through interactive reading, storytelling, and joyful classroom games",
      "Supported local educators with everyday classroom energy and care",
      "Learned firsthand that patience and presence matter far more than grand gestures",
    ],
    tags: ["Child Mentorship", "Storytelling", "Education Access", "Presence"],
  },
  {
    id: "golden-hour-study",
    index: "07",
    kind: "photo",
    frame: "portrait",
    title: "Copper",
    serifAccent: "Light Study",
    category: "PORTRAIT",
    location: "Bengaluru, India",
    year: "2026",
    medium: "Golden Hour Frame",
    caption:
      "Warm late-afternoon light balanced against quiet shadow tones, chasing honest mood and texture.",
    image: "/images/golden-portrait.jpeg",
    objectPosition: "50% 20%",
  },
  {
    id: "hackathon-studio-sprint",
    index: "08",
    kind: "photo",
    frame: "landscape",
    title: "Sprint",
    serifAccent: "Room",
    category: "COLLABORATION",
    location: "Bengaluru, India",
    year: "2026",
    medium: "Late-Night Energy",
    caption:
      "Crowded tables, fast ideas, and friends turning rough sketches into tangible stories before sunrise.",
    image: "/images/hackathon-studio.jpeg",
    objectPosition: "50% 35%",
  },
  {
    id: "ethglobal-avarch-booth",
    index: "09",
    kind: "photo",
    frame: "tall",
    title: "ETHGlobal",
    serifAccent: "Pavilion",
    category: "SHOWCASE",
    location: "Global Stage",
    year: "2025",
    medium: "Community Conversations",
    caption:
      "Connecting with fellow contributors, designers, and curious visitors at the pavilion floor.",
    image: "/images/ethglobal-booth.jpg",
    objectPosition: "50% 35%",
  },
  {
    id: "card-shiphouse-bali",
    index: "10",
    kind: "achievement",
    frame: "landscape",
    tone: "obsidian",
    eyebrow: "INTERNATIONAL HOSPITALITY",
    title: "Shiphouse",
    serifAccent: "Bali",
    subtitle: "Global Events & Web3 Culture",
    category: "GLOBAL CULTURE",
    location: "Bali, Indonesia",
    year: "2025",
    story:
      "Supported international event operations, hospitality, and community culture at Shiphouse Bali, bringing creators, founders, and storytellers together in an unforgettable island setting.",
    highlights: [
      "Coordinated cross-border hospitality, community programming, and gathering flow",
      "Turned crowded rooms of strangers into lasting collaborators and friends",
      "Thrived at the intersection of culture, travel, and high-energy events",
    ],
    tags: ["Shiphouse Bali", "Hospitality", "Global Community", "Culture"],
  },
  {
    id: "ethmumbai-duo-frame",
    index: "11",
    kind: "photo",
    frame: "portrait",
    title: "Mumbai",
    serifAccent: "Aftermath",
    category: "ETHMUMBAI",
    location: "Mumbai, India",
    year: "2026",
    medium: "Post-Event Snapshot",
    caption:
      "Exhausted smiles right after wrapping demos and trading stories in Mumbai.",
    image: "/images/ethmumbai-duo.jpg",
    objectPosition: "50% 22%",
  },
  {
    id: "diya-ghar-mentorship",
    index: "12",
    kind: "photo",
    frame: "portrait",
    title: "Diya Ghar",
    serifAccent: "Classroom",
    category: "MENTORSHIP",
    location: "Bengaluru, India",
    year: "2024",
    medium: "Community Moment",
    caption:
      "Shared laughter, curiosity, and quiet moments of connection with kids at Diya Ghar.",
    image: "/images/diya-ghar.jpeg",
    objectPosition: "50% 25%",
  },
  {
    id: "card-campus-clubs",
    index: "13",
    kind: "achievement",
    frame: "landscape",
    tone: "copper",
    eyebrow: "CREATIVE DIRECTION",
    title: "10+ Campus",
    serifAccent: "Clubs",
    subtitle: "GDG, CSI, Club Rachana & Vista Leadership",
    category: "CAMPUS CULTURE",
    location: "NMAMIT, Nitte",
    year: "2022–2025",
    story:
      "Led visual storytelling, branding, and student community energy across 10+ clubs including GDG, CSI, Club Rachana, and Vista, turning campus gatherings into lively shared experiences.",
    highlights: [
      "Directed stage visuals, photography coverage, and creative identity across student festivals",
      "Connected design, media, and student leadership circles across the university",
      "Built welcoming teams where freshmen and seniors created side by side",
    ],
    tags: ["GDG", "CSI", "Club Rachana", "Vista", "Creative Direction"],
  },
  {
    id: "campus-nmamit-portrait",
    index: "14",
    kind: "photo",
    frame: "tall",
    title: "NMAMIT",
    serifAccent: "Campus Frame",
    category: "COASTAL ROOTS",
    location: "Nitte, Karnataka",
    year: "2025",
    medium: "Campus Archive",
    caption:
      "Coastal Karnataka mornings, student club rooms, and creative direction across campus.",
    image: "/images/campus-portrait.jpeg",
    objectPosition: "50% 18%",
  },
  {
    id: "monochrome-portrait-study",
    index: "15",
    kind: "photo",
    frame: "polaroid",
    title: "Monochrome",
    serifAccent: "Study",
    category: "STILLNESS",
    location: "Studio Archive",
    year: "2025",
    medium: "35mm Contrast",
    caption:
      "Stripped back to light, grain, and stillness. Quiet moments between noisy weeks.",
    image: "/images/monochrome-study.jpeg",
    objectPosition: "50% 20%",
  },
  {
    id: "conference-hall-keynote",
    index: "16",
    kind: "photo",
    frame: "landscape",
    title: "Main",
    serifAccent: "Auditorium",
    category: "SUMMIT HALL",
    location: "India",
    year: "2025",
    medium: "Keynote Atmosphere",
    caption:
      "Inside packed conference halls listening to founders, artists, and researchers exchange big ideas.",
    image: "/images/conference-hall.jpeg",
    objectPosition: "50% 40%",
  },
  {
    id: "card-250-articles",
    index: "17",
    kind: "achievement",
    frame: "tall",
    tone: "ivory",
    eyebrow: "WRITING & VOICE",
    title: "250+",
    serifAccent: "Articles",
    subtitle: "Published Writing & Storytelling",
    category: "EDITORIAL ARCHIVE",
    location: "Published Worldwide",
    year: "2023–2026",
    story:
      "Authored and published over 250 essays, dispatches, and explainers, turning dense topics into clear, engaging stories that readers across global communities could actually enjoy.",
    highlights: [
      "Crafted 250+ long-form pieces spanning culture, governance, and emerging ecosystems",
      "Focused on clarity, human pacing, and storytelling without unnecessary noise",
      "Built a daily writing habit rooted in curiosity and careful observation",
    ],
    tags: ["250+ Essays", "Storytelling", "Editorial Craft", "Publishing"],
  },
  {
    id: "tech-summit-trio",
    index: "18",
    kind: "photo",
    frame: "landscape",
    title: "Summit",
    serifAccent: "Trio",
    category: "FRIENDSHIPS",
    location: "Bengaluru, India",
    year: "2026",
    medium: "Hallway Conversations",
    caption:
      "Catching up with friends between summit talks, comparing notes over coffee and laughter.",
    image: "/images/tech-summit-trio.jpeg",
    objectPosition: "50% 25%",
  },
  {
    id: "studio-coworking-desk",
    index: "19",
    kind: "photo",
    frame: "tall",
    title: "Quiet",
    serifAccent: "Co-Working",
    category: "DAILY RHYTHM",
    location: "Bengaluru, India",
    year: "2026",
    medium: "Evening Desk",
    caption:
      "Headphones on, warm lamp glowing, finding unhurried flow deep into the evening.",
    image: "/images/studio-coworking.jpeg",
    objectPosition: "50% 35%",
  },
  {
    id: "card-diecast",
    index: "20",
    kind: "achievement",
    frame: "polaroid",
    tone: "obsidian",
    eyebrow: "COLLECTING & VELOCITY",
    title: "DieCast",
    serifAccent: "1:64",
    subtitle: "HotWheels & Motorsport Collector",
    category: "PERSONAL OBSESSION",
    location: "The Shelf Archive",
    year: "Ongoing",
    story:
      "A lifelong love for speed, racing liveries, and miniature craftsmanship. Curating a personal garage of 1:64 HotWheels castings and following Sunday Formula motorsport for the strategy and drama.",
    highlights: [
      "1:64 scale HotWheels shelf spanning classic GT silhouettes, JDM icons, and endurance racers",
      "Weekend motorsport rituals following pit-wall strategy and timeless car design",
      "Fascinated by how crisp mechanical lines capture motion even while standing still",
    ],
    tags: ["1:64 HotWheels", "Motorsport", "Liveries", "Collector"],
  },
  {
    id: "blockchain-club-nitte",
    index: "21",
    kind: "photo",
    frame: "landscape",
    title: "Campus",
    serifAccent: "Collective",
    category: "INAUGURATION",
    location: "NMAMIT Nitte",
    year: "2025",
    medium: "Student Community",
    caption:
      "Packing out seminar halls on campus for workshops, talks, and lively student meetups.",
    image: "/images/blockchain-club.jpeg",
    objectPosition: "50% 35%",
  },
  {
    id: "builder-cohort-nitte",
    index: "22",
    kind: "photo",
    frame: "portrait",
    title: "Student",
    serifAccent: "Cohort",
    category: "CAMPUS LEADERS",
    location: "NMAMIT Nitte",
    year: "2025",
    medium: "Organizers & Peers",
    caption:
      "Standing with the fellow student organizers and friends who made every campus event come alive.",
    image: "/images/builder-cohort.jpeg",
    objectPosition: "50% 20%",
  },
  {
    id: "card-music-vinyls",
    index: "23",
    kind: "achievement",
    frame: "portrait",
    tone: "copper",
    eyebrow: "ACOUSTICS & NIGHT FLOW",
    title: "Music &",
    serifAccent: "Vinyls",
    subtitle: "Analog Synths & Late-Night Flow",
    category: "SOUND & MOOD",
    location: "After Midnight",
    year: "33 RPM",
    story:
      "Sound shapes how a room feels. Drawn to analog synth warmth, vinyl sleeve typography, unhurried basslines, and late-night playlists that keep midnight hours feeling effortless.",
    highlights: [
      "Curating midnight playlists across ambient synth, indie soul, and acoustic sets",
      "Appreciation for tactile rotary knobs, warm analog tones, and album art",
      "Using music as an anchor for quiet reflection and unhurried focus",
    ],
    tags: ["Analog Synths", "33 RPM", "Midnight Flow", "Soundscapes"],
  },
  {
    id: "bengaluru-after-hours",
    index: "24",
    kind: "photo",
    frame: "polaroid",
    title: "Bengaluru",
    serifAccent: "After Hours",
    category: "CITY NIGHTS",
    location: "12.97° N · 77.59° E",
    year: "2026",
    medium: "Night Walk",
    caption:
      "Late evening walks under Bengaluru trees and streetlamps after long conversations.",
    image: "/images/bengaluru-night.jpeg",
    objectPosition: "50% 40%",
  },
  {
    id: "eth-neon-night-sprint",
    index: "25",
    kind: "photo",
    frame: "landscape",
    title: "Midnight",
    serifAccent: "Neon Floor",
    category: "NIGHT ENERGY",
    location: "Event Floor",
    year: "2025",
    medium: "After-Hours Frame",
    caption:
      "Neon lights, crowded rooms, and that unmistakable electric hum when everyone stays up past 2 AM.",
    image: "/images/eth-neon-night.jpeg",
    objectPosition: "50% 35%",
  },
  {
    id: "engineering-trio-frame",
    index: "26",
    kind: "photo",
    frame: "landscape",
    title: "Bengaluru",
    serifAccent: "Trio",
    category: "PEERS",
    location: "Bengaluru, India",
    year: "2026",
    medium: "Shared Moments",
    caption:
      "Good company, honest feedback, and late dinners with friends across the city.",
    image: "/images/engineering-trio.jpeg",
    objectPosition: "50% 22%",
  },
  {
    id: "card-visual-craft",
    index: "27",
    kind: "achievement",
    frame: "tall",
    tone: "obsidian",
    eyebrow: "LIGHT & COMPOSITION",
    title: "Visual",
    serifAccent: "Craft",
    subtitle: "Photography, Shaders & Aesthetics",
    category: "VISUAL EYE",
    location: "Nikon & Canvas",
    year: "Ongoing",
    story:
      "Chasing honest expressions, dramatic shadows, and tactile aesthetics. Whether framing candid portraits on Nikon glass or sculpting shimmering light on screen, composition comes first.",
    highlights: [
      "Portrait, street, and event photography capturing unscripted human moments",
      "Obsessed with film grain, editorial pacing, shaders, and quiet color restraint",
      "Finding beauty in coastal skies, streetlamps, and clean visual rhythm",
    ],
    tags: ["Photography", "Shaders", "Aesthetics", "Composition"],
  },
  {
    id: "pizza-connections-meetup",
    index: "28",
    kind: "photo",
    frame: "polaroid",
    title: "Pizza",
    serifAccent: "Connections",
    category: "COMMUNITY",
    location: "Mumbai & Bengaluru",
    year: "2025",
    medium: "Community Table",
    caption:
      "Late-evening pizza boxes, long tables, and stories shared across cities.",
    image: "/images/pizza-connections.jpeg",
    objectPosition: "50% 40%",
  },
  {
    id: "team-meetup-snapshot",
    index: "29",
    kind: "photo",
    frame: "landscape",
    title: "Circle",
    serifAccent: "Meetup",
    category: "GATHERINGS",
    location: "India",
    year: "2025",
    medium: "Community Frame",
    caption:
      "Bringing together creative minds, organizers, and friends for unscripted conversations.",
    image: "/images/team-meetup.jpeg",
    objectPosition: "50% 35%",
  },
  {
    id: "card-bengaluru",
    index: "30",
    kind: "achievement",
    frame: "landscape",
    tone: "ivory",
    eyebrow: "12.9716° N · 77.5946° E",
    title: "Bengaluru",
    serifAccent: "Nights",
    subtitle: "12.97°N · Late-Night Builder Energy",
    category: "CITY PULSE",
    location: "Bengaluru, India",
    year: "Now",
    story:
      "Moving between coastal Karnataka roots in Karkala and Udupi and the restless pulse of Bengaluru. Late-night filter coffee, rain-soaked streets, and rooms brimming with ambition.",
    highlights: [
      "Grounded by coastal roots while thriving inside fast-moving city circles",
      "Late-night conversations over filter coffee, street food, and rooftop views",
      "A city where spontaneous meetups turn into lifelong friendships",
    ],
    tags: ["12.97°N", "Filter Coffee", "Night Pulse", "Karnataka"],
  },
  {
    id: "tech-collective-gathering",
    index: "31",
    kind: "photo",
    frame: "landscape",
    title: "Guild",
    serifAccent: "Gathering",
    category: "COMMUNITY",
    location: "Bengaluru, India",
    year: "2025",
    medium: "Group Frame",
    caption:
      "Crowded rooms filled with familiar faces, shared curiosity, and warm energy.",
    image: "/images/tech-collective.jpeg",
    objectPosition: "50% 35%",
  },
  {
    id: "sky-telemetry-horizon",
    index: "32",
    kind: "photo",
    frame: "tall",
    title: "Coastal",
    serifAccent: "Horizons",
    category: "STARGAZING",
    location: "Karkala & Udupi",
    year: "2025",
    medium: "Sky Study",
    caption:
      "Looking up at open twilight skies, chasing quiet horizons away from city glare.",
    image: "/images/sky-telemetry.png",
    objectPosition: "50% 50%",
  },
  {
    id: "card-staying-grounded",
    index: "33",
    kind: "achievement",
    frame: "polaroid",
    tone: "copper",
    eyebrow: "ANCHORS & VALUES",
    title: "Staying",
    serifAccent: "Grounded",
    subtitle: "People, Empathy & Curiosity",
    category: "HUMAN CORE",
    location: "Home & Beyond",
    year: "Always",
    story:
      "Amid fast cities and noisy calendars, the real anchor stays simple: family warmth, temple visits back home, honest friendships, and remembering to slow down and truly listen.",
    highlights: [
      "Rooted in family care, coastal traditions, and everyday gratitude",
      "Protecting quiet mornings, good food, and unhurried time with people who matter",
      "Leading with empathy and genuine curiosity in every room",
    ],
    tags: ["Family", "Empathy", "Curiosity", "Mindfulness"],
  },
  {
    id: "miniature-planet-world",
    index: "34",
    kind: "photo",
    frame: "landscape",
    title: "Miniature",
    serifAccent: "World",
    category: "DAYDREAM",
    location: "Inner Orbit",
    year: "2026",
    medium: "World Study",
    caption:
      "A tiny imagined planet holding synths, telescopes, winding roads, and quiet meadows under one sky.",
    image: "/images/about-planet-poster.webp",
    objectPosition: "50% 50%",
  },
];

const TOTAL_ITEMS = VORTEX_ITEMS.length; // 34
const SPIRAL_TURNS = 2.85;
const PERSPECTIVE_PX = 1420;

interface VortexGeometry {
  baseRX: number;
  baseRZ: number;
  loopHeight: number;
  stageW: number;
  stageH: number;
  frames: Record<FrameKind, { w: number; h: number }>;
}

const DEFAULT_GEOMETRY: VortexGeometry = {
  baseRX: 270,
  baseRZ: 220,
  loopHeight: 2300,
  stageW: 1280,
  stageH: 820,
  frames: {
    portrait: { w: 168, h: 224 },
    landscape: { w: 228, h: 156 },
    tall: { w: 152, h: 242 },
    polaroid: { w: 166, h: 198 },
  },
};

// Deterministic pseudo-random helper [0, 1) for organic crowded scattering
function hash01(seed: number): number {
  const raw = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return raw - Math.floor(raw);
}

interface ItemOrganicProfile {
  ring: 0 | 1 | 2;
  ringScaleX: number;
  ringScaleZ: number;
  ringPhaseShift: number;
  thetaJitter: number;
  tJitter: number;
  tiltZ: number;
  bobPhase: number;
}

const RING_RADII_X = [0.64, 1.0, 1.36] as const;
const RING_RADII_Z = [0.62, 1.0, 1.32] as const;

const ORGANIC_PROFILES: ItemOrganicProfile[] = VORTEX_ITEMS.map((_, idx) => {
  const ring = (idx % 3) as 0 | 1 | 2;
  const rxMult = RING_RADII_X[ring] * (0.9 + hash01(idx * 3 + 1) * 0.22);
  const rzMult = RING_RADII_Z[ring] * (0.9 + hash01(idx * 3 + 2) * 0.22);
  const ringPhaseShift = ring * ((Math.PI * 2) / 3) + (ring === 1 ? 0.42 : 0);
  const thetaJitter = (hash01(idx * 5 + 3) - 0.5) * 0.72;
  const tJitter = (hash01(idx * 7 + 4) - 0.5) * 0.016;
  // Organic tilt strictly in [-8, +8] deg with clear non-zero personality
  const rawTilt = (hash01(idx * 11 + 5) - 0.5) * 16;
  const tiltZ =
    Math.abs(rawTilt) < 1.6 ? (rawTilt >= 0 ? 2.4 : -2.4) : rawTilt;

  return {
    ring,
    ringScaleX: rxMult,
    ringScaleZ: rzMult,
    ringPhaseShift,
    thetaJitter,
    tJitter,
    tiltZ,
    bobPhase: hash01(idx * 13 + 9) * Math.PI * 2,
  };
});

function computeVortexPoint(
  idx: number,
  phase: number,
  spin: number,
  geom: VortexGeometry
) {
  const profile = ORGANIC_PROFILES[idx];
  const baseT = idx / TOTAL_ITEMS + profile.tJitter;
  const t = (((baseT - phase) % 1) + 1) % 1;
  const y = (t - 0.5) * geom.loopHeight;

  const theta =
    t * SPIRAL_TURNS * Math.PI * 2 +
    spin +
    profile.ringPhaseShift +
    profile.thetaJitter;

  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);

  const x = sinT * geom.baseRX * profile.ringScaleX;
  const z = cosT * geom.baseRZ * profile.ringScaleZ;

  const maxRZ = geom.baseRZ * 1.48;
  const depthNorm = Math.min(1, Math.max(0, (z / maxRZ + 1) * 0.5));
  const depthScale = 0.62 + depthNorm * 0.46;

  // Deep back opacity 0.22 -> Front opacity 1.0
  const depthOpacity = 0.22 + Math.pow(depthNorm, 1.18) * 0.78;

  // Gentle perspective facing angle kept within ±26deg for Safari backface safety
  const facingAngle = sinT * 26;

  // Seamless fade at top/bottom wrap boundary beyond visible viewport
  const edgeNorm = Math.abs(t - 0.5) * 2;
  const edgeFade =
    edgeNorm > 0.76 ? Math.max(0, 1 - (edgeNorm - 0.76) / 0.24) : 1;

  return {
    x,
    y,
    z,
    facingAngle,
    tiltZ: profile.tiltZ,
    depthScale,
    opacity: depthOpacity * edgeFade,
    zIndex: Math.round(100 + depthNorm * 240),
  };
}

export function AboutSpiralWorld() {
  const stageRef = useRef<HTMLDivElement>(null);
  const dustCanvasRef = useRef<HTMLCanvasElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const [geometry, setGeometry] = useState<VortexGeometry>(DEFAULT_GEOMETRY);
  const geometryRef = useRef<VortexGeometry>(DEFAULT_GEOMETRY);

  const [selectedItem, setSelectedItem] = useState<VortexItem | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isReversed, setIsReversed] = useState(false);
  const [speedMultiplier, setSpeedMultiplier] = useState<1 | 2>(1);

  const pausedRef = useRef(false);
  const reversedRef = useRef(false);
  const speedRef = useRef<1 | 2>(1);
  const selectedRef = useRef<VortexItem | null>(null);
  const hoveringItemRef = useRef(false);
  const hoverFactorRef = useRef(1);

  const phaseRef = useRef(0.14);
  const spinRef = useRef(0.42);
  const phaseVelRef = useRef(0);
  const spinVelRef = useRef(0);

  const dragStateRef = useRef({
    active: false,
    lastX: 0,
    lastY: 0,
    totalMove: 0,
  });

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    reversedRef.current = isReversed;
  }, [isReversed]);

  useEffect(() => {
    speedRef.current = speedMultiplier;
  }, [speedMultiplier]);

  useEffect(() => {
    selectedRef.current = selectedItem;
  }, [selectedItem]);

  // Responsive stage dimensions synced to viewport
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const updateLayout = () => {
      const w = el.clientWidth || window.innerWidth || 1280;
      const h = el.clientHeight || window.innerHeight || 820;

      let next: VortexGeometry;
      if (w < 560) {
        next = {
          baseRX: Math.min(138, Math.max(106, w * 0.3)),
          baseRZ: 132,
          loopHeight: 1800,
          stageW: w,
          stageH: h,
          frames: {
            portrait: { w: 112, h: 150 },
            landscape: { w: 150, h: 106 },
            tall: { w: 104, h: 164 },
            polaroid: { w: 114, h: 138 },
          },
        };
      } else if (w < 1024) {
        next = {
          baseRX: Math.min(230, w * 0.25),
          baseRZ: 185,
          loopHeight: 2050,
          stageW: w,
          stageH: h,
          frames: {
            portrait: { w: 142, h: 190 },
            landscape: { w: 194, h: 134 },
            tall: { w: 130, h: 208 },
            polaroid: { w: 142, h: 170 },
          },
        };
      } else {
        next = {
          baseRX: Math.min(315, w * 0.235),
          baseRZ: 235,
          loopHeight: 2320,
          stageW: w,
          stageH: h,
          frames: {
            portrait: { w: 168, h: 224 },
            landscape: { w: 228, h: 156 },
            tall: { w: 152, h: 242 },
            polaroid: { w: 166, h: 198 },
          },
        };
      }

      geometryRef.current = next;
      setGeometry(next);
    };

    updateLayout();
    const ro = new ResizeObserver(updateLayout);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Subtle floating ambient dust specks canvas
  useEffect(() => {
    const canvas = dustCanvasRef.current;
    const stageEl = stageRef.current;
    if (!canvas || !stageEl) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const specks = Array.from({ length: 44 }, (_, i) => ({
      x: hash01(i * 17 + 1),
      y: hash01(i * 19 + 2),
      r: 0.7 + hash01(i * 23 + 3) * 1.4,
      vy: 0.008 + hash01(i * 29 + 4) * 0.016,
      vx: (hash01(i * 31 + 5) - 0.5) * 0.006,
      alpha: 0.12 + hash01(i * 37 + 6) * 0.34,
      phase: hash01(i * 41 + 7) * Math.PI * 2,
      warm: i % 3 !== 0,
    }));

    let width = 0;
    let height = 0;
    let rafId = 0;
    let isVisible = true;
    let lastTime = performance.now();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = stageEl.clientWidth || window.innerWidth;
      height = stageEl.clientHeight || window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < specks.length; i++) {
        const s = specks[i];
        s.y -= s.vy * dt;
        s.x += s.vx * dt;
        if (s.y < -0.02) s.y = 1.02;
        if (s.x < -0.02) s.x = 1.02;
        if (s.x > 1.02) s.x = -0.02;

        const twinkle =
          0.65 + 0.35 * Math.sin(now * 0.0014 + s.phase);
        const a = s.alpha * twinkle;

        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.warm
          ? `rgba(214, 180, 140, ${a.toFixed(3)})`
          : `rgba(148, 168, 224, ${a.toFixed(3)})`;
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(draw);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(stageEl);

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting && !document.hidden) {
          if (!isVisible) {
            isVisible = true;
            lastTime = performance.now();
            if (!rafId) rafId = window.requestAnimationFrame(draw);
          }
        } else {
          isVisible = false;
          if (rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = 0;
          }
        }
      },
      { threshold: 0.01 }
    );
    observer.observe(stageEl);

    rafId = window.requestAnimationFrame(draw);

    return () => {
      ro.disconnect();
      observer.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // 60fps direct-DOM 3D spiral vortex animation loop
  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    let rafId = 0;
    let isVisible = true;
    let lastTime = performance.now();

    const renderFrame = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const geom = geometryRef.current;
      const drag = dragStateRef.current;

      const targetHover = hoveringItemRef.current ? 0.18 : 1;
      hoverFactorRef.current +=
        (targetHover - hoverFactorRef.current) * Math.min(1, dt * 8);

      if (!drag.active) {
        phaseRef.current += phaseVelRef.current;
        spinRef.current += spinVelRef.current;

        const damping = Math.pow(0.935, dt * 60);
        phaseVelRef.current *= damping;
        spinVelRef.current *= damping;

        if (Math.abs(phaseVelRef.current) < 0.00001) phaseVelRef.current = 0;
        if (Math.abs(spinVelRef.current) < 0.00005) spinVelRef.current = 0;

        if (!pausedRef.current && !selectedRef.current) {
          const dir = reversedRef.current ? -1 : 1;
          const mult = speedRef.current * hoverFactorRef.current;
          // Endless upward rise (bottom +Y -> top -Y) + gentle vortex spin
          phaseRef.current += dt * 0.024 * dir * mult;
          spinRef.current += dt * 0.22 * dir * mult;
        }
      }

      const phase = phaseRef.current;
      const spin = spinRef.current;

      for (let i = 0; i < TOTAL_ITEMS; i++) {
        const el = itemRefs.current[i];
        if (!el) continue;

        const pt = computeVortexPoint(i, phase, spin, geom);
        el.style.transform = `translate3d(${pt.x.toFixed(2)}px, ${pt.y.toFixed(
          2
        )}px, ${pt.z.toFixed(2)}px) rotateY(${pt.facingAngle.toFixed(
          2
        )}deg) rotateZ(${pt.tiltZ.toFixed(2)}deg) scale(${pt.depthScale.toFixed(
          4
        )})`;
        el.style.opacity = pt.opacity.toFixed(3);
        el.style.zIndex = String(pt.zIndex);
        el.style.pointerEvents = pt.opacity > 0.14 ? "auto" : "none";
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    const syncVisibility = (intersecting: boolean) => {
      const shouldRun = intersecting && !document.hidden;
      if (shouldRun) {
        if (!isVisible) {
          isVisible = true;
          lastTime = performance.now();
          if (!rafId) rafId = window.requestAnimationFrame(renderFrame);
        }
      } else {
        isVisible = false;
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      }
    };

    let currentlyIntersecting = true;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        currentlyIntersecting = entry.isIntersecting;
        syncVisibility(currentlyIntersecting);
      },
      { threshold: 0.01 }
    );
    observer.observe(stageEl);

    const onVisibilityChange = () => {
      syncVisibility(currentlyIntersecting);
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    rafId = window.requestAnimationFrame(renderFrame);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Window-level drag-to-spin & vertical scrub momentum
  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const drag = dragStateRef.current;
      if (!drag.active) return;

      const dx = e.clientX - drag.lastX;
      const dy = e.clientY - drag.lastY;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      drag.totalMove += Math.hypot(dx, dy);

      const geom = geometryRef.current;
      const spinDelta = dx * 0.0052;
      const phaseDelta = -dy / Math.max(950, geom.loopHeight);

      spinRef.current += spinDelta;
      phaseRef.current += phaseDelta;

      spinVelRef.current = spinVelRef.current * 0.35 + spinDelta * 0.65;
      phaseVelRef.current = phaseVelRef.current * 0.35 + phaseDelta * 0.65;
    };

    const handlePointerUp = () => {
      if (!dragStateRef.current.active) return;
      dragStateRef.current.active = false;
      setIsDragging(false);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, []);

  // Lightbox keyboard navigation (Escape, ArrowLeft, ArrowRight)
  useEffect(() => {
    if (!selectedItem) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        audioEngine.playClickHarmonic();
        setSelectedItem(null);
      } else if (e.key === "ArrowRight") {
        const idx = VORTEX_ITEMS.findIndex((p) => p.id === selectedItem.id);
        setSelectedItem(VORTEX_ITEMS[(idx + 1) % TOTAL_ITEMS]);
      } else if (e.key === "ArrowLeft") {
        const idx = VORTEX_ITEMS.findIndex((p) => p.id === selectedItem.id);
        setSelectedItem(
          VORTEX_ITEMS[(idx - 1 + TOTAL_ITEMS) % TOTAL_ITEMS]
        );
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedItem]);

  const handleStagePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const target = e.target as HTMLElement | null;
    if (target?.closest("[data-vortex-control]")) return;

    dragStateRef.current = {
      active: true,
      lastX: e.clientX,
      lastY: e.clientY,
      totalMove: 0,
    };
    phaseVelRef.current = 0;
    spinVelRef.current = 0;
    setIsDragging(true);
  };

  const handleStageWheel = (e: ReactWheelEvent<HTMLDivElement>) => {
    if (selectedRef.current) return;
    const dy = e.deltaY;
    const dx = e.deltaX;
    phaseVelRef.current += dy * 0.000018;
    spinVelRef.current += dx * 0.00012;
  };

  const handleItemClick = (item: VortexItem) => {
    if (dragStateRef.current.totalMove > 8) return;
    audioEngine.playClickHarmonic();
    setSelectedItem(item);
  };

  const handleStepItem = useCallback(
    (dir: -1 | 1) => {
      if (!selectedItem) return;
      audioEngine.playClickHarmonic();
      const idx = VORTEX_ITEMS.findIndex((p) => p.id === selectedItem.id);
      const nextIdx = (idx + dir + TOTAL_ITEMS) % TOTAL_ITEMS;
      setSelectedItem(VORTEX_ITEMS[nextIdx]);
    },
    [selectedItem]
  );

  return (
    <div
      ref={stageRef}
      onPointerDown={handleStagePointerDown}
      onWheel={handleStageWheel}
      data-cursor={isDragging ? "SPIN" : "DRAG"}
      className="relative h-screen min-h-screen w-full overflow-hidden select-none"
      style={{
        background:
          "linear-gradient(180deg, #06070A 0%, #0D1018 50%, #06070A 100%)",
        perspective: `${PERSPECTIVE_PX}px`,
        WebkitPerspective: `${PERSPECTIVE_PX}px`,
        transformStyle: "preserve-3d",
        WebkitTransformStyle: "preserve-3d",
        touchAction: "none",
      }}
    >
      {/* Multi-Layered Volumetric Depth Mist (Warm Copper + Cool Indigo) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: [
            "radial-gradient(ellipse 58% 48% at 30% 42%, rgba(200, 155, 110, 0.14) 0%, transparent 68%)",
            "radial-gradient(ellipse 64% 52% at 70% 58%, rgba(62, 84, 158, 0.17) 0%, transparent 72%)",
            "radial-gradient(ellipse 46% 42% at 50% 50%, rgba(214, 180, 140, 0.06) 0%, transparent 65%)",
            "radial-gradient(circle at 50% 50%, transparent 34%, rgba(6, 7, 10, 0.88) 100%)",
          ].join(", "),
        }}
      />

      {/* Faint Architectural Grid Texture */}
      <div className="pointer-events-none absolute inset-0 telemetry-grid opacity-[0.12]" />

      {/* Subtle Ambient Dust Specks Canvas */}
      <canvas
        ref={dustCanvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      {/* Minimal Top Navigation + Title Overlay */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-start justify-between gap-4 px-5 py-5 sm:px-8 sm:py-6">
        <div className="pointer-events-auto flex items-center gap-3">
          <Link
            href="/"
            data-vortex-control="true"
            data-cursor="WORK"
            onMouseEnter={() => audioEngine.playHoverTick()}
            onClick={() => audioEngine.playClickHarmonic()}
            className="inline-flex items-center gap-2 rounded-full border border-white/[0.12] bg-[#0B0D14]/90 px-4 py-2 font-mono text-[10.5px] tracking-[0.18em] text-[#F4F1EA] shadow-[0_12px_32px_rgba(0,0,0,0.5)] transition-colors hover:border-[#D6B48C]/70 hover:text-[#D6B48C]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#D6B48C]" />
            <span>BACK TO WORK</span>
          </Link>
        </div>

        <div className="text-right">
          <div className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[0.24em] text-[#D6B48C] sm:text-[11px]">
            <Sparkles className="h-3 w-3" />
            <span>BEYOND THE CODE // LIFE IN MOTION</span>
          </div>
          <h1 className="mt-1 font-display text-lg font-extrabold uppercase tracking-[-0.03em] text-[#F4F1EA] sm:text-2xl">
            LIFE{" "}
            <span className="font-serif italic font-normal normal-case tracking-normal text-[#D6B48C]">
              Spiral
            </span>{" "}
            ARCHIVE
          </h1>
          <p className="mt-0.5 hidden font-mono text-[9.5px] tracking-[0.18em] text-zinc-400 sm:block">
            34 FRAGMENTS · 24 MOMENTS · 10 CHAPTERS
          </p>
        </div>
      </header>

      {/* 3D Centered Pivot for the 34 Spiraling Items */}
      <div
        className="absolute left-1/2 top-1/2 h-0 w-0"
        style={{
          transformStyle: "preserve-3d",
          WebkitTransformStyle: "preserve-3d",
        }}
      >
        {VORTEX_ITEMS.map((item, idx) => {
          const initial = computeVortexPoint(idx, 0.14, 0.42, geometry);
          const dims = geometry.frames[item.frame];

          return (
            <button
              key={item.id}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              type="button"
              data-cursor="OPEN"
              aria-label={`Open ${item.title} ${item.serifAccent}`}
              onPointerEnter={() => {
                hoveringItemRef.current = true;
                audioEngine.playHoverTick();
              }}
              onPointerLeave={() => {
                hoveringItemRef.current = false;
              }}
              onClick={() => handleItemClick(item)}
              style={{
                width: `${dims.w}px`,
                height: `${dims.h}px`,
                marginLeft: `${-dims.w / 2}px`,
                marginTop: `${-dims.h / 2}px`,
                transform: `translate3d(${initial.x.toFixed(
                  2
                )}px, ${initial.y.toFixed(2)}px, ${initial.z.toFixed(
                  2
                )}px) rotateY(${initial.facingAngle.toFixed(
                  2
                )}deg) rotateZ(${initial.tiltZ.toFixed(
                  2
                )}deg) scale(${initial.depthScale.toFixed(4)})`,
                opacity: initial.opacity,
                zIndex: initial.zIndex,
                transformStyle: "preserve-3d",
                WebkitTransformStyle: "preserve-3d",
                backfaceVisibility: "hidden",
                WebkitBackfaceVisibility: "hidden",
                willChange: "transform, opacity",
              }}
              className="group absolute left-0 top-0 text-left cursor-pointer focus:outline-none"
            >
              {item.kind === "photo" ? (
                <PhotoCardContent item={item} />
              ) : (
                <AchievementCardContent item={item} />
              )}
            </button>
          );
        })}
      </div>

      {/* Top & Bottom Smooth Abyss Fade Masks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 h-32 sm:h-40"
        style={{
          background:
            "linear-gradient(to bottom, #06070A 14%, rgba(6, 7, 10, 0.72) 55%, transparent 100%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-32 sm:h-40"
        style={{
          background:
            "linear-gradient(to top, #06070A 14%, rgba(6, 7, 10, 0.72) 55%, transparent 100%)",
        }}
      />

      {/* Subtle Bottom Controls */}
      <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-8 sm:py-6">
        <div className="hidden sm:flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#0B0D14]/85 px-3.5 py-1.5 font-mono text-[10px] tracking-[0.16em] text-zinc-400">
          <Move className="h-3.5 w-3.5 text-[#C89B6E]" />
          <span>
            {isDragging
              ? "SPINNING VORTEX"
              : "DRAG TO SPIN · SCRUB · CLICK ANY FRAGMENT"}
          </span>
        </div>

        <div
          data-vortex-control="true"
          className="pointer-events-auto mx-auto flex items-center gap-1.5 rounded-full border border-white/[0.12] bg-[#0B0D14]/90 p-1.5 shadow-[0_14px_36px_rgba(0,0,0,0.55)] sm:mx-0"
        >
          <button
            type="button"
            data-cursor={isPaused ? "PLAY" : "PAUSE"}
            onMouseEnter={() => audioEngine.playHoverTick()}
            onClick={() => {
              audioEngine.playClickHarmonic();
              setIsPaused((prev) => !prev);
            }}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[10px] tracking-[0.16em] transition-colors cursor-pointer ${
              isPaused
                ? "bg-[#D6B48C]/20 text-[#F4F1EA]"
                : "text-zinc-300 hover:text-[#D6B48C]"
            }`}
          >
            {isPaused ? (
              <Play className="h-3 w-3 text-[#D6B48C]" />
            ) : (
              <Pause className="h-3 w-3 text-[#C89B6E]" />
            )}
            <span>{isPaused ? "PLAY" : "PAUSE"}</span>
          </button>

          <span className="text-zinc-700">|</span>

          <button
            type="button"
            data-cursor="REVERSE"
            onMouseEnter={() => audioEngine.playHoverTick()}
            onClick={() => {
              audioEngine.playClickHarmonic();
              setIsReversed((prev) => !prev);
            }}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[10px] tracking-[0.16em] transition-colors cursor-pointer ${
              isReversed
                ? "bg-[#D6B48C]/20 text-[#D6B48C]"
                : "text-zinc-300 hover:text-[#D6B48C]"
            }`}
          >
            <RefreshCw
              className={`h-3 w-3 transition-transform duration-300 ${
                isReversed ? "-rotate-180 text-[#D6B48C]" : "text-zinc-400"
              }`}
            />
            <span>REVERSE</span>
          </button>

          <span className="text-zinc-700">|</span>

          <button
            type="button"
            data-cursor="SPEED"
            onMouseEnter={() => audioEngine.playHoverTick()}
            onClick={() => {
              audioEngine.playClickHarmonic();
              setSpeedMultiplier((prev) => (prev === 1 ? 2 : 1));
            }}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[10px] tracking-[0.16em] transition-colors cursor-pointer ${
              speedMultiplier === 2
                ? "bg-[#D6B48C]/20 text-[#D6B48C]"
                : "text-zinc-300 hover:text-[#D6B48C]"
            }`}
          >
            <Gauge className="h-3 w-3 text-[#C89B6E]" />
            <span>{speedMultiplier === 1 ? "1× SPEED" : "2× SPEED"}</span>
          </button>
        </div>
      </footer>

      {/* Lightbox / Story Modal */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#06070A]/92 px-4 py-8"
          onClick={() => {
            audioEngine.playClickHarmonic();
            setSelectedItem(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedItem.title} ${selectedItem.serifAccent}`}
            onClick={(e) => e.stopPropagation()}
            className="relative grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/[0.12] bg-[#0D1018] shadow-[0_32px_96px_rgba(0,0,0,0.9)] md:grid-cols-12"
          >
            {/* Left Media / Editorial Plate Pane */}
            <div className="relative h-72 border-b border-white/[0.08] bg-[#06070A] md:col-span-7 md:h-[520px] md:border-b-0 md:border-r">
              {selectedItem.kind === "photo" ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedItem.image}
                    alt={`${selectedItem.title} ${selectedItem.serifAccent}`}
                    draggable={false}
                    className="h-full w-full bg-[#06070A] object-contain p-3 sm:p-5 select-none"
                  />
                </>
              ) : (
                <div className="flex h-full w-full items-center justify-center p-6 sm:p-10">
                  <div
                    className={`flex h-full w-full flex-col justify-between rounded-2xl border p-6 sm:p-8 ${
                      selectedItem.tone === "ivory"
                        ? "border-[#D6B48C]/40 bg-[#EFEAE0] text-[#09090B]"
                        : selectedItem.tone === "copper"
                          ? "border-[#D6B48C]/45 bg-[#17120E] text-[#F4F1EA]"
                          : "border-white/[0.14] bg-[#0B0D14] text-[#F4F1EA]"
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.2em]">
                      <span
                        className={
                          selectedItem.tone === "ivory"
                            ? "text-[#8E6134]"
                            : "text-[#D6B48C]"
                        }
                      >
                        {selectedItem.eyebrow}
                      </span>
                      <span className="opacity-60">{selectedItem.index}</span>
                    </div>

                    <div>
                      <h4 className="font-display text-4xl font-extrabold uppercase leading-[0.94] tracking-[-0.03em] sm:text-5xl">
                        {selectedItem.title}{" "}
                        <span
                          className={`block font-serif italic font-normal normal-case tracking-normal ${
                            selectedItem.tone === "ivory"
                              ? "text-[#8E6134]"
                              : "text-[#D6B48C]"
                          }`}
                        >
                          {selectedItem.serifAccent}
                        </span>
                      </h4>
                      <p
                        className={`mt-4 font-mono text-xs tracking-[0.08em] ${
                          selectedItem.tone === "ivory"
                            ? "text-zinc-700"
                            : "text-zinc-300"
                        }`}
                      >
                        {selectedItem.subtitle}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {selectedItem.tags.map((tag) => (
                        <span
                          key={tag}
                          className={`rounded-full border px-3 py-1 font-mono text-[10px] tracking-[0.12em] ${
                            selectedItem.tone === "ivory"
                              ? "border-[#09090B]/15 bg-[#09090B]/5 text-[#09090B]"
                              : "border-white/[0.12] bg-white/[0.04] text-zinc-200"
                          }`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div className="pointer-events-none absolute left-5 top-5 flex items-center gap-2 rounded-full border border-white/15 bg-[#06070A]/90 px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-[#F4F1EA]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C89B6E]" />
                <span>
                  FRAGMENT {selectedItem.index} / {TOTAL_ITEMS}
                </span>
              </div>
            </div>

            {/* Right Narrative Pane */}
            <div className="flex flex-col justify-between p-6 md:col-span-5 md:p-8">
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full border border-[#D6B48C]/35 bg-[#D6B48C]/10 px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-[#D6B48C]">
                    {selectedItem.category}
                  </span>
                  <button
                    type="button"
                    data-cursor="CLOSE"
                    onClick={() => {
                      audioEngine.playClickHarmonic();
                      setSelectedItem(null);
                    }}
                    aria-label="Close modal"
                    className="flex items-center gap-1.5 rounded-full border border-white/[0.1] bg-white/[0.04] px-3 py-1.5 font-mono text-[10px] tracking-[0.16em] text-zinc-300 transition-colors hover:border-[#D6B48C] hover:text-[#F4F1EA] cursor-pointer"
                  >
                    <span>ESC</span>
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <h3 className="mt-6 font-display text-3xl font-extrabold uppercase leading-[0.98] tracking-tight text-[#F4F1EA] sm:text-4xl">
                  {selectedItem.title}{" "}
                  <span className="block font-serif italic font-normal normal-case tracking-normal text-[#D6B48C]">
                    {selectedItem.serifAccent}
                  </span>
                </h3>

                <div className="mt-4 inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-zinc-400">
                  <MapPin className="h-3.5 w-3.5 text-[#C89B6E]" />
                  <span>
                    {selectedItem.location} · {selectedItem.year}
                  </span>
                </div>

                <p className="mt-5 text-sm leading-relaxed text-zinc-300 sm:text-base">
                  {selectedItem.kind === "photo"
                    ? selectedItem.caption
                    : selectedItem.story}
                </p>

                {selectedItem.kind === "achievement" && (
                  <ul className="mt-5 space-y-2 border-t border-white/[0.08] pt-4 text-xs leading-relaxed text-zinc-400">
                    {selectedItem.highlights.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#D6B48C]" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="mt-8 space-y-5">
                <div className="grid grid-cols-2 gap-3 border-y border-white/[0.08] py-4 font-mono">
                  <div>
                    <div className="text-[9px] tracking-[0.18em] text-zinc-500">
                      CHAPTER
                    </div>
                    <div className="mt-1 text-xs text-[#F4F1EA]">
                      {selectedItem.kind === "photo"
                        ? selectedItem.medium
                        : selectedItem.eyebrow}
                    </div>
                  </div>
                  <div>
                    <div className="text-[9px] tracking-[0.18em] text-zinc-500">
                      TIMELINE
                    </div>
                    <div className="mt-1 text-xs text-[#D6B48C]">
                      {selectedItem.year}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      data-cursor="PREV"
                      onClick={() => handleStepItem(-1)}
                      aria-label="Previous fragment"
                      className="rounded-full border border-white/[0.1] bg-white/[0.04] p-2.5 text-zinc-300 transition-colors hover:border-[#D6B48C]/60 hover:text-[#F4F1EA] cursor-pointer"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      data-cursor="NEXT"
                      onClick={() => handleStepItem(1)}
                      aria-label="Next fragment"
                      className="rounded-full border border-white/[0.1] bg-white/[0.04] p-2.5 text-zinc-300 transition-colors hover:border-[#D6B48C]/60 hover:text-[#F4F1EA] cursor-pointer"
                    >
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>

                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] text-zinc-500">
                    <Compass className="h-3 w-3 text-[#C89B6E]" />
                    <span>LIFE IN MOTION</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PhotoCardContent({ item }: { item: PhotoVortexItem }) {
  const isPolaroid = item.frame === "polaroid";

  if (isPolaroid) {
    return (
      <div className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-[#F4F1EA]/20 bg-[#EAE4D8] p-2 pb-2.5 text-[#09090B] shadow-[0_18px_48px_rgba(0,0,0,0.68)] transition-[transform,border-color,box-shadow] duration-300 group-hover:scale-[1.03] group-hover:border-[#D6B48C] group-hover:shadow-[0_24px_60px_rgba(200,155,110,0.22)]">
        <div className="relative flex-1 w-full overflow-hidden rounded-md bg-[#09090B]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.image}
            alt={`${item.title} ${item.serifAccent}`}
            loading="eager"
            decoding="async"
            draggable={false}
            style={{ objectPosition: item.objectPosition ?? "center" }}
            className="pointer-events-none h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 select-none"
          />
          <span className="pointer-events-none absolute right-2 top-2 rounded-full bg-[#06070A]/80 px-2 py-0.5 font-mono text-[8.5px] tracking-[0.14em] text-[#F4F1EA]">
            {item.index}
          </span>
        </div>
        <div className="mt-2 flex items-baseline justify-between gap-2 px-0.5">
          <span className="truncate font-serif italic text-[13px] leading-none text-[#111114]">
            {item.title} {item.serifAccent}
          </span>
          <span className="shrink-0 font-mono text-[8px] tracking-[0.14em] text-zinc-600">
            {item.year}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-2xl border border-white/[0.14] bg-[#0B0D14] shadow-[0_20px_50px_rgba(0,0,0,0.7)] transition-[transform,border-color,box-shadow] duration-300 group-hover:scale-[1.03] group-hover:border-[#D6B48C]/85 group-hover:shadow-[0_24px_62px_rgba(200,155,110,0.24)]">
      <div className="relative flex-1 w-full overflow-hidden bg-[#07080B]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.image}
          alt={`${item.title} ${item.serifAccent}`}
          loading="eager"
          decoding="async"
          draggable={false}
          style={{ objectPosition: item.objectPosition ?? "center" }}
          className="pointer-events-none h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 select-none"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, rgba(6, 7, 10, 0.84) 0%, rgba(6, 7, 10, 0.08) 45%, rgba(6, 7, 10, 0.36) 100%)",
          }}
        />
        <div className="pointer-events-none absolute left-2.5 right-2.5 top-2.5 flex items-center justify-between font-mono text-[8.5px] tracking-[0.15em] text-zinc-200">
          <span className="rounded-full border border-white/15 bg-[#06070A]/85 px-2 py-0.5">
            {item.index}
          </span>
          <span className="text-[#D6B48C]">{item.year}</span>
        </div>
      </div>

      <div className="border-t border-white/[0.08] bg-[#0A0C12] px-3 py-2">
        <div className="truncate font-mono text-[8px] tracking-[0.16em] text-zinc-500">
          {item.category}
        </div>
        <div className="mt-0.5 truncate text-[11.5px] font-semibold tracking-tight text-[#F4F1EA] transition-colors group-hover:text-[#D6B48C]">
          <span className="font-display uppercase">{item.title}</span>{" "}
          <span className="font-serif italic font-normal text-zinc-300 group-hover:text-[#F4F1EA]">
            {item.serifAccent}
          </span>
        </div>
      </div>
    </div>
  );
}

function AchievementCardContent({ item }: { item: AchievementVortexItem }) {
  const isIvory = item.tone === "ivory";
  const isCopper = item.tone === "copper";

  const surfaceStyle = isIvory
    ? "border-[#D6B48C]/45 bg-[#EFEAE0] text-[#09090B] group-hover:border-[#C89B6E] group-hover:shadow-[0_24px_60px_rgba(244,241,234,0.18)]"
    : isCopper
      ? "border-[#D6B48C]/45 bg-[#17110D] text-[#F4F1EA] group-hover:border-[#D6B48C] group-hover:shadow-[0_24px_60px_rgba(200,155,110,0.28)]"
      : "border-white/[0.18] bg-[#0B0D14] text-[#F4F1EA] group-hover:border-[#D6B48C]/85 group-hover:shadow-[0_24px_60px_rgba(148,168,224,0.2)]";

  return (
    <div
      className={`relative flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl border p-3.5 shadow-[0_20px_52px_rgba(0,0,0,0.72)] transition-[transform,border-color,box-shadow] duration-300 group-hover:scale-[1.03] ${surfaceStyle}`}
    >
      {isCopper && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 85% 15%, rgba(214, 180, 140, 0.22) 0%, transparent 62%)",
          }}
        />
      )}

      <div className="relative z-10 flex items-center justify-between gap-2 font-mono text-[8px] tracking-[0.16em]">
        <span
          className={`truncate ${
            isIvory ? "text-[#8E6134]" : "text-[#D6B48C]"
          }`}
        >
          {item.eyebrow}
        </span>
        <span
          className={`shrink-0 rounded-full border px-1.5 py-0.5 ${
            isIvory
              ? "border-[#09090B]/15 text-[#09090B]/70"
              : "border-white/15 text-zinc-400"
          }`}
        >
          {item.index}
        </span>
      </div>

      <div className="relative z-10 my-auto py-1">
        <div className="font-display text-[17px] font-extrabold uppercase leading-[0.95] tracking-[-0.03em] sm:text-[19px]">
          {item.title}{" "}
          <span
            className={`block font-serif italic font-normal normal-case tracking-normal ${
              isIvory ? "text-[#8E6134]" : "text-[#D6B48C]"
            }`}
          >
            {item.serifAccent}
          </span>
        </div>
        <p
          className={`mt-2 line-clamp-2 font-mono text-[9px] leading-snug tracking-[0.06em] ${
            isIvory ? "text-zinc-700" : "text-zinc-300"
          }`}
        >
          {item.subtitle}
        </p>
      </div>

      <div
        className={`relative z-10 flex items-center justify-between border-t pt-2 font-mono text-[8px] tracking-[0.14em] ${
          isIvory
            ? "border-[#09090B]/12 text-zinc-600"
            : "border-white/[0.1] text-zinc-400"
        }`}
      >
        <span className="truncate">{item.location}</span>
        <span className={isIvory ? "text-[#8E6134]" : "text-[#D6B48C]"}>
          READ →
        </span>
      </div>
    </div>
  );
}
