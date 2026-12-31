# AETHRIX — Technical Architecture

> **Status:** Interactive portfolio implemented; security, performance and live-device QA remain ongoing.
> **Runtime:** Browser · React 19 · TypeScript · Vite 8 · WebGL2 with a DOM fallback.

This document describes the current implementation rather than the original foundation-only plan. Verify source code before changing feature status.

## 1. Technology Stack

| Layer | Technology | Responsibility |
|---|---|---|
| UI | React 19 | Component composition, state and lifecycle |
| Language | TypeScript | Typed application and browser interaction logic |
| Build | Vite 8 | Development server and production bundling |
| Styling | Tailwind CSS 4 | Utility styling and design tokens |
| 3D rendering | Three.js | WebGL scene, geometry, materials and rendering |
| React/3D integration | React Three Fiber | Declarative Three.js scene components |
| 3D helpers | Drei | Reusable helpers for React Three Fiber |
| Animation | GSAP + ScrollTrigger | Timelines, scroll-linked transitions and reveals |
| Scrolling | Lenis | Smooth scrolling integrated with GSAP |
| Linting | Oxlint | Static analysis |
| Hosting | Vercel | Production deployment |

## 2. Application Structure

The source is separated by responsibility:

- `src/app/` — application shell and composition.
- `src/canvas/` — persistent React Three Fiber canvas, scene components, camera and shared 3D state.
- `src/components/` — reusable interface and layout components.
- `src/data/` — typed content for projects and technology cards.
- `src/features/` — self-contained interactive features, including Game Mode and returning-visitor logic.
- `src/hooks/` — reusable React hooks, including media-query and reduced-motion support.
- `src/lib/` — shared utilities and integrations, including GitHub data access and GSAP registration.
- `src/sections/` — the main portfolio sections.
- `src/styles/` — design tokens and global styling.
- `src/types/` — shared TypeScript contracts.
- `public/` — static images, models, textures, résumé and SEO assets.

This is a high-level map, not an exhaustive file listing. The source tree remains authoritative.

## 3. High-Level Runtime Architecture

AETHRIX uses two coordinated presentation layers:

1. **Canvas layer:** a persistent WebGL canvas renders the decorative cosmic environment and 3D elements.
2. **Semantic DOM layer:** normal HTML and React components render navigation, headings, project information, controls and other readable content.

Keeping the main content in the DOM preserves text selection, responsive layout, keyboard interaction and accessibility semantics. The canvas enhances the experience rather than being the only way to access the portfolio.

The canvas is protected by an error boundary and capability checks. When WebGL is unavailable or fails, a DOM-based fallback keeps the main experience usable. The implementation also handles WebGL context loss and restoration.

## 4. Scroll and Animation System

Lenis provides smooth scrolling, while GSAP and ScrollTrigger coordinate scroll-driven animation.

- GSAP timelines control entrance sequences, reveals and section transitions.
- ScrollTrigger connects animation progress to page position and supports the pinned project showcase.
- The Lenis scroll event updates ScrollTrigger so both systems remain synchronized.
- Shared mutable experience state carries scroll-related values into the 3D layer without requiring React state updates on every animation frame.
- Animation effects must clean up their timelines, listeners and triggers when components unmount.

The reduced-motion preference is treated as a functional constraint: motion-heavy transitions are bypassed or reduced.

## 5. Portfolio Sections and Data

The current experience is organised into these sections:

| Section | Responsibility |
|---|---|
| 01 — Home | Opening experience and cosmic 3D environment |
| 02 — About | Background and portrait-led introduction |
| 03 — Projects | Interactive showcase of selected projects |
| 04 — Tech Stack | Interactive technology cards |
| 05 — Dashboard | Public GitHub activity and repository information |
| 06 — Contact | Contact options and résumé access |

Project and technology content is maintained in typed data modules so presentation components can render structured entries consistently.

The project showcase uses a horizontal pinned presentation on larger screens and a vertical layout on compact screens. Project cards link to relevant live projects and repositories.

## 6. GitHub Dashboard Data Flow

The dashboard reads public GitHub information without requiring a personal access token in the browser.

