"use client";

import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
} from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Compass,
  Disc3,
  Flame,
  Gauge,
  Globe,
  HeartHandshake,
  MapPin,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
} from "lucide-react";
import { audioEngine } from "@/lib/audio";

/**
 * Flip to `true` once `public/video/about-planet.webm` and `public/video/about-planet.mp4`
 * are placed in `public/video/`. Kept `false` right now to avoid 404 network requests.
 */
const ENABLE_ABOUT_VIDEO = true;

type HotspotId = "music" | "curiosity" | "speed" | "presence";

interface HotspotChapter {
  id: HotspotId;
  code: string;
  shortLabel: string;
  propLabel: string;
  title: string;
  serifAccent: string;
  summary: string;
  highlights: string[];
  tags: string[];
  /** Percentage coordinates mapped to the 16:9 poster canvas */
  x: number;
  y: number;
  accentHex: string;
  icon: "disc" | "compass" | "gauge" | "heart";
}

const HOTSPOTS: HotspotChapter[] = [
  {
    id: "music",
    code: "01 // MUSIC & LATE-NIGHT FLOW",
    shortLabel: "Music & Flow",
    propLabel: "Synth & Vinyls",
    title: "Analog Synths &",
    serifAccent: "Midnight Vinyls",
    summary:
      "Analog synths, vinyl aesthetics, midnight playlists, and rhythm. Late hours feel lighter when warm chords and steady beats set the pace.",
    highlights: [
      "Curating late-night playlists spanning lo-fi synthwave, indie soul, and ambient grooves",
      "Drawn to tactile rotary knobs, warm analog textures, and vinyl sleeve typography",
      "Using music as the emotional compass for quiet reflection and creative flow",
    ],
    tags: ["Analog Synths", "Vinyl Aesthetics", "Midnight Playlists", "Rhythm"],
    x: 20,
    y: 50,
    accentHex: "#C89B6E",
    icon: "disc",
  },
  {
    id: "curiosity",
    code: "02 // CURIOSITY & STARGAZING",
    shortLabel: "Stargazing",
    propLabel: "Telescope & Sky",
    title: "Astronomy, Lenses &",
    serifAccent: "New Horizons",
    summary:
      "Astronomy, photography, retro cameras, and chasing new horizons. Always looking up at dark coastal skies and framing fleeting light.",
    highlights: [
      "Stargazing from quiet rooftops in Karkala and Udupi away from city glare",
      "Shooting golden-hour and monochrome portraits on Nikon mirrorless and retro lenses",
      "Following curiosity across cities, night markets, and unfamiliar roads",
    ],
    tags: ["Stargazing", "Retro Cameras", "Photography", "Horizons"],
    x: 19.5,
    y: 28.5,
    accentHex: "#D6B48C",
    icon: "compass",
  },
  {
    id: "speed",
    code: "03 // SPEED & DIECAST CULTURE",
    shortLabel: "Speed & DieCast",
    propLabel: "Horizon & Motion",
    title: "Motorsport Energy &",
    serifAccent: "1:64 Craft",
    summary:
      "Motorsport energy, 1:64 HotWheels collecting, mechanical craft, and kinetic design. An appreciation for clean lines, downforce, and velocity.",
    highlights: [
      "Curating a personal shelf of 1:64 HotWheels castings, racing liveries, and classic silhouettes",
      "Following Formula motorsport weekends for the strategy, telemetry, and pit-wall drama",
      "Admiring how mechanical precision turns raw metal into motion",
    ],
    tags: ["1:64 HotWheels", "Motorsport", "Mechanical Craft", "Kinetic Design"],
    x: 38,
    y: 42.5,
    accentHex: "#E4E4E7",
    icon: "gauge",
  },
  {
    id: "presence",
    code: "04 // CALM & PRESENCE",
    shortLabel: "Calm & Presence",
    propLabel: "Fox, Owl & Meadow",
    title: "Nature, Empathy &",
    serifAccent: "Staying Grounded",
    summary:
      "Slowing down, nature, empathy, and staying grounded amid the noise. Remembering to pause, listen closely, and show up for people.",
    highlights: [
      "Rooted in family warmth, temple visits back home, and honest everyday conversations",
      "Championing student mental well-being and safe spaces through COPE NMAMIT",
      "Protecting quiet mornings, good food, and unhurried presence with friends",
    ],
    tags: ["Mindfulness", "Nature", "Empathy", "Grounded"],
    x: 27,
    y: 41,
    accentHex: "#F59E0B",
    icon: "heart",
  },
];

interface HobbyCard {
  index: string;
  code: string;
  title: string;
  serifAccent: string;
  description: string;
  details: string[];
  badge: string;
  accentHex: string;
  icon: "gauge" | "disc" | "camera" | "map";
}

const HOBBIES: HobbyCard[] = [
  {
    index: "01",
    code: "COLLECTING & VELOCITY",
    title: "DieCast &",
    serifAccent: "Motorsport",
    description:
      "A lifelong fascination with speed, racing liveries, and miniature engineering. Hunting rare 1:64 HotWheels castings and studying the tactile lines of classic grand tourers.",
    details: [
      "1:64 scale HotWheels garage curated across JDM, endurance, and GT icons",
      "Sunday race rituals, pit strategy breakdowns, and timeless aerodynamic silhouettes",
    ],
    badge: "1:64 SCALE // PADDOCK",
    accentHex: "#C89B6E",
    icon: "gauge",
  },
  {
    index: "02",
    code: "ACOUSTICS & ATMOSPHERE",
    title: "Music &",
    serifAccent: "Soundscapes",
    description:
      "Sound shapes how a room feels. From analog synth warmth and vinyl crackle to late-night drives scored by layered textures and unhurried basslines.",
    details: [
      "Late-night playlist curation across ambient, synth, hip-hop, and acoustic sets",
      "Drawn to warm harmonic tones, tactile instruments, and quiet midnight listening",
    ],
    badge: "33 RPM // NIGHT FLOW",
    accentHex: "#D6B48C",
    icon: "disc",
  },
  {
    index: "03",
    code: "LIGHT & COMPOSITION",
    title: "Photography &",
    serifAccent: "Visual Craft",
    description:
      "Chasing honest expressions and dramatic shadow with Nikon glass and retro film aesthetics. Finding stillness in bustling streets, auditoriums, and golden-hour horizons.",
    details: [
      "Event, portrait, and street photography capturing candid human energy",
      "Obsessed with contrast, editorial framing, and storytelling without excess words",
    ],
    badge: "NIKON Z50 // 35MM EYE",
    accentHex: "#E4E4E7",
    icon: "camera",
  },
  {
    index: "04",
    code: "ROADS & HORIZONS",
    title: "Travel &",
    serifAccent: "New Perspectives",
    description:
      "Moving between coastal Karnataka roots, Bengaluru nights, Mumbai crowds, and island stages like Bali. Every city brings new rhythms, shared meals, and lasting friendships.",
    details: [
      "Grounded by Karkala and Udupi roots while thriving in fast-moving cities",
      "Collecting conversations over filter coffee, street food, and coastal sunsets",
    ],
    badge: "KARNATAKA // BEYOND",
    accentHex: "#F59E0B",
    icon: "map",
  },
];

