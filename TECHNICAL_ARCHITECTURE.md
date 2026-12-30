# Digital Dimension — Technical Architecture

> **Status:** Phase 0 Foundation  
> **Runtime:** Browser (Modern ES2023 evergreen browsers, WebGL2 with graceful DOM fallback)

---

## 1. Core Technology Stack

| Layer | Technology | Role |
| --- | --- | --- |
| UI Framework | React 19 | Component model, concurrent-safe rendering, error boundaries |
| Build & Dev | Vite 8 | Fast HMR, native ESM dev server, optimized Rollup/Rolldown bundling |
| Language | TypeScript (strict) | Type safety across DOM, scroll state, and Three.js scene contracts |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) | Zero-config Vite plugin, CSS-first `@theme` design tokens |
| 3D Engine | Three.js | WebGL2 renderer, scene graph, PBR materials, lighting, fog |
| 3D React Layer | React Three Fiber (R3F v9) | Declarative Three.js scene management tied to React 19 lifecycle |
| 3D Helpers | Drei v10 | Focused utilities (selective imports only — keep bundle lean) |
| Scroll & Timelines | GSAP + ScrollTrigger | Scroll-linked timelines, chapter triggers, scrubbed transforms |
| Smooth Scrolling | Lenis | Weighted smooth scrolling synchronized with GSAP ticker |
| Linting | Oxlint | Fast TypeScript/React static analysis |

### Dependency Discipline
No state libraries (Zustand/Redux), animation duplicates (Framer Motion), icon packs, or post-processing suites are installed in Phase 0. Additional dependencies may only be introduced in later phases with explicit technical justification.

---

## 2. Folder Architecture

```text
portfolio 3d/
├── public/
│   ├── models/                # Future Draco/Meshopt-compressed GLB/GLTF assets
│   ├── textures/              # Future KTX2/WebP surface & environment maps
│   └── favicon.svg            # Monochrome brand mark
├── src/
│   ├── app/
│   │   ├── App.tsx            # Root shell composing providers, canvas, header, and sections
│   │   └── providers/
│   │       └── SmoothScrollProvider.tsx  # Lenis lifecycle + GSAP ScrollTrigger bridge
│   ├── canvas/
│   │   ├── Experience.tsx     # R3F <Canvas> host, WebGL fallback, context-loss guard, DPR config
│   │   ├── camera/
│   │   │   └── CameraRig.tsx  # Damped cursor parallax rig (respects reduced motion & touch)
│   │   ├── lighting/
│   │   │   └── StudioLights.tsx # Soft monochrome directional/hemisphere lighting rig
│   │   ├── materials/
│   │   │   └── palette.ts     # JS/Three.js palette constants mirroring src/styles/tokens.css
│   │   └── scenes/
│   │       └── FoundationScene.tsx # Minimal Phase 0 verification scene
│   ├── components/
│   │   ├── layout/
│   │   │   └── Header.tsx     # Fixed minimal direct-navigation bar
│   │   └── ui/
│   │       ├── CanvasErrorBoundary.tsx # React ErrorBoundary for WebGL/R3F safety
│   │       └── SkipLink.tsx   # Keyboard accessibility skip-to-content control
│   ├── data/
│   │   └── chapters.ts        # Canonical 6-chapter metadata (no invented content)
│   ├── hooks/
│   │   ├── useMediaQuery.ts   # Reactive CSS media query hook
│   │   └── useReducedMotion.ts # Prefers-reduced-motion subscription
│   ├── lib/
│   │   └── gsap.ts            # Centralized GSAP + ScrollTrigger plugin registration
│   ├── sections/
│   │   └── FoundationShell.tsx # Phase 0 semantic chapter landmarks & foundation readout
│   ├── styles/
│   │   └── tokens.css         # Tailwind v4 @theme block & global design tokens
│   ├── types/
│   │   └── experience.ts      # Shared types (ChapterId, ChapterMeta, QualityTier)
│   ├── index.css              # Tailwind entry, token imports, base resets, focus/selection styles
│   └── main.tsx               # React root mounting
├── DESIGN_SYSTEM.md
├── IMPLEMENTATION_ROADMAP.md
├── PROJECT_BLUEPRINT.md
├── TECHNICAL_ARCHITECTURE.md
├── index.html                 # Document shell, Google Fonts preconnect/links, metadata
├── tsconfig.app.json          # Strict app TS config with @/* path alias
├── tsconfig.node.json         # Vite config TS project
└── vite.config.ts             # React + Tailwind v4 plugins, @ alias, build config
```

