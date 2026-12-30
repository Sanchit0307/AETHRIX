# Digital Dimension — Project Blueprint

> **Owner:** Sanchit Marwah  
> **Project Type:** Standalone experimental 3D portfolio  
> **Status:** Phase 0 — Foundation  
> **Scope Notice:** This repository is completely independent of any existing professional portfolio. No existing projects, personal achievements, career history, or contact details have been fabricated or imported.

---

## 1. Vision & Creative Direction

**Digital Dimension** is an immersive, spatial personal portfolio built as a cohesive monochromatic 3D environment rather than a conventional scrolling webpage or template dashboard.

The experience treats the browser viewport as a quiet architectural chamber:
- Dark obsidian space providing depth and restraint.
- Monochromatic metallic structures, frosted glass planes, and matte surfaces catching soft white directional light.
- Atmospheric falloff and subtle specular highlights — never neon glows, rainbow gradients, or visual clutter.
- Calm, deliberate pacing driven simultaneously by scroll position and direct spatial navigation.

### Anti-Patterns (Explicitly Avoided)
- Generic cyberpunk or sci-fi dashboard overlays (glowing grids, HUD noise, neon cyan/magenta accents).
- Gratuitous 3D gimmicks that obscure navigation or slow down reading.
- Heavy bloom, lens flare, or excessive post-processing.
- Scroll-jacking that traps keyboard users or breaks browser accessibility.

---

## 2. Motion Reference Principles

Drawing broad structural inspiration from modern scroll-driven WebGL showcases such as **premotio.com** (without copying its layouts, copy, visual assets, or branding), Digital Dimension adopts the following motion principles:

1. **Continuous Spatial Reconfiguration:** Elements transition smoothly between spatial formations as scroll progresses, rather than fading abruptly from one isolated box to another.
2. **Layered Parallax Depth:** Foreground typography, mid-ground UI surfaces, and background 3D structures move at deliberately differentiated rates to communicate depth without disorientation.
3. **Editorial Restraint:** High-contrast negative space and minimal typographic overlays let spatial choreography breathe.
4. **Unified Input Feel:** Scroll smoothing (Lenis), timeline scrubbing (GSAP ScrollTrigger), and subtle pointer-driven camera offsets share a unified damping language so motion feels physically weighted and coherent.
5. **Progressive Choreography:** Each chapter establishes a single clear focal point before transitioning cleanly to the next spatial state.

---

## 3. Navigation & Interaction Model

Digital Dimension uses **hybrid navigation**:

- **Scroll-Driven Storytelling (Primary):** Natural vertical scroll drives a master timeline coordinated by Lenis and GSAP ScrollTrigger. Each chapter occupies a semantic HTML `<section>` landmark synced to a corresponding 3D camera/object state.
- **Direct Navigation (Optional):** A minimal, always-accessible top navigation bar (and chapter indicator) allows visitors to jump directly to any of the six chapters via smooth scroll or instant jump when reduced motion is preferred.
- **Cursor-Controlled Camera Parallax:** Subtle, heavily damped pointer offsets tilt and translate the active camera rig within tight bounds, reinforcing spatial depth without fighting scroll choreography or triggering motion sickness.
- **Keyboard & Assistive Access:** Standard DOM focus order, skip-to-content link, visible focus rings, ARIA landmarks, and full operability without a mouse or WebGL.
- **WebGL Graceful Fallback:** If WebGL is unavailable, fails to initialize, or loses context, the semantic DOM experience remains completely readable and navigable on the Obsidian/Graphite surface palette.

---

## 4. Planned Six-Chapter Experience

No project records, metrics, employer names, or achievements are invented here. Each chapter defines its spatial concept, narrative purpose, interaction model, and **content inputs required from Sanchit Marwah** prior to production implementation.

### 4.1 Cinematic Entry
- **Purpose:** Establish atmosphere, visual language, and spatial scale from the first frame.
- **Spatial Concept:** Initial reveal emerging from Obsidian darkness into softly lit architectural geometry; restrained arrival of Sanchit Marwah's name and role framing.
- **Interaction:** Timed subtle entry sequence (skippable / bypassed immediately under `prefers-reduced-motion`), slight cursor parallax, and clear scroll/enter cue transitioning directly into Identity.
- **Content Inputs Needed:** Preferred headline/tagline and optional role descriptor.

### 4.2 Identity
- **Purpose:** Introduce Sanchit Marwah — perspective, creative/engineering discipline, and approach.
- **Spatial Concept:** Calm offset composition where typographic narrative aligns against a poised monochromatic sculptural centerpiece that responds to scroll and pointer depth.
- **Interaction:** Scroll-linked text reveal paired with gentle rotational/positional camera framing.
- **Content Inputs Needed:** Concise bio statement, focus areas, location/timezone (if desired), and personal principles.

### 4.3 Project Universe
- **Purpose:** Present selected works as interactive spatial artifacts rather than a flat card grid.
- **Spatial Concept:** A curated orbital/spatial field of monochromatic frosted-glass and metallic monoliths or framed planes that re-form dynamically with scroll (inspired by spatial transitions from flat grid to orbital/depth formations).
- **Interaction:** Scroll scrubbing moves the visitor through the universe; hovering or focusing an artifact subtly elevates and illuminates it; selecting an artifact opens a clean, accessible detail view (keyboard-dismissible, deep-linkable).
- **Content Inputs Needed:** Actual project titles, summaries, roles, timelines, technologies, outcomes, media assets (images/videos), and live/repo links.

