import React, { useMemo, useState } from 'react';
import { addDoc, collection, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { ArrowLeft, Bookmark, CheckCircle2, Globe, MapPin, Search } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import type {
  ArtistProfile,
  ArtMotif,
  ArtworkItem,
  PageRoute,
  PaletteKey,
  WorkshopItem,
} from '../lib/types';
import { ArtCanvas } from '../components/ArtCanvas';
import { GALLERY_CATEGORIES } from '../data/showcaseCatalog';
import { CAVE_IMAGES } from '../data/imageLibrary';
import { CaveDivider, CaveStarMark, LivingPaintRibbon } from '../components/CaveGraphics';
import { clampStr, clampUrl, formatMoney, makeDocId, sanitizeId } from '../lib/validation';

/* ---------------- DISCOVER ARTISTS ---------------- */
export const ArtistsPage: React.FC<{
  artists: ArtistProfile[];
  navigate: (next: PageRoute) => void;
}> = ({ artists, navigate }) => {
  const [search, setSearch] = useState('');
  const [mode, setMode] = useState<'all' | 'online' | 'offline'>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return artists.filter((a) => {
      if (mode === 'online' && !a.onlineTeaching) return false;
      if (mode === 'offline' && !a.offlineTeaching) return false;
      if (!q) return true;
      return (
        a.name.toLowerCase().includes(q) ||
        a.location.toLowerCase().includes(q) ||
        a.specializations.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [artists, search, mode]);

  return (
    <div className="bg-[#F6F0E5] text-[#19191B]">
      <section className="relative bg-[#465BEA] text-[#F6F0E5] overflow-hidden">
        <img
          src={CAVE_IMAGES.cobaltChamber}
          alt="Saturated Creative Cobalt curved cave gallery chamber with illuminated artworks"
          className="absolute inset-0 w-full h-full object-cover opacity-35 mix-blend-luminosity"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#465BEA] via-[#465BEA]/85 to-[#19191B]/55" />
        <LivingPaintRibbon className="absolute -bottom-6 right-0 w-[480px] opacity-30 pointer-events-none" />
        <div className="relative max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 pt-16 pb-20 lg:pt-24 lg:pb-28 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-[#D5F16A] mb-4">
              <CaveStarMark color="#D5F16A" size={14} />
              <span>Room 02 · Global Collective</span>
            </div>
            <h1 className="font-cave text-[clamp(2.8rem,6vw,5.2rem)] font-extrabold leading-[0.94] tracking-[-0.03em] text-[#F6F0E5] mb-4 uppercase">
              The Artist
              <br />
              <span className="font-atelier italic font-normal normal-case text-[#D5F16A]">Cave</span>
            </h1>
            <p className="text-sm sm:text-base text-[#F6F0E5]/85 max-w-xl leading-relaxed">
              Verified creators, fine artists, illustrators, educators, and live caricature
              entertainers. Every approved artist receives a unique public portfolio link.
            </p>
          </div>
          <button
            onClick={() => navigate({ page: 'artist-register' })}
            className="px-7 py-4 bg-[#D5F16A] text-[#19191B] text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#FF6655] hover:text-[#F6F0E5] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Apply as an Artist
          </button>
        </div>
        <CaveDivider variant="wave" bottomColor="#F6F0E5" className="-mb-px" />
      </section>

      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 py-14">
        <div className="flex flex-col sm:flex-row gap-4 justify-between mb-10">
          <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#555049]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, medium, or city..."
              className="w-full pl-10 pr-4 py-2.5 bg-[#FAF6EE] border-2 border-[#19191B] text-sm text-[#19191B]"
            />
          </div>
          <div className="flex items-center gap-1 p-1 bg-[#ECE3D3] border-2 border-[#19191B] self-start">
            {(['all', 'online', 'offline'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                  mode === m ? 'bg-[#19191B] text-[#D5F16A]' : 'text-[#555049] hover:text-[#19191B]'
                }`}
              >
                {m === 'all' ? 'All Teaching' : m === 'online' ? 'Online' : 'In-Studio'}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="border-2 border-[#19191B] bg-[#ECE3D3]/60 p-12 text-center text-sm text-[#555049]">
            No artists match your filter yet. Clear the search or invite new artists to register.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-9">
            {filtered.map((artist, idx) => (
              <div
                key={artist.id}
                className={`border-2 border-[#19191B] bg-[#FAF6EE] flex flex-col justify-between group transition-transform duration-300 hover:-translate-y-1 ${
                  idx % 3 === 1 ? 'md:mt-6' : ''
                }`}
              >
                <div>
                  <ArtCanvas
                    motif={artist.artMotif || 'abstract-ochre'}
                    palette={artist.palette || 'cave-gold'}
                    imageUrl={artist.imageUrl}
                    alt={artist.name}
                    aspectClass="aspect-[4/3]"
                  />
                  <div className="p-6">
                    <div className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-[#465BEA] mb-2">
                      {artist.verified && <CheckCircle2 size={13} className="text-[#465BEA]" />}
                      <span>{artist.isSample ? 'Sample Showcase' : artist.verified ? 'Verified Artist' : 'Member'}</span>
                      <span aria-hidden="true">·</span>
                      <span>{artist.experienceYears} yrs</span>
                    </div>
                    <h2 className="font-cave text-2xl font-bold text-[#19191B] mb-1">
                      {artist.name}
                    </h2>
                    <p className="text-xs text-[#555049] flex items-center gap-1 mb-3">
                      <MapPin size={13} />
                      <span>{artist.location}</span>
                    </p>
                    <p className="text-sm text-[#555049] leading-relaxed mb-4 line-clamp-2">
                      {artist.headline || artist.bio}
                    </p>
                    <p className="text-xs font-medium text-[#19191B]">
                      {artist.specializations.join(' · ')}
                    </p>
                  </div>
                </div>
                <div className="px-6 pb-6">
                  <button
                    onClick={() => navigate({ page: 'artist-detail', slug: artist.slug })}
                    className="w-full py-3 bg-[#19191B] text-[#F6F0E5] text-xs font-bold uppercase tracking-[0.12em] hover:bg-[#465BEA] transition-colors cursor-pointer"
                  >
                    View Portfolio
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* ---------------- PUBLIC ARTIST PROFILE ---------------- */
export const ArtistDetailPage: React.FC<{
  slug: string;
  artists: ArtistProfile[];
  artworks: ArtworkItem[];
  workshops: WorkshopItem[];
  navigate: (next: PageRoute) => void;
}> = ({ slug, artists, artworks, workshops, navigate }) => {
  const { user, signInWithGoogle } = useAuth();
  const artist = artists.find((a) => a.slug === slug);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [name, setName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [notes, setNotes] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!artist) {
    return (
      <div className="max-w-[960px] mx-auto px-5 py-20 text-center">
        <h1 className="font-atelier text-3xl text-[#19191B] mb-3">Artist Portfolio Not Found</h1>
        <button
          onClick={() => navigate({ page: 'artists' })}
          className="text-sm font-semibold text-[#465BEA] underline cursor-pointer"
        >
          Back to Discover Artists
        </button>
      </div>
    );
  }

  const artistWorks = artworks.filter((w) => w.artistId === artist.id || w.artistName === artist.name);
  const artistWorkshops = workshops.filter(
    (w) => w.instructorId === artist.ownerId || w.instructorName === artist.name
  );

  const handleSaveArtist = async () => {
    if (!user) {
      await signInWithGoogle();
      return;
    }
    const id = `save-artist-${user.uid}-${sanitizeId(artist.id)}`.slice(0, 120);
    try {
      await setDoc(doc(db, 'savedItems', id), {
        userId: user.uid,
        targetType: 'artist',
        targetId: artist.id,
        title: clampStr(artist.name, 140),
        subtitle: clampStr(artist.location, 160),
        createdAt: serverTimestamp(),
      });
      setStatusMsg('Artist saved to your account.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `savedItems/${id}`);
    }
  };

  const handleEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setStatusMsg('Please sign in with Google to send an enquiry.');
      return;
    }
    setSubmitting(true);
    setStatusMsg(null);
    const id = makeDocId('inq');
    try {
      await setDoc(doc(db, 'inquiries', id), {
        userId: user.uid,
        serviceType: 'Artist Commission / Contact',
        targetId: artist.id,
        name: clampStr(name || user.displayName || 'Visitor', 120),
        email: clampStr(email || user.email || '', 160),
        notes: clampStr(notes, 2000),
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setStatusMsg('Enquiry sent successfully. You can track it inside your Dashboard.');
      setNotes('');
      setEnquiryOpen(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `inquiries/${id}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="bg-[#ECE3D3] border-b border-[#D8CBB6]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
          <button
            onClick={() => navigate({ page: 'artists' })}
            className="text-xs font-semibold text-[#555049] hover:text-[#19191B] inline-flex items-center gap-1.5 mb-8 cursor-pointer"
          >
            <ArrowLeft size={14} />
            Back to Discover Artists
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-5">
              <ArtCanvas
                motif={artist.artMotif || 'abstract-ochre'}
                palette={artist.palette || 'cave-gold'}
                imageUrl={artist.imageUrl}
                alt={artist.name}
                aspectClass="aspect-[4/3]"
                showFrame
              />
            </div>
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#555049] mb-3">
                {artist.verified && <CheckCircle2 size={14} className="text-[#465BEA]" />}
                <span>{artist.isSample ? 'Sample Studio Showcase' : artist.verified ? 'Verified Painting Cave Artist' : 'Member Portfolio'}</span>
                <span aria-hidden="true">·</span>
                <span>{artist.location}</span>
                <span aria-hidden="true">·</span>
                <span>{artist.experienceYears} years experience</span>
              </div>
              <h1 className="font-atelier text-4xl sm:text-5xl font-medium text-[#19191B] mb-3">
                {artist.name}
              </h1>
              <p className="text-xs font-mono text-[#555049] mb-5">
                paintingcave.com/artists/{artist.slug}
              </p>
              <p className="text-base text-[#555049] leading-relaxed mb-6 max-w-2xl">
                {artist.bio}
              </p>
              <div className="flex flex-wrap items-center gap-6 text-xs text-[#19191B] mb-7">
                <span>Teaching: {[artist.onlineTeaching ? 'Online' : null, artist.offlineTeaching ? 'In-Studio' : null].filter(Boolean).join(' & ') || 'By Request'}</span>
                {artist.website && (
                  <a href={artist.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[#465BEA] hover:underline">
                    <Globe size={13} />
                    Website
                  </a>
                )}
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => setEnquiryOpen((v) => !v)}
                  className="px-6 py-3 bg-[#19191B] text-[#F6F0E5] text-xs font-semibold hover:bg-[#2D2622] cursor-pointer"
                >
                  Contact Artist
                </button>
                <button
                  onClick={handleSaveArtist}
                  className="px-5 py-3 border border-[#19191B] text-[#19191B] text-xs font-semibold hover:bg-[#19191B]/5 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Bookmark size={14} />
                  Save Artist
                </button>
              </div>
              {statusMsg && <p className="mt-4 text-xs font-medium text-[#465BEA]">{statusMsg}</p>}
            </div>
          </div>
        </div>
      </div>

      {enquiryOpen && (
        <div className="max-w-[720px] mx-auto px-5 py-8">
          <form onSubmit={handleEnquiry} className="bg-[#F6F0E5] border border-[#D8CBB6] p-6 space-y-4">
            <h2 className="font-atelier text-2xl text-[#19191B]">Send Enquiry to {artist.name}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="px-3.5 py-2.5 border border-[#D8CBB6] text-sm bg-white"
              />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email"
                className="px-3.5 py-2.5 border border-[#D8CBB6] text-sm bg-white"
              />
            </div>
            <textarea
              required
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Tell the artist about your commission, workshop request, or purchase question..."
              className="w-full px-3.5 py-2.5 border border-[#D8CBB6] text-sm bg-white"
            />
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 bg-[#465BEA] text-[#F6F0E5] text-xs font-semibold hover:bg-[#3548C9] cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Sending...' : user ? 'Submit Enquiry' : 'Sign In Required'}
            </button>
          </form>
        </div>
      )}

      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-14">
        <h2 className="font-atelier text-3xl text-[#19191B] mb-8">Portfolio Works</h2>
        {artistWorks.length === 0 ? (
          <p className="text-sm text-[#555049]">No published works uploaded for this artist yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {artistWorks.map((w) => (
              <button
                key={w.id}
                onClick={() => navigate({ page: 'artwork-detail', id: w.id })}
                className="text-left border border-[#D8CBB6] bg-[#F6F0E5] cursor-pointer group"
              >
                <ArtCanvas motif={w.artMotif} palette={w.palette} imageUrl={w.imageUrl} alt={w.title} />
                <div className="p-5">
                  <p className="text-xs text-[#555049] mb-1">{w.category} · {w.dimensions}</p>
                  <h3 className="font-atelier text-lg text-[#19191B] group-hover:text-[#465BEA]">{w.title}</h3>
                  <p className="text-xs font-mono mt-1.5 tabular-nums text-[#19191B]">
                    {w.price > 0 ? formatMoney(w.price, w.currency) : 'Exhibition'}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}

        {artistWorkshops.length > 0 && (
          <div className="mt-16 pt-12 border-t border-[#D8CBB6]">
            <h2 className="font-atelier text-3xl text-[#19191B] mb-8">Upcoming Workshops</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {artistWorkshops.map((ws) => (
                <div key={ws.id} className="p-6 border border-[#D8CBB6] bg-[#ECE3D3]/50 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#555049] mb-1">{ws.dateStr} · {ws.format}</p>
                    <h3 className="font-atelier text-xl text-[#19191B]">{ws.title}</h3>
                  </div>
                  <button
                    onClick={() => navigate({ page: 'workshop-detail', id: ws.id })}
                    className="px-4 py-2 bg-[#19191B] text-[#F6F0E5] text-xs font-semibold cursor-pointer shrink-0"
                  >
                    Details
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ---------------- ARTIST REGISTRATION ---------------- */
export const ArtistRegisterPage: React.FC<{
  navigate: (next: PageRoute) => void;
  onCreated: () => Promise<void>;
}> = ({ navigate, onCreated }) => {
  const { user, signInWithGoogle, updateUserRole } = useAuth();
  const [name, setName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [experienceYears, setExperienceYears] = useState(3);
  const [specializations, setSpecializations] = useState('Acrylic Art, Canvas Painting');
  const [skills, setSkills] = useState('Palette Knife, Colour Mixing');
  const [workshopsOffered, setWorkshopsOffered] = useState('');
  const [onlineTeaching, setOnlineTeaching] = useState(true);
  const [offlineTeaching, setOfflineTeaching] = useState(false);
  const [website, setWebsite] = useState('');
  const [instagram, setInstagram] = useState('');
  const [introVideoUrl, setIntroVideoUrl] = useState('');
  const [artMotif, setArtMotif] = useState<ArtMotif>('abstract-ochre');
  const [palette, setPalette] = useState<PaletteKey>('cave-gold');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successSlug, setSuccessSlug] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      await signInWithGoogle();
      return;
    }
    setSubmitting(true);
    setError(null);
    const slugBase = sanitizeId(name) || `artist-${Date.now().toString(36)}`;
    const slug = `${slugBase}-${user.uid.slice(0, 4).toLowerCase()}`.slice(0, 72);
    const specList = specializations.split(',').map((s) => clampStr(s, 60)).filter(Boolean).slice(0, 10);
    const skillList = skills.split(',').map((s) => clampStr(s, 60)).filter(Boolean).slice(0, 12);
    const wsList = workshopsOffered.split(',').map((s) => clampStr(s, 80)).filter(Boolean).slice(0, 10);

    try {
      // Public portfolio (NO private PII)
      await setDoc(doc(db, 'artists', slug), {
        ownerId: user.uid,
        slug,
        name: clampStr(name, 100),
        location: clampStr(location, 120),
        headline: clampStr(headline, 160),
        bio: clampStr(bio, 2000),
        experienceYears: Math.max(0, Math.min(80, Number(experienceYears) || 0)),
        specializations: specList.length ? specList : ['Mixed Media'],
        skills: skillList,
        workshopsOffered: wsList,
        onlineTeaching,
        offlineTeaching,
        website: clampUrl(website),
        instagram: clampStr(instagram, 200),
        introVideoUrl: clampUrl(introVideoUrl),
        palette,
        artMotif,
        verified: false,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // Private PII application document (admin + owner only)
      const appId = makeDocId('app');
      await setDoc(doc(db, 'artistApplications', appId), {
        ownerId: user.uid,
        artistId: slug,
        fullName: clampStr(name, 100),
        email: clampStr(email || user.email || '', 160),
        phone: clampStr(phone, 30),
        notes: clampStr(`Location: ${location}. Workshops: ${workshopsOffered}`, 1500),
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      await updateUserRole('artist', name, phone);
      await onCreated();
      setSuccessSlug(slug);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit registration.');
    } finally {
      setSubmitting(false);
    }
  };

  if (successSlug) {
    return (
      <div className="max-w-[720px] mx-auto px-5 py-20 text-center">
        <CheckCircle2 size={40} className="mx-auto text-[#465BEA] mb-4" />
        <h1 className="font-atelier text-4xl text-[#19191B] mb-3">Application Received</h1>
        <p className="text-sm text-[#555049] leading-relaxed mb-4">
          Your portfolio draft is saved securely and awaiting admin verification. Once approved, it
          will appear publicly at <span className="font-mono text-[#19191B]">paintingcave.com/artists/{successSlug}</span>.
        </p>
        <div className="flex justify-center gap-3 mt-8">
          <button
            onClick={() => navigate({ page: 'artist-dashboard' })}
            className="px-6 py-3 bg-[#19191B] text-[#F6F0E5] text-sm font-semibold cursor-pointer"
          >
            Open Artist Studio
          </button>
          <button
            onClick={() => navigate({ page: 'home' })}
            className="px-6 py-3 border border-[#D8CBB6] text-[#19191B] text-sm font-semibold cursor-pointer"
          >
            Return Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[920px] mx-auto px-5 sm:px-8 py-14">
      <div className="mb-10 pb-8 border-b border-[#D8CBB6]">
        <p className="text-xs font-medium tracking-[0.12em] text-[#555049] mb-2">
          Join the Marketplace
        </p>
        <h1 className="font-atelier text-4xl sm:text-5xl font-medium text-[#19191B] mb-3">
          Artist Registration
        </h1>
        <p className="text-sm text-[#555049] max-w-2xl leading-relaxed">
          Your private contact details (email and mobile number) are stored in a restricted
          verification record and never exposed publicly on your portfolio URL. Admin approval
          grants the verified artist badge.
        </p>
      </div>

      {!user ? (
        <div className="border border-[#D8CBB6] bg-[#ECE3D3] p-10 text-center">
          <h2 className="font-atelier text-2xl text-[#19191B] mb-3">Sign in with Google to Apply</h2>
          <p className="text-sm text-[#555049] mb-6">
            Authenticate your Painting Cave account so we can securely link your portfolio, artworks,
            and workshop bookings.
          </p>
          <button
            onClick={signInWithGoogle}
            className="px-6 py-3 bg-[#19191B] text-[#F6F0E5] text-sm font-semibold cursor-pointer"
          >
            Continue with Google
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold text-[#19191B] mb-1.5">Full Name *</label>
              <input required minLength={2} maxLength={100} value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#19191B] mb-1.5">Location (City, Country) *</label>
              <input required maxLength={120} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Mumbai, India" className="w-full px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#19191B] mb-1.5">Email (Private Verification) *</label>
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#19191B] mb-1.5">Mobile Number (Private) *</label>
              <input required minLength={5} maxLength={30} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 / +1 ..." className="w-full px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#19191B] mb-1.5">Portfolio Headline</label>
              <input maxLength={160} value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="e.g. Contemporary watercolourist & weekend workshop host" className="w-full px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#19191B] mb-1.5">Artist Biography (min 10 chars) *</label>
              <textarea required minLength={10} maxLength={2000} rows={4} value={bio} onChange={(e) => setBio(e.target.value)} className="w-full px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#19191B] mb-1.5">Years of Experience *</label>
              <input required type="number" min={0} max={80} value={experienceYears} onChange={(e) => setExperienceYears(Number(e.target.value))} className="w-full px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm tabular-nums" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#19191B] mb-1.5">Specialisations (comma separated)</label>
              <input value={specializations} onChange={(e) => setSpecializations(e.target.value)} className="w-full px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#19191B] mb-1.5">Skills (comma separated)</label>
              <input value={skills} onChange={(e) => setSkills(e.target.value)} className="w-full px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#19191B] mb-1.5">Workshops You Can Conduct</label>
              <input value={workshopsOffered} onChange={(e) => setWorkshopsOffered(e.target.value)} placeholder="e.g. Resin Geode, Kids Canvas" className="w-full px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#19191B] mb-1.5">Website URL (optional)</label>
              <input type="url" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://..." className="w-full px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#19191B] mb-1.5">Instagram / Social Handle</label>
              <input value={instagram} onChange={(e) => setInstagram(e.target.value)} placeholder="@yourstudio" className="w-full px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#19191B] mb-1.5">Introduction Video URL (optional)</label>
              <input type="url" value={introVideoUrl} onChange={(e) => setIntroVideoUrl(e.target.value)} placeholder="https://youtube.com/..." className="w-full px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm" />
            </div>
            <div className="sm:col-span-2 flex flex-wrap gap-6 text-sm text-[#19191B]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={onlineTeaching} onChange={(e) => setOnlineTeaching(e.target.checked)} />
                Available for Online Teaching
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={offlineTeaching} onChange={(e) => setOfflineTeaching(e.target.checked)} />
                Available for Offline / Studio Workshops
              </label>
            </div>
          </div>

          <div className="border-t border-[#D8CBB6] pt-6 grid grid-cols-1 sm:grid-cols-3 gap-6 items-center">
            <div className="sm:col-span-2 grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#19191B] mb-1.5">Portfolio Cover Style</label>
                <select value={artMotif} onChange={(e) => setArtMotif(e.target.value as ArtMotif)} className="w-full px-3 py-2.5 bg-white border border-[#D8CBB6] text-sm">
                  <option value="abstract-ochre">Abstract Ochre</option>
                  <option value="botanical-wash">Botanical Wash</option>
                  <option value="charcoal-study">Charcoal Study</option>
                  <option value="cobalt-waves">Cobalt Waves</option>
                  <option value="caricature-ink">Caricature Ink</option>
                  <option value="cave-horizon">Cave Horizon</option>
                  <option value="fluid-terracotta">Fluid Terracotta</option>
                  <option value="resin-geode">Resin Geode</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#19191B] mb-1.5">Color Palette</label>
                <select value={palette} onChange={(e) => setPalette(e.target.value as PaletteKey)} className="w-full px-3 py-2.5 bg-white border border-[#D8CBB6] text-sm">
                  <option value="cave-gold">Cave Gold</option>
                  <option value="cerulean">Cerulean</option>
                  <option value="vermilion">Vermilion</option>
                  <option value="forest">Forest</option>
                  <option value="charcoal">Charcoal</option>
                  <option value="amber-dusk">Amber Dusk</option>
                </select>
              </div>
            </div>
            <ArtCanvas motif={artMotif} palette={palette} alt="Cover preview" aspectClass="aspect-[4/3]" showFrame />
          </div>

          {error && <p className="text-xs font-medium text-[#FF6655]">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="px-8 py-3.5 bg-[#19191B] text-[#F6F0E5] text-sm font-semibold hover:bg-[#2D2622] cursor-pointer disabled:opacity-60"
          >
            {submitting ? 'Submitting Application...' : 'Submit Artist Application'}
          </button>
        </form>
      )}
    </div>
  );
};

/* ---------------- ART GALLERY ---------------- */
export const GalleryPage: React.FC<{
  artworks: ArtworkItem[];
  navigate: (next: PageRoute) => void;
}> = ({ artworks, navigate }) => {
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return artworks.filter((a) => {
      if (category !== 'All' && a.category !== category) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.artistName.toLowerCase().includes(q) ||
        a.medium.toLowerCase().includes(q)
      );
    });
  }, [artworks, category, search]);

  return (
    <div className="bg-[#19191B] text-[#F6F0E5]">
      <section className="relative bg-[#19191B] text-[#F6F0E5] overflow-hidden">
        <img
          src={CAVE_IMAGES.livingPortal}
          alt="Living underground art cave with suspended colorful canvases and glowing paint forms"
          className="absolute inset-0 w-full h-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#19191B]/70 via-[#19191B]/60 to-[#19191B]" />
        <LivingPaintRibbon className="absolute top-6 right-0 w-[440px] opacity-35 pointer-events-none" />
        <div className="relative max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 pt-16 pb-16 lg:pt-24 lg:pb-20 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-[#B9A7E8] mb-4">
              <CaveStarMark color="#B9A7E8" size={14} />
              <span>Room 04 · Floating Exhibition</span>
            </div>
            <h1 className="font-cave text-[clamp(2.8rem,6vw,5.2rem)] font-extrabold leading-[0.94] tracking-[-0.03em] text-[#F6F0E5] mb-4 uppercase">
              The Gallery
              <br />
              <span className="font-atelier italic font-normal normal-case text-[#FF6655]">Cave</span>
            </h1>
            <p className="text-sm sm:text-base text-[#F6F0E5]/75 max-w-xl leading-relaxed">
              Original canvas paintings, charcoal studies, watercolours, resin art, sculptures,
              digital illustrations, caricatures, and guardian-approved kids artwork. Sample
              showcase prices shown in INR (₹) are editable placeholders.
            </p>
          </div>
          <div className="relative w-full md:w-72">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#D5F16A]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search artwork or medium..."
              className="w-full pl-10 pr-4 py-2.5 bg-[#19191B]/80 border-2 border-[#F6F0E5]/40 text-[#F6F0E5] placeholder:text-[#F6F0E5]/45 text-sm focus:border-[#D5F16A] outline-none"
            />
          </div>
        </div>
      </section>

      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 pb-20 pt-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-12 border-b border-[#F6F0E5]/15">
          {GALLERY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 text-xs font-semibold uppercase tracking-[0.08em] whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                category === cat ? 'bg-[#D5F16A] text-[#19191B]' : 'text-[#F6F0E5]/70 hover:text-[#F6F0E5] hover:bg-[#F6F0E5]/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="border border-[#F6F0E5]/20 bg-[#F6F0E5]/5 p-12 text-center text-sm text-[#F6F0E5]/70">
            No artworks found in this category yet.
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-4 gap-7 space-y-7">
            {filtered.map((item, idx) => (
              <button
                key={item.id}
                onClick={() => navigate({ page: 'artwork-detail', id: item.id })}
                className="break-inside-avoid block w-full text-left border border-[#F6F0E5]/20 bg-[#232326] group cursor-pointer transition-transform duration-300 hover:-translate-y-1"
              >
                <ArtCanvas
                  motif={item.artMotif}
                  palette={item.palette}
                  imageUrl={item.imageUrl}
                  alt={item.title}
                  aspectClass={idx % 3 === 0 ? 'aspect-[3/4]' : idx % 2 === 0 ? 'aspect-[4/3]' : 'aspect-square'}
                />
                <div className="p-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#B9A7E8] mb-1">
                    {item.category} · {item.isSample ? 'Showcase' : item.available ? 'Available' : 'NFS'}
                  </p>
                  <h2 className="font-cave text-base font-bold text-[#F6F0E5] group-hover:text-[#D5F16A] transition-colors">
                    {item.title}
                  </h2>
                  <div className="mt-2 flex items-center justify-between text-xs text-[#F6F0E5]/65">
                    <span className="truncate">{item.artistName}</span>
                    <span className="font-mono tabular-nums text-[#D5F16A] font-medium">
                      {item.price > 0 ? formatMoney(item.price, item.currency) : 'Exhibition'}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* ---------------- ARTWORK ACCESSION DETAIL ---------------- */
export const ArtworkDetailPage: React.FC<{
  id: string;
  artworks: ArtworkItem[];
  navigate: (next: PageRoute) => void;
}> = ({ id, artworks, navigate }) => {
  const { user, signInWithGoogle } = useAuth();
  const item = artworks.find((a) => a.id === id);
  const [note, setNote] = useState<string | null>(null);
  const [enquiryText, setEnquiryText] = useState('');
  const [sending, setSending] = useState(false);

  if (!item) {
    return (
      <div className="max-w-[960px] mx-auto px-5 py-20 text-center">
        <h1 className="font-atelier text-3xl text-[#19191B] mb-3">Artwork Not Found</h1>
        <button onClick={() => navigate({ page: 'gallery' })} className="text-sm font-semibold text-[#465BEA] underline cursor-pointer">
          Return to Gallery
        </button>
      </div>
    );
  }

  const handleSave = async () => {
    if (!user) {
      await signInWithGoogle();
      return;
    }
    const saveId = `save-art-${user.uid}-${sanitizeId(item.id)}`.slice(0, 120);
    await setDoc(doc(db, 'savedItems', saveId), {
      userId: user.uid,
      targetType: 'artwork',
      targetId: item.id,
      title: clampStr(item.title, 140),
      subtitle: clampStr(item.artistName, 160),
      createdAt: serverTimestamp(),
    });
    setNote('Artwork added to your wishlist.');
  };

  const handleEnquire = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      await signInWithGoogle();
      return;
    }
    setSending(true);
    try {
      await addDoc(collection(db, 'inquiries'), {
        userId: user.uid,
        serviceType: 'Artwork Purchase Enquiry',
        targetId: item.id,
        name: clampStr(user.displayName || 'Collector', 120),
        email: clampStr(user.email || '', 160),
        notes: clampStr(`Artwork: ${item.title}. ${enquiryText}`, 2000),
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setNote('Enquiry sent to Painting Cave studio desk.');
      setEnquiryText('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'inquiries');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14">
      <button
        onClick={() => navigate({ page: 'gallery' })}
        className="text-xs font-semibold text-[#555049] hover:text-[#19191B] inline-flex items-center gap-1.5 mb-8 cursor-pointer"
      >
        <ArrowLeft size={14} />
        Back to Art Gallery
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-7 bg-[#ECE3D3] p-6 border border-[#D8CBB6]">
          <ArtCanvas
            motif={item.artMotif}
            palette={item.palette}
            imageUrl={item.imageUrl}
            alt={item.title}
            aspectClass="aspect-[4/3]"
          />
          <p className="mt-3 text-xs font-serif italic text-[#555049]">
            Fig. — {item.title} · {item.medium}
          </p>
        </div>

        <div className="lg:col-span-5">
          <p className="text-xs text-[#555049] mb-2">
            {item.category} · {item.isSample ? 'Studio Showcase' : item.available ? 'Available for Acquisition' : 'Exhibition Only'}
          </p>
          <h1 className="font-atelier text-3xl sm:text-4xl font-medium text-[#19191B] mb-2">
            {item.title}
          </h1>
          <p className="text-sm text-[#555049] mb-6">by {item.artistName}</p>
          <p className="text-sm text-[#19191B] leading-relaxed mb-8">{item.description}</p>

          <dl className="divide-y divide-[#D8CBB6] border-y border-[#D8CBB6] text-sm mb-8">
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#555049]">Accession Ref</dt>
              <dd className="font-mono text-xs text-[#19191B]">{item.id}</dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#555049]">Medium</dt>
              <dd className="text-right text-[#19191B]">{item.medium}</dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#555049]">Dimensions</dt>
              <dd className="font-mono text-xs text-[#19191B] tabular-nums">{item.dimensions}</dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#555049]">Price</dt>
              <dd className="font-mono text-[#19191B] tabular-nums">
                {item.price > 0 ? formatMoney(item.price, item.currency) : 'Exhibition'}
              </dd>
            </div>
          </dl>

          <div className="flex gap-3 mb-6">
            <button
              onClick={handleSave}
              className="px-5 py-2.5 border border-[#19191B] text-[#19191B] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#ECE3D3]"
            >
              <Bookmark size={14} />
              Save to Wishlist
            </button>
          </div>

          <form onSubmit={handleEnquire} className="space-y-3 border-t border-[#D8CBB6] pt-6">
            <label className="block text-xs font-semibold text-[#19191B]">Enquire About This Work</label>
            <textarea
              required
              rows={3}
              value={enquiryText}
              onChange={(e) => setEnquiryText(e.target.value)}
              placeholder="Ask about framing, shipping, or viewing..."
              className="w-full px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm"
            />
            <button
              type="submit"
              disabled={sending}
              className="px-5 py-2.5 bg-[#19191B] text-[#F6F0E5] text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {sending ? 'Sending...' : user ? 'Send Enquiry' : 'Sign In & Enquire'}
            </button>
          </form>
          {note && <p className="mt-4 text-xs font-medium text-[#465BEA]">{note}</p>}
        </div>
      </div>
    </div>
  );
};
