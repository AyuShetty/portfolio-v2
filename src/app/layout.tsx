import type { Metadata } from "next";
import {
  Syne,
  Instrument_Serif,
  Space_Grotesk,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";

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
  metadataBase: new URL("https://v2.ayushetty.me"),
  title: "Ayush Shetty — Craft & Architecture",
  description:
    "Interactive WebGL portfolio of Ayush N Shetty — Full-Stack Product Engineer & AI/Web3 Systems Builder.",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/favicon.ico",
  },
  openGraph: {
    title: "Ayush Shetty — Craft & Architecture",
    description:
      "Interactive WebGL portfolio of Ayush N Shetty — Full-Stack Product Engineer & AI/Web3 Systems Builder.",
    url: "https://v2.ayushetty.me",
    siteName: "Ayush Shetty",
    images: [{ url: "/favicon.ico", alt: "Ayush Shetty" }],
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Ayush Shetty — Craft & Architecture",
    description:
      "Interactive WebGL portfolio of Ayush N Shetty — Full-Stack Product Engineer & AI/Web3 Systems Builder.",
    images: ["/favicon.ico"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${syne.variable} ${instrumentSerif.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable} dark`}
    >
      <body className="min-h-screen bg-[#09090B] text-[#F4F1EA] font-sans antialiased selection:bg-[#D6B48C] selection:text-[#09090B] overflow-x-hidden">
        {children}
        <div
          aria-hidden="true"
          className="film-grain fixed inset-0 z-[65]"
        />
      </body>
    </html>
  );
}