interface CommunityAchievement {
  id: string;
  index: string;
  eyebrow: string;
  role: string;
  organization: string;
  serifAccent: string;
  location: string;
  summary: string;
  highlights: string[];
  tags: string[];
  photos: {
    src: string;
    alt: string;
    caption: string;
    objectPosition: string;
  }[];
  icon: "heart" | "sparkles" | "users" | "globe";
}

const COMMUNITY_ACHIEVEMENTS: CommunityAchievement[] = [
  {
    id: "cope-nmamit",
    index: "01",
    eyebrow: "STUDENT MENTAL HEALTH LEADERSHIP",
    role: "President & Vice-President",
    organization: "COPE",
    serifAccent: "NMAMIT",
    location: "Nitte, Karnataka",
    summary:
      "Led a 25+ member student mental health organization dedicated to breaking stigma, fostering peer empathy, and creating welcoming spaces across campus.",
    highlights: [
      "Directed campus-wide mental wellness awareness drives, open circles, and student support campaigns",
      "Mentored a 25+ member volunteer team across creative direction, outreach, and event execution",
      "Built an approachable culture where students felt heard without judgment",
    ],
    tags: ["25+ Member Team", "Mental Health Advocacy", "Campus Leadership", "Safe Spaces"],
    photos: [],
    icon: "heart",
  },
  {
    id: "diya-ghar",
    index: "02",
    eyebrow: "GRASSROOTS EDUCATION & MENTORSHIP",
    role: "Community & Education Mentor",
    organization: "Diya",
    serifAccent: "Ghar",
    location: "Bengaluru, India",
    summary:
      "Spent hands-on time mentoring young learners, organizing creative classroom activities, and helping build joyful learning spaces for underserved children.",
    highlights: [
      "Guided children through interactive storytelling, foundational learning, and playful group sessions",
      "Supported community coordinators with day-to-day classroom energy and student engagement",
      "Learned firsthand that patience and presence matter far more than grand gestures",
    ],
    tags: ["Child Mentorship", "Education Access", "Community Care", "Bengaluru"],
    photos: [
      {
        src: "/images/diya-ghar.jpeg",
        alt: "Ayush Shetty volunteering and mentoring children at Diya Ghar in Bengaluru",
        caption: "Mentoring and learning sessions with children at Diya Ghar",
        objectPosition: "50% 25%",
      },
    ],
    icon: "sparkles",
  },
  {
    id: "campus-clubs",
    index: "03",
    eyebrow: "CAMPUS CULTURE & CREATIVE DIRECTION",
    role: "Creative Direction & Leadership",
    organization: "10+ Campus",
    serifAccent: "Clubs",
    location: "NMAMIT Campus",
    summary:
      "Shaped visual storytelling, branding, and student community energy across Club Rachana, Vista, CSI, and GDG NMAMIT, turning campus gatherings into memorable experiences.",
    highlights: [
      "Led visual identity, stage narratives, and photography direction across Club Rachana and Vista",
      "Collaborated across CSI and GDG NMAMIT to unite diverse student circles and creative talent",
      "Bridged art, design, and campus hospitality across 10+ student-run initiatives",
    ],
    tags: ["Club Rachana", "Vista", "CSI", "GDG NMAMIT", "Creative Direction"],
    photos: [
      {
        src: "/images/campus-portrait.jpeg",
        alt: "Ayush Shetty portrait on campus at NMAMIT",
        caption: "Campus life and creative leadership at NMAMIT",
        objectPosition: "50% 18%",
      },
      {
        src: "/images/builder-cohort.jpeg",
        alt: "Ayush Shetty with fellow campus leaders and student cohort",
        caption: "Collaborating with student organizers and creative peers",
        objectPosition: "50% 20%",
      },
    ],
    icon: "users",
  },
  {
    id: "global-community",
    index: "04",
    eyebrow: "CROSS-BORDER GATHERINGS & PEOPLE",
    role: "Community & Operations",
    organization: "Global",
    serifAccent: "Connections",
    location: "Mumbai · Bengaluru · Bali",
    summary:
      "Connecting people across cities, community meetups, and international stages like Shiphouse Bali. Turning strangers at crowded venues into lifelong collaborators and friends.",
    highlights: [
      "Supported operations, partnerships, and hospitality for international gatherings including Shiphouse Bali",
      "Brought people together across Mumbai, Bengaluru, and coastal Karnataka through shared dinners and events",
      "Thrive in high-energy rooms where diverse cultures, ideas, and stories collide",
    ],
    tags: ["Shiphouse Bali", "ETHMumbai", "City Meetups", "Partnerships"],
    photos: [
      {
        src: "/images/ethmumbai-team.jpg",
        alt: "Ayush Shetty with friends and community team at ETHMumbai",
        caption: "Team energy and shared milestones in Mumbai",
        objectPosition: "50% 35%",
      },
      {
        src: "/images/pizza-connections.jpeg",
        alt: "Community dinner and pizza meetup with friends and peers",
        caption: "Late-evening conversations and pizza nights across cities",
        objectPosition: "50% 40%",
      },
    ],
    icon: "globe",
  },
];

