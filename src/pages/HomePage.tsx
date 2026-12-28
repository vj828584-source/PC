import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowRight, ArrowUpRight, Calendar, MapPin, ShieldCheck } from 'lucide-react';
import type { ArtistProfile, ArtworkItem, CourseItem, PageRoute, WorkshopItem } from '../lib/types';
import { ArtCanvas } from '../components/ArtCanvas';
import { InteractiveCanvas } from '../components/InteractiveCanvas';
import { ArtMatcher } from '../components/ArtMatcher';
import { BrushMarkStroke, CaveDivider, CaveStarMark, LivingPaintRibbon } from '../components/CaveGraphics';
import { CAVE_IMAGES } from '../data/imageLibrary';
import { formatMoney } from '../lib/validation';

gsap.registerPlugin(ScrollTrigger);

interface HomePageProps {
  artists: ArtistProfile[];
  artworks: ArtworkItem[];
  workshops: WorkshopItem[];
  courses: CourseItem[];
  navigate: (next: PageRoute) => void;
}

const EASE = [0.22, 1, 0.36, 1] as const;

const GALLERY_FILTERS = [
  'All',
  'Abstract',
  'Canvas',
  'Acrylic',
  'Watercolour',
  'Portrait',
  'Charcoal',
  'Resin',
  'Digital',
  'Caricature',
  'Mixed Media',
];

