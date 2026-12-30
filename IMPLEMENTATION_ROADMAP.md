# AETHRIX — Implementation Roadmap

> **Workflow Policy:** Each phase ends with a build/verification gate and explicit approval before beginning the next phase. This roadmap reflects the **actual verified repository state** as of `2026-12-31`, keeping completed work separate from pending improvements and unverified live-browser/real-device checks.

---

## Phase Overview

```mermaid
flowchart LR
  P0["Phase 0: Foundation (Complete)"] --> P1["Phase 1: Cosmic 3D Engine & Home (Complete)"]
  P1 --> P2["Phase 2: About & Portrait Reveal (Complete)"]
  P2 --> P3["Phase 3: Projects Showcase (Complete / Partial Media)"]
  P3 --> P4["Phase 4: Tech Stack & GitHub Dashboard (Complete)"]
  P4 --> P5["Phase 5: Contact, Game Mode & Visitor Flow (Complete)"]
  P5 --> P6["Phase 6: Security, Optimization & Live QA (Partial)"]
```

---

## Phase Status Summary

| Phase | Scope | Status |
| --- | --- | --- |
| Phase 0 | Project foundation, dependencies, design tokens, folder architecture, docs | **Completed** |
| Phase 1 | Real-time 3D cosmic environment, `experienceState`, `CameraRig`, Home entrance | **Completed** |
| Phase 2 | About section (`02 / About`) and pinned cinematic Portrait reveal | **Completed** |
| Phase 3 | Horizontal/vertical Project Showcase (`03 / Projects`) with 5 real projects | **Completed** (2 screenshots pending) |
| Phase 4 | Interactive 3D Tech Stack (`04 / Tech Stack`) & Live GitHub Dashboard (`05 / Dashboard`) | **Completed** (Journey chapter superseded) |
| Phase 5 | Contact (`06 / Contact`), Desktop/Mobile Game Mode, Returning Visitor Banner | **Completed** (live UI/device QA pending) |
| Phase 6 | CSP/Headers (`Report-Only`), SEO files, bundle optimization, live cross-browser/a11y QA | **In Progress / Pending** |

---

## Phase 0 — Project Foundation (`Completed`)
**Goal:** Establish a clean, verified, scalable codebase and initial project documentation.

- [x] Initialized React 19 (`^19.3.1`) + Vite 8 (`^8.4.5`) + TypeScript (`~7.1.2`) project.
- [x] Installed essential dependencies only: `three`, `@react-three/fiber`, `@react-three/drei`, `gsap`, `lenis`, `tailwindcss`, `@tailwindcss/vite`, `@types/three`, `oxlint`.
- [x] Configured Tailwind CSS v4 with dark cosmic & monochrome tokens in `src/styles/tokens.css` (note: palette evolved from original Obsidian/Graphite baseline to include Void `#04060b`, Midnight `#0a1120`, and Starlight `#dce8ff`).
- [x] Established scalable folder architecture (`src/app`, `src/canvas`, `src/components`, `src/data`, `src/features`, `src/hooks`, `src/lib`, `src/sections`, `src/styles`, `src/types`).
- [x] Implemented Lenis/GSAP ScrollTrigger bridge (`SmoothScrollProvider`), `CanvasErrorBoundary`, `useReducedMotion`, `useMediaQuery`, `SkipLink`, and `CameraRig`.
- [x] Created initial docs (`PROJECT_BLUEPRINT.md`, `DESIGN_SYSTEM.md`, `TECHNICAL_ARCHITECTURE.md`, `IMPLEMENTATION_ROADMAP.md`).
- [x] Verified `oxlint` and `tsc -b && vite build` pass cleanly.

**Exit Criteria:** Clean production build, zero lint/type errors, modular architecture established. *(Met; see Remaining Inconsistencies for doc drift.)*

---

## Phase 1 — Core Spatial Engine & Section 01: Home (`Completed`)
**Goal:** Deliver the real-time 3D cosmic environment, scroll-to-3D state channel, and opening Home experience.

