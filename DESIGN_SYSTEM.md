# Digital Dimension — Design System

> **Strict Palette Policy:** Only the six specified monochrome colors (and controlled opacity/alpha variants of them) may be used throughout CSS, UI components, and 3D materials/lighting. No neon accents, cyan/purple glows, or arbitrary brand colors.

---

## 1. Color Palette

| Token Name | Hex | CSS Variable | Tailwind Token | Role & Usage |
| --- | --- | --- | --- | --- |
| **Obsidian** | `#090A0C` | `--color-obsidian` | `bg-obsidian` / `text-obsidian` | Primary void canvas, page backdrop, deepest shadow floor |
| **Graphite** | `#17191D` | `--color-graphite` | `bg-graphite` / `border-graphite` | Secondary elevated surfaces, subtle panels, matte 3D forms |
| **Gunmetal** | `#30343A` | `--color-gunmetal` | `bg-gunmetal` / `border-gunmetal` | Hairline borders, structural dividers, metallic 3D frames |
| **Silver Grey** | `#92979F` | `--color-silver-grey` | `text-silver-grey` | Muted metadata, captions, technical labels, subtle wireframes |
| **Frost Grey** | `#D9DDE2` | `--color-frost-grey` | `text-frost-grey` | Primary body copy, secondary headings, refined icon strokes |
| **Frost White** | `#F5F6F7` | `--color-frost-white` | `text-frost-white` | Display headlines, high-priority UI, soft key lighting, focus rings |

### Surface & Transparency Tokens

Derived strictly via alpha modulation of the six core tokens:

- **Glass Surface (`--surface-glass`):** `rgba(23, 25, 29, 0.62)` (`Graphite` @ 62%) paired with `backdrop-filter: blur(16px)`
- **Glass Border (`--border-glass`):** `rgba(217, 221, 226, 0.14)` (`Frost Grey` @ 14%)
- **Hairline Divider (`--border-hairline`):** `rgba(146, 151, 159, 0.20)` (`Silver Grey` @ 20%)
- **Scrim / Vignette (`--surface-scrim`):** `rgba(9, 10, 12, 0.72)` (`Obsidian` @ 72%)

### Contrast Verification

| Foreground | Background | Approx. Ratio | WCAG Status |
| --- | --- | --- | --- |
| Frost White (`#F5F6F7`) | Obsidian (`#090A0C`) | ~18.3 : 1 | AAA |
| Frost Grey (`#D9DDE2`) | Obsidian (`#090A0C`) | ~14.7 : 1 | AAA |
| Silver Grey (`#92979F`) | Obsidian (`#090A0C`) | ~6.7 : 1 | AA (Body & Labels) |
| Frost White (`#F5F6F7`) | Graphite (`#17191D`) | ~16.1 : 1 | AAA |
| Frost Grey (`#D9DDE2`) | Graphite (`#17191D`) | ~12.9 : 1 | AAA |
| Silver Grey (`#92979F`) | Graphite (`#17191D`) | ~5.9 : 1 | AA (Body & Labels) |
| Frost White (`#F5F6F7`) | Gunmetal (`#30343A`) | ~11.4 : 1 | AAA |

---

## 2. Typography

| Role | Family | CSS Variable | Fallback Stack |
| --- | --- | --- | --- |
| **Display** | Space Grotesk | `--font-display` | `system-ui, -apple-system, sans-serif` |
| **Interface & Body** | Inter | `--font-sans` | `system-ui, -apple-system, sans-serif` |
| **Technical Labels** | JetBrains Mono | `--font-mono` | `ui-monospace, SFMono-Regular, monospace` |

### Type Scale (Fluid)

- **Hero Display:** `clamp(2.75rem, 7vw, 6.5rem)` — `Space Grotesk`, weight `500`, tracking `-0.03em`, line-height `0.98`
- **Chapter Title (`h2`):** `clamp(1.75rem, 3.8vw, 3.5rem)` — `Space Grotesk`, weight `500`, tracking `-0.025em`, line-height `1.08`
- **Section Subheading (`h3`):** `clamp(1.125rem, 1.8vw, 1.5rem)` — `Space Grotesk`, weight `400`, tracking `-0.015em`, line-height `1.25`
- **Body Large:** `1.0625rem` (`17px`) — `Inter`, weight `400`, line-height `1.65`, measure ≤ `62ch`
- **Body Default:** `0.9375rem` (`15px`) — `Inter`, weight `400`, line-height `1.6`
- **Technical Label / Index:** `0.6875rem` (`11px`) — `JetBrains Mono`, weight `400`, uppercase, tracking `0.16em`, `font-variant-numeric: tabular-nums`