---

## 3. Dual-Layer Architecture (Canvas + Semantic DOM)

```mermaid
flowchart TB
  App["App Shell"]
  Providers["SmoothScrollProvider (Lenis + GSAP)"]
  Skip["SkipLink"]
  CanvasLayer["Fixed Fullscreen Canvas Layer (aria-hidden='true')"]
  DOMLayer["Scrollable Semantic DOM Layer (<main>)"]
  Header["Header (Direct Navigation)"]

  App --> Providers
  Providers --> Skip
  Providers --> CanvasLayer
  Providers --> Header
  Providers --> DOMLayer

  CanvasLayer --> ErrorBoundary["CanvasErrorBoundary"]
  ErrorBoundary --> R3F["R3F Canvas (WebGL2)"]
  R3F --> Lights["StudioLights"]
  R3F --> Camera["CameraRig (Parallax + Scroll)"]
  R3F --> Scene["Active Scene Controller"]

  DOMLayer --> C1["01 Cinematic Entry"]
  DOMLayer --> C2["02 Identity"]
  DOMLayer --> C3["03 Project Universe"]
  DOMLayer --> C4["04 Technology Core"]
  DOMLayer --> C5["05 Journey"]
  DOMLayer --> C6["06 Connection"]
```

### Key Architectural Principles
1. **Single Persistent Canvas:** The WebGL canvas mounts once in a fixed background layer (`z-0`, `pointer-events-none` by default, selectively enabled for interactive 3D picking via event proxying when needed). Chapter transitions never unmount/remount WebGL contexts.
2. **DOM as Source of Truth:** All copy, headings, metadata, and focusable controls live in standard HTML so accessibility, SEO, responsive wrapping, and text sharpness remain uncompromised.
3. **Zero React Re-Renders per Frame:** Continuous scroll progress and pointer coordinates live in mutable refs (`useRef`) or GSAP timelines read inside `useFrame` — never in `useState`.
4. **Shared Chapter Registry:** `src/data/chapters.ts` defines the canonical IDs, order, and labels used by both navigation UI and future 3D scene choreography.

---

## 4. Scroll & Animation Strategy

### Lenis ↔ GSAP Synchronization
- **Single Animation Loop:** GSAP's internal `ticker` drives `lenis.raf(time * 1000)` with `gsap.ticker.lagSmoothing(0)` so smooth scrolling and ScrollTrigger stay locked in phase with zero jitter.
- **ScrollTrigger Bridge:** `lenis.on('scroll', ScrollTrigger.update)` triggers immediate recalculation of pinned/scrubbed positions.
- **Direct Navigation:** Calling `lenis.scrollTo(target, ...)` provides smooth anchored jumps; when `prefers-reduced-motion: reduce` is active, Lenis is disabled and native instant anchor scrolling takes over.
- **Cleanup:** Every component using GSAP wraps timelines inside `gsap.context()` inside `useEffect` and calls `ctx.revert()` on unmount.

### Future 3D Scroll State Channel
In Phases 1–6, a lightweight shared ref object (e.g., `scrollStateRef: { progress, activeChapter, chapterProgress }`) will be updated inside GSAP `ScrollTrigger.onUpdate` and sampled directly inside R3F's `useFrame` using frame-rate-independent exponential damping (`THREE.MathUtils.damp`).

---

## 5. Performance & Quality Tiering Strategy

### Adaptive Quality Tiers (Planned)

