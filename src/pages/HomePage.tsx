import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Palette, ShieldCheck } from 'lucide-react';
import type { ArtistProfile, ArtworkItem, CourseItem, PageRoute, WorkshopItem } from '../lib/types';
import { ArtCanvas } from '../components/ArtCanvas';
import { InteractiveCanvas } from '../components/InteractiveCanvas';
import { ArtMatcher } from '../components/ArtMatcher';
import { CARICATURE_PACKAGES, GALLERY_CATEGORIES } from '../data/showcaseCatalog';
import { formatMoney } from '../lib/validation';

interface HomePageProps {
  artists: ArtistProfile[];
  artworks: ArtworkItem[];
  workshops: WorkshopItem[];
  courses: CourseItem[];
  navigate: (next: PageRoute) => void;
}

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] as const } },
};

export const HomePage: React.FC<HomePageProps> = ({
  artists,
  artworks,
  workshops,
  courses,
  navigate,
}) => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [canvasAnalysisInput, setCanvasAnalysisInput] = useState<{
    dataUrl: string;
    mimeType: string;
    seq: number;
  } | null>(null);

  const handleCanvasAnalyze = (dataUrl: string, mimeType: string) => {
    setCanvasAnalysisInput((prev) => ({ dataUrl, mimeType, seq: (prev?.seq || 0) + 1 }));
    setTimeout(() => {
      document.getElementById('ai-art-matcher')?.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  const filteredArt = useMemo(() => {
    const list =
      selectedCategory === 'All'
        ? artworks
        : artworks.filter((a) => a.category === selectedCategory);
    return list.slice(0, 8);
  }, [artworks, selectedCategory]);

  const universeCards: {
    index: string;
    title: string;
    desc: string;
    motif: ArtworkItem['artMotif'];
    palette: ArtworkItem['palette'];
    target: PageRoute;
  }[] = [
    {
      index: '01',
      title: 'Discover Artists',
      desc: 'Explore curated portfolios, mediums, and teaching schedules across verified creators.',
      motif: 'portrait-lines',
      palette: 'charcoal',
      target: { page: 'artists' },
    },
    {
      index: '02',
      title: 'Art Workshops',
      desc: 'Book hands-on studio and live online sessions with transparent seat tracking.',
      motif: 'abstract-ochre',
      palette: 'cave-gold',
      target: { page: 'workshops' },
    },
    {
      index: '03',
      title: 'Online Art Classes',
      desc: 'Follow structured lessons, track progress, and earn Painting Cave certificates.',
      motif: 'botanical-wash',
      palette: 'forest',
      target: { page: 'courses' },
    },
    {
      index: '04',
      title: 'Kids Creative World',
      desc: 'A safe, parent-managed studio for drawing classes, camps, and creative challenges.',
      motif: 'kids-constellation',
      palette: 'cerulean',
      target: { page: 'kids' },
    },
    {
      index: '05',
      title: 'Art Gallery',
      desc: 'Browse twelve disciplines from canvas painting and charcoal to resin and sculpture.',
      motif: 'cobalt-waves',
      palette: 'amber-dusk',
      target: { page: 'gallery' },
    },
    {
      index: '06',
      title: 'Live Art & Caricatures',
      desc: 'Commission live wedding sketching, corporate events, birthday stations, and gifts.',
      motif: 'caricature-ink',
      palette: 'vermilion',
      target: { page: 'caricatures' },
    },
  ];

  return (
    <div className="overflow-x-clip">
      {/* Section 1: Cinematic Hero */}
      <section className="relative paper-grain border-b border-[#E3DACB]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-14 lg:py-22 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-medium tracking-[0.14em] text-[#57534E] mb-5">
              Enter the Cave · Discover Your Creativity
            </p>
            <h1 className="font-display text-[clamp(2.5rem,4.6vw,4.25rem)] leading-[1.06] font-medium tracking-tight text-[#1C1917] mb-6">
              Step Inside a World of <span className="brush-underline italic">Imagination.</span>
            </h1>
            <p className="text-base sm:text-lg text-[#57534E] leading-relaxed max-w-xl mb-9">
              Discover artists, explore extraordinary artwork, learn new skills and experience the
              magic of creativity — across gallery exhibitions, live workshops, online classes, and
              a safe universe built for young makers.
            </p>
            <div className="flex flex-wrap items-center gap-3.5">
              <button
                onClick={() => navigate({ page: 'gallery' })}
                className="px-6 py-3.5 bg-[#1C1917] text-[#FBF9F5] text-sm font-semibold hover:bg-[#3A332E] transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                Explore the Creative World
                <ArrowRight size={16} />
              </button>
              <button
                onClick={() => navigate({ page: 'workshops' })}
                className="px-6 py-3.5 bg-[#F1ECE3] border border-[#D6CEBE] text-[#1C1917] text-sm font-semibold hover:bg-[#E8E0D1] transition-colors cursor-pointer whitespace-nowrap"
              >
                Find Your Workshop
              </button>
              <button
                onClick={() => navigate({ page: 'artist-register' })}
                className="px-4 py-3.5 text-sm font-semibold text-[#0E7490] hover:text-[#155E75] underline underline-offset-4 cursor-pointer whitespace-nowrap"
              >
                Join as an Artist
              </button>
            </div>
          </div>

          {/* Floating Cave Gallery Visual Composition */}
          <div className="lg:col-span-6 relative min-h-[380px] sm:min-h-[440px] flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-[460px] shadow-xl shadow-[#1C1917]/10"
            >
              <ArtCanvas
                motif="cave-horizon"
                palette="cave-gold"
                alt="Cave studio opening looking onto sunlit creativity"
                aspectClass="aspect-[4/3]"
                showFrame
              />
              <div className="bg-[#FBF9F5] border-x border-b border-[#E3DACB] px-4 py-3 flex items-center justify-between text-xs text-[#57534E]">
                <span className="font-display italic text-[#1C1917] text-sm">Threshold of Warmth</span>
                <span>Studio Showcase · Oil &amp; Ochre</span>
              </div>
            </motion.div>

            {/* Offset Floating Frame Top Right */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
              className="hidden sm:block absolute -top-2 right-0 w-36 shadow-lg shadow-[#1C1917]/10"
            >
              <ArtCanvas
                motif="botanical-wash"
                palette="forest"
                alt="Botanical watercolour study"
                aspectClass="aspect-square"
                showFrame
              />
            </motion.div>

            {/* Offset Floating Frame Bottom Left */}
            <motion.div
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="hidden sm:block absolute -bottom-3 left-0 w-40 shadow-lg shadow-[#1C1917]/10"
            >
              <ArtCanvas
                motif="cobalt-waves"
                palette="cerulean"
                alt="Cerulean drift acrylic study"
                aspectClass="aspect-[4/3]"
                showFrame
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Quiet Editorial Fact Ribbon (No fake telemetry or vanity claims) */}
      <div className="border-b border-[#E3DACB] bg-[#F1ECE3]/60">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-4 grid grid-cols-2 lg:grid-cols-4 gap-6 text-xs text-[#57534E]">
          <div>
            <span className="block font-display text-lg text-[#1C1917] tabular-nums">12 Mediums</span>
            <span>Curated gallery disciplines</span>
          </div>
          <div>
            <span className="block font-display text-lg text-[#1C1917] tabular-nums">Verified</span>
            <span>Admin-reviewed artist portfolios</span>
          </div>
          <div>
            <span className="block font-display text-lg text-[#1C1917] tabular-nums">Live Seats</span>
            <span>Transactional workshop booking</span>
          </div>
          <div>
            <span className="block font-display text-lg text-[#1C1917] tabular-nums">Guardian-Safe</span>
            <span>Moderated kids artwork gallery</span>
          </div>
        </div>
      </div>

      {/* Section 2: Explore Your Creative Universe */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs font-medium tracking-[0.12em] text-[#57534E] mb-2">
              Six Ways to Enter
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#1C1917]">
              Explore Your Creative Universe
            </h2>
          </div>
          <p className="text-sm text-[#57534E] max-w-md">
            Every corner of Painting Cave connects collectors, families, learners, and working
            artists under one warm, open studio roof.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {universeCards.map((card, i) => (
            <motion.button
              key={card.index}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: i * 0.04 }}
              onClick={() => navigate(card.target)}
              className="group text-left flex flex-col cursor-pointer"
            >
              <div className="overflow-hidden border border-[#E3DACB] bg-[#F1ECE3] mb-4">
                <div className="transition-transform duration-500 ease-out group-hover:scale-[1.03]">
                  <ArtCanvas
                    motif={card.motif}
                    palette={card.palette}
                    alt={card.title}
                    aspectClass="aspect-[4/3]"
                  />
                </div>
              </div>
              <div className="flex items-baseline justify-between gap-3 mb-1.5">
                <h3 className="font-display text-xl font-medium text-[#1C1917] group-hover:text-[#0E7490] transition-colors">
                  {card.index}. {card.title}
                </h3>
                <ArrowRight
                  size={16}
                  className="text-[#57534E] shrink-0 transition-transform group-hover:translate-x-1 group-hover:text-[#0E7490]"
                />
              </div>
              <p className="text-sm text-[#57534E] leading-relaxed">{card.desc}</p>
            </motion.button>
          ))}
        </div>
      </section>

      {/* Interactive Digital Sketching & Painting Studio */}
      <section id="interactive-canvas" className="bg-[#EFEAE0]/60 border-y border-[#E3DACB] py-20">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-medium tracking-[0.12em] text-[#713B42] mb-2">
                Live Studio Canvas
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#1C1917]">
                Paint Directly in the Cave
              </h2>
            </div>
            <p className="text-sm text-[#57534E] max-w-md">
              Choose acrylic, watercolour wash, charcoal, ink nib, or palette knife — then send your
              sketch straight to our curator matcher below.
            </p>
          </div>
          <InteractiveCanvas onSendToAnalyzer={handleCanvasAnalyze} />
        </div>
      </section>

      {/* AI-Powered Artwork & Style Matcher */}
      <section id="ai-art-matcher" className="max-w-[1280px] mx-auto px-5 sm:px-8 py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-medium tracking-[0.12em] text-[#713B42] mb-2">
              Visual Similarity Discovery
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#1C1917]">
              Find Your Style, Artists &amp; Workshops
            </h2>
          </div>
          <p className="text-sm text-[#57534E] max-w-md">
            Upload any photo or sketch — or analyze your canvas study — to discover visually aligned
            Painting Cave disciplines and upcoming sessions.
          </p>
        </div>
        <ArtMatcher
          artists={artists}
          workshops={workshops}
          navigate={navigate}
          incomingImage={canvasAnalysisInput}
        />
      </section>

      {/* Section 3: Featured Artists */}
      <section className="bg-[#F1ECE3]/70 border-y border-[#E3DACB] py-20">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-medium tracking-[0.12em] text-[#57534E] mb-2">
                Portfolio Network
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#1C1917]">
                Featured Artist Portfolios
              </h2>
            </div>
            <button
              onClick={() => navigate({ page: 'artists' })}
              className="text-sm font-semibold text-[#1C1917] underline underline-offset-4 hover:text-[#0E7490] cursor-pointer whitespace-nowrap"
            >
              View All Artists
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {artists.slice(0, 4).map((artist) => (
              <div
                key={artist.id}
                className="bg-[#FBF9F5] border border-[#E3DACB] flex flex-col justify-between"
              >
                <div>
                  <ArtCanvas
                    motif={artist.artMotif || 'abstract-ochre'}
                    palette={artist.palette || 'cave-gold'}
                    alt={artist.name}
                    aspectClass="aspect-[4/3]"
                  />
                  <div className="p-5">
                    <div className="flex items-center gap-1.5 text-xs text-[#57534E] mb-2">
                      {artist.verified && (
                        <CheckCircle2 size={13} className="text-[#165B45] shrink-0" />
                      )}
                      <span>
                        {artist.isSample ? 'Sample Showcase' : artist.verified ? 'Verified Artist' : 'Member Artist'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{artist.location}</span>
                    </div>
                    <h3 className="font-display text-lg font-medium text-[#1C1917] mb-1.5">
                      {artist.name}
                    </h3>
                    <p className="text-xs text-[#57534E] leading-relaxed">
                      {artist.specializations.slice(0, 3).join(' / ')}
                    </p>
                  </div>
                </div>
                <div className="px-5 pb-5">
                  <button
                    onClick={() => navigate({ page: 'artist-detail', slug: artist.slug })}
                    className="w-full py-2.5 border border-[#1C1917] text-[#1C1917] text-xs font-semibold hover:bg-[#1C1917] hover:text-[#FBF9F5] transition-colors cursor-pointer"
                  >
                    View Portfolio
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Explore Artwork (Masonry Gallery) */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium tracking-[0.12em] text-[#57534E] mb-2">
              Curated Wall
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#1C1917]">
              Explore Artwork
            </h2>
          </div>
          <button
            onClick={() => navigate({ page: 'gallery' })}
            className="text-sm font-semibold text-[#1C1917] underline underline-offset-4 hover:text-[#0E7490] cursor-pointer whitespace-nowrap"
          >
            Open Full Gallery ({artworks.length})
          </button>
        </div>

        {/* Interactive Filter Controls */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 border-b border-[#E3DACB]">
          {GALLERY_CATEGORIES.slice(0, 9).map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#1C1917] text-[#FBF9F5]'
                  : 'text-[#57534E] hover:bg-[#F1ECE3] hover:text-[#1C1917]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="columns-1 sm:columns-2 lg:columns-4 gap-6 space-y-6">
          {filteredArt.map((item, idx) => (
            <button
              key={item.id}
              onClick={() => navigate({ page: 'artwork-detail', id: item.id })}
              className="break-inside-avoid block w-full text-left group cursor-pointer bg-[#FBF9F5] border border-[#E3DACB]"
            >
              <ArtCanvas
                motif={item.artMotif}
                palette={item.palette}
                imageUrl={item.imageUrl}
                alt={item.title}
                aspectClass={idx % 3 === 0 ? 'aspect-[3/4]' : idx % 2 === 0 ? 'aspect-[4/3]' : 'aspect-square'}
              />
              <div className="p-4">
                <p className="text-xs text-[#57534E] mb-1">
                  {item.category} · {item.isSample ? 'Showcase' : item.available ? 'Available' : 'NFS'}
                </p>
                <h3 className="font-display text-base font-medium text-[#1C1917] group-hover:text-[#0E7490] transition-colors">
                  {item.title}
                </h3>
                <div className="mt-1.5 flex items-center justify-between text-xs text-[#57534E]">
                  <span className="truncate">{item.artistName}</span>
                  <span className="font-mono tabular-nums text-[#1C1917]">
                    {item.price > 0 ? formatMoney(item.price, item.currency) : 'Exhibition'}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Section 5: Upcoming Workshops */}
      <section className="bg-[#1C1917] text-[#FBF9F5] py-20">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-medium tracking-[0.12em] text-[#D99B26] mb-2">
                Studio &amp; Online Sessions
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium">
                Upcoming Workshops
              </h2>
            </div>
            <button
              onClick={() => navigate({ page: 'workshops' })}
              className="text-sm font-semibold text-[#F1ECE3] underline underline-offset-4 hover:text-[#D99B26] cursor-pointer whitespace-nowrap"
            >
              Browse All Workshops
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {workshops.slice(0, 4).map((ws) => {
              const seatsLeft = Math.max(0, ws.capacity - ws.bookedSeats);
              return (
                <div
                  key={ws.id}
                  className="bg-[#292524] border border-[#3A332E] flex flex-col justify-between"
                >
                  <div>
                    <ArtCanvas
                      motif={ws.artMotif || 'abstract-ochre'}
                      palette={ws.palette || 'cave-gold'}
                      alt={ws.title}
                      aspectClass="aspect-[4/3]"
                    />
                    <div className="p-5">
                      <p className="text-xs text-[#D6CEBE] mb-2">
                        {ws.dateStr} · {ws.startTime} · {ws.format}
                      </p>
                      <h3 className="font-display text-lg font-medium text-[#FBF9F5] mb-2">
                        {ws.title}
                      </h3>
                      <p className="text-xs text-[#A8A29E] mb-4">
                        {ws.instructorName} · {ws.ageGroup}
                      </p>
                      <div className="flex items-center justify-between text-xs pt-3 border-t border-[#3A332E]">
                        <span className="font-mono tabular-nums text-[#FBF9F5]">
                          {formatMoney(ws.price, ws.currency)}
                        </span>
                        <span className="text-[#D99B26] tabular-nums">
                          {seatsLeft} seats left
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="px-5 pb-5">
                    <button
                      onClick={() => navigate({ page: 'workshop-detail', id: ws.id })}
                      className="w-full py-2.5 bg-[#D99B26] text-[#1C1917] text-xs font-semibold hover:bg-[#E5AD3D] transition-colors cursor-pointer"
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 6: Kids Creative World */}
      <section className="bg-[#FDF6E3] border-b border-[#E3DACB] py-20">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#165B45] mb-3">
              <ShieldCheck size={16} />
              <span>Parent-Managed &amp; Moderated Creative Space</span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-medium text-[#1C1917] mb-5">
              Little Hands. Big Imagination.
            </h2>
            <p className="text-base text-[#57534E] leading-relaxed mb-7 max-w-xl">
              Drawing classes, joyful painting workshops, seasonal holiday camps, and monthly
              creative challenges — designed with strict guardian consent, zero public contact info,
              and moderated artwork walls.
            </p>
            <div className="grid grid-cols-2 gap-4 text-sm text-[#1C1917] mb-8 max-w-md">
              <div className="border-t border-[#D6CEBE] pt-3">Age Bands 4–15</div>
              <div className="border-t border-[#D6CEBE] pt-3">Parental Consent Gate</div>
              <div className="border-t border-[#D6CEBE] pt-3">Creative Challenges</div>
              <div className="border-t border-[#D6CEBE] pt-3">Progress Certificates</div>
            </div>
            <div>
              <button
                onClick={() => navigate({ page: 'kids' })}
                className="px-6 py-3.5 bg-[#165B45] text-[#FBF9F5] text-sm font-semibold hover:bg-[#124736] transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                Enter Kids Creative World
                <ArrowRight size={16} />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="overflow-hidden border border-[#E3DACB] bg-[#EFEAE0] aspect-[4/3]">
              <img
                src="/src/assets/images/atelier_hero_studio_1798482541612.jpg"
                alt="Young artist painting on a large canvas in sunlit studio"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="overflow-hidden border border-[#E3DACB] bg-[#EFEAE0] aspect-[4/3]">
              <img
                src="/src/assets/images/atelier_watercolour_table_1798482543187.jpg"
                alt="Fine watercolour pans and botanical studies"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="overflow-hidden border border-[#E3DACB] bg-[#EFEAE0] aspect-[4/3]">
              <img
                src="/src/assets/images/atelier_intro_hands_1798482542253.jpg"
                alt="Mixing ochre, burgundy, and sage acrylic paints on ceramic palette"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="overflow-hidden border border-[#E3DACB] bg-[#EFEAE0] aspect-[4/3]">
              <img
                src="/src/assets/images/atelier_teen_charcoal_1798482542678.jpg"
                alt="Teenage art student sketching plaster bust in charcoal"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 7: Learn Art Online */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs font-medium tracking-[0.12em] text-[#57534E] mb-2">
              Online Art School
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#1C1917]">
              Structured Courses &amp; Learning Paths
            </h2>
          </div>
          <button
            onClick={() => navigate({ page: 'courses' })}
            className="text-sm font-semibold text-[#1C1917] underline underline-offset-4 hover:text-[#0E7490] cursor-pointer whitespace-nowrap"
          >
            Explore All Courses
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {courses.slice(0, 3).map((course) => (
            <div
              key={course.id}
              className="border border-[#E3DACB] bg-[#FBF9F5] flex flex-col justify-between"
            >
              <div>
                <ArtCanvas
                  motif={course.artMotif || 'charcoal-study'}
                  palette={course.palette || 'charcoal'}
                  alt={course.title}
                  aspectClass="aspect-[4/3]"
                />
                <div className="p-6">
                  <p className="text-xs text-[#57534E] mb-2">
                    {course.category} · {course.difficulty} · {course.lessonsCount} lessons
                  </p>
                  <h3 className="font-display text-xl font-medium text-[#1C1917] mb-2">
                    {course.title}
                  </h3>
                  <p className="text-sm text-[#57534E] leading-relaxed mb-4 line-clamp-3">
                    {course.description}
                  </p>
                </div>
              </div>
              <div className="px-6 pb-6 pt-3 border-t border-[#E3DACB] flex items-center justify-between">
                <span className="font-mono text-sm tabular-nums text-[#1C1917]">
                  {formatMoney(course.price, course.currency)}
                </span>
                <button
                  onClick={() => navigate({ page: 'course-detail', id: course.id })}
                  className="text-xs font-semibold text-[#0E7490] hover:text-[#155E75] inline-flex items-center gap-1 cursor-pointer"
                >
                  View Syllabus
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 8: Live Art & Caricature Experiences */}
      <section className="bg-[#F1ECE3]/70 border-y border-[#E3DACB] py-20">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-medium tracking-[0.12em] text-[#57534E] mb-2">
                Events &amp; Commissions
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#1C1917]">
                Live Art &amp; Caricature Experiences
              </h2>
            </div>
            <button
              onClick={() => navigate({ page: 'caricatures' })}
              className="px-5 py-2.5 bg-[#C2410C] text-[#FBF9F5] text-xs font-semibold hover:bg-[#9A3412] transition-colors cursor-pointer whitespace-nowrap"
            >
              Request Custom Quote
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {CARICATURE_PACKAGES.map((pkg) => (
              <div key={pkg.id} className="bg-[#FBF9F5] border border-[#E3DACB] p-6 flex flex-col justify-between">
                <div>
                  <ArtCanvas
                    motif={pkg.motif}
                    palette={pkg.palette}
                    alt={pkg.title}
                    aspectClass="aspect-[4/3]"
                    className="mb-4"
                  />
                  <h3 className="font-display text-lg font-medium text-[#1C1917] mb-1.5">
                    {pkg.title}
                  </h3>
                  <p className="text-xs text-[#57534E] leading-relaxed mb-3">{pkg.subtitle}</p>
                </div>
                <p className="text-xs font-medium text-[#9A3412] pt-3 border-t border-[#E3DACB]">
                  {pkg.priceHint}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 9 & 10: Creative Community & Authentic Voices */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-20 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-7">
          <p className="text-xs font-medium tracking-[0.12em] text-[#57534E] mb-2">
            Community Stories &amp; Challenges
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#1C1917] mb-4">
            Built for Artists, Students &amp; Curious Families
          </h2>
          <p className="text-sm sm:text-base text-[#57534E] leading-relaxed mb-6 max-w-xl">
            Every artwork, workshop review, and student challenge submission published on Painting
            Cave belongs to real signed-in members. We never populate the platform with invented
            testimonials or fabricated artist biographies.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => navigate({ page: 'community' })}
              className="px-5 py-2.5 bg-[#1C1917] text-[#FBF9F5] text-xs font-semibold hover:bg-[#3A332E] transition-colors cursor-pointer"
            >
              Visit Community Hub
            </button>
            <button
              onClick={() => navigate({ page: 'about' })}
              className="px-5 py-2.5 border border-[#D6CEBE] text-[#1C1917] text-xs font-semibold hover:bg-[#F1ECE3] transition-colors cursor-pointer"
            >
              Read Our Story
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 border border-[#E3DACB] bg-[#F1ECE3]/50 p-7 flex flex-col justify-between">
          <div>
            <Palette size={22} className="text-[#C88A16] mb-4" />
            <h3 className="font-display text-2xl font-medium text-[#1C1917] mb-3">
              Share Your First Review
            </h3>
            <p className="text-sm text-[#57534E] leading-relaxed">
              Have you attended a workshop, explored an artist portfolio, or completed a course
              lesson? Sign in to post an authentic verified review directly inside any listing page.
            </p>
          </div>
          <div className="mt-6 pt-4 border-t border-[#D6CEBE] text-xs text-[#57534E]">
            All reviews are linked to authenticated accounts and moderated for community trust.
          </div>
        </div>
      </section>

      {/* Section 11: Final CTA */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 pb-8">
        <div className="bg-[#0E7490] text-[#FBF9F5] px-8 py-14 sm:px-14 sm:py-16 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="max-w-xl">
            <h2 className="font-display text-3xl sm:text-4xl font-medium mb-3">
              Your Creative Journey Starts Here.
            </h2>
            <p className="text-sm sm:text-base text-[#E6F2F5] leading-relaxed">
              Register as an artist to launch your public portfolio, reserve your next workshop seat,
              or open a safe creative account for your family.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              onClick={() => navigate({ page: 'artist-register' })}
              className="px-6 py-3 bg-[#FBF9F5] text-[#1C1917] text-sm font-semibold hover:bg-[#F1ECE3] transition-colors cursor-pointer whitespace-nowrap"
            >
              Join as an Artist
            </button>
            <button
              onClick={() => navigate({ page: 'workshops' })}
              className="px-6 py-3 border border-[#FBF9F5]/60 text-[#FBF9F5] text-sm font-semibold hover:bg-[#FBF9F5]/10 transition-colors cursor-pointer whitespace-nowrap"
            >
              Book a Workshop
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