1. The client requests public GitHub REST API data.
2. The integration retrieves profile/repository information and recent public activity.
3. The dashboard derives display metrics such as repository totals, stars, forks and language distribution.
4. A public contribution-calendar endpoint supplies the contribution calendar.
5. Loading, empty, error and rate-limit states provide fallback behaviour when data is unavailable.

The implementation includes request cancellation and time-based browser caching. Public API limits and third-party service availability can still affect the dashboard; remote data is not guaranteed to be live at every visit.

## 7. Game Mode Architecture

Game Mode is an optional browser-based web-swinging interaction. Its implementation is isolated under `src/features/webShooter/` so its input and physics logic do not become coupled to ordinary portfolio navigation.

The feature is organised around:

- **Controller:** coordinates the interaction and lifecycle.
- **Physics:** calculates movement, momentum and pendulum/ballistic behaviour.
- **Anchors:** manages valid attachment points.
- **Stickman model:** provides character geometry and pose data.
- **Overlay:** renders the interactive visual layer.
- **Input-mode detection:** selects a control scheme based on browser capabilities rather than relying only on user-agent strings.

Desktop interaction uses keyboard and pointer input. Touch-primary mobile devices use a dedicated play area and a separate scroll rail so users can leave Game Mode without losing normal page scrolling.

The feature must clean up animation frames, pointer capture, event listeners and transient state on exit, visibility changes, orientation changes and cancellation. Reduced-motion preferences must not leave the rest of the page locked.

## 8. Returning-Visitor Behaviour

The returning-visitor feature uses browser storage to count visits and manage a dismissible welcome prompt. It is intentionally limited to small local counters and session flags; it is not an account or analytics system.

Storage access can fail or contain invalid values, so parsing and updates must fail safely. The banner should not interfere with Game Mode or its introductory dialog, and it should respect reduced-motion preferences.

## 9. Accessibility and Resilience

Architectural requirements:

- Keep meaningful content and controls in semantic HTML.
- Provide keyboard access to navigation and interactive controls.
- Preserve visible focus indicators and a skip-to-content path.
- Respect `prefers-reduced-motion` across scrolling, animation and Game Mode.
- Keep the portfolio usable when WebGL is unsupported or its context is lost.
- Avoid trapping focus or leaving the page inert after an interaction closes.
- Use touch targets and input behaviour suitable for mobile devices.
- Provide clear loading, empty and error states for remote GitHub data.

A feature being implemented does not mean every browser, assistive technology or physical device has been tested. Outstanding live and real-device checks remain part of QA.

## 10. Security, Performance and Deployment

### Security

- The public GitHub integration should use unauthenticated public endpoints; never place a private access token in client-side source.
- Vercel response headers and Content Security Policy are configured in report-only mode while compatibility is monitored. Report-only CSP does not block violations.
- External links, user-controlled values and browser APIs should be handled defensively.

### Performance

- Keep the 3D canvas persistent rather than repeatedly mounting WebGL contexts between sections.
- Avoid React state updates for high-frequency animation-frame values.
- Use adaptive pixel ratio and capability-aware fallbacks.
- Dispose manually managed Three.js geometries, materials and textures when their lifecycle ends.
- Profile the production build and real devices before introducing chunking or other optimisations.

### Quality checks

The documented local checks are:

```bash
npm run lint
npm run build
```

The build script performs TypeScript project checks and creates the production bundle. Run these commands after code changes; documentation alone does not prove that the current application passes them.

AETHRIX is deployed on Vercel. Changes to application source may trigger deployment according to the repository's Vercel integration. Documentation-only changes do not alter the running application.

## 11. Remaining Verification

Keep these items tracked until they are actually tested:

- Real-device mobile interaction and scrolling, including hybrid touch laptops.
- Cross-browser WebGL fallback and context restoration.
- Keyboard-only navigation and screen-reader behaviour.
- Reduced-motion behaviour across all sections and Game Mode.
- Production performance and memory use on lower-powered devices.
- Content Security Policy reports and any required policy tightening.
- Accuracy and availability of third-party GitHub dashboard data.

Do not mark these items complete based only on a successful TypeScript check or production build.
