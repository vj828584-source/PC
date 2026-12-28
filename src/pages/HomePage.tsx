import React, { useMemo, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ArrowRight, ArrowUpRight, Calendar, MapPin, ShieldCheck } from 'lucide-react';
import type { ArtistProfile, ArtworkItem, CourseItem, PageRoute, WorkshopItem } from '../lib/types';
import { ArtCanvas } from '../components/ArtCanvas';
import { InteractiveCanvas } from '../components/InteractiveCanvas';
import { ArtMatcher } from '../components/ArtMatcher';
import { CAVE_IMAGES } from '../data/imageLibrary';

interface HomePageProps {
  artists: ArtistProfile[];
  artworks: ArtworkItem[];
  workshops: WorkshopItem[];
  courses: CourseItem[];
  navigate: (next: PageRoute) => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;

const HOME_GALLERY_FILTERS = [
  'All',
  'Abstract',
  'Canvas',
  'Acrylic',
  'Watercolour',
  'Portrait',
  'Charcoal',
  'Resin',
  'Digital Art',
  'Caricature',
  'Mixed Media',
];

function formatMoney(amount: number, currency: string): string {
  if (!amount) return 'Archive';
  const sym = currency === 'INR' ? '₹' : currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '$';
  return `${sym}${amount.toLocaleString()}`;
}

export const HomePage: React.FC<HomePageProps> = ({
  artists,
  artworks,
  workshops,
  courses,
  navigate,
}) => {
  const heroRef = useRef<HTMLElement | null>(null);
  const matcherRef = useRef<HTMLDivElement | null>(null);
  const universeRef = useRef<HTMLElement | null>(null);

  const [galleryFilter, setGalleryFilter] = useState('All');
  const [incomingImage, setIncomingImage] = useState<{
    dataUrl: string;
    mimeType: string;
    seq: number;
  } | null>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroBgY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const heroTextY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.25]);

  const filteredArtworks = useMemo(() => {
    if (galleryFilter === 'All') return artworks.slice(0, 6);
    const key = galleryFilter.toLowerCase();
    const matched = artworks.filter(
      (a) =>
        a.category.toLowerCase().includes(key) ||
        a.medium.toLowerCase().includes(key) ||
        a.title.toLowerCase().includes(key)
    );
    return matched.slice(0, 6);
  }, [artworks, galleryFilter]);

  const handleSendToAnalyzer = (dataUrl: string, mimeType: string) => {
    setIncomingImage((prev) => ({ dataUrl, mimeType, seq: (prev?.seq ?? 0) + 1 }));
    matcherRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const scrollToUniverse = () => {
    universeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const destinations = [
    {
      index: '01',
      title: 'The Art Studio',
      subtitle: 'Guided weekend sessions, material craft & tactile canvas practice.',
      image: CAVE_IMAGES.artistStudio,
      alt: 'Fine artist applying impasto ochre and terracotta pigment with a palette knife in natural light',
      target: { page: 'workshops' } as PageRoute,
      action: 'Explore Workshops',
    },
    {
      index: '02',
      title: 'Young Artists',
      subtitle: 'The Young Artists Atelier — an editorial academy for ages 4 to 15.',
      image: CAVE_IMAGES.atelierHero,
      alt: 'Young artist painting on a stretched linen canvas in a sunlit ivory architectural studio',
      target: { page: 'kids' } as PageRoute,
      action: 'Enter the Atelier',
    },
    {
      index: '03',
      title: 'The Art Gallery',
      subtitle: 'Curated original canvases, archival editions, charcoal & mineral studies.',
      image: CAVE_IMAGES.abstractCanvas,
      alt: 'Contemporary textured oil and gold leaf painting hung on a warm limewash wall',
      target: { page: 'gallery' } as PageRoute,
      action: 'View Exhibition',
    },
    {
      index: '04',
      title: 'Creative Experiences',
      subtitle: 'Live caricatures, private gatherings, corporate offsites & custom art.',
      image: CAVE_IMAGES.workshopTable,
      alt: 'Luxury oak workshop table arranged with linen aprons, stoneware brush jars, and earth pigments',
      target: { page: 'caricatures' } as PageRoute,
      action: 'Plan an Experience',
    },
  ];

  const experiences = [
    {
      title: 'Weekend Studio Sessions',
      detail: 'Canvas, acrylic, impasto & resin afternoons.',
      route: { page: 'workshops' } as PageRoute,
    },
    {
      title: 'Young Artists Programs',
      detail: 'Curated multi-age mentorship & seasonal camps.',
      route: { page: 'kids' } as PageRoute,
    },
    {
      title: 'Corporate & Team Offsites',
      detail: 'Collaborative murals & tactile creative retreats.',
      route: { page: 'caricatures' } as PageRoute,
    },
    {
      title: 'Couple & Private Gatherings',
      detail: 'Intimate evenings designed around canvas & conversation.',
      route: { page: 'workshops' } as PageRoute,
    },
    {
      title: 'Live Caricature Booths',
      detail: 'Expressive ink & digital portraits drawn on site.',
      route: { page: 'caricatures' } as PageRoute,
    },
    {
      title: 'Custom Commissions',
      detail: 'Bespoke heirloom paintings tailored to your space.',
      route: { page: 'contact' } as PageRoute,
    },
  ];

  return (
    <div className="bg-[#F5F1E9] text-[#20201E]">
      {/* SECTION 01 — Full-Screen Cinematic Cave Hero */}
      <section
        ref={heroRef}
        className="relative min-h-[88svh] lg:min-h-[92svh] flex items-end bg-[#20201E] overflow-hidden"
      >
        <motion.div
          style={{ y: heroBgY }}
          className="absolute inset-0 will-change-transform"
        >
          <img
            src={CAVE_IMAGES.caveHero}
            alt="Architectural underground cave-inspired contemporary art gallery illuminated by warm recessed lighting"
            className="w-full h-full object-cover object-center scale-[1.06]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#20201E] via-[#20201E]/45 to-[#20201E]/35" />
          <div className="absolute inset-0 cave-ambient-glow" />
        </motion.div>

        <motion.div
          style={{ y: heroTextY, opacity: heroOpacity }}
          className="relative z-10 w-full max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 pb-16 sm:pb-24 pt-32 will-change-transform"
        >
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#B69A69] mb-6"
          >
            Enter the Cave. Unleash Your Imagination.
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.1, ease: EASE }}
            className="font-atelier text-[clamp(2.85rem,6vw,5.6rem)] font-normal leading-[1.02] tracking-[-0.02em] text-[#F5F1E9] max-w-4xl"
          >
            Step into a world where{' '}
            <span className="italic text-[#D8C7AE]">imagination</span> has no limits.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.22, ease: EASE }}
            className="mt-6 text-base sm:text-lg text-[#D8C7AE] max-w-xl leading-relaxed font-manrope"
          >
            An underground contemporary museum, verified artist collective, hands-on workshop
            marketplace, and luxury atelier for young makers.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.34, ease: EASE }}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <button
              onClick={scrollToUniverse}
              className="px-7 py-4 bg-[#F5F1E9] text-[#20201E] text-[11px] font-semibold uppercase tracking-[0.16em] hover:bg-[#D8C7AE] transition-colors inline-flex items-center gap-2.5 cursor-pointer"
            >
              Explore the Cave
              <ArrowDown size={14} />
            </button>
            <button
              onClick={() => navigate({ page: 'workshops' })}
              className="px-7 py-4 border border-[#D8C7AE]/80 text-[#F5F1E9] text-[11px] font-semibold uppercase tracking-[0.16em] hover:bg-[#F5F1E9]/10 transition-colors inline-flex items-center gap-2.5 cursor-pointer"
            >
              Discover Our Experiences
              <ArrowRight size={14} />
            </button>
          </motion.div>
        </motion.div>
      </section>

      {/* SECTION 02 — Enter the Creative Universe */}
      <section
        ref={universeRef}
        className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 py-20 lg:py-28"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-14 lg:mb-18 pb-8 border-b border-[#D8C7AE]">
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#713B42] mb-3">
              Enter the Creative Universe
            </p>
            <h2 className="font-atelier text-4xl sm:text-5xl lg:text-[3.5rem] font-normal leading-[1.06] text-[#20201E]">
              Four chambers of making, looking, and discovery.
            </h2>
          </div>
          <div className="lg:col-span-5 lg:text-right">
            <p className="text-sm text-[#5B554D] leading-relaxed max-w-md lg:ml-auto">
              Whether you come to collect original canvas work, study under practicing artists,
              enrol a young creator, or host an unforgettable evening.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-14">
          {destinations.map((dest, idx) => (
            <motion.button
              key={dest.index}
              type="button"
              onClick={() => navigate(dest.target)}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.7, delay: idx * 0.06, ease: EASE }}
              className={`group text-left cursor-pointer flex flex-col ${
                idx % 2 === 1 ? 'md:mt-12' : ''
              }`}
            >
              <div className="relative overflow-hidden bg-[#ECE5D9] aspect-[16/11] w-full">
                <img
                  src={dest.image}
                  alt={dest.alt}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
              </div>
              <div className="pt-5 pb-4 border-b border-[#D8C7AE] flex items-start justify-between gap-4">
                <div>
                  <span className="font-mono text-[11px] tracking-[0.2em] text-[#B69A69] block mb-1.5">
                    {dest.index}
                  </span>
                  <h3 className="font-atelier text-3xl text-[#20201E] group-hover:text-[#713B42] transition-colors">
                    {dest.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#5B554D] leading-relaxed max-w-md">
                    {dest.subtitle}
                  </p>
                </div>
                <ArrowUpRight
                  size={20}
                  className="text-[#46382E] shrink-0 mt-6 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </div>
              <span className="pt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#20201E]">
                {dest.action}
              </span>
            </motion.button>
          ))}
        </div>
      </section>

      {/* INTERACTIVE STUDIO BAND — Preserved HTML5 Canvas + AI Art Matcher */}
      <section className="bg-[#ECE5D9] border-y border-[#D8C7AE] paper-grain">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 py-20 lg:py-24 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#713B42] mb-3">
                The Live Easel
              </p>
              <h2 className="font-atelier text-4xl sm:text-5xl font-normal leading-[1.06] text-[#20201E]">
                Test a brushstroke. <span className="italic">Find your studio match.</span>
              </h2>
            </div>
            <p className="text-sm text-[#5B554D] max-w-md leading-relaxed">
              Paint directly on our digital rag-paper canvas with six tactile brushes, or upload
              your own sketch below to discover matching Painting Cave artists and workshops.
            </p>
          </div>

          <InteractiveCanvas onSendToAnalyzer={handleSendToAnalyzer} />

          <div ref={matcherRef} className="pt-6">
            <ArtMatcher
              artists={artists}
              workshops={workshops}
              navigate={navigate}
              incomingImage={incomingImage}
            />
          </div>
        </div>
      </section>

      {/* SECTION 03 — The Young Artists Atelier */}
      <section className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 py-20 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75, ease: EASE }}
            className="lg:col-span-6 grid grid-cols-12 gap-4 items-end"
          >
            <div className="col-span-7 overflow-hidden bg-[#ECE5D9] aspect-[3/4] cave-arch-frame">
              <img
                src={CAVE_IMAGES.atelierHands}
                alt="Young artist hands mixing ochre, burgundy, sage, and terracotta paints on a ceramic palette"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="col-span-5 overflow-hidden bg-[#ECE5D9] aspect-[4/5]">
              <img
                src={CAVE_IMAGES.atelierCharcoal}
                alt="Teenage student drawing classical plaster bust study in charcoal"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.75, delay: 0.08, ease: EASE }}
            className="lg:col-span-6 space-y-6"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#929B85]">
              The Young Artists Atelier · Ages 4–15
            </p>
            <h2 className="font-atelier text-4xl sm:text-5xl lg:text-[3.4rem] font-normal leading-[1.06] text-[#20201E]">
              Little hands. <br />
              <span className="italic text-[#713B42]">Extraordinary imagination.</span>
            </h2>
            <p className="text-[15px] text-[#5B554D] leading-relaxed max-w-lg">
              Designed like an international fine-art academy rather than a casual tuition room.
              Four structured age ateliers — First Impressions, Colour &amp; Form, Studio
              Foundations, and Young Masters — taught in calm, natural-light spaces.
            </p>
            <div className="grid grid-cols-2 gap-6 py-4 border-y border-[#D8C7AE] text-xs text-[#5B554D]">
              <div>
                <span className="font-atelier text-2xl text-[#20201E] block">01 — 04</span>
                <span>Curated age pathways</span>
              </div>
              <div>
                <span className="font-atelier text-2xl text-[#20201E] block">Moderated</span>
                <span>Guardian-consented gallery</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => navigate({ page: 'kids' })}
                className="px-7 py-3.5 bg-[#20201E] text-[#F5F1E9] text-[11px] font-semibold uppercase tracking-[0.15em] hover:bg-[#713B42] transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                Enter the Atelier
                <ArrowRight size={14} />
              </button>
              <button
                onClick={() => navigate({ page: 'programs' })}
                className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#20201E] border-b border-[#20201E] pb-1 hover:text-[#713B42] hover:border-[#713B42] transition-colors cursor-pointer"
              >
                View Age Programs
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION 04 — Artists of the Cave (Dark Magazine Spread) */}
      <section className="bg-[#20201E] text-[#F5F1E9] relative overflow-hidden">
        <div className="absolute inset-0 cave-ambient-glow pointer-events-none" />
        <div className="relative max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 py-20 lg:py-28">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 pb-8 border-b border-[#46382E]">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#B69A69] mb-3">
                Artists of the Cave
              </p>
              <h2 className="font-atelier text-4xl sm:text-5xl font-normal leading-[1.06] text-[#F5F1E9]">
                Makers, mentors &amp; resident voices.
              </h2>
            </div>
            <button
              onClick={() => navigate({ page: 'artists' })}
              className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#D8C7AE] hover:text-[#F5F1E9] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              Browse All Artists
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {artists.slice(0, 4).map((artist, idx) => (
              <motion.button
                key={artist.id}
                type="button"
                onClick={() => navigate({ page: 'artist-detail', slug: artist.slug })}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.65, delay: idx * 0.06, ease: EASE }}
                className="group text-left cursor-pointer flex flex-col"
              >
                <div className="overflow-hidden bg-[#46382E]/40 w-full">
                  <ArtCanvas
                    motif={artist.artMotif}
                    palette={artist.palette}
                    imageUrl={artist.imageUrl}
                    alt={`${artist.name} portfolio preview`}
                    aspectClass="aspect-[3/4]"
                  />
                </div>
                <div className="pt-4 space-y-1.5 border-b border-[#46382E] pb-4 flex-1">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#B69A69]">
                    <span className="truncate">{artist.location}</span>
                    {artist.verified && !artist.isSample && (
                      <ShieldCheck size={13} className="shrink-0" />
                    )}
                    {artist.isSample && (
                      <span className="font-mono uppercase tracking-[0.14em] text-[#D8C7AE]/70 shrink-0">
                        Showcase
                      </span>
                    )}
                  </div>
                  <h3 className="font-atelier text-2xl text-[#F5F1E9] group-hover:text-[#B69A69] transition-colors">
                    {artist.name}
                  </h3>
                  <p className="text-xs text-[#D8C7AE]/85 leading-relaxed line-clamp-2">
                    {artist.specializations.slice(0, 2).join(' · ')}
                  </p>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 05 — The Art Gallery (Editorial Masonry & Category Filter) */}
      <section className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 py-20 lg:py-28">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#713B42] mb-3">
              The Art Gallery
            </p>
            <h2 className="font-atelier text-4xl sm:text-5xl font-normal leading-[1.06] text-[#20201E]">
              Original works from the collection.
            </h2>
          </div>
          <button
            onClick={() => navigate({ page: 'gallery' })}
            className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#20201E] hover:text-[#713B42] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            Enter Full Gallery
            <ArrowRight size={14} />
          </button>
        </div>

        {/* Unboxed editorial category filter strip */}
        <div className="flex items-center gap-5 overflow-x-auto pb-4 mb-10 border-b border-[#D8C7AE] text-xs">
          {HOME_GALLERY_FILTERS.map((cat) => (
            <button
              key={cat}
              onClick={() => setGalleryFilter(cat)}
              className={`whitespace-nowrap shrink-0 pb-1.5 cursor-pointer transition-colors ${
                galleryFilter === cat
                  ? 'text-[#20201E] font-semibold border-b-2 border-[#713B42]'
                  : 'text-[#5B554D] hover:text-[#20201E]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filteredArtworks.length === 0 ? (
          <div className="py-16 text-center border border-[#D8C7AE] bg-[#ECE5D9]/50">
            <p className="font-atelier text-2xl text-[#20201E]">
              No works currently listed under {galleryFilter}.
            </p>
            <button
              onClick={() => setGalleryFilter('All')}
              className="mt-4 text-xs uppercase tracking-[0.14em] text-[#713B42] font-semibold cursor-pointer"
            >
              Show All Works
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {filteredArtworks.map((work, idx) => (
              <motion.button
                key={work.id}
                type="button"
                onClick={() => navigate({ page: 'artwork-detail', id: work.id })}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{ duration: 0.65, delay: (idx % 3) * 0.06, ease: EASE }}
                className="group text-left cursor-pointer flex flex-col"
              >
                <ArtCanvas
                  motif={work.artMotif}
                  palette={work.palette}
                  imageUrl={work.imageUrl}
                  alt={work.title}
                  showFrame
                  aspectClass={idx % 3 === 1 ? 'aspect-[4/5]' : 'aspect-[4/3]'}
                />
                <div className="pt-4 pb-3 border-b border-[#D8C7AE] flex items-baseline justify-between gap-4">
                  <div className="min-w-0">
                    <h3 className="font-atelier text-2xl text-[#20201E] truncate group-hover:text-[#713B42] transition-colors">
                      {work.title}
                    </h3>
                    <p className="text-xs text-[#5B554D] mt-0.5 truncate">
                      {work.category} · {work.dimensions}
                    </p>
                  </div>
                  <span className="font-mono text-xs tabular-nums text-[#46382E] shrink-0">
                    {formatMoney(work.price, work.currency)}
                  </span>
                </div>
              </motion.button>
            ))}
          </div>
        )}
      </section>

      {/* SECTION 06 — Creative Experiences */}
      <section className="bg-[#46382E] text-[#F5F1E9]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 py-20 lg:py-28 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#B69A69]">
              Creative Experiences
            </p>
            <h2 className="font-atelier text-4xl sm:text-5xl font-normal leading-[1.06] text-[#F5F1E9]">
              Make memories. <br />
              <span className="italic text-[#D8C7AE]">Create masterpieces.</span>
            </h2>
            <p className="text-sm text-[#D8C7AE] leading-relaxed max-w-md">
              From sunlit weekend canvas workshops to live wedding caricature booths and bespoke
              team gatherings — every session is led by practicing artists with studio-grade
              materials.
            </p>
            <div className="overflow-hidden aspect-[4/3] pt-2">
              <img
                src={CAVE_IMAGES.liveSketching}
                alt="Open cotton-rag sketchbook with expressive ink brush-pen portrait sketch and brass inkwell"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 divide-y divide-[#D8C7AE]/25 border-t border-b border-[#D8C7AE]/25">
            {experiences.map((exp, idx) => (
              <button
                key={exp.title}
                type="button"
                onClick={() => navigate(exp.route)}
                className="w-full py-6 flex items-center justify-between gap-6 text-left group cursor-pointer"
              >
                <div className="flex items-baseline gap-6">
                  <span className="font-mono text-[11px] tracking-[0.18em] text-[#B69A69]">
                    0{idx + 1}
                  </span>
                  <div>
                    <h3 className="font-atelier text-2xl sm:text-3xl text-[#F5F1E9] group-hover:text-[#B69A69] transition-colors">
                      {exp.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#D8C7AE]/80 mt-1">{exp.detail}</p>
                  </div>
                </div>
                <ArrowUpRight
                  size={20}
                  className="text-[#B69A69] shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 07 — Learn the Art (Online Courses & Upcoming Workshops) */}
      <section className="bg-[#ECE5D9] border-b border-[#D8C7AE]">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 py-20 lg:py-28 space-y-14">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#713B42] mb-3">
                Learn the Art
              </p>
              <h2 className="font-atelier text-4xl sm:text-5xl font-normal leading-[1.06] text-[#20201E]">
                Structured courses &amp; upcoming studio dates.
              </h2>
            </div>
            <button
              onClick={() => navigate({ page: 'courses' })}
              className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#20201E] hover:text-[#713B42] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              Explore Online Art School
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {courses.slice(0, 3).map((course) => (
              <button
                key={course.id}
                type="button"
                onClick={() => navigate({ page: 'course-detail', id: course.id })}
                className="group text-left bg-[#F5F1E9] border border-[#D8C7AE] hover:border-[#713B42] transition-colors flex flex-col cursor-pointer"
              >
                <ArtCanvas
                  motif={course.artMotif}
                  palette={course.palette}
                  imageUrl={course.imageUrl}
                  alt={course.title}
                  aspectClass="aspect-[16/10]"
                />
                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#713B42] mb-2">
                      {course.difficulty} · {course.lessonsCount} Lessons · {course.durationLabel}
                    </p>
                    <h3 className="font-atelier text-2xl text-[#20201E] group-hover:text-[#713B42] transition-colors">
                      {course.title}
                    </h3>
                    <p className="mt-2 text-xs text-[#5B554D] leading-relaxed line-clamp-2">
                      {course.description}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-[#D8C7AE] flex items-center justify-between text-xs">
                    <span className="font-mono tabular-nums font-medium text-[#20201E]">
                      {formatMoney(course.price, course.currency)}
                    </span>
                    <span className="uppercase tracking-[0.12em] font-semibold text-[#713B42]">
                      Enroll
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {workshops.length > 0 && (
            <div className="pt-8 border-t border-[#D8C7AE]">
              <div className="flex items-center justify-between mb-6">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#5B554D]">
                  Next Seated &amp; Online Workshops
                </p>
                <button
                  onClick={() => navigate({ page: 'workshops' })}
                  className="text-xs font-semibold text-[#20201E] hover:text-[#713B42] cursor-pointer"
                >
                  All Dates →
                </button>
              </div>
              <div className="divide-y divide-[#D8C7AE] border-t border-b border-[#D8C7AE]">
                {workshops.slice(0, 3).map((ws) => {
                  const seatsLeft = Math.max(0, ws.capacity - ws.bookedSeats);
                  return (
                    <button
                      key={ws.id}
                      type="button"
                      onClick={() => navigate({ page: 'workshop-detail', id: ws.id })}
                      className="w-full py-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-center text-left group cursor-pointer"
                    >
                      <div className="md:col-span-5">
                        <h4 className="font-atelier text-2xl text-[#20201E] group-hover:text-[#713B42] transition-colors">
                          {ws.title}
                        </h4>
                        <p className="text-xs text-[#5B554D] mt-0.5">
                          {ws.category} · {ws.skillLevel}
                          {ws.isSample ? ' · Showcase preview' : ''}
                        </p>
                      </div>
                      <div className="md:col-span-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#5B554D]">
                        <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                          <Calendar size={13} className="text-[#B69A69]" />
                          {ws.dateStr}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin size={13} className="text-[#B69A69]" />
                          {ws.format}
                        </span>
                      </div>
                      <div className="md:col-span-3 flex items-center md:justify-end gap-5 text-xs">
                        <span className="text-[#5B554D] tabular-nums">{seatsLeft} left</span>
                        <span className="font-mono tabular-nums font-semibold text-[#20201E]">
                          {formatMoney(ws.price, ws.currency)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 08 — The Cave Community */}
      <section className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 py-20 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#713B42]">
              The Cave Community
            </p>
            <h2 className="font-atelier text-4xl sm:text-5xl font-normal leading-[1.06] text-[#20201E]">
              A living archive built by artists, families &amp; learners.
            </h2>
            <p className="text-[15px] text-[#5B554D] leading-relaxed">
              Every verified portfolio, approved gallery work, completed workshop critique, and
              guardian-consented young artist piece lives together inside Painting Cave — with zero
              invented reviews or synthetic praise.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <button
                onClick={() => navigate({ page: 'community' })}
                className="px-6 py-3.5 bg-[#20201E] text-[#F5F1E9] text-[11px] font-semibold uppercase tracking-[0.15em] hover:bg-[#46382E] transition-colors cursor-pointer"
              >
                Explore Community
              </button>
              <button
                onClick={() => navigate({ page: 'artist-register' })}
                className="px-6 py-3.5 border border-[#20201E] text-[#20201E] text-[11px] font-semibold uppercase tracking-[0.15em] hover:bg-[#ECE5D9] transition-colors cursor-pointer"
              >
                Apply as an Artist
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-12 gap-5 items-stretch">
            <div className="col-span-7 overflow-hidden bg-[#ECE5D9] aspect-[4/3]">
              <img
                src={CAVE_IMAGES.atelierExhibition}
                alt="Museum-style exhibition wall showcasing framed student works"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="col-span-5 overflow-hidden bg-[#ECE5D9] aspect-[3/4]">
              <img
                src={CAVE_IMAGES.sculptureArch}
                alt="Organic carved stone and terracotta ceramic sculptures on travertine plinths inside a cave alcove"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 09 — Final Cinematic CTA */}
      <section className="relative bg-[#20201E] text-[#F5F1E9] overflow-hidden">
        <img
          src={CAVE_IMAGES.caveHero}
          alt="Painting Cave illuminated limestone gallery hall"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover opacity-28"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#20201E] via-[#20201E]/75 to-[#20201E]/85" />
        <div className="relative max-w-[960px] mx-auto px-5 sm:px-8 py-28 lg:py-36 text-center space-y-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#B69A69]">
            Where Creativity Finds Its World
          </p>
          <h2 className="font-atelier text-4xl sm:text-6xl lg:text-[4.5rem] font-normal leading-[1.03] text-[#F5F1E9]">
            Your imagination deserves a <span className="italic text-[#D8C7AE]">world of its own.</span>
          </h2>
          <div className="pt-2 flex flex-wrap justify-center gap-4">
            <button
              onClick={() => navigate({ page: 'gallery' })}
              className="px-8 py-4 bg-[#F5F1E9] text-[#20201E] text-[11px] font-semibold uppercase tracking-[0.18em] hover:bg-[#D8C7AE] transition-colors inline-flex items-center gap-2.5 cursor-pointer"
            >
              Enter Painting Cave
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