- [x] Shared mutable `experienceState` (`src/canvas/state/experienceState.ts`) syncing GSAP ScrollTrigger progress (`scrollProgress`, `horizontalProgress`, `environmentReveal`) to R3F frames without React re-renders.
- [x] Real-time procedural 3D environment (`CosmicScene`): `CosmicBackdrop`, `CosmicStarfield`, and cursor-reactive `ConstellationLines` (replaced the earlier planned architectural sculpture / `FoundationScene` / `StudioLights` direction).
- [x] `ExperienceCanvas` with WebGL2/WebGL capability detection, `CosmicFallback` when unavailable, `webglcontextlost`/`webglcontextrestored` handling, `ACESFilmicToneMapping`, and adaptive `dpr` (`[1, 1.5]` compact / `[1, 2]` desktop).
- [x] `HomeSection` with GSAP staggered entrance sequence, `prefers-reduced-motion` instant reveal bypass, and scroll indicator.
- [x] Fixed `Navigation` bar (`Home`, `About`, `Projects`, `Stack`, `Dashboard`, `Contact`) with `IntersectionObserver` active-section tracking, responsive mobile menu drawer, and Game Mode trigger icon.

**Exit Criteria:** Procedural 3D starfield renders with WebGL fallback, reduced-motion bypass, and working hybrid navigation. *(Live FPS profiling on real devices still pending in Phase 6.)*

---

## Phase 2 — Section 02: About & Portrait Reveal (`Completed`)
**Goal:** Present Sanchit Marwah's verified background and portrait with scroll-driven editorial storytelling.

- [x] Reordered About directly after Home as `02 / About` (`AboutSection.tsx`), removing duplicated technical skills lists from About.
- [x] Line-by-line GSAP typography reveals, scroll parallax (disabled on compact mobile), and `prefers-reduced-motion` bypass.
- [x] Dedicated pinned `PortraitSection` (`#portrait`, integrated into the About navigation arc) featuring `/images/sanchit-portrait.jpg` with `clip-path`, scale, opacity, and progressive typography reveals.
- [x] Verified background details (B.Tech Computer Science student, SRM University Delhi-NCR, `2025 – 2029`).

**Exit Criteria:** Seamless Home → About → Portrait narrative with responsive layout and reduced-motion support.

---

## Phase 3 — Section 03: Projects Showcase (`Completed` — Partial Media)
**Goal:** Showcase verified projects with cinematic scroll storytelling and interactive cards.

- [x] Typed project schema and 5 verified entries in `src/data/projects.ts` (`Delhi NCR Complaint Portal`, `CampusVoice`, `Annagati`, `Daymark`, `Personal Portfolio`).
- [x] Pinned horizontal ScrollTrigger showcase on desktop syncing `experienceState.horizontalProgress`, card depth/parallax, and progress bar; switches to vertical scroll-revealed cards on compact viewports (`max-width: 767px`).
- [x] `ProjectCard` with perspective 3D tilt, pointer-reactive light sheen, clip-path media reveals, stack labels, and verified GitHub / live demo links.
- [x] Local copied screenshots in `public/images/projects/`: `delhi-complaint-portal.png`, `campusvoice.png`, `annagati.png`.
- [ ] **Pending media:** Local screenshots for `Daymark` and `Personal Portfolio` are not present in `public/images/projects/`.
- [ ] **Superseded / unimplemented from original Phase 0 plan:** 3D raycast monoliths and deep-linked modal detail drawer (`#project/<slug>`) were replaced by the horizontal editorial card showcase.

**Exit Criteria:** All 5 projects accessible via scroll, mouse, and touch with verified links. *(Adding remaining 2 screenshots optional/pending.)*

---

## Phase 4 — Section 04: Tech Stack & Section 05: GitHub Dashboard (`Completed`)
**Goal:** Implement the interactive technology showcase and live public developer analytics.

