# AETHRIX — 3D Interactive Developer Portfolio

AETHRIX is the personal portfolio of **Sanchit Marwah**, built as an immersive, interactive experience rather than a conventional developer landing page. It combines a cosmic visual environment, 3D elements, cinematic motion, selected projects, an interactive technology showcase, live GitHub activity and a browser-based web-swinging Game Mode.

<p align="center">
  <a href="https://aethrix-sanchit.vercel.app/"><strong>Live Portfolio ↗</strong></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/Sanchit0307/AETHRIX"><strong>Source Code ↗</strong></a>
</p>

---

## Overview

The visual direction is intentionally minimal and cinematic: a dark starfield, restrained typography, layered depth and motion that supports the content instead of overwhelming it.

### Experience and features

- **Immersive 3D environment** — a cosmic visual backdrop and WebGL-powered 3D elements.
- **Cinematic motion** — scroll-driven transitions, reveal sequences and smooth scrolling.
- **Selected projects** — an interactive showcase for work including Delhi NCR Complaint Portal and CampusVoice.
- **Interactive tech stack** — technology cards that can be flipped to explore how each tool fits into the workflow.
- **GitHub dashboard** — public repository information, contribution activity and developer activity.
- **Web-swinging Game Mode** — an optional interactive experience with desktop keyboard/mouse controls and mobile hybrid touch controls.
- **Responsive layout** — portfolio sections and navigation adapt to desktop and mobile screens.
- **Returning-visitor welcome** — a lightweight, session-aware welcome prompt for returning visitors.
- **Contact and résumé** — direct contact information and résumé access.
- **SEO and security foundations** — metadata, sitemap, robots configuration and baseline HTTP security headers. The CSP is currently configured in Report-Only mode while compatibility is monitored.

## Screenshots

The screenshots below are intended to show the real interface: the home experience, selected projects, GitHub dashboard and interactive technology cards.

> Screenshot assets are being added under `docs/screenshots/`. Once those files are present on this branch, the images will render here.

<p align="center">
  <img src="./docs/screenshots/home.webp" alt="AETHRIX home page with its cosmic starfield hero" width="48%" />
  <img src="./docs/screenshots/projects.webp" alt="AETHRIX selected projects showcase" width="48%" />
</p>

<p align="center">
  <img src="./docs/screenshots/dashboard.webp" alt="AETHRIX GitHub developer activity dashboard" width="48%" />
  <img src="./docs/screenshots/tech-stack.webp" alt="AETHRIX interactive technology stack cards" width="48%" />
</p>

## Technology stack

| Technology | Role |
|---|---|
| React 19 | Component-based user interface |
| TypeScript | Typed application logic |
| Three.js | WebGL-based 3D rendering |
| React Three Fiber | Declarative React renderer for Three.js |
| Drei | Helpers and abstractions for React Three Fiber |
| GSAP | Timeline-based animation and scroll-triggered motion |
| Lenis | Smooth scrolling |
| Tailwind CSS 4 | Utility-first styling |
| Vite | Development server and production bundler |
| Oxlint | Static analysis and linting |
| Git & GitHub | Version control and source hosting |
| Vercel | Deployment and hosting |

The project also uses browser APIs, CSS, SVG and standard web platform capabilities for responsive interaction, accessibility and the Game Mode input system.

## Getting started

### Prerequisites

- Node.js (use a current LTS release)
- npm

### Installation

```bash
git clone https://github.com/Sanchit0307/AETHRIX.git
cd AETHRIX
npm install
```

### Run locally

```bash
npm run dev
```

Vite prints the local development URL in the terminal (typically `http://localhost:5173`).

### Quality checks and production build

```bash
npm run lint
npm run build
npm run preview
```

- `npm run lint` runs Oxlint.
- `npm run build` runs TypeScript project build checks and creates the production bundle.
- `npm run preview` serves the production build locally after building.

## Game Mode controls

Game Mode is an optional experience launched from the gamepad icon in the navigation.

- **Desktop:** use the on-screen instructions and keyboard shortcut `Alt + Shift + W` to activate; press `Escape` to exit. Mouse input controls web attachment and swinging.
- **Mobile:** launch Game Mode from the navigation and use the portrait-oriented touch play area. The dedicated edge rail is reserved for scrolling the portfolio while Game Mode is active.
- Game Mode is designed as an optional enhancement; the rest of the portfolio remains accessible without entering it.

## Project structure

The source is organized by application responsibilities and features. The exact implementation may evolve as the portfolio develops.

```text
AETHRIX/
├── public/                 # Static assets, résumé and SEO files
├── src/
│   ├── app/                # Application entry and composition
│   ├── canvas/             # 3D canvas and scene components
│   ├── components/         # Shared UI components
│   ├── features/           # Feature modules, including Game Mode and visitor logic
│   ├── hooks/              # Reusable React hooks
│   ├── lib/                # Shared utilities and helpers
│   └── sections/           # Portfolio page sections
├── index.html
├── package.json
├── tsconfig*.json
├── vite.config.ts
└── vercel.json
```

## Deployment

AETHRIX is deployed on Vercel:

**[https://aethrix-sanchit.vercel.app](https://aethrix-sanchit.vercel.app)**

## Author

**Sanchit Marwah**  
Computer Science student · Developer · Building digital experiences

- GitHub: [@Sanchit0307](https://github.com/Sanchit0307)
- Portfolio: [aethrix-sanchit.vercel.app](https://aethrix-sanchit.vercel.app)

---

*Built through experimentation, iteration and a focus on interactive web experiences.*