interface FireflyParticle {
  /** Base normalized position (0..1) */
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
  speed: number;
  depth: number;
  angle: number;
  kind: "firefly" | "dandelion" | "bokeh";
}

function createParticles(count: number): FireflyParticle[] {
  const particles: FireflyParticle[] = [];
  for (let i = 0; i < count; i++) {
    const roll = i % 10;
    const kind: FireflyParticle["kind"] =
      roll < 5 ? "firefly" : roll < 8 ? "dandelion" : "bokeh";

    const x =
      kind === "dandelion"
        ? Math.random()
        : 0.04 + Math.random() * 0.54;
    const y =
      kind === "dandelion"
        ? 0.08 + Math.random() * 0.78
        : 0.14 + Math.random() * 0.76;

    particles.push({
      x,
      y,
      vx:
        kind === "dandelion"
          ? 0.009 + Math.random() * 0.011
          : (Math.random() - 0.5) * 0.015,
      vy:
        kind === "firefly"
          ? -0.006 - Math.random() * 0.011
          : kind === "dandelion"
            ? -0.003 - Math.random() * 0.005
            : (Math.random() - 0.5) * 0.007,
      radius:
        kind === "bokeh"
          ? 7 + Math.random() * 11
          : kind === "firefly"
            ? 1.5 + Math.random() * 2.1
            : 2.4 + Math.random() * 1.8,
      phase: Math.random() * Math.PI * 2,
      speed: 1.2 + Math.random() * 2.0,
      depth: kind === "bokeh" ? 1.5 : kind === "firefly" ? 1.15 : 0.9,
      angle: -0.45 + (Math.random() - 0.5) * 0.6,
      kind,
    });
  }
  return particles;
}

function renderChapterIcon(icon: HotspotChapter["icon"], color: string) {
  const props = { className: "h-3.5 w-3.5", style: { color } };
  switch (icon) {
    case "disc":
      return <Disc3 {...props} />;
    case "compass":
      return <Compass {...props} />;
    case "gauge":
      return <Gauge {...props} />;
    case "heart":
      return <HeartHandshake {...props} />;
  }
}

function renderHobbyIcon(icon: HobbyCard["icon"], color: string) {
  const props = { className: "h-4 w-4", style: { color } };
  switch (icon) {
    case "gauge":
      return <Gauge {...props} />;
    case "disc":
      return <Disc3 {...props} />;
    case "camera":
      return <Camera {...props} />;
    case "map":
      return <MapPin {...props} />;
  }
}

function renderCommunityIcon(icon: CommunityAchievement["icon"]) {
  const props = { className: "h-4 w-4 text-[#C89B6E]" };
  switch (icon) {
    case "heart":
      return <HeartHandshake {...props} />;
    case "sparkles":
      return <Sparkles {...props} />;
    case "users":
      return <Users {...props} />;
    case "globe":
      return <Globe {...props} />;
  }
}