### Section 04 — Interactive 3D Tech Stack (`Completed`)
- [x] Dedicated `TechStackSection` (`#stack`) with 14 verified technologies across 3 categories (`src/data/techStack.ts`), each with an official SVG icon path:
  - **Frontend (5):** HTML5, CSS3, JavaScript, React, Tailwind CSS.
  - **Backend & Services (5):** Node.js, Supabase, Python, Firebase, Cloud Firestore.
  - **Tools (4):** Git, GitHub, VS Code, Figma.
- [x] Individual `TechCard` components with pointer-responsive 3D tilt (disabled on coarse pointers and reduced motion), hover sheen, and click/tap-to-flip descriptions.

### Section 05 — Live GitHub Developer Dashboard (`Completed`)
- [x] Live public REST API integration (`src/lib/github.ts`) with zero tokens: user stats, paginated public repos (`per_page=100`, up to 5 pages), aggregated stars/forks, top languages (`MAX_LANGUAGE_REPOS = 15`), and public events (`per_page=30`).
- [x] Third-party contribution calendar (`https://github-contributions-api.jogruber.de/v4/Sanchit0307`) via `ContributionCalendar`.
- [x] Featured repository cards (`delhi-complaint-portal`, `campus-ideas-portal`, `Daymark-`, `sanchit-portfolio-v2`, `KisanSetu_V1`), `LanguageDistribution`, `MetricCard`, and `RecentActivityList`.
- [x] 20-minute `localStorage` caching, abort handling, rate-limit messaging, loading/error/empty states, and graceful fallback links.
- [ ] **Superseded from original Phase 0 plan:** Dedicated linear-depth **Journey** timeline chapter is not implemented as a standalone section.

**Exit Criteria:** Interactive stack cards and dynamic GitHub dashboard compile cleanly and handle API/rate-limit failures gracefully.

---

## Phase 5 — Section 06: Contact, Game Mode & Visitor Flow (`Completed`)
**Goal:** Finalize the portfolio closing section plus interactive Easter egg and returning-visitor features.

### Section 06 — Contact & Resume (`Completed`)
- [x] Two-column layout (`ContactSection.tsx`): direct email (`Sanchitmarwah03@gmail.com`) with clipboard copy button, external links (GitHub, LinkedIn), Resume PDF preview link (`/resume/Sanchit_Marwah_Resume.pdf`, opens in new tab).
- [x] Validated direct-message form (name, email, purpose dropdown, message) generating prefilled Gmail Compose URL with `mailto:` fallback (never claims automatic send).
- [x] Minimal footer displaying `SANCHIT MARWAH`.

### Desktop & Mobile Game Mode — Web Shooter (`Completed`, Real-Device QA Pending)
- [x] Shared isolated engine (`src/features/webShooter/`): single `controller.ts`, fixed sub-step pendulum/ballistic solver (`physics.ts`), anchor system (`anchors.ts`), proportional editorial stickman (`stickman.ts`), SVG overlay (`WebShooterOverlay.tsx`), and single `rAF` loop.
- [x] **Capability-based input detection** (`inputMode.ts`, no UA sniffing): keeps hybrid laptops / touch-enabled desktops on full desktop controls; selects `'mobile'` on touch-primary devices; degrades gracefully when `PointerEvent` is unavailable.
- [x] **Desktop controls:** `Alt + Shift + W` toggle (ignored in editable fields), `Escape` immediate exit, navbar gamepad icon opening `GameModeIntroModal`, full-viewport click-and-hold swinging, momentum release, jump-free mid-air reattach, `inert` lock on `<main>`/`<header>`, focus restoration on exit.
- [x] **Mobile portrait hybrid touch controls:** Visible mobile navbar trigger (`h-10 w-10`), mobile-tailored intro modal, `MOBILE_PORTRAIT_PHYSICS` & portrait anchor framing, `0.9x` stickman scaling on `≤430px`, separated Play Zone (`touch-action: none`, single-finger Pointer Events with pointer capture & safe `pointercancel`/`lostpointercapture`/`orientationchange`/`visibilitychange` cleanup) and native right-edge Scroll Rail (`54px` / `60px`, zero global `touch-action: none`), plus touch-friendly `EXIT` button (`min-h-[44px]`).
- [x] Reduced-motion guard displays `REDUCED MOTION ENABLED` without locking the page.
- [x] Verified via Node unit tests (`v24.17.0`) covering capability matrix, 360px/390px/430px anchor bounds, physics constraint/momentum/reattach, stickman scaling, and `createMobileTouchHandler` state machine.