| Capability | High (Desktop GPU) | Medium (Laptop / Tablet) | Low (Mobile / Software GL) |
| --- | --- | --- | --- |
| Pixel Ratio (`dpr`) | `[1, 2]` | `[1, 1.5]` | `[1, 1.25]` |
| Shadows | Soft PCF shadows (`1024–2048`) | Reduced shadow map (`1024`) | Disabled / baked contact plane |
| Glass Material | `MeshPhysicalMaterial` transmission | Roughness-tuned transparent PBR | Matte frosted fallback PBR |
| Ambient Detail | Full particle/lattice count | ~50% instanced density | Minimal structural silhouette |
| Pointer Parallax | Enabled | Enabled (subtle) | Disabled on touch |

### Asset & Memory Management
- Prefer procedural geometries and instanced meshes (`InstancedMesh`) where possible.
- Compress future GLB models (Draco/Meshopt) and textures (KTX2 or optimized WebP).
- Explicitly dispose manually constructed `BufferGeometry`, `Material`, and `Texture` objects.
- Keep Drei imports selective to preserve tree-shaking.
- Lazy-load heavy chapter assets/components outside initial viewport paint.
- Listen to `webglcontextlost` and `webglcontextrestored` events on the renderer canvas.

---

## 6. Accessibility & Reduced Motion Architecture

- `CanvasErrorBoundary` catches runtime or WebGL initialization errors and keeps the full DOM layout usable on the Obsidian palette.
- Decorative `<canvas>` container carries `aria-hidden="true"`.
- `useReducedMotion()` detects `(prefers-reduced-motion: reduce)` reactively:
  - Skips Lenis inertia.
  - Disables camera parallax offsets in `CameraRig`.
  - Freezes continuous idle rotation in `FoundationScene` (and future ambient animations).
  - Switches direct chapter navigation to instant scrolling.
- `SkipLink` moves keyboard focus directly to `#main-content`.
- Path aliases (`@/*` → `src/*`) keep cross-module imports readable and refactor-safe.

---

## 7. Build, Quality & Deployment Readiness

- **Type Checking:** `tsc -b` runs strict ES2023 + `verbatimModuleSyntax` + `erasableSyntaxOnly` checks across app and Vite config projects.
- **Linting:** `npm run lint` runs `oxlint` with React hooks and TypeScript rules.
- **Production Build:** `npm run build` runs type check followed by Vite production bundling into `dist/`.
- **Manual Chunks (Deferred):** In later phases when Three.js/chapter code grows, evaluate chunk splitting (`three`, `r3f`, `gsap`) via Vite 8's `build.rolldownOptions.output.codeSplitting` based on real bundle output rather than premature configuration.
- **No CI/Git/Deploy Configured:** Per Phase 0 restrictions, repository initialization, commits, pushes, and hosting config are intentionally deferred.

---

## 8. Unresolved Technical Decisions (To Confirm Before Phase 1)

1. **Font Hosting Strategy:** Phase 0 loads `Space Grotesk`, `Inter`, and `JetBrains Mono` from Google Fonts via `index.html`. Decide whether to keep CDN loading or self-host local WOFF2 / `@fontsource` files for offline reliability and tighter privacy/CLS control.
2. **Environment Reflections (PMREM):** Decide between purely procedural Drei `<Lightformer>` environment maps (zero network asset overhead, tight monochrome control) vs. a custom lightweight grayscale `.hdr` studio map.
3. **Post-Processing Budget:** Confirm whether subtle film grain/vignette should be CSS-only (zero WebGL pass cost, recommended) or via a minimal post-processing pass (would require adding `@react-three/postprocessing`).
4. **Contact Mechanism (Chapter 6):** Decide between direct mailto/social links only vs. a form backed by a serverless endpoint/service.
5. **Project Data Format (Chapter 3):** Confirm whether verified project entries will live as typed local TypeScript/JSON modules or be fetched from a headless CMS later.
6. **Optional State Store:** Decide in Phase 2/3 whether a tiny lightweight React ref/context store suffices or if `zustand` is warranted for cross-chapter interactive artifact selection.