function MagneticButtonWrap({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMove = (e: ReactMouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width * 0.5)) * 0.24;
    const dy = (e.clientY - (rect.top + rect.height * 0.5)) * 0.24;
    el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
  };

  const handleLeave = () => {
    if (ref.current) {
      ref.current.style.transform = "translate3d(0px, 0px, 0)";
    }
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`inline-block transition-transform duration-200 ease-out will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}

interface AboutWorldProps {
  standalone?: boolean;
}

export function AboutWorld({ standalone = true }: AboutWorldProps) {
  const heroSectionRef = useRef<HTMLElement>(null);
  const desktopStageRef = useRef<HTMLDivElement>(null);
  const desktopWorldRef = useRef<HTMLDivElement>(null);
  const desktopHotspotsRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [activeId, setActiveId] = useState<HotspotId | null>(null);
  const [hoveredId, setHoveredId] = useState<HotspotId | null>(null);
  const [muted, setMuted] = useState<boolean>(true);
  const [coverBox, setCoverBox] = useState<{
    width: number;
    height: number;
    left: number;
    top: number;
  } | null>(null);

  const targetPointerRef = useRef({ x: 0, y: 0 });
  const currentPointerRef = useRef({ x: 0, y: 0 });
  const isVisibleRef = useRef(true);

  useEffect(() => {
    return audioEngine.subscribe(setMuted);
  }, []);

  // Keep desktop 16:9 world box proportionally locked so hotspots never drift off props
  useEffect(() => {
    const stage = desktopStageRef.current;
    if (!stage) return;

    const updateSize = () => {
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const targetRatio = 16 / 9;
      let width = rect.width;
      let height = width / targetRatio;

      if (height < rect.height) {
        height = rect.height;
        width = height * targetRatio;
      }

      const overflowX = Math.max(0, width - rect.width);
      const overflowY = Math.max(0, height - rect.height);
      const left = -overflowX * 0.22;
      const top = -overflowY * 0.5;

      setCoverBox({ width, height, left, top });
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  // RAF-damped 2.5D depth parallax + live golden fireflies, dandelion seeds & warm lantern glow
  useEffect(() => {
    const section = heroSectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const particles = createParticles(54);
    let rafId = 0;
    let lastTime = performance.now();
    let canvasW = 0;
    let canvasH = 0;
    let dpr = 1;

    const syncCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvasW = Math.round(rect.width);
      canvasH = Math.round(rect.height);
      canvas.width = Math.round(canvasW * dpr);
      canvas.height = Math.round(canvasH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncCanvasSize();
    const canvasObserver = new ResizeObserver(syncCanvasSize);
    canvasObserver.observe(canvas);

    const drawFrame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = now * 0.001;

      if (!prefersReducedMotion) {
        currentPointerRef.current.x +=
          (targetPointerRef.current.x - currentPointerRef.current.x) * 0.085;
        currentPointerRef.current.y +=
          (targetPointerRef.current.y - currentPointerRef.current.y) * 0.085;
      }

      const cx = currentPointerRef.current.x;
      const cy = currentPointerRef.current.y;

      const nextTransform = prefersReducedMotion
        ? "scale(1.03)"
        : `scale(1.06) translate3d(${(-cx * 26).toFixed(2)}px, ${(-cy * 18).toFixed(2)}px, 0) rotateX(${(cy * 4.2).toFixed(3)}deg) rotateY(${(-cx * 5.2).toFixed(3)}deg)`;

      if (desktopWorldRef.current) {
        desktopWorldRef.current.style.transform = nextTransform;
      }
      if (desktopHotspotsRef.current) {
        desktopHotspotsRef.current.style.transform = nextTransform;
      }

      if (canvasW > 0 && canvasH > 0) {
        ctx.clearRect(0, 0, canvasW, canvasH);

        // 1. Warm lantern glow pulse next to the meadow (~24.5%, 34.5%)
        const lanternX = canvasW * 0.245 - cx * 32;
        const lanternY = canvasH * 0.345 - cy * 22;
        const lanternPulse = 0.28 + 0.12 * Math.sin(t * 2.4);
        const lanternRadius = Math.max(58, canvasW * 0.075);
        const lanternGrad = ctx.createRadialGradient(
          lanternX,
          lanternY,
          0,
          lanternX,
          lanternY,
          lanternRadius
        );
        lanternGrad.addColorStop(
          0,
          `rgba(255, 224, 150, ${lanternPulse.toFixed(3)})`
        );
        lanternGrad.addColorStop(
          0.42,
          `rgba(214, 155, 88, ${(lanternPulse * 0.52).toFixed(3)})`
        );
        lanternGrad.addColorStop(1, "rgba(200, 155, 110, 0)");
        ctx.fillStyle = lanternGrad;
        ctx.beginPath();
        ctx.arc(lanternX, lanternY, lanternRadius, 0, Math.PI * 2);
        ctx.fill();

        // 2. Golden fireflies, drifting dandelion seeds, and warm bokeh
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (!prefersReducedMotion) {
            p.x += p.vx * dt;
            p.y += p.vy * dt;

            if (p.kind === "firefly") {
              p.x += Math.sin(t * 0.9 + p.phase) * 0.004 * dt;
              if (p.y < 0.08) p.y = 0.88;
              if (p.x < 0.02) p.x = 0.56;
              if (p.x > 0.58) p.x = 0.04;
            } else if (p.kind === "dandelion") {
              p.y += Math.sin(t * 1.15 + p.phase) * 0.005 * dt;
              if (p.x > 1.04) p.x = -0.02;
              if (p.y < 0.02) p.y = 0.86;
              if (p.y > 0.96) p.y = 0.12;
            } else {
              if (p.x < 0) p.x += 1;
              if (p.x > 1) p.x -= 1;
              if (p.y < 0) p.y += 1;
              if (p.y > 1) p.y -= 1;
            }
          }

          const px = p.x * canvasW - cx * 46 * p.depth;
          const py = p.y * canvasH - cy * 32 * p.depth;
          const flicker =
            0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * p.speed + p.phase));

          if (p.kind === "bokeh") {
            const g = ctx.createRadialGradient(px, py, 0, px, py, p.radius);
            g.addColorStop(
              0,
              `rgba(214, 180, 140, ${(0.18 * flicker).toFixed(3)})`
            );
            g.addColorStop(
              0.6,
              `rgba(200, 155, 110, ${(0.07 * flicker).toFixed(3)})`
            );
            g.addColorStop(1, "rgba(200, 155, 110, 0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(px, py, p.radius, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.kind === "firefly") {
            const haloR = p.radius * 4.4;
            const g = ctx.createRadialGradient(px, py, 0, px, py, haloR);
            g.addColorStop(
              0,
              `rgba(255, 226, 138, ${(0.9 * flicker).toFixed(3)})`
            );
            g.addColorStop(
              0.35,
              `rgba(245, 184, 78, ${(0.42 * flicker).toFixed(3)})`
            );
            g.addColorStop(1, "rgba(245, 184, 78, 0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(px, py, haloR, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = `rgba(255, 248, 220, ${(0.95 * flicker).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(px, py, p.radius * 0.72, 0, Math.PI * 2);
            ctx.fill();
          } else {
            // Drifting dandelion seed (warm ivory stem + delicate pappus crown)
            const sway = p.angle + Math.sin(t * 0.8 + p.phase) * 0.2;
            const alpha = 0.35 + 0.3 * flicker;
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate(sway);
            ctx.strokeStyle = `rgba(244, 241, 234, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(0, p.radius * 1.9);
            ctx.moveTo(-p.radius * 0.85, -p.radius * 0.55);
            ctx.lineTo(0, 0);
            ctx.lineTo(p.radius * 0.85, -p.radius * 0.55);
            ctx.moveTo(-p.radius * 0.45, -p.radius * 0.85);
            ctx.lineTo(0, 0);
            ctx.lineTo(p.radius * 0.45, -p.radius * 0.85);
            ctx.stroke();

            ctx.fillStyle = `rgba(214, 180, 140, ${(alpha * 1.1).toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(0, p.radius * 1.9, 1.05, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
      }

      if (isVisibleRef.current && !document.hidden) {
        rafId = window.requestAnimationFrame(drawFrame);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      if (!rafId && isVisibleRef.current && !document.hidden) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisibleRef.current = Boolean(entry?.isIntersecting);
        if (isVisibleRef.current) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.02 }
    );
    io.observe(section);

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    startLoop();

    return () => {
      stopLoop();
      io.disconnect();
      canvasObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = Math.max(
      -0.5,
      Math.min(0.5, (e.clientX - rect.left) / rect.width - 0.5)
    );
    const ny = Math.max(
      -0.5,
      Math.min(0.5, (e.clientY - rect.top) / rect.height - 0.5)
    );
    targetPointerRef.current.x = nx;
    targetPointerRef.current.y = ny;
  };

  const handlePointerLeave = () => {
    targetPointerRef.current.x = 0;
    targetPointerRef.current.y = 0;
  };

  const handleSelectHotspot = (id: HotspotId, toggleOff = false) => {
    audioEngine.playClickHarmonic();
    setActiveId((prev) => (toggleOff && prev === id ? null : id));
  };

  const handleHoverHotspot = (id: HotspotId | null) => {
    setHoveredId(id);
    if (id) {
      audioEngine.playHoverTick();
      setActiveId(id);
    }
  };

  const activeChapter = HOTSPOTS.find((h) => h.id === activeId) ?? null;

  const renderPlanetMedia = () => {
    if (ENABLE_ABOUT_VIDEO) {
      return (
        <video
          ref={(el) => {
            if (!el) return;
            el.defaultMuted = true;
            el.muted = true;
            if (el.paused && el.offsetParent !== null) {
              void el.play().catch(() => {});
            }
          }}
          onCanPlay={(e) => {
            const el = e.currentTarget;
            el.muted = true;
            if (el.paused && el.offsetParent !== null) {
              void el.play().catch(() => {});
            }
          }}
          autoPlay
          loop
          muted
          playsInline
          poster="/images/about-planet-poster.webp"
          className="h-full w-full object-cover select-none"
        >
          <source src="/video/about-planet.webm" type="video/webm" />
          <source src="/video/about-planet.mp4" type="video/mp4" />
        </video>
      );
    }

    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src="/images/about-planet-poster.webp"
        alt="Ayush Shetty floating miniature world with analog synth, vinyls, brass telescope, lantern, and sleeping fox"
        decoding="async"
        draggable={false}
        className="h-full w-full object-cover object-[28%_45%] md:object-center select-none"
      />
    );
  };

  const renderHotspotPins = (compact = false) => (
    <div className="pointer-events-none absolute inset-0 z-20">
      {HOTSPOTS.map((spot) => {
        const isActive = activeId === spot.id;
        const isHovered = hoveredId === spot.id;
        const highlighted = isActive || isHovered;

        return (
          <button
            key={spot.id}
            type="button"
            data-cursor="INSPECT"
            aria-label={`${spot.code}: ${spot.propLabel}`}
            aria-pressed={isActive}
            onMouseEnter={() => handleHoverHotspot(spot.id)}
            onMouseLeave={() => setHoveredId(null)}
            onFocus={() => handleHoverHotspot(spot.id)}
            onClick={() => handleSelectHotspot(spot.id, false)}
            style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
            className="pointer-events-auto group absolute -translate-x-1/2 -translate-y-1/2 p-1.5 focus:outline-none cursor-pointer"
          >
            {/* Outer breathing pulse ring */}
            <span
              className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-300 ${
                compact ? "h-5 w-5" : "h-7 w-7"
              } ${
                highlighted ? "scale-125 opacity-95" : "animate-ping opacity-55"
              }`}
              style={{
                border: `1.5px solid ${spot.accentHex}`,
                backgroundColor: highlighted
                  ? `${spot.accentHex}28`
                  : "transparent",
              }}
            />

            {/* Precision beacon core */}
            <span
              className={`relative flex items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 ${
                compact ? "h-4 w-4" : "h-6 w-6"
              } ${
                highlighted
                  ? "scale-115 bg-[#09090B]/95 shadow-[0_0_24px_rgba(214,180,140,0.55)]"
                  : "bg-[#09090B]/80 shadow-[0_0_14px_rgba(0,0,0,0.85)] group-hover:scale-110"
              }`}
              style={{
                borderColor: highlighted
                  ? spot.accentHex
                  : `${spot.accentHex}AA`,
              }}
            >
              <span
                className={`${compact ? "h-1.5 w-1.5" : "h-2 w-2"} rounded-full transition-transform duration-300 group-hover:scale-125`}
                style={{ backgroundColor: spot.accentHex }}
              />
            </span>

            {/* Floating micro-label on desktop hover/active */}
            {!compact && (
              <span
                className={`pointer-events-none absolute left-1/2 top-full mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/[0.12] bg-[#09090B]/90 px-2.5 py-0.5 font-mono text-[9px] tracking-[0.16em] text-[#F4F1EA] backdrop-blur-md transition-all duration-200 ${
                  highlighted
                    ? "translate-y-0 opacity-100"
                    : "translate-y-1 opacity-0 group-hover:translate-y-0 group-hover:opacity-100"
                }`}
              >
                <span style={{ color: spot.accentHex }}>
                  {spot.code.slice(0, 2)}
                </span>{" "}
                {spot.propLabel.toUpperCase()}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  return (
    <div id="about" className="relative w-full bg-[#09090B] text-[#F4F1EA]">
      {/* Standalone top bar */}
      {standalone && (
        <header className="relative z-40 flex items-center justify-between border-b border-white/[0.08] bg-[#09090B]/85 px-4 py-3.5 backdrop-blur-md md:fixed md:inset-x-0 md:top-0 md:border-b-0 md:bg-transparent md:px-8 md:py-6 md:backdrop-blur-none">
          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              data-cursor="HOME"
              onClick={() => audioEngine.playClickHarmonic()}
              className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#09090B]/80 px-3.5 py-2 font-mono text-[10px] tracking-[0.18em] text-[#F4F1EA] backdrop-blur-md transition-colors hover:border-[#D6B48C]/60 hover:text-[#D6B48C]"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#C89B6E]" />
              <span>MAIN WORLD</span>
            </Link>
            <span className="hidden sm:inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#09090B]/75 px-3.5 py-2 font-mono text-[10px] tracking-[0.16em] text-zinc-400 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C89B6E]" />
              BEYOND THE CODE
            </span>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="#hobbies"
              data-cursor="HOBBIES"
              onClick={() => audioEngine.playClickHarmonic()}
              className="hidden md:inline-flex items-center rounded-full border border-white/[0.08] bg-[#09090B]/75 px-3.5 py-2 font-mono text-[10px] tracking-[0.16em] text-zinc-300 backdrop-blur-md transition-colors hover:border-[#D6B48C]/50 hover:text-[#F4F1EA]"
            >
              HOBBIES
            </a>
            <a
              href="#community"
              data-cursor="COMMUNITY"
              onClick={() => audioEngine.playClickHarmonic()}
              className="hidden sm:inline-flex items-center rounded-full border border-white/[0.08] bg-[#09090B]/75 px-3.5 py-2 font-mono text-[10px] tracking-[0.16em] text-zinc-300 backdrop-blur-md transition-colors hover:border-[#D6B48C]/50 hover:text-[#F4F1EA]"
            >
              COMMUNITY
            </a>
            <button
              type="button"
              data-cursor={muted ? "UNMUTE" : "MUTE"}
              onClick={() => audioEngine.toggle()}
              aria-label={muted ? "Enable sound" : "Mute sound"}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-[#09090B]/75 px-3 py-2 font-mono text-[10px] tracking-[0.16em] text-zinc-300 backdrop-blur-md transition-colors hover:border-[#D6B48C]/50 hover:text-[#F4F1EA] cursor-pointer"
            >
              {muted ? (
                <VolumeX className="h-3.5 w-3.5 text-zinc-500" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-[#D6B48C]" />
              )}
              <span className="hidden sm:inline">
                {muted ? "MUTED" : "SOUND"}
              </span>
            </button>
          </div>
        </header>
      )}

      {/* ====================================================================
          SECTION 1 // LIVING PLANET HERO (2.5D PARALLAX & AMBIENT CANVAS)
      ==================================================================== */}
      <section
        ref={heroSectionRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="relative w-full overflow-hidden bg-[#09090B]"
      >
        {/* Desktop Stage (>= 768px) */}
        <div
          ref={desktopStageRef}
          className="relative hidden w-full overflow-hidden md:flex md:min-h-screen md:items-center md:justify-end"
          style={{ perspective: "1200px" }}
        >
          <div
            ref={desktopWorldRef}
            style={
              coverBox
                ? {
                    width: `${coverBox.width}px`,
                    height: `${coverBox.height}px`,
                    left: `${coverBox.left}px`,
                    top: `${coverBox.top}px`,
                    willChange: "transform",
                    transformStyle: "preserve-3d",
                  }
                : {
                    inset: 0,
                    willChange: "transform",
                    transformStyle: "preserve-3d",
                  }
            }
            className="absolute z-0 origin-center"
          >
            {renderPlanetMedia()}
          </div>

          {/* Live Golden Fireflies, Dandelion Seeds & Warm Lantern Glow Canvas */}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 h-full w-full"
          />

          {/* Smooth left-to-right gradient scrim + top/bottom obsidian blend */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10"
            style={{
              background:
                "linear-gradient(90deg, rgba(9,9,11,0.06) 0%, rgba(9,9,11,0.10) 44%, rgba(9,9,11,0.72) 60%, rgba(9,9,11,0.92) 78%, rgba(9,9,11,0.96) 100%)",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-24 bg-gradient-to-b from-[#09090B] via-[#09090B]/45 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-28 bg-gradient-to-t from-[#09090B] via-[#09090B]/55 to-transparent"
          />

          {/* Synced 2.5D Hotspot Beacons Layer */}
          <div
            ref={desktopHotspotsRef}
            style={
              coverBox
                ? {
                    width: `${coverBox.width}px`,
                    height: `${coverBox.height}px`,
                    left: `${coverBox.left}px`,
                    top: `${coverBox.top}px`,
                    willChange: "transform",
                    transformStyle: "preserve-3d",
                  }
                : {
                    inset: 0,
                    willChange: "transform",
                    transformStyle: "preserve-3d",
                  }
            }
            className="pointer-events-none absolute z-20 origin-center"
          >
            {renderHotspotPins(false)}
          </div>

          {/* Right-Side Editorial Story Panel */}
          <div className="relative z-30 w-full max-w-[46%] py-20 pr-8 pl-4 lg:max-w-[44%] lg:pr-14 xl:pr-20">
            <StoryPanel
              activeChapter={activeChapter}
              activeId={activeId}
              onSelect={(id) =>
                id === null
                  ? (audioEngine.playClickHarmonic(), setActiveId(null))
                  : handleSelectHotspot(id, false)
              }
            />
          </div>
        </div>

        {/* Mobile Stacked Layout (< 768px) */}
        <div className="flex flex-col md:hidden">
          <div className="relative aspect-video w-full overflow-hidden bg-[#09090B]">
            {renderPlanetMedia()}
            {renderHotspotPins(true)}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#09090B] to-transparent"
            />
          </div>

          <div className="relative z-20 -mt-4 px-5 pb-12 pt-2">
            <StoryPanel
              activeChapter={activeChapter}
              activeId={activeId}
              onSelect={(id) =>
                id === null
                  ? (audioEngine.playClickHarmonic(), setActiveId(null))
                  : handleSelectHotspot(id, false)
              }
              mobile
            />
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 2 // HOBBIES & OBSESSIONS EDITORIAL GRID
      ==================================================================== */}
      <section
        id="hobbies"
        className="relative border-t border-white/[0.06] bg-[#09090B] px-5 py-20 md:px-10 md:py-28 lg:px-16"
      >
        <div className="pointer-events-none absolute inset-0 telemetry-grid opacity-30" />

        <div className="relative z-10 mx-auto max-w-6xl">
          <div className="mb-12 flex flex-col gap-5 border-b border-white/[0.08] pb-8 md:flex-row md:items-end md:justify-between">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#111114]/80 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-[#D6B48C]">
                <Flame className="h-3 w-3 text-[#C89B6E]" />
                <span>CHAPTER 01 // OFF THE CLOCK</span>
              </div>
              <h2 className="font-display text-3xl font-extrabold uppercase tracking-[-0.03em] text-[#F4F1EA] sm:text-5xl">
                Hobbies &amp;{" "}
                <span className="font-serif italic font-normal lowercase tracking-normal text-[#D6B48C]">
                  obsessions.
                </span>
              </h2>
            </div>

            <p className="max-w-md text-sm leading-relaxed text-zinc-400">
              What fills the quiet hours and restless weekends: scale model
              cars, late-night vinyl loops, camera lenses, and chasing horizons
              across new cities.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {HOBBIES.map((hobby) => (
              <article
                key={hobby.index}
                data-cursor="EXPLORE"
                onMouseEnter={() => audioEngine.playHoverTick()}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111114]/80 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#C89B6E]/45 hover:shadow-[0_24px_60px_rgba(0,0,0,0.55)] sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-mono text-[10px] tracking-[0.2em] text-zinc-400">
                      <span className="text-[#C89B6E]">{hobby.index}</span>
                      {" // "}
                      {hobby.code}
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] transition-colors group-hover:border-[#C89B6E]/40">
                      {renderHobbyIcon(hobby.icon, hobby.accentHex)}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-2xl font-bold tracking-[-0.02em] text-[#F4F1EA] sm:text-[1.75rem]">
                    {hobby.title}{" "}
                    <span
                      className="font-serif italic font-normal"
                      style={{ color: hobby.accentHex }}
                    >
                      {hobby.serifAccent}
                    </span>
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                    {hobby.description}
                  </p>

                  <ul className="mt-5 space-y-2 border-t border-white/[0.07] pt-4">
                    {hobby.details.map((line) => (
                      <li
                        key={line}
                        className="flex items-start gap-2.5 text-xs leading-relaxed text-zinc-400 sm:text-[13px]"
                      >
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: hobby.accentHex }}
                        />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/[0.06] pt-4 font-mono text-[10px] tracking-[0.18em] text-zinc-500">
                  <span>{hobby.badge}</span>
                  <span className="text-[#C89B6E]/80 transition-colors group-hover:text-[#D6B48C]">
                    FIELD NOTES
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 3 // HUMAN & COMMUNITY ACHIEVEMENTS SHOWCASE
      ==================================================================== */}
      <section
        id="community"
        className="relative border-t border-white/[0.06] bg-[#09090B] px-5 py-20 md:px-10 md:py-28 lg:px-16"
      >
        <div className="relative z-10 mx-auto max-w-6xl">
          <div className="mb-14 flex flex-col gap-5 border-b border-white/[0.08] pb-8 md:flex-row md:items-end md:justify-between">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#111114]/80 px-3 py-1 font-mono text-[10px] tracking-[0.2em] text-[#D6B48C]">
                <HeartHandshake className="h-3 w-3 text-[#C89B6E]" />
                <span>CHAPTER 02 // PEOPLE &amp; PURPOSE</span>
              </div>
              <h2 className="font-display text-3xl font-extrabold uppercase tracking-[-0.03em] text-[#F4F1EA] sm:text-5xl">
                Human &amp; Community{" "}
                <span className="font-serif italic font-normal lowercase tracking-normal text-[#D6B48C]">
                  achievements.
                </span>
              </h2>
            </div>

            <p className="max-w-md text-sm leading-relaxed text-zinc-400">
              Leading student well-being teams, mentoring children in Bengaluru,
              directing campus culture, and building friendships across borders.
            </p>
          </div>

          <div className="space-y-8">
            {COMMUNITY_ACHIEVEMENTS.map((item) => {
              const hasPhotos = item.photos.length > 0;
              return (
                <article
                  key={item.id}
                  onMouseEnter={() => audioEngine.playHoverTick()}
                  className="overflow-hidden rounded-3xl border border-white/[0.08] bg-[#111114]/75 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.45)] transition-colors hover:border-[#C89B6E]/35 sm:p-8 lg:p-10"
                >
                  <div
                    className={`grid grid-cols-1 gap-8 ${
                      hasPhotos ? "lg:grid-cols-12 lg:items-center" : ""
                    }`}
                  >
                    {/* Editorial Narrative Column */}
                    <div
                      className={
                        hasPhotos ? "space-y-5 lg:col-span-6" : "space-y-5"
                      }
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 font-mono text-[10px] tracking-[0.18em] text-[#D6B48C]">
                          {renderCommunityIcon(item.icon)}
                          <span>
                            {`${item.index} // ${item.eyebrow}`}
                          </span>
                        </div>
                        <span className="font-mono text-[10px] tracking-[0.16em] text-zinc-400">
                          {item.location.toUpperCase()}
                        </span>
                      </div>

                      <div>
                        <div className="font-mono text-[11px] tracking-[0.16em] text-[#C89B6E]">
                          {item.role.toUpperCase()}
                        </div>
                        <h3 className="mt-1.5 font-display text-3xl font-bold leading-[1.04] tracking-[-0.03em] text-[#F4F1EA] sm:text-4xl">
                          {item.organization}{" "}
                          <span className="font-serif italic font-normal text-[#D6B48C]">
                            {item.serifAccent}
                          </span>
                        </h3>
                      </div>

                      <p className="text-sm leading-relaxed text-zinc-300 sm:text-[15px]">
                        {item.summary}
                      </p>

                      <ul className="space-y-2.5 border-t border-white/[0.08] pt-4">
                        {item.highlights.map((bullet) => (
                          <li
                            key={bullet}
                            className="flex items-start gap-2.5 text-xs leading-relaxed text-zinc-300 sm:text-[13px]"
                          >
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C89B6E]" />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] tracking-[0.1em] text-zinc-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Real Photography Column */}
                    {hasPhotos && (
                      <div
                        className={`lg:col-span-6 grid gap-4 ${
                          item.photos.length > 1
                            ? "grid-cols-1 sm:grid-cols-2"
                            : "grid-cols-1"
                        }`}
                      >
                        {item.photos.map((photo) => (
                          <figure
                            key={photo.src}
                            className="group overflow-hidden rounded-2xl border border-white/[0.08] bg-[#09090B]"
                          >
                            <div
                              className={`relative w-full overflow-hidden ${
                                item.photos.length === 1
                                  ? "aspect-[4/3] sm:aspect-[16/11]"
                                  : "aspect-[4/5]"
                              }`}
                            >
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={photo.src}
                                alt={photo.alt}
                                decoding="async"
                                loading="lazy"
                                style={{ objectPosition: photo.objectPosition }}
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                              />
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#09090B]/80 to-transparent"
                              />
                            </div>
                            <figcaption className="border-t border-white/[0.06] px-3.5 py-2.5 font-mono text-[10px] tracking-[0.12em] text-zinc-400">
                              {photo.caption}
                            </figcaption>
                          </figure>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ====================================================================
          FOOTER // BACK TO MAIN WORLD MAGNETIC CTA
      ==================================================================== */}
      <footer className="relative border-t border-white/[0.08] bg-[#09090B] px-5 py-16 md:px-10 md:py-24">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-8 text-center md:flex-row md:text-left">
          <div className="space-y-2">
            <div className="font-mono text-[10px] tracking-[0.22em] text-[#C89B6E]">
              END OF DISPATCH // BENGALURU &amp; KARKALA
            </div>
            <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-[#F4F1EA] sm:text-3xl">
              Ready to step back into the{" "}
              <span className="font-serif italic font-normal text-[#D6B48C]">
                main studio?
              </span>
            </h2>
          </div>

          <MagneticButtonWrap>
            <Link
              href="/"
              data-cursor="HOME"
              onClick={() => audioEngine.playClickHarmonic()}
              className="group inline-flex items-center gap-3 rounded-full border border-[#C89B6E]/60 bg-[#111114] px-7 py-4 font-mono text-xs tracking-[0.2em] text-[#F4F1EA] shadow-[0_14px_40px_rgba(200,155,110,0.16)] transition-all hover:border-[#D6B48C] hover:bg-[#C89B6E] hover:text-[#09090B]"
            >
              <span>BACK TO MAIN WORLD → /</span>
              <ArrowRight className="h-4 w-4 text-[#D6B48C] transition-transform group-hover:translate-x-1 group-hover:text-[#09090B]" />
            </Link>
          </MagneticButtonWrap>
        </div>
      </footer>
    </div>
  );
}

interface StoryPanelProps {
  activeChapter: HotspotChapter | null;
  activeId: HotspotId | null;
  onSelect: (id: HotspotId | null) => void;
  mobile?: boolean;
}

function StoryPanel({
  activeChapter,
  activeId,
  onSelect,
  mobile = false,
}: StoryPanelProps) {
  return (
    <div className="space-y-5">
      {/* Eyebrow + Hint */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-[#111114]/80 px-3 py-1 backdrop-blur-md">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{
              backgroundColor: activeChapter?.accentHex ?? "#C89B6E",
            }}
          />
          <span className="font-mono text-[10px] tracking-[0.2em] text-[#D6B48C]">
            {activeChapter ? activeChapter.code : "BEYOND THE CODE // AYUSH"}
          </span>
        </div>

        <span className="font-mono text-[10px] tracking-[0.16em] text-zinc-400">
          {activeChapter
            ? activeChapter.propLabel.toUpperCase()
            : "HOVER OR TAP BEACONS"}
        </span>
      </div>

      {/* Main Editorial Card */}
      <div className="rounded-2xl border border-white/[0.09] bg-[#111114]/78 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.55)] backdrop-blur-xl sm:p-6">
        {activeChapter ? (
          <div key={activeChapter.id} className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold leading-[1.02] tracking-[-0.03em] text-[#F4F1EA] sm:text-3xl lg:text-[2.15rem]">
                  {activeChapter.title}{" "}
                  <span
                    className="font-serif italic font-normal"
                    style={{ color: activeChapter.accentHex }}
                  >
                    {activeChapter.serifAccent}
                  </span>
                </h2>
              </div>
              <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/[0.1] bg-white/[0.03]">
                {renderChapterIcon(
                  activeChapter.icon,
                  activeChapter.accentHex
                )}
              </span>
            </div>

            <p className="text-sm leading-relaxed text-zinc-300 sm:text-[15px]">
              {activeChapter.summary}
            </p>

            <ul className="space-y-2 border-t border-white/[0.08] pt-3.5">
              {activeChapter.highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-xs leading-relaxed text-zinc-300 sm:text-[13px]"
                >
                  <span
                    className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: activeChapter.accentHex }}
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {activeChapter.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] tracking-[0.1em] text-zinc-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <h1 className="font-display text-2xl font-bold leading-[1.02] tracking-[-0.03em] text-[#F4F1EA] sm:text-3xl lg:text-[2.25rem]">
                Life beyond{" "}
                <span className="font-serif italic font-normal text-[#D6B48C]">
                  the screen.
                </span>
              </h1>
              <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#C89B6E]/30 bg-[#C89B6E]/10">
                <Sparkles className="h-3.5 w-3.5 text-[#D6B48C]" />
              </span>
            </div>

            <p className="text-sm leading-relaxed text-zinc-300 sm:text-[15px]">
              Raised between coastal Karnataka and Bengaluru, my days are shaped
              by analog music, 1:64 HotWheels collecting, quiet stargazing,
              student mental health advocacy, and the communities I get to walk
              alongside.
            </p>

            <div className="grid grid-cols-1 gap-2.5 border-t border-white/[0.08] pt-3.5 sm:grid-cols-2">
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
                <div className="font-mono text-[9px] tracking-[0.18em] text-[#C89B6E]">
                  COMMUNITY ROOTS
                </div>
                <div className="mt-1 text-xs leading-snug text-zinc-300">
                  COPE NMAMIT, Diya Ghar, 10+ Campus Clubs &amp; Shiphouse Bali
                </div>
              </div>
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
                <div className="font-mono text-[9px] tracking-[0.18em] text-[#C89B6E]">
                  EXPLORE THIS WORLD
                </div>
                <div className="mt-1 text-xs leading-snug text-zinc-300">
                  {mobile
                    ? "Tap a glowing beacon or topic pill below."
                    : "Hover or click the 4 glowing beacons on the planet."}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Interactive Topic Pills (Overview + 01..04) */}
      <div
        className="flex flex-wrap items-center gap-1.5"
        role="tablist"
        aria-label="About Ayush world chapters"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeId === null}
          data-cursor="RESET"
          onClick={() => onSelect(null)}
          className={`rounded-full border px-3 py-1.5 font-mono text-[10px] tracking-[0.14em] transition-all cursor-pointer ${
            activeId === null
              ? "border-[#C89B6E]/70 bg-[#C89B6E]/15 text-[#F4F1EA]"
              : "border-white/[0.08] bg-[#111114]/70 text-zinc-400 hover:border-white/25 hover:text-zinc-200"
          }`}
        >
          OVERVIEW
        </button>

        {HOTSPOTS.map((spot) => {
          const selected = activeId === spot.id;
          return (
            <button
              key={spot.id}
              type="button"
              role="tab"
              aria-selected={selected}
              data-cursor="TOPIC"
              onClick={() => onSelect(spot.id)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[10px] tracking-[0.13em] transition-all cursor-pointer ${
                selected
                  ? "border-[#D6B48C]/70 bg-white/[0.1] text-[#F4F1EA]"
                  : "border-white/[0.08] bg-[#111114]/70 text-zinc-400 hover:border-white/25 hover:text-zinc-200"
              }`}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: spot.accentHex }}
              />
              <span>{spot.code.slice(0, 2)}</span>
              <span>{spot.shortLabel.toUpperCase()}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
