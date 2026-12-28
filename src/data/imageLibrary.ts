// Centralized photography & installation visual library using 18 verified local assets
// inside /src/assets/images/ (automatically copied to dist/src/assets/ by vite.config.ts).
// Distinct imagery assigned across sections to avoid repeating unrelated photographs.

export const CAVE_IMAGES = {
  // The Living Art Cave — Experimental Installations & Paint Worlds (newest batch)
  livingPortal: '/src/assets/images/living_cave_portal_1798483591815.jpg',
  livingPaintCoral: '/src/assets/images/living_paint_coral_1798483591377.jpg',
  cobaltChamber: '/src/assets/images/cobalt_artist_chamber_1798483592901.jpg',
  kidsPavilion: '/src/assets/images/kids_color_installation_1798483593720.jpg',
  paintTotem: '/src/assets/images/sculptural_paint_totem_1798483593595.jpg',
  workshopSplatter: '/src/assets/images/workshop_color_splatter_1798483594925.jpg',

  // Architectural Cave & Fine Art Collection
  caveHero: '/src/assets/images/cave_gallery_hero_1798483103088.jpg',
  artistStudio: '/src/assets/images/cave_artist_studio_1798483104173.jpg',
  abstractCanvas: '/src/assets/images/cave_abstract_canvas_1798483105892.jpg',
  workshopTable: '/src/assets/images/cave_workshop_table_1798483106601.jpg',
  sculptureArch: '/src/assets/images/cave_sculpture_arch_1798483106755.jpg',
  liveSketching: '/src/assets/images/cave_live_sketching_1798483107182.jpg',

  // Young Artists Studio & Documentary Photography
  atelierHero: '/src/assets/images/atelier_hero_studio_1798482541612.jpg',
  atelierHands: '/src/assets/images/atelier_intro_hands_1798482542253.jpg',
  atelierInterior: '/src/assets/images/atelier_interior_wide_1798482542352.jpg',
  atelierCharcoal: '/src/assets/images/atelier_teen_charcoal_1798482542678.jpg',
  atelierWatercolour: '/src/assets/images/atelier_watercolour_table_1798482543187.jpg',
  atelierExhibition: '/src/assets/images/atelier_exhibition_wall_1798482543169.jpg',
} as const;

export const MOTIF_IMAGE_MAP: Record<string, string> = {
  'cave-horizon': CAVE_IMAGES.livingPortal,
  'abstract-ochre': CAVE_IMAGES.livingPaintCoral,
  'botanical-wash': CAVE_IMAGES.atelierWatercolour,
  'cobalt-waves': CAVE_IMAGES.cobaltChamber,
  'charcoal-study': CAVE_IMAGES.atelierCharcoal,
  'fluid-terracotta': CAVE_IMAGES.artistStudio,
  'kids-constellation': CAVE_IMAGES.kidsPavilion,
  'portrait-lines': CAVE_IMAGES.liveSketching,
  'caricature-ink': CAVE_IMAGES.liveSketching,
  'sculpture-arches': CAVE_IMAGES.paintTotem,
  'digital-prism': CAVE_IMAGES.abstractCanvas,
  'resin-geode': CAVE_IMAGES.workshopSplatter,
};

export function resolveArtworkImage(imageUrl?: string, motif?: string): string | undefined {
  if (imageUrl && (imageUrl.startsWith('/') || imageUrl.startsWith('https://') || imageUrl.startsWith('http://'))) {
    return imageUrl;
  }
  if (motif && MOTIF_IMAGE_MAP[motif]) {
    return MOTIF_IMAGE_MAP[motif];
  }
  return undefined;
}
