# Painting Cave — The Living Art Cave Design System

## Brand Vision
**Painting Cave** is an imaginative, experimental, internationally competitive creative universe — **"ART HAS A WORLD OF ITS OWN." / "ENTER. EXPLORE. CREATE."**  
Every section behaves like a distinct architectural chamber inside a living art cave, balancing fine-art institution rigor with playful creative energy.

---

## Colour System

| Token | Hex | Role |
|---|---|---|
| **Deep Ink** | `#19191B` | Primary typography, structural ink borders, Gallery Cave room, footer canvas |
| **Warm Canvas** | `#F6F0E5` | Primary breathable gallery ground |
| **Electric Coral** | `#FF6655` | Bold kinetic accent, Kids Cave highlights, creative CTAs |
| **Creative Cobalt** | `#465BEA` | Saturated Artist Cave room, verified links, focus accents |
| **Acid Lime** | `#D5F16A` | High-energy Workshop Cave room, marquee highlights, primary contrast CTAs |
| **Clay Orange** | `#C77A45` | Earthy cave warmth, Live Caricatures & Events banner |
| **Lavender** | `#B9A7E8` | The Kids Cave pavilion ground & imaginative accents |
| **Soft Stone** | `#ECE3D3` | Subtle tonal separation surface |
| **Warm Border** | `#D8CBB6` | Secondary dividers on light grounds |
| **Muted Ink** | `#555049` | Supporting copy with high legibility |

---

## Typography

- **Display / Experimental Headings (`.font-cave`)**: `Syne` (500–800) — tight tracking, expressive silhouettes, bold room titles.
- **Editorial Contrast (`.font-atelier`)**: `Cormorant Garamond` italic — paired selectively with `Syne` for timeless museum contrast.
- **Body / UI**: `Manrope` (400–700) — crisp reading comfort across every screen size.
- **Data / Pricing / Indexes**: `JetBrains Mono` with `tabular-nums` for seats, dates, and INR pricing.

---

## Four Creative Worlds

1. **The Kids Cave** (`#/kids`, `#/programs`) — Lavender `#B9A7E8`, Electric Coral `#FF6655`, Acid Lime `#D5F16A`. *"SMALL HANDS. BOUNDLESS WORLDS."* Guardian-consented gallery, 6 age programs, verified mentors only.
2. **The Artist Cave** (`#/artists`, `#/artists/:slug`) — Saturated Creative Cobalt `#465BEA` chamber with offset ink-bordered artist portfolios.
3. **The Workshop Cave** (`#/workshops`, `#/workshops/:id`) — Acid Lime `#D5F16A` energetic marketplace connected to atomic transactional seat booking.
4. **The Gallery Cave** (`#/gallery`, `#/gallery/:id`) — Deep Ink `#19191B` floating exhibition with category filtering.

---

## Motion & Graphics

- **Code-Native Art Assets**: Custom organic SVG dividers (`wave`, `cave-arch`, `paint-drip`), `LivingPaintRibbon`, `CaveStarMark`, and `BrushMarkStroke` built in `/src/components/CaveGraphics.tsx`.
- **Scroll & Room Choreography**: `GSAP` + `ScrollTrigger` (cleaned up via `gsap.context()`) and `Framer Motion` compositor-only animations (`transform` and `opacity`).
- **Custom Cursor**: Subtle desktop-only (`pointer: fine`) pigment cursor ring in `/src/components/ArtisticCursor.tsx`.
- **Accessibility**: Full `prefers-reduced-motion: reduce` support disables floating loops, scroll parallax, and custom cursor motion.

---

## Currency Policy

- **Default Currency**: **INR (`₹`)** formatted with `en-IN` locale via `/src/lib/currency.ts` and `/src/lib/validation.ts` (`formatMoney`).
- **International Readiness**: Built-in conversion utility supports `INR`, `USD`, `EUR`, and `GBP`.
- **Placeholder Transparency**: Showcase pricing is explicitly labeled as editable sample placeholders until configured by Painting Cave administrators.

---

## Visual Asset Library

All **18 local visual assets** live in `/src/assets/images/` and are registered in `/src/data/imageLibrary.ts`:
- **Living Art Cave Core (6)**: `living_cave_portal`, `living_paint_coral`, `cobalt_artist_chamber`, `kids_color_installation`, `sculptural_paint_totem`, `workshop_color_splatter`
- **Architectural Cave Interiors (6)**: `cave_gallery_hero`, `cave_artist_studio`, `cave_abstract_canvas`, `cave_workshop_table`, `cave_sculpture_arch`, `cave_live_sketching`
- **Young Artists Atelier (6)**: `atelier_hero_studio`, `atelier_intro_hands`, `atelier_interior_wide`, `atelier_teen_charcoal`, `atelier_watercolour_table`, `atelier_exhibition_wall`
