# Digital Dimension — Implementation Roadmap

> **Workflow Policy:** Each phase ends with a build/verification gate and explicit approval before beginning the next phase.

---

## Phase Overview

```mermaid
flowchart LR
  P0["Phase 0: Foundation"] --> P1["Phase 1: Core Spatial Engine & Entry"]
  P1 --> P2["Phase 2: Identity & Motion Language"]
  P2 --> P3["Phase 3: Project Universe"]
  P3 --> P4["Phase 4: Technology Core & Journey"]
  P4 --> P5["Phase 5: Connection & Full Integration"]
  P5 --> P6["Phase 6: Optimization, QA & Polish"]
```

---

## Phase 0 — Project Foundation (Current)
**Goal:** Establish a clean, verified, scalable codebase and complete design/technical documentation without building the portfolio scenes or inventing personal data.

- Initialize React 19 + Vite 8 + TypeScript project.
- Install essential dependencies only (`three`, `@react-three/fiber`, `@react-three/drei`, `gsap`, `lenis`, `@types/three`, `tailwindcss`, `@tailwindcss/vite`).
- Configure Tailwind CSS v4 with exact monochrome design tokens.
- Establish folder architecture, Lenis/GSAP bridge, `CanvasErrorBoundary`, reduced-motion hook, `CameraRig` parallax foundation, `StudioLights`, and minimal `FoundationScene`.
- Create `PROJECT_BLUEPRINT.md`, `DESIGN_SYSTEM.md`, `TECHNICAL_ARCHITECTURE.md`, and `IMPLEMENTATION_ROADMAP.md`.
- Verify `tsc -b`, `oxlint`, dev server startup, and production build.

**Exit Criteria:** Clean build, zero lint/type errors, approved documentation, unresolved decisions acknowledged.

---

## Phase 1 — Core Spatial Engine & Chapter 1 (Cinematic Entry)
**Goal:** Build the shared scroll-to-3D state channel, procedural monochrome lighting/reflection setup, quality tier detector, and the complete Cinematic Entry sequence.

- Implement `scrollStateRef` channel syncing GSAP ScrollTrigger progress to R3F `useFrame`.
- Add adaptive quality tier hook (desktop/tablet/mobile/software GL detection).
- Refine monochrome studio lighting, subtle Obsidian fog, and procedural reflections (per unresolved decision #2).
- Implement the Cinematic Entry 3D composition and skippable arrival choreography.
- Add direct-navigation chapter indicator synchronized with active scroll chapter.
- **Content Needed:** Confirmed intro line / role framing for Sanchit Marwah.

**Exit Criteria:** Smooth entry sequence, 60 fps idle/scroll baseline, reduced-motion instant bypass verified.

---

## Phase 2 — Chapter 2 (Identity) & Material Library
**Goal:** Establish the reusable monochrome PBR material library and craft the Identity chapter with layered scroll typography.

- Build shared material factories (`matteGraphite`, `brushedGunmetal`, `satinSilver`, `frostedGlass` with low-tier fallback).
- Implement smooth camera transition from Cinematic Entry to Identity focal framing.
- Build sculptural architectural focal geometry for Identity.
- Add accessible, responsive DOM narrative layout with ScrollTrigger text reveals.
- **Content Needed:** Verified bio copy and focus areas from Sanchit Marwah.

**Exit Criteria:** Seamless Entry → Identity spatial transition, verified contrast and mobile framing.

---

## Phase 3 — Chapter 3 (Project Universe)
**Goal:** Build the interactive spatial showcase and accessible project detail view using real, verified project records.

- Define strict TypeScript schema for real project entries (no invented filler).
- Implement spatial formation transitions (scroll-driven reorganization of project monoliths/planes).
- Add raycast hover/focus highlighting integrated smoothly with DOM keyboard focus.
- Build keyboard-accessible, Escape-dismissible project detail drawer/modal with deep-linking support (`#project/<slug>` or query param).
- Optimize textures and geometry loading (lazy media decoding).
- **Content Needed:** Verified project list, descriptions, roles, timelines, media assets, and links.

**Exit Criteria:** All projects navigable by scroll, pointer, and keyboard; detail views accessible with smooth WebGL state transitions.

---

## Phase 4 — Chapter 4 (Technology Core) & Chapter 5 (Journey)
**Goal:** Implement the structural Technology Core and linear-depth Journey corridor.

- **Technology Core:** Build layered/concentric monochromatic mechanical or lattice assembly responding to scroll expansion and domain selection, mirrored in an accessible DOM readout.
- **Journey:** Build scroll-traversed depth axis with milestone markers, synchronized active state, and jump-to-milestone controls.
- **Content Needed:** Verified technology stack groupings and chronological/thematic journey milestones.

**Exit Criteria:** Clean Project Universe → Technology Core → Journey transitions with zero frame drops or memory leaks.

---

## Phase 5 — Chapter 6 (Connection) & Full Navigation Integration
**Goal:** Complete the spatial loop and unify every interaction path.

- Build the calm, settled Connection horizon mirroring the Cinematic Entry mood.
- Implement accessible contact links (plus optional contact form if approved).
- Verify hybrid navigation end-to-end: smooth direct jumps across non-adjacent chapters without intermediate glitches or conflicting ScrollTriggers.
- Add subtle ambient footer and copy-to-clipboard feedback where applicable.
- **Content Needed:** Verified email, external profiles, availability note, and contact-form decision.

**Exit Criteria:** Complete 6-chapter continuous experience with seamless forward/reverse/direct navigation.

---

## Phase 6 — Performance Optimization, Accessibility Audit & Launch Polish
**Goal:** Harden the production build across devices, browsers, and assistive technologies.

- Profile frame times, draw calls, shader compilation, and GPU memory (ensure zero leaks on unmount/remount).
- Evaluate bundle composition and apply targeted code splitting / asset compression (Draco/Meshopt, KTX2/WebP).
- Run cross-browser testing (Chrome, Firefox, Safari, Edge) and real mobile device checks.
- Complete WCAG AA contrast check, screen-reader traversal (NVDA/VoiceOver), keyboard-only audit, and `prefers-reduced-motion` verification.
- Verify WebGL context-loss recovery and fallback UI rendering.
- Finalize metadata, Open Graph tags, favicon, and deployment configuration (only when explicitly requested).

**Exit Criteria:** All performance, accessibility, and cross-browser acceptance criteria passed; ready for user sign-off.