---

## 3. Spacing, Grid & Layout Rhythm

- **Base unit:** `4px` (Tailwind standard scale).
- **Content max width:** `1280px` (`80rem`) with generous outer margins (`clamp(1.25rem, 5vw, 4rem)`).
- **Negative space bias:** UI overlays remain anchored cleanly to edges or asymmetric columns, keeping the central spatial field open for 3D composition.
- **Border radii:** Restrained architectural corners — `0px` to `4px` for structural frames and technical tags; `9999px` reserved only for minimal indicators/scroll dots.
- **Elevation:** Communicated through luminance shifts (`Obsidian → Graphite → Gunmetal`), hairline borders, and subtle backdrop blur rather than heavy drop shadows.

---

## 4. Material & Lighting Direction (3D / WebGL)

### Physical Material Library (Planned)

1. **Matte Architectural Carbon/Graphite**
   - Color: `#17191D` / `#090A0C`
   - `metalness`: `0.05 – 0.15`
   - `roughness`: `0.78 – 0.92`
   - Purpose: Monolithic structural planes, pedestals, background slabs.
2. **Brushed Dark Gunmetal**
   - Color: `#30343A`
   - `metalness`: `0.85 – 0.95`
   - `roughness`: `0.32 – 0.48`
   - Purpose: Precision frames, orbital rings, mechanical cores, beveled edges.
3. **Satin Silver / Machined Edge**
   - Color: `#92979F` / `#D9DDE2`
   - `metalness`: `0.90 – 1.0`
   - `roughness`: `0.20 – 0.35`
   - Purpose: Fine structural accents, edge glints, coordinate ticks.
4. **Frosted Glass**
   - Color: `#D9DDE2` / `#F5F6F7`
   - `transmission` (high tier): `0.72 – 0.85`, `roughness`: `0.22 – 0.35`, `ior`: `1.45`, `thickness`: `0.4`
   - Fallback (low/mobile tier): semi-transparent `MeshStandardMaterial` with subtle roughness/opacity to avoid extra render passes.
   - Purpose: Project artifacts, lens planes, spatial UI anchors.

### Lighting Philosophy
- **Key Light:** Soft cool-neutral white (`#F5F6F7`) angled high and off-axis to carve crisp yet gentle form gradients and soft shadows.
- **Rim Light:** Subtle `Frost Grey` (`#D9DDE2`) grazing back edges to separate dark silhouettes from the `Obsidian` backdrop.
- **Fill / Ambient:** Low-intensity `Silver Grey` (`#92979F`) or `Gunmetal` (`#30343A`) bounce so dark surfaces retain sculptural detail without crushing to flat black.
- **Atmosphere:** Distance-matched linear or exponential fog in `Obsidian` (`#090A0C`) to soften distant geometry seamlessly into the void.
- **Tone Mapping:** `ACESFilmicToneMapping` with restrained exposure (`~1.0`) to preserve metallic roll-off without clipping highlights.

---

## 5. Motion Tokens

| Motion Token | Value | Use Case |
| --- | --- | --- |
| `--ease-editorial` | `cubic-bezier(0.22, 1, 0.36, 1)` | Text reveals, drawer/panel transitions, focus settling |
| `--ease-subtle` | `cubic-bezier(0.4, 0, 0.2, 1)` | Hover luminance shifts, border highlights |
| `--duration-fast` | `180ms` | Micro-interactions, button hover/focus feedback |
| `--duration-base` | `420ms` | Panel reveal, nav state changes |
| `--duration-slow` | `900ms` | Chapter title reveals, cinematic framing |
| **Scroll Scrub Smoothing** | `0.8s – 1.2s` (GSAP) | Weighted physical coupling between scroll and 3D transforms |
| **Camera Pointer Damping** | `lambda ≈ 3.0 – 4.5` | Frame-rate-independent lerp for subtle mouse parallax |

Under `prefers-reduced-motion: reduce`, durations collapse to minimal instant transitions (`0.01ms` where appropriate) and scroll-driven spatial motion pauses cleanly.

---

## 6. Focus, Selection & Controls

- **Focus Ring:** `1px solid #F5F6F7` with `3px` offset — unmistakable on every dark surface.
- **Text Selection:** `Frost White` (`#F5F6F7`) text on `Gunmetal` (`#30343A`) highlight.
- **Interactive States:** Rely on luminance, hairline opacity, and crisp micro-translation (1–2px) — never garish color changes.
- **Buttons / Links:** Monospace technical labels or crisp Inter labels with restrained borders (`--border-hairline` → `Frost Grey` on hover).
