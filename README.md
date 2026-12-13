<p align="center">
  <img src="docs/readme/header.svg" alt="Castly: The discovery and AI intelligence layer that directs listeners to the original podcast" width="100%" />
</p>

<p align="center">
  <a href="https://github.com/mahmoudteirdev/Castly"><img src="https://img.shields.io/badge/GitHub-mahmoudteirdev%2FCastly-201e1d?style=flat-square&logo=github" alt="GitHub Repo" /></a>
  <img src="https://img.shields.io/badge/React-18.3-201e1d?style=flat-square&logo=react" alt="React 18" />
  <img src="https://img.shields.io/badge/Vite-6-ec3013?style=flat-square&logo=vite&logoColor=white" alt="Vite 6" />
  <img src="https://img.shields.io/badge/D3.js-7.9-ec3013?style=flat-square&logo=d3dotjs&logoColor=white" alt="D3.js" />
  <img src="https://img.shields.io/badge/License-MIT-201e1d?style=flat-square" alt="License MIT" />
</p>

---

## Table of Contents

- [Visual Preview 📸](#visual-preview-)
- [System Architecture 🗺️](#system-architecture-️)
- [About The Project 👨‍💻](#about-the-project-)
- [Tech Stack & Routes Matrix 🧰](#tech-stack--routes-matrix-)
- [Getting Started 🚀](#getting-started-)
- [Security, Testing & Documentation 🛡️](#security-testing--documentation-️)
- [License & GitHub Activity 📈](#license--github-activity-)

---

## Visual Preview 📸

| Desktop Home | Global Podcast Atlas | Mobile Responsive |
| :---: | :---: | :---: |
| <img src="docs/screenshots/home-hero.png" alt="Desktop Home View" width="100%" /> | <img src="docs/screenshots/atlas-intelligence.png" alt="Global Podcast Atlas View" width="100%" /> | <img src="docs/screenshots/mobile-home.png" alt="Mobile Responsive View" width="240" /> |

---

## System Architecture 🗺️

```mermaid
flowchart LR
  User["Listener / Browser"] --> App["Castly React SPA (Vite)"]
  App -->|"Multi-Source Search & Charts"| Sources["/api/sources & /api/charts"]
  Sources --> Apple["Apple Podcasts + Top Charts"]
  Sources --> PI["Podcast Index (4M+ Shows)"]
  Sources --> Fyyd["Fyyd Open Directory"]
  App -->|"RSS Feed & Website Link"| RSS["/api/rss (Vercel Serverless)"]
  App -->|"Optional Summary / Chat"| AI["/api/ai (LLM or Local Fallback)"]
  App -->|"Persist Library & Preferences"| Store[("localStorage")]
  App -->|"Redirect to Original Show"| Original["Official Site / Apple / Spotify / YouTube / RSS / Pocket Casts / Overcast"]
```

---

## About The Project 👨‍💻

```yaml
project:
  name: Castly
  author: Mahmoud Teir
  github: https://github.com/mahmoudteirdev/Castly
  purpose: >
    The discovery and AI intelligence layer for podcasts. Castly helps listeners
    search by natural language, explore global podcast scenes on an interactive
    world atlas, inspect AI summaries and learning paths, and jump directly to
    the original podcast and episode on official platforms.

architecture:
  framework: React 18 + Vite 6
  visualization: D3.js + TopoJSON (world-atlas)
  apis: Apple Search & Charts + Podcast Index + Fyyd + Vercel Serverless (/api/ai, /api/rss, /api/sources, /api/charts)
  persistence: Browser localStorage + OPML/JSON Import & Export

key_capabilities:
  - Direct-to-Original routing (Apple Podcasts, Official Website, RSS Feed, Spotify, YouTube)
  - Natural-language discovery combining a curated global atlas with live iTunes directory results
  - Interactive D3 Global Podcast Atlas across 92 mapped countries with zoom, tooltips, and regional picks
  - 31 Intelligence tools (Episode Chat, Cross-Show Q&A, Debate Mode, Podcast-to-Notes, Knowledge Graph, Smart Skip)
  - Persistent Mini-Player, Web Speech TTS audio previews, and 5-language podcast learning ladders
```

---

## Tech Stack & Routes Matrix 🧰

<p>
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg" alt="React" width="32" height="32" />
  &nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vitejs/vitejs-original.svg" alt="Vite" width="32" height="32" />
  &nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg" alt="JavaScript" width="32" height="32" />
  &nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/d3js/d3js-original.svg" alt="D3.js" width="32" height="32" />
  &nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg" alt="CSS3" width="32" height="32" />
  &nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vitest/vitest-original.svg" alt="Vitest" width="32" height="32" />
  &nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vercel/vercel-original.svg" alt="Vercel" width="32" height="32" />
</p>

| Route / Module | Purpose | Access |
|---|---|---|
| `#/` (`HomePage`) | Natural-language discovery hero, trending shows, topic grid, hidden gems | Public |
| `#/atlas` (`AtlasPage`) | Interactive D3 Global Podcast Atlas + live regional directory | Public |
| `#/search` (`SearchPage`) | Faceted filter engine + live iTunes Search API results | Public |
| `#/podcast/:id` (`PodcastPage`) | Show metadata, live episodes, ratings/reviews, **Listen to Original Podcast** links | Public |
| `#/episode/:id` (`EpisodePage`) | Audio/TTS preview player, Smart Skip, chapters, transcript, **Open Original Episode** | Public |
| `#/topics` (`TopicsPage`) | 3-level Topic Universe knowledge explorer | Public |
| `#/learning` & `#/language` | Structured AI learning path & 5-language podcast lessons | Public |
| `#/features` (`IntelligencePage`) | 31 interactive AI discovery, synthesis, notes, and radar tools | Public |
| `#/creator` (`CreatorPage`) | Dynamic creator analytics, profile editor, RSS submission | Public |
| `#/library` & `#/profile` | Saved episodes, Collections CRUD, OPML/JSON import & backup | Local Session |

---

## Getting Started 🚀

### 1. Prerequisites
- **Node.js** `>= 20` (tested on `v26.13.1`)
- **npm** `>= 10` (tested on `11.20.0`)

### 2. Clone & Install

```bash
git clone https://github.com/mahmoudteirdev/Castly.git
cd Castly
npm install
```

### 3. Environment Variables

Copy `.env.example` to `.env.local` if you want to enable a live LLM provider for `/api/ai` (optional — Castly falls back to its grounded local engine when no key is set):

```bash
cp .env.example .env.local
```

| Variable | Description | Required |
|---|---|---|
| `PODCASTINDEX_KEY` | Free API key from `api.podcastindex.org` (4M+ shows) | Optional |
| `PODCASTINDEX_SECRET` | Free API secret from `api.podcastindex.org` | Optional |
| `GEMINI_API_KEY` | Google Gemini API key for `/api/ai` | Optional |
| `OPENAI_API_KEY` | OpenAI API key for `/api/ai` | Optional |
| `ANTHROPIC_API_KEY` | Anthropic API key for `/api/ai` | Optional |

### 4. Run & Verify Commands

```bash
npm run dev      # Start Vite development server
npm test         # Run Vitest unit & UI integration tests
npm run build    # Build production bundle into dist/
npm run preview  # Preview production build locally
```

---

## Security, Testing & Documentation 🛡️

- **Safe Redirection & RSS Validation**: External podcast/episode links open with `rel="noopener noreferrer"`; `/api/rss` validates `http(s)` URLs and handles upstream failures gracefully.
- **No Exposed Secrets**: `.env*` files are git-ignored; LLM keys stay strictly on Vercel serverless functions (`/api/ai`).
- **Automated Verification**: 16 Vitest unit & React Testing Library integration tests (`npm test`) covering query parsing, OPML parsing, original-link generation, auth validation, library CRUD, reviews, Creator submission, and all 31 intelligence views.
- **Detailed Documentation**:
  - [Technical Design](docs/TECHNICAL_DESIGN.md)
  - [UI Design System](docs/UI_DESIGN_SYSTEM.md)

---

## License & GitHub Activity 📈

Licensed under the **MIT License** — built by **Mahmoud Teir** (`mahmoudteirdev`).

<p align="center">
  <img src="https://github-readme-stats.vercel.app/api?username=mahmoudteirdev&show_icons=true&theme=default&hide_border=true" alt="Mahmoud Teir GitHub Stats" height="165" />
  <img src="https://github-readme-stats.vercel.app/api/top-langs/?username=mahmoudteirdev&layout=compact&hide_border=true" alt="Top Languages" height="165" />
</p>
