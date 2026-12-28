import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { ArrowRight, ArrowUpRight, CheckCircle2, ShieldCheck, X } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import type {
  ArtistProfile,
  ArtMotif,
  ArtworkItem,
  KidsEntryItem,
  PageRoute,
  PaletteKey,
  ReviewItem,
  WorkshopItem,
} from '../lib/types';
import { ArtCanvas } from '../components/ArtCanvas';
import { clampStr, formatMoney, makeDocId } from '../lib/validation';

const IMG_HERO = '/src/assets/images/atelier_hero_studio_1798482541612.jpg';
const IMG_HANDS = '/src/assets/images/atelier_intro_hands_1798482542253.jpg';
const IMG_INTERIOR = '/src/assets/images/atelier_interior_wide_1798482542352.jpg';
const IMG_CHARCOAL = '/src/assets/images/atelier_teen_charcoal_1798482542678.jpg';
const IMG_WATERCOLOUR = '/src/assets/images/atelier_watercolour_table_1798482543187.jpg';
const IMG_EXHIBITION = '/src/assets/images/atelier_exhibition_wall_1798482543169.jpg';

interface AtelierProgram {
  index: string;
  title: string;
  ageGroup: string;
  summary: string;
  skills: string[];
  approach: string;
  duration: string;
  image: string;
  imageAlt: string;
}

const ATELIER_PROGRAMS: AtelierProgram[] = [
  {
    index: '01',
    title: 'Little Explorers',
    ageGroup: 'Ages 4–6',
    summary:
      'A tactile introduction to colour, shape, paper, and expressive mark-making designed around calm studio routines and unhurried wonder.',
    skills: ['Primary colour mixing', 'Brush handling', 'Sensory collage', 'Visual storytelling'],
    approach: 'Play-led observation with natural pigments and generous paper formats.',
    duration: 'Schedule & term length shared upon studio enquiry',
    image: IMG_HANDS,
    imageAlt: 'Young hands mixing warm ochre and burgundy pigments on ceramic palette',
  },
  {
    index: '02',
    title: 'Creative Minds',
    ageGroup: 'Ages 7–9',
    summary:
      'Guiding young makers from spontaneous drawing into intentional composition, botanical washes, and early acrylic layering on stretched canvas.',
    skills: ['Form & silhouette', 'Transparent watercolour', 'Warm-cool harmony', 'Sketchbook habits'],
    approach: 'Structured studio prompts paired with individual creative freedom.',
    duration: 'Schedule & tuition configured per season',
    image: IMG_WATERCOLOUR,
    imageAlt: 'Fine watercolour pans and translucent botanical studies on cotton paper',
  },
  {
    index: '03',
    title: 'Young Artists Studio',
    ageGroup: 'Ages 10–13',
    summary:
      'Deepening perceptual drawing, tonal control, perspective, and independent studio projects across acrylic, charcoal, ink, and mixed media.',
    skills: ['Value mapping', 'Proportion sighting', 'Acrylic impasto', 'Personal project studies'],
    approach: 'Mentor-guided studio critiques encouraging voice and patience.',
    duration: 'Term schedule available via studio advisor',
    image: IMG_HERO,
    imageAlt: 'Young artist painting on a large canvas beside arched sunlit windows',
  },
  {
    index: '04',
    title: 'Advanced Art Atelier',
    ageGroup: 'Ages 14–17',
    summary:
      'An intensive fine-art studio experience preparing dedicated young artists with classical charcoal study, contemporary painting, and portfolio curation.',
    skills: ['Classical plaster drawing', 'Figure & portrait study', 'Material research', 'Portfolio cohesion'],
    approach: 'Small-group atelier mentorship modeled on contemporary art academies.',
    duration: 'Cohort calendar published seasonally',
    image: IMG_CHARCOAL,
    imageAlt: 'Teenage art student sketching a classical plaster bust in charcoal',
  },
  {
    index: '05',
    title: 'Specialised Art Workshops',
    ageGroup: 'Ages 6–17 · Select Sessions',
    summary:
      'Focused single-session immersions dedicated to canvas painting, palette knife texture, botanical illustration, resin craft, and experimental media.',
    skills: ['Technique deep-dives', 'Exhibition finishing', 'Material safety & craft'],
    approach: 'Live hands-on sessions linked directly to our workshop booking calendar.',
    duration: 'See individual workshop listings for dates and hours',
    image: IMG_EXHIBITION,
    imageAlt: 'Framed ochre, charcoal, and botanical student artworks on ivory gallery wall',
  },
  {
    index: '06',
    title: 'Holiday Art Camps',
    ageGroup: 'Seasonal Editions',
    summary:
      'Multi-day creative residencies during school breaks, uniting ambitious studio projects with quiet gallery reflection and a closing showcase.',
    skills: ['Large-scale canvas', 'Collaborative murals', 'Exhibition presentation'],
    approach: 'Full creative arc from first sketchbook concept to framed piece.',
    duration: 'Dates and seat availability announced ahead of each break',
    image: IMG_INTERIOR,
    imageAlt: 'Sunlit architectural art academy studio interior with oak drawing tables',
  },
];

