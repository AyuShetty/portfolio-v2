# Hey, I'm Ayush Shetty

Welcome to the repo behind [ayushetty.me](https://ayushetty.me).

If you're a recruiter, a founder, a fellow builder, or someone who just clicked a random link at 2 AM, glad you're here.

## Why I built this

Most portfolios feel like a static PDF wrapped in a dark theme. You scroll for five seconds, skim three bullet points, and bounce.

I didn't want that. Every project I've worked on came from a real itch or a real problem in front of me:

- **Job Apply Pilot** started because applying to a handful of jobs manually in today's market gets you nowhere, and burning hours every day repeating the same forms takes away time you could spend building and learning.
- **Facial-Keygen** was my engineering major project, and I spent two years perfecting deterministic cryptographic key generation from live facial geometry.
- **3 Years at Avarch LLC** covers everything I shipped across EIPsInsight v2 and v4, EIPsInsight Academy / Eth.Ed, and the EtherWorld iOS app.
- **AirGesture** was built on a lecturer's request so they could control classroom slides without staying glued to a podium.
- **Local AI Infrastructure** was my first AI orchestration setup, built to make local AI useful for everyday workflows before multi-agent tooling became a thing.
- **AgenTip** came out of mentoring and building an x402 USDC micropayment rail on Base L2 for a hackathon.
- **Customised AI Tutors** are private, syllabus-grounded study systems built for clients (kept clean and privacy-safe here, with a button if you want one built for yourself).
- **DieCast HotWheels Market** was the architectural blueprint for a 1:64 collector marketplace before adapting it to a client's preferred stack.
- **CityOS & TraceGrid (Work In Progress)** are what I'm building right now: streamlining city-wide civic fixes, and learning OSINT to build a cybercrime investigation workbench.

## The vision

The idea was to make the entire site feel like one connected journey instead of isolated pages.

1. You land on **Home (`/`)** with an interactive WebGL sculpture, a 3D corridor where only the surrounding tunnel rolls while the project cards stay upright, an interactive **Atelier Terminal** (`whoami`, `experience`, `projects`, `stack`), and a physics skill arena.
2. You jump into **About (`/about`)**, a 53-piece 3D spiral of photos, hackathons, student leadership, and late nights, plus a vinyl editorial archive.
3. Scrolling past the bottom of About takes you into the **Projects Showcase (`/projects`)**, and from there each project opens into its own **custom-themed one-page microsite (`/projects/[id]`)** with its own color world, interactive lab, real screenshot, and live deployment or **standalone interactive showcase (`/showcase/[id]`)**.
4. Keep scrolling at the bottom of any project page and it carries you straight into the next one.

## Stack

- **Framework:** Next.js 16 (App Router, Turbopack), React 19, TypeScript
- **3D & Motion:** Three.js, `@react-three/fiber`, `@react-three/drei`, GSAP (`ScrollTrigger`), Lenis
- **Styling & Icons:** Tailwind CSS v4, Lucide React
- **Audio & Telemetry:** Custom Web Audio synth engine + lightweight analytics

## Run it locally

```bash
git clone https://github.com/AyuShetty/portfolio-v2.git
cd portfolio-v2
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Say hi

Always happy to talk systems, AI orchestration, Web3 tooling, or full-stack product engineering.

- **Website:** [ayushetty.me](https://ayushetty.me) (old portfolio archived at `v1.ayushetty.me`)
- **Email:** [ayush.avarch@gmail.com](mailto:ayush.avarch@gmail.com)
- **GitHub:** [@AyuShetty](https://github.com/AyuShetty)
- **LinkedIn:** [linkedin.com/in/ayushetty](https://linkedin.com/in/ayushetty)
- **X:** [@AyuShettyEth](https://x.com/AyuShettyEth)