### 4.4 Technology Core
- **Purpose:** Visualize Sanchit Marwah's technical stack, architecture sensibility, and tools as an interconnected structural system.
- **Spatial Concept:** A precision-engineered monochromatic mechanical or lattice core where concentric rings, nodes, or layered plates represent verified domains of expertise.
- **Interaction:** Scroll separates/expands layers cleanly; selecting or focusing a domain highlights its associated tools inside an accessible DOM readout.
- **Content Inputs Needed:** Verified languages, frameworks, creative/3D tools, infrastructure skills, and preferred grouping taxonomy.

### 4.5 Journey
- **Purpose:** Communicate progression across milestones, education, roles, or pivotal creative moments.
- **Spatial Concept:** A linear depth axis or stepped architectural corridor traversed smoothly via scroll, marking verified stops in chronological or thematic order.
- **Interaction:** Scroll progression drives depth travel; discrete chapter markers allow direct inspection of any milestone with full keyboard focus support.
- **Content Inputs Needed:** Verified timeline entries (dates, titles, organizations, concise descriptions).

### 4.6 Connection
- **Purpose:** Close the spatial arc with clarity and direct pathways to reach Sanchit Marwah.
- **Spatial Concept:** Return to calm, symmetric stillness — camera settles into an open horizon of soft frosted light and quiet negative space, echoing the Cinematic Entry.
- **Interaction:** Accessible contact links and/or optional contact form with clear validation, copy-to-clipboard confirmation, and zero intrusive motion.
- **Content Inputs Needed:** Verified email, social/professional profile URLs, and preferred availability note (plus whether a contact form backend is desired).

---

## 5. Responsive Experience Strategy

- **Desktop (≥ 1024px):** Full spatial choreography, damped pointer camera parallax, higher-resolution shadows/DPR (capped at 2).
- **Tablet (768px – 1023px):** Adjusted camera FOV/distance to preserve focal framing, reduced geometry density where needed, touch-friendly direct navigation.
- **Mobile (< 768px):** Simplified 3D composition positioned to protect text legibility, touch scroll without pointer parallax, capped DPR (≤ 1.5), streamlined transition distances, and compact navigation drawer/menu.

---

## 6. Accessibility Requirements

- **Semantic HTML first:** Every chapter uses proper landmarks (`header`, `main`, `section`, `nav`, `footer`) and heading hierarchy (`h1` once, sequential `h2`/`h3`).
- **Reduced Motion:** Strictly honor `prefers-reduced-motion: reduce` — disable Lenis smoothing inertia, bypass the cinematic entry delay, freeze continuous ambient rotations, remove cursor parallax, and swap scrub transitions for static or minimal opacity states.
- **Contrast:** Maintain WCAG AA (≥ 4.5:1) for all body/UI text and AA Large (≥ 3:1) for display headings against Obsidian/Graphite/Gunmetal backgrounds (verified in `DESIGN_SYSTEM.md`).
- **Keyboard Navigation:** Complete tab order across navigation and future interactive artifacts, skip-to-content link, Escape to close detail views, and visible focus indicators (`Frost White` / `Frost Grey`).
- **Screen Readers:** Decorative `<canvas>` marked `aria-hidden="true"`; all meaningful information mirrored cleanly in accessible DOM markup.

---

## 7. Performance Requirements

| Metric | Target |
| --- | --- |
| Target Frame Rate (Desktop) | Sustained 60 fps during scroll & idle |
| Target Frame Rate (Mobile) | Sustained 30–60 fps with adaptive quality tier |
| Initial JS Bundle (excluding lazy chunks) | Keep lean; code-split heavy chapter scenes in later phases |
| Max Pixel Ratio (`dpr`) | Capped at `[1, 2]` desktop / `[1, 1.5]` mobile |
| Draw Calls (per frame target) | < 50 on mid-tier hardware; use instancing where applicable |
| Texture/Asset Budget | Compressed textures (KTX2/WebP), Draco/Meshopt-compressed GLB, total scene payload carefully budgeted per chapter |
| Memory Hygiene | Explicit disposal of custom geometries, materials, textures, and GSAP ScrollTriggers on unmount |
| WebGL Context Resilience | Graceful `webglcontextlost` recovery and DOM fallback |

---

## 8. Global Acceptance Criteria

### Phase 0 (Current)
- [x] Standalone React + Vite + TypeScript project initialized.
- [x] Essential dependencies installed with zero unnecessary packages.
- [x] Tailwind CSS v4 configured cleanly via `@tailwindcss/vite`.
- [x] Exact monochrome design tokens established across CSS and Three.js.
- [x] Scalable folder architecture distinguishing DOM, canvas, providers, hooks, and data.
- [x] All four planning documents created (`PROJECT_BLUEPRINT.md`, `DESIGN_SYSTEM.md`, `TECHNICAL_ARCHITECTURE.md`, `IMPLEMENTATION_ROADMAP.md`).
- [x] TypeScript check, lint, dev server, and production build verified with zero errors.
- [x] Zero invented projects, achievements, or alternate color palettes.

### Future Full-Experience Acceptance Criteria
- All six chapters operate seamlessly via both continuous scroll and direct navigation.
- Consistent visual fidelity matching `DESIGN_SYSTEM.md` across Chrome, Safari, Firefox, and Edge.
- No scroll-jacking, layout thrash, console errors, or WebGL memory leaks across repeated navigation.
- Verified keyboard-only traversal, screen-reader landmarks, and `prefers-reduced-motion` behavior.
- Performance budgets verified on both desktop and throttled mobile profiles.