const revealEase = [0.22, 1, 0.36, 1] as const;

interface YoungArtistsAtelierPageProps {
  kidsEntries: KidsEntryItem[];
  artworks: ArtworkItem[];
  artists: ArtistProfile[];
  workshops: WorkshopItem[];
  navigate: (next: PageRoute) => void;
}

export const YoungArtistsAtelierPage: React.FC<YoungArtistsAtelierPageProps> = ({
  kidsEntries,
  artworks,
  artists,
  workshops,
  navigate,
}) => {
  const { user, signInWithGoogle } = useAuth();
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImgY = useTransform(scrollYProgress, [0, 1], ['0%', '10%']);

  const [selectedProgram, setSelectedProgram] = useState<AtelierProgram | null>(null);
  const [selectedArtwork, setSelectedArtwork] = useState<{
    title: string;
    category: string;
    artistLabel: string;
    ageBand?: string;
    motif: ArtMotif;
    palette: PaletteKey;
    imageUrl?: string;
    note: string;
  } | null>(null);

  const [galleryFilter, setGalleryFilter] = useState('All');
  const [submitOpen, setSubmitOpen] = useState(false);
  const [parentReviews, setParentReviews] = useState<ReviewItem[]>([]);

  // Submission state (preserves guardian consent & moderation workflow)
  const [childFirstName, setChildFirstName] = useState('');
  const [ageBand, setAgeBand] = useState<KidsEntryItem['ageBand']>('7-9');
  const [title, setTitle] = useState('');
  const [challengeName, setChallengeName] = useState('Atelier Seasonal Showcase');
  const [parentalConsent, setParentalConsent] = useState(false);
  const [artMotif, setArtMotif] = useState<ArtMotif>('botanical-wash');
  const [palette, setPalette] = useState<PaletteKey>('forest');
  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState<string | null>(null);

  useEffect(() => {
    const loadReviews = async () => {
      try {
        const snap = await getDocs(
          query(collection(db, 'reviews'), where('status', '==', 'published'), limit(6))
        );
        setParentReviews(
          snap.docs.map((d) => ({ ...(d.data() as Omit<ReviewItem, 'id'>), id: d.id }))
        );
      } catch {
        // Quietly keep authentic empty state
      }
    };
    loadReviews();
  }, []);

  // Only show verified real instructors (never sample placeholders presented as real people)
  const realMentors = useMemo(
    () => artists.filter((a) => !a.isSample && a.verified && a.status === 'approved'),
    [artists]
  );

  // Kids-relevant workshops from existing marketplace
  const atelierWorkshops = useMemo(() => {
    const kidsFirst = workshops.filter(
      (w) =>
        w.category.toLowerCase().includes('kid') ||
        w.ageGroup.toLowerCase().includes('year') ||
        w.ageGroup.toLowerCase().includes('all')
    );
    return (kidsFirst.length >= 2 ? kidsFirst : workshops).slice(0, 4);
  }, [workshops]);

  // Unified moderated gallery items
  const galleryItems = useMemo(() => {
    const fromKids = kidsEntries
      .filter((k) => k.status === 'approved' && k.parentalConsent)
      .map((k) => ({
        id: k.id,
        title: k.title,
        category: k.challengeName || 'Young Makers',
        artistLabel: k.childFirstName,
        ageBand: `Ages ${k.ageBand}`,
        motif: k.artMotif,
        palette: k.palette,
        imageUrl: undefined as string | undefined,
        note: k.isSample
          ? 'Curated atelier exhibition study.'
          : 'Published with verified parent or guardian consent.',
      }));

    const fromArt = artworks
      .filter((a) => a.category === 'Kids Artwork' && a.status === 'approved')
      .map((a) => ({
        id: a.id,
        title: a.title,
        category: a.category,
        artistLabel: a.artistName,
        ageBand: undefined as string | undefined,
        motif: a.artMotif,
        palette: a.palette,
        imageUrl: a.imageUrl,
        note: a.description,
      }));

    const combined = [...fromKids, ...fromArt];
    if (galleryFilter === 'All') return combined;
    return combined.filter((item) => item.category.toLowerCase().includes(galleryFilter.toLowerCase()));
  }, [kidsEntries, artworks, galleryFilter]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      await signInWithGoogle();
      return;
    }
    if (!parentalConsent) {
      setSubmitMsg('Explicit parent or guardian consent is required prior to submission.');
      return;
    }
    setSubmitting(true);
    setSubmitMsg(null);
    const id = makeDocId('kid');
    try {
      await setDoc(doc(db, 'kidsEntries', id), {
        guardianUid: user.uid,
        childFirstName: clampStr(childFirstName, 40),
        ageBand,
        title: clampStr(title, 120),
        challengeName: clampStr(challengeName, 120),
        parentalConsent: true,
        artMotif,
        palette,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setChildFirstName('');
      setTitle('');
      setParentalConsent(false);
      setSubmitMsg('Thank you. Your submission is awaiting curatorial moderation.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `kidsEntries/${id}`);
    } finally {
      setSubmitting(false);
    }
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="bg-[#F5F1E9] text-[#20201E] font-manrope overflow-x-clip">
      {/* 1. CINEMATIC EDITORIAL HERO */}
      <section ref={heroRef} className="relative border-b border-[#DCD4C6]">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-10 pt-10 pb-16 lg:pt-14 lg:pb-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between py-2 lg:py-8">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: revealEase }}
              className="text-xs tracking-[0.18em] text-[#713B42] font-medium mb-8 lg:mb-0"
            >
              Painting Cave · The Young Artists Atelier
            </motion.p>

            <div>
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, delay: 0.08, ease: revealEase }}
                className="font-atelier text-[clamp(2.9rem,5.2vw,5.1rem)] leading-[1.02] font-normal tracking-[-0.015em] text-[#20201E] mb-6"
              >
                Little Artists.
                <br />
                <span className="italic text-[#713B42]">Limitless</span> Possibilities.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.18, ease: revealEase }}
                className="text-[15px] sm:text-base text-[#524F49] leading-[1.75] max-w-md mb-10"
              >
                An extraordinary creative journey where young minds discover the art of seeing,
                imagining and creating.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.75, delay: 0.28, ease: revealEase }}
                className="flex flex-wrap items-center gap-4"
              >
                <button
                  onClick={() => scrollTo('atelier-programs')}
                  className="px-7 py-3.5 bg-[#20201E] text-[#F5F1E9] text-xs font-medium tracking-[0.08em] hover:bg-[#713B42] transition-colors duration-300 cursor-pointer whitespace-nowrap"
                >
                  Explore Art Programs
                </button>
                <button
                  onClick={() => scrollTo('atelier-philosophy')}
                  className="py-3 text-xs font-medium tracking-[0.06em] text-[#20201E] border-b border-[#B69A69] hover:border-[#713B42] hover:text-[#713B42] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Discover Our Philosophy
                </button>
              </motion.div>
            </div>

            <div className="hidden lg:flex items-center gap-8 pt-10 text-xs text-[#6B675E] border-t border-[#DCD4C6] mt-10">
              <span>Ages 4–17</span>
              <span aria-hidden="true">·</span>
              <span>Guardian-Safe Gallery</span>
              <span aria-hidden="true">·</span>
              <span>Contemporary &amp; Classical Foundations</span>
            </div>
          </div>

          <div className="lg:col-span-7 relative overflow-hidden bg-[#EAE4D8] min-h-[360px] sm:min-h-[480px] lg:min-h-[580px]">
            <motion.img
              style={{ y: heroImgY }}
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.1, ease: revealEase }}
              src={IMG_HERO}
              alt="Young artist painting on a large linen canvas in a sunlit minimalist art studio"
              className="w-full h-full object-cover scale-105"
            />
          </div>
        </div>
      </section>

      {/* 2. INTRODUCTION — THE ART OF GROWING */}
      <section id="atelier-philosophy" className="max-w-[1380px] mx-auto px-5 sm:px-10 py-20 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-20 items-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.8, ease: revealEase }}
            className="lg:col-span-5"
          >
            <div className="aspect-[3/4] overflow-hidden bg-[#EAE4D8]">
              <img
                src={IMG_HANDS}
                alt="Child hands mixing muted burgundy, sage, and ochre pigments on ceramic palette"
                loading="lazy"
                className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-700"
              />
            </div>
            <p className="mt-3 font-atelier italic text-sm text-[#6B675E]">
              Fig. 01 — Material study in ochre, sage, and muted burgundy.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.8, delay: 0.1, ease: revealEase }}
            className="lg:col-span-7"
          >
            <p className="text-xs tracking-[0.16em] text-[#713B42] mb-4">
              The Art of Growing
            </p>
            <h2 className="font-atelier text-[clamp(2.2rem,3.6vw,3.4rem)] leading-[1.1] font-normal text-[#20201E] mb-6">
              Creativity Is a Journey, <span className="italic">Not Just a Skill.</span>
            </h2>
            <p className="text-[15px] text-[#524F49] leading-[1.85] max-w-xl mb-12">
              At The Young Artists Atelier, children are never handed templates to imitate. They are
              welcomed into a quiet, luminous studio where authentic materials, patient mentorship,
              and thoughtful observation invite every student to think like a contemporary artist.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-6 border-t border-[#DCD4C6] pt-8">
              {[
                { name: 'Imagination', note: 'Original concepts nurtured before technique is imposed.' },
                { name: 'Independent Thinking', note: 'Room to weigh colour, scale, and artistic choices.' },
                { name: 'Creative Confidence', note: 'Encouraging voice through calm studio reflection.' },
                { name: 'Artistic Expression', note: 'Translating memory, nature, and emotion onto canvas.' },
                { name: 'Observation', note: 'Learning to notice shadow, proportion, and quiet detail.' },
                { name: 'Experimentation', note: 'Embracing texture, layering, and happy studio accidents.' },
              ].map((pillar) => (
                <div key={pillar.name} className="pb-4 border-b border-[#E5DEC9]">
                  <h3 className="font-atelier text-xl text-[#20201E] mb-1">{pillar.name}</h3>
                  <p className="text-xs text-[#6B675E] leading-relaxed">{pillar.note}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* 3. ART PROGRAMS — CURATED EXPERIENCES */}
      <section id="atelier-programs" className="bg-[#EFEAE0] border-y border-[#DCD4C6] py-20 lg:py-28">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16 pb-8 border-b border-[#D6CEC0]">
            <div>
              <p className="text-xs tracking-[0.16em] text-[#713B42] mb-3">
                Curated Academy Curriculum
              </p>
              <h2 className="font-atelier text-[clamp(2.2rem,3.8vw,3.5rem)] font-normal leading-[1.08] text-[#20201E]">
                Art Programs for Every Stage
              </h2>
            </div>
            <p className="text-sm text-[#524F49] max-w-md leading-relaxed">
              Six carefully paced studio pathways. Schedules, fees, and cohort openings are tailored
              by location and shared upon direct enquiry.
            </p>
          </div>

          <div className="space-y-16 lg:space-y-24">
            {ATELIER_PROGRAMS.map((program, idx) => {
              const reversed = idx % 2 === 1;
              return (
                <motion.article
                  key={program.index}
                  initial={{ opacity: 0, y: 26 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.75, ease: revealEase }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center"
                >
                  <div className={`lg:col-span-6 ${reversed ? 'lg:order-2' : ''}`}>
                    <div className="overflow-hidden bg-[#E5DEC9] aspect-[4/3]">
                      <img
                        src={program.image}
                        alt={program.imageAlt}
                        loading="lazy"
                        className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-700"
                      />
                    </div>
                  </div>
                  <div className={`lg:col-span-6 ${reversed ? 'lg:order-1 lg:pr-6' : 'lg:pl-6'}`}>
                    <p className="text-xs tracking-[0.14em] text-[#713B42] mb-3 tabular-nums">
                      {program.index} · {program.ageGroup}
                    </p>
                    <h3 className="font-atelier text-3xl sm:text-4xl font-normal text-[#20201E] mb-4">
                      {program.title}
                    </h3>
                    <p className="text-[15px] text-[#524F49] leading-[1.8] mb-6 max-w-lg">
                      {program.summary}
                    </p>
                    <div className="space-y-2.5 text-xs text-[#20201E] border-t border-[#D6CEC0] pt-5 mb-7 max-w-lg">
                      <p>
                        <span className="text-[#6B675E]">Skills: </span>
                        {program.skills.join(' · ')}
                      </p>
                      <p>
                        <span className="text-[#6B675E]">Approach: </span>
                        {program.approach}
                      </p>
                      <p>
                        <span className="text-[#6B675E]">Duration: </span>
                        {program.duration}
                      </p>
                    </div>
                    <button
                      onClick={() => setSelectedProgram(program)}
                      className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.08em] text-[#20201E] pb-1.5 border-b border-[#20201E] hover:text-[#713B42] hover:border-[#713B42] transition-colors cursor-pointer"
                    >
                      View Program
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. THE ATELIER EXPERIENCE */}
      <section className="max-w-[1380px] mx-auto px-5 sm:px-10 py-20 lg:py-28">
        <div className="max-w-2xl mb-14">
          <p className="text-xs tracking-[0.16em] text-[#713B42] mb-3">The Studio Space</p>
          <h2 className="font-atelier text-[clamp(2.2rem,3.8vw,3.5rem)] leading-[1.08] font-normal text-[#20201E] mb-4">
            More Than a Classroom. <span className="italic">A World of Creation.</span>
          </h2>
          <p className="text-[15px] text-[#524F49] leading-[1.8]">
            Warm limewash plaster, natural daylight, pale oak tables, cotton rag paper, and quiet
            exhibition walls foster focus and pride in every finished piece.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 overflow-hidden bg-[#EAE4D8] aspect-[16/10] lg:aspect-auto">
            <img
              src={IMG_INTERIOR}
              alt="Minimalist architectural children's art studio interior"
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="overflow-hidden bg-[#EAE4D8] aspect-[4/3] flex-1">
              <img
                src={IMG_WATERCOLOUR}
                alt="Watercolour materials and botanical brushes on oak table"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="overflow-hidden bg-[#EAE4D8] aspect-[4/3] flex-1">
              <img
                src={IMG_EXHIBITION}
                alt="Gallery wall exhibiting framed student works"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5. MEET THE ART MENTORS (Verified Real Instructors Only) */}
      <section className="border-t border-[#DCD4C6] py-20 lg:py-24 bg-[#F5F1E9]">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs tracking-[0.16em] text-[#713B42] mb-2">Faculty &amp; Mentors</p>
              <h2 className="font-atelier text-[clamp(2rem,3.4vw,3.1rem)] font-normal text-[#20201E]">
                Meet the Art Mentors
              </h2>
            </div>
            <button
              onClick={() => navigate({ page: 'artists' })}
              className="text-xs font-medium tracking-[0.06em] text-[#20201E] border-b border-[#B69A69] pb-1 cursor-pointer self-start sm:self-auto"
            >
              Browse Verified Artists
            </button>
          </div>

          {realMentors.length === 0 ? (
            <div className="border border-[#DCD4C6] bg-[#EFEAE0]/60 px-8 py-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="max-w-xl">
                <h3 className="font-atelier text-2xl text-[#20201E] mb-2">
                  Verified Faculty Roster Updating
                </h3>
                <p className="text-sm text-[#524F49] leading-relaxed">
                  To preserve complete transparency, The Young Artists Atelier displays only
                  admin-verified practicing artists and educators. Register through Artist
                  Onboarding to join our teaching faculty.
                </p>
              </div>
              <button
                onClick={() => navigate({ page: 'artist-register' })}
                className="px-6 py-3 bg-[#20201E] text-[#F5F1E9] text-xs font-medium tracking-[0.08em] hover:bg-[#713B42] transition-colors cursor-pointer shrink-0"
              >
                Apply as a Mentor
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {realMentors.map((mentor) => (
                <article key={mentor.id} className="flex flex-col justify-between border-t border-[#D6CEC0] pt-6">
                  <div>
                    <ArtCanvas
                      motif={mentor.artMotif || 'charcoal-study'}
                      palette={mentor.palette || 'charcoal'}
                      alt={mentor.name}
                      aspectClass="aspect-[4/3]"
                      className="mb-5"
                    />
                    <p className="text-xs text-[#713B42] mb-1.5">
                      Verified Mentor · {mentor.experienceYears} yrs teaching
                    </p>
                    <h3 className="font-atelier text-2xl text-[#20201E] mb-2">{mentor.name}</h3>
                    <p className="text-xs text-[#524F49] leading-relaxed mb-4 line-clamp-3">
                      {mentor.bio}
                    </p>
                  </div>
                  <button
                    onClick={() => navigate({ page: 'artist-detail', slug: mentor.slug })}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#20201E] hover:text-[#713B42] cursor-pointer self-start"
                  >
                    View Profile <ArrowUpRight size={14} />
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. YOUNG ARTISTS GALLERY (Guardian-Consented & Moderated) */}
      <section className="bg-[#EFEAE0] border-y border-[#DCD4C6] py-20 lg:py-28">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#713B42] mb-3">
                <ShieldCheck size={15} />
                <span>Parent-Consented &amp; Moderated Collection</span>
              </div>
              <h2 className="font-atelier text-[clamp(2.2rem,3.6vw,3.4rem)] font-normal text-[#20201E]">
                Young Artists Gallery
              </h2>
            </div>
            <button
              onClick={() => setSubmitOpen((v) => !v)}
              className="px-6 py-3 bg-[#713B42] text-[#F5F1E9] text-xs font-medium tracking-[0.08em] hover:bg-[#5B2E34] transition-colors cursor-pointer whitespace-nowrap self-start md:self-auto"
            >
              {submitOpen ? 'Close Submission Form' : 'Submit Student Artwork'}
            </button>
          </div>

          {/* Collapsible Guardian Submission Form (preserves existing consent & Firestore moderation) */}
          {submitOpen && (
            <form
              onSubmit={handleSubmit}
              className="mb-12 bg-[#F5F1E9] border border-[#D6CEC0] p-7 sm:p-9 max-w-3xl space-y-5"
            >
              <h3 className="font-atelier text-2xl text-[#20201E]">
                Parent / Guardian Artwork Submission
              </h3>
              <p className="text-xs text-[#524F49] leading-relaxed">
                For children’s privacy, no surnames or contact details are ever published. Approved
                works display only the artist’s first name or studio alias and age band.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#20201E] mb-1.5">
                    Artist First Name or Alias *
                  </label>
                  <input
                    required
                    maxLength={40}
                    value={childFirstName}
                    onChange={(e) => setChildFirstName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#D6CEC0] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#20201E] mb-1.5">Age Band</label>
                  <select
                    value={ageBand}
                    onChange={(e) => setAgeBand(e.target.value as KidsEntryItem['ageBand'])}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#D6CEC0] text-sm"
                  >
                    <option value="4-6">4–6 years</option>
                    <option value="7-9">7–9 years</option>
                    <option value="10-12">10–12 years</option>
                    <option value="13-15">13–15 years</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#20201E] mb-1.5">
                    Artwork Title *
                  </label>
                  <input
                    required
                    maxLength={120}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#D6CEC0] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#20201E] mb-1.5">
                    Showcase / Series
                  </label>
                  <input
                    maxLength={120}
                    value={challengeName}
                    onChange={(e) => setChallengeName(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#D6CEC0] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#20201E] mb-1.5">
                    Visual Study Motif
                  </label>
                  <select
                    value={artMotif}
                    onChange={(e) => setArtMotif(e.target.value as ArtMotif)}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#D6CEC0] text-sm"
                  >
                    <option value="botanical-wash">Botanical Watercolour</option>
                    <option value="abstract-ochre">Abstract Ochre</option>
                    <option value="charcoal-study">Charcoal Study</option>
                    <option value="cobalt-waves">Coastal Horizon</option>
                    <option value="fluid-terracotta">Terracotta Flow</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#20201E] mb-1.5">Palette</label>
                  <select
                    value={palette}
                    onChange={(e) => setPalette(e.target.value as PaletteKey)}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#D6CEC0] text-sm"
                  >
                    <option value="forest">Sage &amp; Forest</option>
                    <option value="cave-gold">Antique Gold</option>
                    <option value="amber-dusk">Terracotta Dusk</option>
                    <option value="charcoal">Warm Charcoal</option>
                    <option value="cerulean">Deep Cerulean</option>
                  </select>
                </div>
              </div>
              <label className="flex items-start gap-2.5 text-xs text-[#20201E] cursor-pointer leading-relaxed">
                <input
                  type="checkbox"
                  checked={parentalConsent}
                  onChange={(e) => setParentalConsent(e.target.checked)}
                  className="mt-0.5 accent-[#713B42]"
                />
                <span>
                  I confirm I am the parent or legal guardian and consent to display this artwork
                  title, first-name alias, and age band following admin moderation.
                </span>
              </label>
              {submitMsg && (
                <p className="text-xs font-medium text-[#713B42] flex items-center gap-1.5">
                  <CheckCircle2 size={14} />
                  {submitMsg}
                </p>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 bg-[#20201E] text-[#F5F1E9] text-xs font-medium tracking-[0.08em] cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : user ? 'Submit for Moderation' : 'Sign In as Guardian'}
              </button>
            </form>
          )}

          {/* Subtle Gallery Filter Strip */}
          <div className="flex items-center gap-6 overflow-x-auto pb-4 mb-10 border-b border-[#D6CEC0] text-xs">
            {['All', 'Imagination', 'Colour', 'Nature', 'Kids Artwork'].map((f) => (
              <button
                key={f}
                onClick={() => setGalleryFilter(f)}
                className={`pb-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  galleryFilter === f
                    ? 'text-[#20201E] font-semibold border-b border-[#713B42]'
                    : 'text-[#6B675E] hover:text-[#20201E]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="columns-1 sm:columns-2 lg:columns-3 gap-8 space-y-8">
            {galleryItems.map((item, idx) => (
              <button
                key={item.id}
                onClick={() => setSelectedArtwork(item)}
                className="break-inside-avoid block w-full text-left group cursor-pointer bg-[#F5F1E9] p-4 border border-[#E2DACB]"
              >
                <div className="overflow-hidden">
                  <div className="transition-transform duration-700 group-hover:scale-[1.03]">
                    <ArtCanvas
                      motif={item.motif}
                      palette={item.palette}
                      imageUrl={item.imageUrl}
                      alt={item.title}
                      aspectClass={idx % 2 === 0 ? 'aspect-[4/3]' : 'aspect-[3/4]'}
                    />
                  </div>
                </div>
                <div className="pt-4">
                  <h3 className="font-atelier text-xl text-[#20201E] group-hover:text-[#713B42] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#6B675E] mt-1">
                    {item.artistLabel}
                    {item.ageBand ? ` · ${item.ageBand}` : ''}
                    {' · '}
                    {item.category}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 7. WORKSHOPS & EXPERIENCES (Connected to Real Booking System) */}
      <section className="max-w-[1380px] mx-auto px-5 sm:px-10 py-20 lg:py-28">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 pb-6 border-b border-[#DCD4C6]">
          <div>
            <p className="text-xs tracking-[0.16em] text-[#713B42] mb-2">Calendar &amp; Experiences</p>
            <h2 className="font-atelier text-[clamp(2.2rem,3.6vw,3.4rem)] font-normal text-[#20201E]">
              Workshops &amp; Seasonal Sessions
            </h2>
          </div>
          <button
            onClick={() => navigate({ page: 'workshops' })}
            className="text-xs font-medium tracking-[0.06em] text-[#20201E] border-b border-[#B69A69] pb-1 cursor-pointer self-start md:self-auto"
          >
            View Full Booking Calendar
          </button>
        </div>

        <div className="divide-y divide-[#DCD4C6] border-b border-[#DCD4C6]">
          {atelierWorkshops.map((ws) => {
            const seatsLeft = Math.max(0, ws.capacity - ws.bookedSeats);
            return (
              <div
                key={ws.id}
                className="py-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
              >
                <div className="md:col-span-3 text-xs text-[#6B675E] tabular-nums space-y-1">
                  <p className="text-[#20201E] font-medium">{ws.dateStr}</p>
                  <p>
                    {ws.startTime}–{ws.endTime} · {ws.format}
                  </p>
                </div>
                <div className="md:col-span-5">
                  <h3 className="font-atelier text-2xl text-[#20201E] mb-1">{ws.title}</h3>
                  <p className="text-xs text-[#6B675E]">
                    {ws.ageGroup} · {ws.venue}
                  </p>
                </div>
                <div className="md:col-span-2 text-xs tabular-nums">
                  <p className="font-mono text-[#20201E]">{formatMoney(ws.price, ws.currency)}</p>
                  <p className="text-[#929B85] mt-0.5">{seatsLeft} seats left</p>
                </div>
                <div className="md:col-span-2 flex md:justify-end">
                  <button
                    onClick={() => navigate({ page: 'workshop-detail', id: ws.id })}
                    className="px-5 py-2.5 border border-[#20201E] text-xs font-medium tracking-[0.06em] text-[#20201E] hover:bg-[#20201E] hover:text-[#F5F1E9] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Book Experience
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 8. PARENT TESTIMONIALS (Authentic Published Reviews Only) */}
      <section className="border-t border-[#DCD4C6] bg-[#EFEAE0]/70 py-20 lg:py-24">
        <div className="max-w-[1160px] mx-auto px-5 sm:px-10 text-center">
          <p className="text-xs tracking-[0.16em] text-[#713B42] mb-3">Family Reflections</p>
          <h2 className="font-atelier text-[clamp(2rem,3.4vw,3.1rem)] font-normal text-[#20201E] mb-10">
            Parent &amp; Student Voices
          </h2>

          {parentReviews.length === 0 ? (
            <div className="max-w-xl mx-auto py-8 border-y border-[#D6CEC0] space-y-4">
              <p className="font-atelier italic text-2xl text-[#20201E]">
                Every reflection published here belongs to a verified Painting Cave family.
              </p>
              <p className="text-xs text-[#6B675E] leading-relaxed">
                We never publish fabricated testimonials or artificial ratings. Visit our Community
                Hub after attending a session to share your family’s genuine experience.
              </p>
              <button
                onClick={() => navigate({ page: 'community' })}
                className="text-xs font-medium tracking-[0.08em] text-[#713B42] border-b border-[#713B42] pb-0.5 cursor-pointer"
              >
                Share a Verified Review
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 text-left">
              {parentReviews.slice(0, 3).map((rev) => (
                <blockquote key={rev.id} className="border-t border-[#B69A69] pt-6">
                  <p className="font-atelier italic text-xl text-[#20201E] leading-relaxed mb-4">
                    “{rev.comment}”
                  </p>
                  <footer className="text-xs text-[#6B675E]">
                    {rev.userName} · Verified Member
                  </footer>
                </blockquote>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 9. FINAL CTA */}
      <section className="bg-[#20201E] text-[#F5F1E9] py-20 lg:py-28">
        <div className="max-w-[920px] mx-auto px-5 sm:px-10 text-center">
          <p className="text-xs tracking-[0.18em] text-[#B69A69] mb-4">
            The Young Artists Atelier
          </p>
          <h2 className="font-atelier text-[clamp(2.4rem,4.4vw,4rem)] font-normal leading-[1.08] mb-5">
            Every Great Artist Begins With <span className="italic">Imagination.</span>
          </h2>
          <p className="text-[15px] text-[#CFC9BC] leading-[1.8] max-w-lg mx-auto mb-10">
            Give your child the space, guidance and inspiration to create something extraordinary.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => scrollTo('atelier-programs')}
              className="px-7 py-3.5 bg-[#F5F1E9] text-[#20201E] text-xs font-semibold tracking-[0.08em] hover:bg-[#B69A69] transition-colors cursor-pointer whitespace-nowrap"
            >
              Explore Our Programs
            </button>
            <button
              onClick={() => navigate({ page: 'workshops' })}
              className="px-7 py-3.5 border border-[#F5F1E9]/45 text-[#F5F1E9] text-xs font-medium tracking-[0.08em] hover:border-[#F5F1E9] transition-colors cursor-pointer whitespace-nowrap"
            >
              Book a Creative Experience
            </button>
          </div>
        </div>
      </section>

      {/* PROGRAM DOSSIER MODAL */}
      {selectedProgram && (
        <div
          className="fixed inset-0 z-50 bg-[#20201E]/65 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedProgram(null)}
        >
          <div
            className="bg-[#F5F1E9] max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-[#D6CEC0]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] overflow-hidden bg-[#E5DEC9]">
              <img
                src={selectedProgram.image}
                alt={selectedProgram.imageAlt}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setSelectedProgram(null)}
                aria-label="Close modal"
                className="absolute top-4 right-4 p-2 bg-[#F5F1E9]/90 text-[#20201E] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="p-8 space-y-5">
              <p className="text-xs tracking-[0.14em] text-[#713B42]">
                Program {selectedProgram.index} · {selectedProgram.ageGroup}
              </p>
              <h3 className="font-atelier text-3xl text-[#20201E]">{selectedProgram.title}</h3>
              <p className="text-sm text-[#524F49] leading-[1.8]">{selectedProgram.summary}</p>
              <div className="border-t border-[#DCD4C6] pt-4 text-xs space-y-2 text-[#20201E]">
                <p><span className="text-[#6B675E]">Skills Covered: </span>{selectedProgram.skills.join(' · ')}</p>
                <p><span className="text-[#6B675E]">Learning Approach: </span>{selectedProgram.approach}</p>
                <p><span className="text-[#6B675E]">Schedule &amp; Fees: </span>{selectedProgram.duration}</p>
              </div>
              <div className="flex flex-wrap gap-3 pt-3">
                <button
                  onClick={() => {
                    setSelectedProgram(null);
                    navigate({ page: 'contact' });
                  }}
                  className="px-6 py-3 bg-[#20201E] text-[#F5F1E9] text-xs font-medium tracking-[0.08em] cursor-pointer"
                >
                  Enquire About Enrollment
                </button>
                <button
                  onClick={() => {
                    setSelectedProgram(null);
                    navigate({ page: 'workshops' });
                  }}
                  className="px-6 py-3 border border-[#20201E] text-[#20201E] text-xs font-medium tracking-[0.08em] cursor-pointer"
                >
                  View Upcoming Workshops
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ARTWORK DETAIL LIGHTBOX */}
      {selectedArtwork && (
        <div
          className="fixed inset-0 z-50 bg-[#20201E]/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedArtwork(null)}
        >
          <div
            className="bg-[#F5F1E9] max-w-xl w-full p-6 sm:p-8 border border-[#D6CEC0] relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedArtwork(null)}
              aria-label="Close artwork"
              className="absolute top-4 right-4 p-2 text-[#20201E] cursor-pointer"
            >
              <X size={18} />
            </button>
            <ArtCanvas
              motif={selectedArtwork.motif}
              palette={selectedArtwork.palette}
              imageUrl={selectedArtwork.imageUrl}
              alt={selectedArtwork.title}
              aspectClass="aspect-[4/3]"
              className="mb-5"
            />
            <p className="text-xs text-[#713B42] mb-1">
              {selectedArtwork.category}
              {selectedArtwork.ageBand ? ` · ${selectedArtwork.ageBand}` : ''}
            </p>
            <h3 className="font-atelier text-3xl text-[#20201E] mb-1">{selectedArtwork.title}</h3>
            <p className="text-xs text-[#524F49] mb-3">Artist: {selectedArtwork.artistLabel}</p>
            <p className="text-xs text-[#6B675E] leading-relaxed">{selectedArtwork.note}</p>
          </div>
        </div>
      )}
    </div>
  );
};