### Returning Visitor Notification (`Completed`, Live Browser QA Pending)
- [x] Privacy-safe tracker (`src/features/visitor/visitTracker.ts`) using only `aethrix_visit_count` (`localStorage`) and `aethrix_session_counted` / `aethrix_welcome_dismissed` (`sessionStorage`).
- [x] Increments once per new browsing session (never on refresh); displays `ReturningVisitorBanner` on 3rd+ qualifying session, postponing whenever Game Mode or its intro modal is open; honours `prefers-reduced-motion`; fails gracefully if storage throws.
- [x] Verified via Node unit tests (`v24.17.0`) covering visits 1–4, refreshes, StrictMode double-mount, dismissal, corrupt values, unavailable storage, and key-only privacy check.

**Exit Criteria:** All interactive sections and features build cleanly with passing unit tests; real-browser and real-device checks remain tracked in Phase 6.

---

## Phase 6 — Security, Optimization, Accessibility & Live QA (`In Progress / Pending`)
**Goal:** Harden the deployed Vercel production build and complete real-device/browser verification.

### Completed in Phase 6
- [x] Added Google Search Console ownership meta tag in `index.html`.
- [x] Added `public/sitemap.xml` and `public/robots.txt` targeting `https://aethrix-sanchit.vercel.app/`.
- [x] Created `vercel.json` with `Content-Security-Policy-Report-Only` (no `'unsafe-eval'`, `script-src 'self'`, `script-src-attr 'none'`, `style-src-elem` blocking inline `<style>`, narrow `style-src-attr 'unsafe-inline'` for GSAP/ScrollTrigger `cssText`/`setAttribute`) plus `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, and `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
- [x] Verified `vercel.json` JSON syntax, `oxlint`, and `tsc -b && vite build`.

### Pending / Future Improvements (Not Yet Implemented or Verified)
- [ ] **Deploy & test `vercel.json`:** Inspect live response headers and DevTools Console on `https://aethrix-sanchit.vercel.app/` for zero legitimate CSP violations across WebGL, Google Fonts, images, GSAP, GitHub API, Resume PDF, Game Mode, and Returning Visitor banner.
- [ ] **Promote CSP to enforcing mode:** Switch `Content-Security-Policy-Report-Only` → `Content-Security-Policy` and add `; upgrade-insecure-requests` once Report-Only is confirmed clean.
- [ ] **Bundle code-splitting:** Current single JS chunk (`dist/assets/index-*.js`, ~1,420 kB / ~403 kB gzip) exceeds Vite's 500 kB warning limit.
- [ ] **Live browser & cross-browser QA:** Chrome, Firefox, Safari, and Edge testing (automated browser verification was unavailable in this environment due to missing Chrome `DevToolsActivePort`).
- [ ] **Real mobile hardware QA:** Android Chrome & iOS Safari tests for right-edge Scroll Rail inertia with `inert` + Lenis, Play Zone touch feel at 360px/390px/430px, app-switch/rotation interruptions, `EXIT` restoration, and hybrid-laptop desktop-mode preservation.
- [ ] **Formal accessibility & performance audit:** WCAG AA contrast audit, NVDA/VoiceOver screen-reader traversal, full keyboard-only pass, Lighthouse/Core Web Vitals, WebGL context-loss recovery test, and frame-time profiling.
- [ ] **Optional media & metadata polish:** Open Graph / Twitter social preview tags, screenshots for `Daymark` and `Personal Portfolio`, optional cleanup of legacy naming/unused resume file.

