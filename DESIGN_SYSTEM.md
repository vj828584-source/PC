# Painting Cave — Figma-Ready Design System Specification

> **Brand Tagline:** *"Enter the Cave. Unleash Your Imagination."*  
> **Concept:** An underground luxury art museum meets contemporary creative atelier and global learning platform.

---

## 1. Color Tokens

| Token Name | Hex | Role |
|---|---|---|
| `Warm Ivory` | `#F5F1E9` | Primary gallery background |
| `Deep Cave Charcoal` | `#20201E` | Primary dark hero, footer & primary ink |
| `Cave Brown` | `#46382E` | Architectural shadow surfaces & rich wood warmth |
| `Natural Sand` | `#D8C7AE` | Borders, hairlines, muted text on dark surfaces |
| `Antique Gold` | `#B69A69` | Editorial highlights, active underlines, numerals |
| `Artistic Burgundy` | `#713B42` | Signature action accent & focus rings |
| `Forest Sage` | `#929B85` | Secondary calm accent (education, botanical, atelier) |
| `Creative Terracotta` | `#B96D51` | Warm craft accent (studios, pottery, events) |
| `Limestone` | `#ECE5D9` | Soft alternate band background |
| `Stone Muted` | `#5B554D` | Secondary body copy on ivory (`>= 5.8:1` contrast) |

---

## 2. Typography Scale

| Role | Font Family | Weight / Style | Desktop Size | Tracking | Line Height |
|---|---|---|---|---|---|
| Hero Display | `Cormorant Garamond` | `400–500`, Normal/Italic | `clamp(3rem, 6.2vw, 5.75rem)` | `-0.02em` | `1.02` |
| Section H2 | `Cormorant Garamond` | `400–500` | `clamp(2.25rem, 4vw, 3.75rem)` | `-0.015em` | `1.08` |
| Card Title H3 | `Cormorant Garamond` | `500` | `1.5rem – 1.875rem` | `-0.01em` | `1.15` |
| Eyebrow / Index | `JetBrains Mono` | `400–500` | `11px` | `0.2em` uppercase | `1.2` |
| Body Prose | `Manrope` | `400` | `15px – 16px` | `0` | `1.68` |
| Navigation Link | `Manrope` | `500` | `13px` | `0.06em` | `1` |
| Primary Button | `Manrope` | `600` | `11px – 12px` | `0.14em` uppercase | `1` |
| Price / Date / ID | `JetBrains Mono` | `400–500` tabular-nums | `12px – 14px` | `0.02em` | `1.3` |

---

## 3. Layout Grid & Spacing

- **Container Max Width:** `1320px` (editorial bands), `1440px` (cinematic full-bleed hero/gallery breaks)
- **Horizontal Padding:** `20px` (mobile), `32px` (tablet), `48px` (desktop)
- **Section Rhythm:** `80px–112px` vertical padding (`py-20 lg:py-28`)
- **Columns:** 12-column responsive CSS grid (`gap-6` to `gap-10`)
- **Corner Radius:** Architectural crisp (`0px`–`2px`) on cards/buttons/media frames; `rounded-full` reserved strictly for pigment swatch dots.
- **Shadow Philosophy:** Hairline borders (`1px solid #D8C7AE`) and tonal surface elevation (`#F5F1E9` ↔ `#ECE5D9` ↔ `#20201E`) instead of heavy drop shadows.

---

## 4. Signature Cave Visual Language

- **Sculptural Arch Masking:** Subtle CSS `rounded-t-[180px]` or curved light-beam gradients on focal frames referencing subterranean gallery arches without cartoonish silhouettes.
- **Ambient Lighting:** Soft radial gold-amber light gradients (`rgba(182, 154, 105, 0.14)`) over Deep Cave Charcoal `#20201E`.
- **Zero-Pill Discipline:** Metadata is formatted as unboxed inline typography separated by `·` or `/` rather than boxed pills or rounded chips.
- **Top Navigation Contract:** Strict 3-zone header — `[Brand Logo + Painting Cave wordmark]` | `[5 single-line nav links]` | `[1 primary action + concise Explore drawer]`.

---

## 5. Core Component Variants

1. **Buttons**
   - *Primary (Ivory ground)*: `bg-[#20201E] text-[#F5F1E9]` hover `bg-[#46382E]`
   - *Primary (Dark Cave ground)*: `bg-[#F5F1E9] text-[#20201E]` hover `bg-[#D8C7AE]`
   - *Accent*: `bg-[#713B42] text-[#F5F1E9]` hover `bg-[#5A2D33]`
   - *Editorial Ghost*: `border border-[#20201E]` or `border-[#D8C7AE]` transparent hover fill
2. **Editorial Artwork Card**
   - Framed photograph (`aspect-[4/3]`, `aspect-[3/4]`, or `aspect-[16/10]` with slow `scale-[1.03]` hover transform)
   - Bottom hairline metadata row (`Medium · Dimensions` + tabular price)
   - Optional transparent `Showcase` text marker when `isSample === true`
3. **Interactive Studio Band**
   - HTML5 Canvas (`InteractiveCanvas.tsx`) with 6 tactile brushes, earth-pigment swatches, undo/redo, PNG export
   - Visual Style Matcher (`ArtMatcher.tsx`) powered by server-side Gemini image analysis (`/api/analyze-art`)

---

## 6. Motion Guidelines

- **Library:** Framer Motion
- **Easing:** Architectural cubic-bezier `[0.22, 1, 0.36, 1]`
- **Compositor-Only:** Animate exclusively `transform` and `opacity`
- **Reduced Motion:** Full compliance via `@media (prefers-reduced-motion: reduce)` and `<MotionConfig reducedMotion="user">`
- **Viewport Reveals:** `viewport={{ once: true, amount: 0.15 }}`

---

## 7. Photography Library (`/src/data/imageLibrary.ts`)

Twelve bespoke local assets generated in matching warm museum-editorial light:
- **Cave Architecture & Fine Art:** `cave_gallery_hero`, `cave_artist_studio`, `cave_abstract_canvas`, `cave_workshop_table`, `cave_sculpture_arch`, `cave_live_sketching`
- **Young Artists Atelier:** `atelier_hero_studio`, `atelier_intro_hands`, `atelier_interior_wide`, `atelier_teen_charcoal`, `atelier_watercolour_table`, `atelier_exhibition_wall`
