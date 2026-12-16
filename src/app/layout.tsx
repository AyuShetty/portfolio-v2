import type { Metadata } from "next";
import {
  Syne,
  Instrument_Serif,
  Space_Grotesk,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";
import { FilmGrain } from "@/components/FilmGrain";
import { AnalyticsTracker } from "@/components/AnalyticsTracker";
import { GlobalThemeProvider } from "@/components/GlobalThemeProvider";

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://ayushetty.me"),
  title: {
    default: "Ayush N Shetty — Full-Stack Product Engineer & AI/Web3 Systems Builder",
    template: "%s | Ayush N Shetty",
  },
  description:
    "Interactive WebGL portfolio of Ayush N Shetty — Full-Stack Product Engineer & AI/Web3 Systems Builder in Bengaluru, India. Built EIPsInsight v2.0 (ETH ESP-backed) at Avarch LLC, Job Apply Pilot, Facial-Keygen, Customised AI Tutors, DieCast HotWheels Market, AirGesture, AgenTip, and InterTalk Local AI.",
  keywords: [
    "Ayush N Shetty",
    "Ayush Shetty",
    "AyuShetty",
    "Full-Stack Product Engineer",
    "AI Systems Builder",
    "Web3 Engineer",
    "Bengaluru Software Engineer",
    "NMAM Institute of Technology",
    "Avarch LLC",
    "EIPsInsight",
    "EtherWorld",
    "TypeScript",
    "Next.js",
    "Python",
    "FastAPI",
    "Three.js",
    "WebGL",
    "Multi-Agent AI Systems",
    "Computer Vision",
  ],
  authors: [{ name: "Ayush N Shetty", url: "https://ayushetty.me" }],
  creator: "Ayush N Shetty",
  publisher: "Ayush N Shetty",
  alternates: {
    canonical: "https://ayushetty.me",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/favicon.ico",
  },
  openGraph: {
    title: "Ayush N Shetty — Craft & Architecture",
    description:
      "Full-Stack Product Engineer & AI/Web3 Systems Builder in Bengaluru, India. Interactive WebGL portfolio featuring Job Apply Pilot, Facial-Keygen, Avarch LLC, AirGesture, AgenTip, Customised AI Tutors, and DieCast Market.",
    url: "https://ayushetty.me",
    siteName: "Ayush N Shetty",
    locale: "en_IN",
    images: [
      {
        url: "/images/ayush-portrait.jpeg",
        width: 1200,
        height: 1200,
        alt: "Ayush N Shetty — Full-Stack Product Engineer & AI/Web3 Systems Builder",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ayush N Shetty — Craft & Architecture",
    description:
      "Full-Stack Product Engineer & AI/Web3 Systems Builder in Bengaluru, India.",
    creator: "@ayushshetty",
    images: ["/images/ayush-portrait.jpeg"],
  },
};

const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": "https://ayushetty.me/#person",
      name: "Ayush N Shetty",
      alternateName: ["Ayush Shetty", "AyuShetty"],
      url: "https://ayushetty.me",
      image: "https://ayushetty.me/images/ayush-portrait.jpeg",
      jobTitle: "Full-Stack Product Engineer & AI/Web3 Systems Builder",
      description:
        "Full-Stack Product Engineer and AI/Web3 Systems Builder based in Bengaluru, India. B.Tech ISE graduate from NMAM Institute of Technology (2022-2026). Former Product Engineering Intern at Avarch LLC contributing to Ethereum ESP-backed EIPsInsight v2.0, author of 250+ technical articles at EtherWorld, President of COPE NMAMIT, and mentor at Diya Ghar.",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Bengaluru",
        addressRegion: "Karnataka",
        addressCountry: "IN",
      },
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "NMAM Institute of Technology",
        department: "Information Science and Engineering (B.Tech ISE, 2022-2026)",
      },
      worksFor: {
        "@type": "Organization",
        name: "Avarch LLC",
        url: "https://github.com/AvarchLLC",
      },
      sameAs: [
        "https://github.com/AyuShetty",
        "https://www.linkedin.com/in/ayushnshetty/",
        "https://x.com/ayushshetty",
        "https://ayushetty.me",
        "https://ayushetty.me",
      ],
      knowsAbout: [
        "TypeScript",
        "Next.js",
        "Python",
        "FastAPI",
        "Three.js",
        "WebGL",
        "Ethereum EIPs",
        "Multi-Agent AI Systems",
        "Computer Vision",
        "PostgreSQL",
        "C#",
        "ASP.NET Core",
      ],
      award: [
        "Ethereum Ecosystem Support Program (ESP) Backed Contributor — EIPsInsight v2.0",
        "250+ Technical Articles Published at EtherWorld",
        "President, COPE NMAMIT",
        "Diya Ghar Student Mentorship",
      ],
    },
    {
      "@type": "WebSite",
      "@id": "https://ayushetty.me/#website",
      url: "https://ayushetty.me",
      name: "Ayush N Shetty — Craft & Architecture",
      description:
        "Interactive WebGL portfolio of Ayush N Shetty — Full-Stack Product Engineer & AI/Web3 Systems Builder.",
      publisher: {
        "@id": "https://ayushetty.me/#person",
      },
      inLanguage: "en-IN",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${syne.variable} ${instrumentSerif.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} dark`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("ayu-ambient-tone");if(t==="day"||t==="night"){document.documentElement.dataset.ambientTone=t;}}catch(e){}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(STRUCTURED_DATA),
          }}
        />
      </head>
      <body className="min-h-screen bg-[#09090B] text-[#F4F1EA] font-sans antialiased selection:bg-[#D6B48C] selection:text-[#09090B] overflow-x-hidden">
        <AnalyticsTracker />
        <GlobalThemeProvider />
        {children}
        <FilmGrain />
      </body>
    </html>
  );
}