---

## Remaining Inconsistencies & Observations

1. **Documentation drift:** `PROJECT_BLUEPRINT.md`, `DESIGN_SYSTEM.md`, and `TECHNICAL_ARCHITECTURE.md` still describe the earlier Phase 0 "Digital Dimension" / architectural sculpture plan rather than the implemented AETHRIX cosmic starfield portfolio.
2. **Legacy cache key:** `CACHE_KEY` in `src/lib/github.ts` still uses the `nexora_github_dashboard_v1_` prefix.
3. **Repository naming check:** `src/data/projects.ts` links `CampusVoice` to `Sanchit0307-campusvoice`, while `FEATURED_REPO_NAMES` in `src/lib/github.ts` queries `campus-ideas-portal`. Verify whether both repos are intentionally referenced.
4. **Duplicate resume PDF:** `public/resume/` contains both `Sanchit_Marwah_Resume.pdf` (linked by Contact) and `Sanchit_Marwah_Resume_v2.pdf` (currently unreferenced).
5. **CSP not yet enforced:** `vercel.json` is configured in `Content-Security-Policy-Report-Only` mode locally and has not yet been deployed or verified in production.
6. **Git state:** Feature changes, `vercel.json`, and roadmap updates remain local/unpushed unless explicitly approved.

---

## Unified Acceptance Criteria

### Build & Code Quality
- [x] `npm run lint` (`oxlint`) passes with `0 warnings and 0 errors`.
- [x] `npm run build` (`tsc -b && vite build`) passes cleanly with zero TypeScript or bundler errors.
- [x] `vercel.json` parses as valid JSON with intended security headers.
- [x] No secrets, private API tokens, or PII/analytics services exist in client-side code.
- [ ] Zero Vite chunk-size warnings after targeted code splitting.

### Accessibility
- [x] Skip link, semantic `<header>`/`<main>`/`<nav>`/`<footer>` landmarks, and `aria-current="location"` active navigation exist in source.
- [x] `prefers-reduced-motion` bypasses implemented for GSAP reveals, 3D starfield/constellations, card tilts, Returning Visitor banner, and Game Mode.
- [x] Keyboard-only Escape handling implemented for mobile menu, Game Mode intro modal, and active Game Mode; desktop focus returns to `[title="Play AETHRIX"]`.
- [ ] Verified live WCAG AA contrast, NVDA/VoiceOver screen-reader traversal, and end-to-end keyboard focus order in a browser.

### Responsiveness & Interactions
- [x] Responsive breakpoints verified in source for desktop horizontal Projects vs compact vertical Projects, mobile menu drawer, stacked Contact layout, and portrait mobile Game Mode (`360px` / `390px` / `430px` tested via unit tests).
- [x] Touch-target minimums (`min-h-[44px]`) implemented on key mobile controls (`EXIT`, intro modal buttons, mobile menu links, contact buttons).
- [ ] Live touch scrolling, Scroll Rail ergonomics, orientation changes, and hybrid-laptop behavior verified on real hardware.

### Performance & Security
- [x] Single `requestAnimationFrame` loop in Game Mode with symmetric listener/capture cleanup; zero per-frame React state updates in `CosmicStarfield` and `WebShooterOverlay`.
- [x] GitHub REST/contributions API responses cached locally for 20 minutes with rate-limit handling.
- [x] Adaptive DPR (`[1, 1.5]` compact / `[1, 2]` desktop) and WebGL fallback/context-recovery handlers implemented.
- [ ] Live production profiling (frame times, GPU memory, Core Web Vitals) and CSP enforcement verified on `https://aethrix-sanchit.vercel.app/`.
