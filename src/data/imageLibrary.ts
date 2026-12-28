// Centralized photography library using verified local editorial images in /src/assets/images/
// Automatically bundled into dist/src/assets/ by vite.config.ts.

export const CAVE_IMAGES = {
  // Architectural Cave & Fine Art Collection (newly generated)
  caveHero: '/src/assets/images/cave_gallery_hero_1798483103088.jpg',
  artistStudio: '/src/assets/images/cave_artist_studio_1798483104173.jpg',
  abstractCanvas: '/src/assets/images/cave_abstract_canvas_1798483105892.jpg',
  workshopTable: '/src/assets/images/cave_workshop_table_1798483106601.jpg',
  sculptureArch: '/src/assets/images/cave_sculpture_arch_1798483106755.jpg',
  liveSketching: '/src/assets/images/cave_live_sketching_1798483107182.jpg',

  // Young Artists Atelier Collection
  atelierHero: '/src/assets/images/atelier_hero_studio_1798482541612.jpg',
  atelierHands: '/src/assets/images/atelier_intro_hands_1798482542253.jpg',
  atelierInterior: '/src/assets/images/atelier_interior_wide_1798482542352.jpg',
  atelierCharcoal: '/src/assets/images/atelier_teen_charcoal_1798482542678.jpg',
  atelierWatercolour: '/src/assets/images/atelier_watercolour_table_1798482543187.jpg',
  atelierExhibition: '/src/assets/images/atelier_exhibition_wall_1798482543169.jpg',
} as const;

export const MOTIF_IMAGE_MAP: Record<string, string> = {
  'cave-horizon': CAVE_IMAGES.caveHero,
  'abstract-ochre': CAVE_IMAGES.abstractCanvas,
  'botanical-wash': CAVE_IMAGES.atelierWatercolour,
  'cobalt-waves': CAVE_IMAGES.atelierExhibition,
  'charcoal-study': CAVE_IMAGES.atelierCharcoal,
  'fluid-terracotta': CAVE_IMAGES.artistStudio,
  'kids-constellation': CAVE_IMAGES.atelierHero,
  'portrait-lines': CAVE_IMAGES.liveSketching,
  'caricature-ink': CAVE_IMAGES.liveSketching,
  'sculpture-arches': CAVE_IMAGES.sculptureArch,
  'digital-prism': CAVE_IMAGES.atelierInterior,
  'resin-geode': CAVE_IMAGES.workshopTable,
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