export const HomePage: React.FC<HomePageProps> = ({
  artists,
  artworks,
  workshops,
  courses,
  navigate,
}) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const doorwaysRef = useRef<HTMLElement | null>(null);
  const matcherRef = useRef<HTMLDivElement | null>(null);

  const [galleryFilter, setGalleryFilter] = useState('All');
  const [incomingImage, setIncomingImage] = useState<{
    dataUrl: string;
    mimeType: string;
    seq: number;
  } | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !rootRef.current) return;

    const ctx = gsap.context(() => {
      gsap.to('.hero-float-card', {
        yPercent: -18,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero-stage',
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
        },
      });

      gsap.to('.hero-bg-media', {
        scale: 1.12,
        yPercent: 10,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero-stage',
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
        },
      });

      gsap.utils.toArray<HTMLElement>('.cave-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 38 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });

      gsap.to('.typo-marquee-shift', {
        xPercent: -10,
        ease: 'none',
        scrollTrigger: {
          trigger: '.typo-marquee-wrap',
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, []);

  const filteredArtworks = useMemo(() => {
    if (galleryFilter === 'All') return artworks.slice(0, 6);
    const key = galleryFilter.toLowerCase();
    return artworks
      .filter(
        (a) =>
          a.category.toLowerCase().includes(key) ||
          a.medium.toLowerCase().includes(key) ||
          a.title.toLowerCase().includes(key)
      )
      .slice(0, 6);
  }, [artworks, galleryFilter]);

  const handleSendToAnalyzer = (dataUrl: string, mimeType: string) => {
    setIncomingImage((prev) => ({ dataUrl, mimeType, seq: (prev?.seq ?? 0) + 1 }));
    matcherRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const doorways = [
    {
      index: '01',
      name: 'The Kids Cave',
      tagline: 'Small hands. Boundless worlds. Ages 4–17.',
      color: '#FF6655',
      textColor: '#19191B',
      image: CAVE_IMAGES.kidsPavilion,
      alt: 'Contemporary children interactive art museum pavilion with coral, lime, and cobalt arches',
      shapeClass: 'cave-arch-portal',
      target: { page: 'kids' } as PageRoute,
    },
    {
      index: '02',
      name: 'The Artist Cave',
      tagline: 'Portfolios, verified voices & studio journeys.',
      color: '#465BEA',
      textColor: '#F6F0E5',
      image: CAVE_IMAGES.cobaltChamber,
      alt: 'Cobalt blue architectural museum gallery with sculptural curved plaster arches',
      shapeClass: 'rounded-none',
      target: { page: 'artists' } as PageRoute,
    },
    {
      index: '03',
      name: 'The Workshop Cave',
      tagline: 'Live sessions, weekend labs & team events.',
      color: '#D5F16A',
      textColor: '#19191B',
      image: CAVE_IMAGES.workshopSplatter,
      alt: 'Overhead vibrant art workshop table bursting with coral, cobalt, lime, and lavender pigments',
      shapeClass: 'rounded-tl-[72px] rounded-br-[72px]',
      target: { page: 'workshops' } as PageRoute,
    },
    {
      index: '04',
      name: 'The Gallery Cave',
      tagline: 'Floating works, archival prints & mineral forms.',
      color: '#B9A7E8',
      textColor: '#19191B',
      image: CAVE_IMAGES.paintTotem,
      alt: 'Sculptural matte and drip ceramic paint totems in acid lime, lavender, and electric coral',
      shapeClass: 'cave-arch-portal',
      target: { page: 'gallery' } as PageRoute,
    },
  ];

  return (
    <div ref={rootRef} className="bg-[#F6F0E5] text-[#19191B] overflow-x-clip">
      {/* ROOM 01 — HERO: THE INFINITE CAVE */}
      <section className="hero-stage relative min-h-[92svh] flex items-center bg-[#19191B] text-[#F6F0E5] overflow-hidden">
        <div className="hero-bg-media absolute inset-0 will-change-transform">
          <img
            src={CAVE_IMAGES.livingPortal}
            alt="Underground Living Art Cave illuminated by suspended coral, cobalt, lime, and lavender paint ribbons"
            className="w-full h-full object-cover object-center opacity-70"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#19191B]/70 via-[#19191B]/45 to-[#19191B]" />
          <div className="absolute inset-0 cave-spotlight" />
        </div>

        {/* Living Paint SVG Accent */}
        <LivingPaintRibbon className="absolute -bottom-8 left-0 right-0 w-full h-36 opacity-55" />

        {/* Floating Suspended Artwork Frames (Desktop Depth Layer) */}
        <div className="hero-float-card hidden lg:block absolute top-24 right-[6%] w-56 xl:w-64 z-10 animate-float-slow pointer-events-none">
          <div className="p-2 bg-[#F6F0E5] rotate-[4deg]">
            <img
              src={CAVE_IMAGES.livingPaintCoral}
              alt="Sculptural impasto paint ribbon study"
              className="w-full aspect-[4/3] object-cover"
            />
          </div>
          <span className="block mt-2 font-mono text-[10px] tracking-[0.18em] uppercase text-[#D5F16A] text-right">
            Living Paint · Study 01
          </span>
        </div>

        <div className="hero-float-card hidden xl:block absolute bottom-24 right-[20%] w-44 z-10 animate-float-reverse pointer-events-none">
          <div className="p-1.5 bg-[#D5F16A] -rotate-[5deg]">
            <img
              src={CAVE_IMAGES.sculptureArch}
              alt="Carved stone sculpture inside a sunlit cave alcove"
              className="w-full aspect-[3/4] object-cover"
            />
          </div>
        </div>

        <div className="relative z-20 max-w-[1360px] mx-auto w-full px-5 sm:px-8 lg:px-12 pt-28 pb-24">
          <div className="flex items-center gap-4 mb-7">
            <CaveStarMark color="#D5F16A" size={26} className="animate-slow-spin" />
            <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#D5F16A]">
              Enter. Explore. Create.
            </p>
          </div>

          <motion.h1
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, ease: EASE }}
            className="font-cave text-[clamp(3rem,7.8vw,6.8rem)] font-extrabold leading-[0.94] tracking-[-0.04em] text-[#F6F0E5] max-w-4xl"
          >
            ART HAS A{' '}
            <span className="relative inline-block">
              <span className="font-atelier italic font-normal text-[#FF6655] tracking-[-0.01em]">
                WORLD
              </span>
              <BrushMarkStroke color="#D5F16A" className="w-full h-3.5 -mt-1.5" />
            </span>
            <br />
            OF ITS OWN.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.16, ease: EASE }}
            className="mt-8 text-base sm:text-lg text-[#F6F0E5]/85 max-w-xl leading-relaxed font-manrope"
          >
            An extraordinary universe where imagination becomes art and creativity has no
            boundaries. Step into the Living Art Cave — where kids, collectors, and contemporary
            artists create together.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.28, ease: EASE }}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <button
              onClick={() => doorwaysRef.current?.scrollIntoView({ behavior: 'smooth' })}
              className="px-7 py-4 bg-[#D5F16A] text-[#19191B] text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#FF6655] hover:text-[#F6F0E5] transition-colors inline-flex items-center gap-2.5 cursor-pointer"
            >
              Explore the Cave
              <ArrowDown size={15} />
            </button>
            <button
              onClick={() => navigate({ page: 'gallery' })}
              className="px-7 py-4 border border-[#F6F0E5]/70 text-[#F6F0E5] text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#F6F0E5] hover:text-[#19191B] transition-colors inline-flex items-center gap-2.5 cursor-pointer"
            >
              Discover Your Creative World
              <ArrowRight size={15} />
            </button>
          </motion.div>
        </div>
      </section>

      <CaveDivider topColor="#19191B" bottomColor="#F6F0E5" variant="paint-drip" />

      {/* ROOM 02 — FOUR CREATIVE DOORWAYS */}
      <section
        ref={doorwaysRef}
        className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-20 lg:py-28"
      >
        <div className="cave-reveal flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-16">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#465BEA] mb-3">
              Four Creative Worlds
            </p>
            <h2 className="font-cave text-4xl sm:text-6xl font-bold leading-[0.98] tracking-[-0.03em] text-[#19191B]">
              Choose your <span className="font-atelier italic font-normal text-[#FF6655]">doorway.</span>
            </h2>
          </div>
          <p className="text-sm text-[#555049] max-w-md leading-relaxed">
            Every chamber inside Painting Cave carries its own rhythm, palette, and way of making.
            All pricing across India is shown in INR (₹).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-7 lg:gap-6 items-start">
          {doorways.map((door, idx) => (
            <button
              key={door.index}
              type="button"
              onClick={() => navigate(door.target)}
              className={`cave-reveal group text-left cursor-pointer flex flex-col ${
                idx % 2 === 1 ? 'lg:mt-14' : ''
              }`}
            >
              <div
                className={`relative overflow-hidden aspect-[3/4] w-full transition-transform duration-500 group-hover:-translate-y-1.5 ${door.shapeClass}`}
                style={{ backgroundColor: door.color }}
              >
                <img
                  src={door.image}
                  alt={door.alt}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                />
                <div
                  className="absolute bottom-4 left-4 px-3 py-1 font-mono text-[11px] font-bold tracking-[0.14em]"
                  style={{ backgroundColor: door.color, color: door.textColor }}
                >
                  {door.index}
                </div>
              </div>
              <div className="pt-5 pb-4 border-b-2 border-[#19191B]/15 group-hover:border-[#19191B] transition-colors flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-cave text-2xl font-bold text-[#19191B] leading-tight">
                    {door.name}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#555049] leading-relaxed">{door.tagline}</p>
                </div>
                <ArrowUpRight size={20} className="shrink-0 mt-1 text-[#19191B]" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* UNEXPECTED MOVING TYPOGRAPHY BAND */}
      <section className="typo-marquee-wrap py-10 bg-[#19191B] text-[#D5F16A] overflow-hidden border-y border-[#19191B]">
        <div className="typo-marquee-shift whitespace-nowrap flex items-center gap-12 will-change-transform">
          {Array.from({ length: 4 }).map((_, i) => (
            <span
              key={i}
              className="font-cave text-4xl sm:text-6xl font-extrabold uppercase tracking-[-0.02em] inline-flex items-center gap-10"
            >
              <span>Paint Comes Alive</span>
              <CaveStarMark color="#FF6655" size={32} />
              <span className="font-atelier italic font-normal text-[#F6F0E5]">
                Enter. Explore. Create.
              </span>
              <CaveStarMark color="#B9A7E8" size={28} />
            </span>
          ))}
        </div>
      </section>

      {/* ROOM 03 — THE KIDS CAVE (Lavender & Coral Imaginative Room) */}
      <section className="relative bg-[#B9A7E8] text-[#19191B] overflow-hidden">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-20 lg:py-28 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6 cave-reveal">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#19191B]/80">
              The Kids Cave · Ages 4–17
            </p>
            <h2 className="font-cave text-[clamp(2.6rem,5.2vw,4.8rem)] font-extrabold leading-[0.95] tracking-[-0.03em]">
              SMALL HANDS.
              <br />
              <span className="font-atelier italic font-normal">Boundless</span> WORLDS.
            </h2>
            <p className="text-[15px] sm:text-base text-[#19191B]/85 leading-relaxed max-w-lg">
              Never childish, never rigid. A joyful museum-grade studio where young minds mix real
              pigments, build visual confidence, and exhibit guardian-approved creations inside a
              safe moderated gallery.
            </p>
            <div className="flex flex-wrap gap-6 pt-3 pb-4 border-y border-[#19191B]/20 text-xs font-semibold">
              <span>01 · Little Explorers (4–6)</span>
              <span>02 · Creative Minds (7–9)</span>
              <span>03 · Young Studio (10–13)</span>
              <span>04 · Advanced Atelier (14–17)</span>
            </div>
            <div className="flex flex-wrap gap-4 pt-2">
              <button
                onClick={() => navigate({ page: 'kids' })}
                className="px-7 py-4 bg-[#19191B] text-[#F6F0E5] text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#FF6655] transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                Enter the Kids Cave
                <ArrowRight size={14} />
              </button>
              <button
                onClick={() => navigate({ page: 'programs' })}
                className="px-6 py-4 border-2 border-[#19191B] text-[#19191B] text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#D5F16A] transition-colors cursor-pointer"
              >
                Age Programs
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 relative cave-reveal">
            <div className="grid grid-cols-12 gap-5 items-end">
              <div className="col-span-7 overflow-hidden cave-organic-mask aspect-[4/5] bg-[#F6F0E5] p-2">
                <img
                  src={CAVE_IMAGES.atelierHero}
                  alt="Young student painting on a linen canvas inside a bright studio"
                  loading="lazy"
                  className="w-full h-full object-cover cave-organic-mask"
                />
              </div>
              <div className="col-span-5 space-y-5">
                <CaveStarMark color="#D5F16A" size={54} className="ml-auto animate-slow-spin" />
                <div className="overflow-hidden aspect-[3/4] bg-[#FF6655] p-2 rotate-[3deg]">
                  <img
                    src={CAVE_IMAGES.atelierHands}
                    alt="Child hands mixing vibrant paints on a ceramic studio palette"
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CaveDivider topColor="#B9A7E8" bottomColor="#465BEA" variant="wave" />

      {/* ROOM 04 — THE ARTIST CAVE (Saturated Creative Cobalt Room) */}
      <section className="relative bg-[#465BEA] text-[#F6F0E5] overflow-hidden">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-20 lg:py-28">
          <div className="cave-reveal grid grid-cols-1 lg:grid-cols-12 gap-10 items-end mb-14 pb-8 border-b border-[#F6F0E5]/25">
            <div className="lg:col-span-8">
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#D5F16A] mb-3">
                The Artist Cave
              </p>
              <h2 className="font-cave text-[clamp(2.5rem,5vw,4.6rem)] font-bold leading-[0.98] tracking-[-0.03em]">
                Makers with <span className="font-atelier italic font-normal text-[#D5F16A]">voices</span> you can feel.
              </h2>
            </div>
            <div className="lg:col-span-4 lg:text-right">
              <button
                onClick={() => navigate({ page: 'artists' })}
                className="text-xs font-bold uppercase tracking-[0.14em] text-[#D5F16A] hover:text-[#F6F0E5] inline-flex items-center gap-2 cursor-pointer"
              >
                Explore All Artists
                <ArrowRight size={14} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 cave-reveal">
              <div className="overflow-hidden aspect-[4/3] bg-[#19191B] p-2">
                <img
                  src={CAVE_IMAGES.artistStudio}
                  alt="Fine artist applying oil pigment onto large canvas with a palette knife"
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="mt-5 text-sm text-[#F6F0E5]/85 leading-relaxed">
                Every approved artist receives a verified portfolio URL, exhibition gallery, and
                workshop booking calendar — uniting practicing painters, muralists, and live
                illustrators across India and beyond.
              </p>
              <button
                onClick={() => navigate({ page: 'artist-register' })}
                className="mt-6 px-6 py-3.5 bg-[#F6F0E5] text-[#19191B] text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#D5F16A] transition-colors cursor-pointer"
              >
                Join as an Artist
              </button>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
              {artists.slice(0, 4).map((artist, idx) => (
                <button
                  key={artist.id}
                  type="button"
                  onClick={() => navigate({ page: 'artist-detail', slug: artist.slug })}
                  className={`cave-reveal group text-left cursor-pointer bg-[#19191B] p-3.5 transition-transform duration-300 hover:-translate-y-1 ${
                    idx % 2 === 1 ? 'sm:mt-8' : ''
                  }`}
                >
                  <ArtCanvas
                    motif={artist.artMotif}
                    palette={artist.palette}
                    imageUrl={artist.imageUrl}
                    alt={artist.name}
                    aspectClass="aspect-[4/3]"
                  />
                  <div className="pt-4 pb-1 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[11px] text-[#D5F16A] mb-1">
                        {artist.verified && !artist.isSample && <ShieldCheck size={12} />}
                        <span className="truncate">
                          {artist.isSample ? 'Showcase Profile' : artist.location}
                        </span>
                      </div>
                      <h3 className="font-cave text-lg font-bold text-[#F6F0E5] truncate">
                        {artist.name}
                      </h3>
                      <p className="text-xs text-[#F6F0E5]/70 truncate mt-0.5">
                        {artist.specializations.slice(0, 2).join(' · ')}
                      </p>
                    </div>
                    <ArrowUpRight size={16} className="text-[#FF6655] shrink-0 mt-1" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CaveDivider topColor="#465BEA" bottomColor="#F6F0E5" variant="cave-arch" />

      {/* ROOM 05 — THE LIVE EASEL (InteractiveCanvas + AI Art Matcher) */}
      <section className="bg-[#F6F0E5] living-grain py-20 lg:py-28">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 space-y-12">
          <div className="cave-reveal flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#FF6655] mb-3">
                Interactive Studio
              </p>
              <h2 className="font-cave text-4xl sm:text-6xl font-bold leading-[0.98] tracking-[-0.03em] text-[#19191B]">
                Paint right here. <br />
                <span className="font-atelier italic font-normal text-[#465BEA]">
                  Discover your artistic match.
                </span>
              </h2>
            </div>
            <p className="text-sm text-[#555049] max-w-md leading-relaxed">
              Pick electric coral, cobalt, acid lime, or clay orange on our tactile HTML5 canvas,
              or upload your own sketch to find matching artists and upcoming workshops.
            </p>
          </div>

          <InteractiveCanvas onSendToAnalyzer={handleSendToAnalyzer} />

          <div ref={matcherRef} className="pt-4">
            <ArtMatcher
              artists={artists}
              workshops={workshops}
              navigate={navigate}
              incomingImage={incomingImage}
            />
          </div>
        </div>
      </section>

      <CaveDivider topColor="#F6F0E5" bottomColor="#19191B" variant="wave" />

      {/* ROOM 06 — THE GALLERY CAVE (Deep Ink Floating Exhibition) */}
      <section className="bg-[#19191B] text-[#F6F0E5] py-20 lg:py-28">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="cave-reveal flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#B9A7E8] mb-3">
                The Gallery Cave
              </p>
              <h2 className="font-cave text-4xl sm:text-6xl font-bold leading-[0.98] tracking-[-0.03em]">
                Suspended <span className="font-atelier italic font-normal text-[#FF6655]">in space.</span>
              </h2>
            </div>
            <button
              onClick={() => navigate({ page: 'gallery' })}
              className="text-xs font-bold uppercase tracking-[0.14em] text-[#D5F16A] hover:text-[#F6F0E5] inline-flex items-center gap-2 cursor-pointer"
            >
              Enter Full Exhibition
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="flex items-center gap-5 overflow-x-auto pb-4 mb-12 border-b border-[#F6F0E5]/15 text-xs">
            {GALLERY_FILTERS.map((cat) => (
              <button
                key={cat}
                onClick={() => setGalleryFilter(cat)}
                className={`whitespace-nowrap shrink-0 pb-1.5 cursor-pointer transition-colors ${
                  galleryFilter === cat
                    ? 'text-[#D5F16A] font-bold border-b-2 border-[#D5F16A]'
                    : 'text-[#F6F0E5]/65 hover:text-[#F6F0E5]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filteredArtworks.length === 0 ? (
            <div className="py-16 text-center border border-[#F6F0E5]/15">
              <p className="font-cave text-xl text-[#F6F0E5]">No works found under {galleryFilter}.</p>
              <button
                onClick={() => setGalleryFilter('All')}
                className="mt-4 text-xs uppercase tracking-[0.14em] text-[#D5F16A] font-bold cursor-pointer"
              >
                Show All Works
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
              {filteredArtworks.map((work, idx) => (
                <button
                  key={work.id}
                  type="button"
                  onClick={() => navigate({ page: 'artwork-detail', id: work.id })}
                  className={`cave-reveal group text-left cursor-pointer flex flex-col ${
                    idx % 3 === 1 ? 'lg:mt-12' : ''
                  }`}
                >
                  <div className="p-2.5 bg-[#F6F0E5]/8 border border-[#F6F0E5]/15 transition-transform duration-500 group-hover:-translate-y-1.5">
                    <ArtCanvas
                      motif={work.artMotif}
                      palette={work.palette}
                      imageUrl={work.imageUrl}
                      alt={work.title}
                      aspectClass={idx % 3 === 1 ? 'aspect-[4/5]' : 'aspect-[4/3]'}
                    />
                  </div>
                  <div className="pt-4 pb-3 border-b border-[#F6F0E5]/15 flex items-baseline justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="font-cave text-xl font-bold text-[#F6F0E5] truncate group-hover:text-[#D5F16A] transition-colors">
                        {work.title}
                      </h3>
                      <p className="text-xs text-[#F6F0E5]/60 mt-0.5 truncate">
                        {work.category} · {work.isSample ? 'Showcase' : work.artistName}
                      </p>
                    </div>
                    <span className="font-mono text-xs tabular-nums text-[#D5F16A] shrink-0">
                      {work.price > 0 ? formatMoney(work.price, work.currency) : 'Exhibition'}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <CaveDivider topColor="#19191B" bottomColor="#D5F16A" variant="paint-drip" />

      {/* ROOM 07 — THE WORKSHOP CAVE (Acid Lime High-Energy Marketplace) */}
      <section className="bg-[#D5F16A] text-[#19191B] py-20 lg:py-28">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-6 cave-reveal">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#19191B]/75">
              The Workshop Cave
            </p>
            <h2 className="font-cave text-4xl sm:text-5xl font-extrabold leading-[0.98] tracking-[-0.03em]">
              Make something <span className="font-atelier italic font-normal">unforgettable.</span>
            </h2>
            <p className="text-sm text-[#19191B]/85 leading-relaxed">
              Weekend canvas labs, resin art, botanical watercolours, kids sessions, corporate
              offsites, and live event caricatures — booked directly with transactional seat
              tracking. Sample prices shown in INR (₹) as editable placeholders.
            </p>
            <div className="overflow-hidden border-2 border-[#19191B] aspect-[4/3]">
              <img
                src={CAVE_IMAGES.workshopTable}
                alt="Minimal oak art workshop table set with linen aprons, jars, and pigment tubes"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
            <button
              onClick={() => navigate({ page: 'workshops' })}
              className="px-7 py-4 bg-[#19191B] text-[#F6F0E5] text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#465BEA] transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              View All Workshops
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="lg:col-span-7 divide-y divide-[#19191B]/25 border-y border-[#19191B]/25">
            {workshops.slice(0, 4).map((ws) => {
              const seatsLeft = Math.max(0, ws.capacity - ws.bookedSeats);
              return (
                <button
                  key={ws.id}
                  type="button"
                  onClick={() => navigate({ page: 'workshop-detail', id: ws.id })}
                  className="cave-reveal w-full py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left group cursor-pointer"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-[#19191B]/75">
                      <span className="inline-flex items-center gap-1">
                        <Calendar size={12} /> {ws.dateStr}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={12} /> {ws.format}
                      </span>
                      {ws.isSample && <span>· Editable placeholder</span>}
                    </div>
                    <h3 className="font-cave text-2xl font-bold text-[#19191B] group-hover:text-[#465BEA] transition-colors">
                      {ws.title}
                    </h3>
                    <p className="text-xs text-[#19191B]/75">
                      Led by {ws.instructorName} · {seatsLeft} seats left
                    </p>
                  </div>
                  <div className="flex sm:flex-col sm:items-end justify-between gap-1 shrink-0">
                    <span className="font-mono text-lg font-bold tabular-nums text-[#19191B]">
                      {formatMoney(ws.price, ws.currency)}
                    </span>
                    <span className="text-[11px] font-bold uppercase tracking-[0.12em] underline">
                      Book Seat →
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <CaveDivider topColor="#D5F16A" bottomColor="#F6F0E5" variant="wave" />

      {/* ROOM 08 — ONLINE ART SCHOOL & LIVE EVENTS */}
      <section className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-20 lg:py-28 space-y-16">
        <div className="cave-reveal flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C77A45] mb-3">
              Learn &amp; Celebrate
            </p>
            <h2 className="font-cave text-4xl sm:text-5xl font-bold leading-[0.98] tracking-[-0.03em] text-[#19191B]">
              Online courses &amp; <span className="font-atelier italic font-normal text-[#FF6655]">live sketching.</span>
            </h2>
          </div>
          <div className="flex flex-wrap gap-5 text-xs font-bold uppercase tracking-[0.12em]">
            <button onClick={() => navigate({ page: 'courses' })} className="text-[#19191B] hover:text-[#465BEA] cursor-pointer">
              All Courses →
            </button>
            <button onClick={() => navigate({ page: 'caricatures' })} className="text-[#FF6655] hover:text-[#19191B] cursor-pointer">
              Live Caricatures →
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {courses.slice(0, 3).map((course) => (
            <button
              key={course.id}
              type="button"
              onClick={() => navigate({ page: 'course-detail', id: course.id })}
              className="cave-reveal group text-left border-2 border-[#19191B] bg-[#F6F0E5] flex flex-col cursor-pointer transition-transform duration-300 hover:-translate-y-1.5"
            >
              <ArtCanvas
                motif={course.artMotif}
                palette={course.palette}
                imageUrl={course.imageUrl}
                alt={course.title}
                aspectClass="aspect-[16/10]"
              />
              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#465BEA] mb-2">
                    {course.difficulty} · {course.lessonsCount} Lessons · {course.durationLabel}
                  </p>
                  <h3 className="font-cave text-xl font-bold text-[#19191B] group-hover:text-[#FF6655] transition-colors">
                    {course.title}
                  </h3>
                  <p className="mt-2 text-xs text-[#555049] leading-relaxed line-clamp-2">
                    {course.description}
                  </p>
                </div>
                <div className="pt-4 border-t border-[#19191B]/15 flex items-center justify-between text-xs font-bold">
                  <span className="font-mono tabular-nums text-[#19191B]">
                    {formatMoney(course.price, course.currency)}
                  </span>
                  <span className="uppercase tracking-[0.12em] text-[#465BEA]">Open Course</span>
                </div>
              </div>
            </button>
          ))}
        </div>

        <div className="cave-reveal grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-[#C77A45] text-[#F6F0E5] p-8 sm:p-12">
          <div className="lg:col-span-7 space-y-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#D5F16A]">
              Live Caricatures &amp; Custom Events
            </p>
            <h3 className="font-cave text-3xl sm:text-5xl font-bold leading-[1.02]">
              Bring an artist straight to your celebration.
            </h3>
            <p className="text-sm text-[#F6F0E5]/90 leading-relaxed max-w-xl">
              Weddings, corporate offsites, trade shows, birthday art parties, and custom heirloom
              commissions — tailored with archival materials and live sketching energy.
            </p>
            <button
              onClick={() => navigate({ page: 'caricatures' })}
              className="mt-2 px-7 py-3.5 bg-[#19191B] text-[#D5F16A] text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#F6F0E5] hover:text-[#19191B] transition-colors cursor-pointer"
            >
              Request Custom Quote
            </button>
          </div>
          <div className="lg:col-span-5 overflow-hidden aspect-[4/3] border-2 border-[#19191B]">
            <img
              src={CAVE_IMAGES.liveSketching}
              alt="Open sketchbook with expressive ink brush-pen portrait sketch"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>
    </div>
  );
};
