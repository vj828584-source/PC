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
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-14">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 pb-8 border-b border-[#E3DACB]">
        <div>
          <p className="text-xs font-medium tracking-[0.12em] text-[#57534E] mb-2">
            Global Directory
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#1C1917] mb-3">
            Discover Artists
          </h1>
          <p className="text-sm sm:text-base text-[#57534E] max-w-xl">
            Browse verified creators, fine artists, illustrators, educators, and live caricature
            entertainers. Every approved artist receives a unique portfolio link.
          </p>
        </div>
        <button
          onClick={() => navigate({ page: 'artist-register' })}
          className="px-6 py-3 bg-[#1C1917] text-[#FBF9F5] text-sm font-semibold hover:bg-[#3A332E] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          Apply as an Artist
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 justify-between mb-10">
        <div className="relative flex-1 max-w-md">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#57534E]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, medium, or city..."
            className="w-full pl-10 pr-4 py-2.5 bg-[#FBF9F5] border border-[#D6CEBE] text-sm text-[#1C1917]"
          />
        </div>
        <div className="flex items-center gap-1 p-1 bg-[#F1ECE3] border border-[#E3DACB] self-start">
          {(['all', 'online', 'offline'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                mode === m ? 'bg-[#FBF9F5] text-[#1C1917] shadow-sm' : 'text-[#57534E]'
              }`}
            >
              {m === 'all' ? 'All Teaching' : m === 'online' ? 'Online' : 'In-Studio'}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="border border-[#E3DACB] bg-[#F1ECE3]/50 p-12 text-center text-sm text-[#57534E]">
          No artists match your filter yet. Clear the search or invite new artists to register.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map((artist) => (
            <div key={artist.id} className="border border-[#E3DACB] bg-[#FBF9F5] flex flex-col justify-between">
              <div>
                <ArtCanvas
                  motif={artist.artMotif || 'abstract-ochre'}
                  palette={artist.palette || 'cave-gold'}
                  alt={artist.name}
                  aspectClass="aspect-[4/3]"
                />
                <div className="p-6">
                  <div className="flex items-center gap-1.5 text-xs text-[#57534E] mb-2">
                    {artist.verified && <CheckCircle2 size={13} className="text-[#165B45]" />}
                    <span>{artist.isSample ? 'Sample Showcase' : artist.verified ? 'Verified Artist' : 'Member'}</span>
                    <span aria-hidden="true">·</span>
                    <span>{artist.experienceYears} yrs exp.</span>
                  </div>
                  <h2 className="font-display text-2xl font-medium text-[#1C1917] mb-1">
                    {artist.name}
                  </h2>
                  <p className="text-xs text-[#57534E] flex items-center gap-1 mb-3">
                    <MapPin size={13} />
                    <span>{artist.location}</span>
                  </p>
                  <p className="text-sm text-[#57534E] leading-relaxed mb-4 line-clamp-2">
                    {artist.headline || artist.bio}
                  </p>
                  <p className="text-xs text-[#1C1917]">
                    {artist.specializations.join(' · ')}
                  </p>
                </div>
              </div>
              <div className="px-6 pb-6">
                <button
                  onClick={() => navigate({ page: 'artist-detail', slug: artist.slug })}
                  className="w-full py-2.5 bg-[#1C1917] text-[#FBF9F5] text-xs font-semibold hover:bg-[#3A332E] transition-colors cursor-pointer"
                >
                  View Portfolio
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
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
        <h1 className="font-display text-3xl text-[#1C1917] mb-3">Artist Portfolio Not Found</h1>
        <button
          onClick={() => navigate({ page: 'artists' })}
          className="text-sm font-semibold text-[#0E7490] underline cursor-pointer"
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
      <div className="bg-[#F1ECE3] border-b border-[#E3DACB]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
          <button
            onClick={() => navigate({ page: 'artists' })}
            className="text-xs font-semibold text-[#57534E] hover:text-[#1C1917] inline-flex items-center gap-1.5 mb-8 cursor-pointer"
          >
            <ArrowLeft size={14} />
            Back to Discover Artists
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-5">
              <ArtCanvas
                motif={artist.artMotif || 'abstract-ochre'}
                palette={artist.palette || 'cave-gold'}
                alt={artist.name}
                aspectClass="aspect-[4/3]"
                showFrame
              />
            </div>
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E] mb-3">
                {artist.verified && <CheckCircle2 size={14} className="text-[#165B45]" />}
                <span>{artist.isSample ? 'Sample Studio Showcase' : artist.verified ? 'Verified Painting Cave Artist' : 'Member Portfolio'}</span>
                <span aria-hidden="true">·</span>
                <span>{artist.location}</span>
                <span aria-hidden="true">·</span>
                <span>{artist.experienceYears} years experience</span>
              </div>
              <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#1C1917] mb-3">
                {artist.name}
              </h1>
              <p className="text-xs font-mono text-[#57534E] mb-5">
                paintingcave.com/artists/{artist.slug}
              </p>
              <p className="text-base text-[#57534E] leading-relaxed mb-6 max-w-2xl">
                {artist.bio}
              </p>
              <div className="flex flex-wrap items-center gap-6 text-xs text-[#1C1917] mb-7">
                <span>Teaching: {[artist.onlineTeaching ? 'Online' : null, artist.offlineTeaching ? 'In-Studio' : null].filter(Boolean).join(' & ') || 'By Request'}</span>
                {artist.website && (
                  <a href={artist.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[#0E7490] hover:underline">
                    <Globe size={13} />
                    Website
                  </a>
                )}
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => setEnquiryOpen((v) => !v)}
                  className="px-6 py-3 bg-[#1C1917] text-[#FBF9F5] text-xs font-semibold hover:bg-[#3A332E] cursor-pointer"
                >
                  Contact Artist
                </button>
                <button
                  onClick={handleSaveArtist}
                  className="px-5 py-3 border border-[#1C1917] text-[#1C1917] text-xs font-semibold hover:bg-[#1C1917]/5 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Bookmark size={14} />
                  Save Artist
                </button>
              </div>
              {statusMsg && <p className="mt-4 text-xs font-medium text-[#165B45]">{statusMsg}</p>}
            </div>
          </div>
        </div>
      </div>

      {enquiryOpen && (
        <div className="max-w-[720px] mx-auto px-5 py-8">
          <form onSubmit={handleEnquiry} className="bg-[#FBF9F5] border border-[#D6CEBE] p-6 space-y-4">
            <h2 className="font-display text-2xl text-[#1C1917]">Send Enquiry to {artist.name}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="px-3.5 py-2.5 border border-[#D6CEBE] text-sm bg-white"
              />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email"
                className="px-3.5 py-2.5 border border-[#D6CEBE] text-sm bg-white"
              />
            </div>
            <textarea
              required
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Tell the artist about your commission, workshop request, or purchase question..."
              className="w-full px-3.5 py-2.5 border border-[#D6CEBE] text-sm bg-white"
            />
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 bg-[#0E7490] text-[#FBF9F5] text-xs font-semibold hover:bg-[#155E75] cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Sending...' : user ? 'Submit Enquiry' : 'Sign In Required'}
            </button>
          </form>
        </div>
      )}

      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-14">
        <h2 className="font-display text-3xl text-[#1C1917] mb-8">Portfolio Works</h2>
        {artistWorks.length === 0 ? (
          <p className="text-sm text-[#57534E]">No published works uploaded for this artist yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {artistWorks.map((w) => (
              <button
                key={w.id}
                onClick={() => navigate({ page: 'artwork-detail', id: w.id })}
                className="text-left border border-[#E3DACB] bg-[#FBF9F5] cursor-pointer group"
              >
                <ArtCanvas motif={w.artMotif} palette={w.palette} imageUrl={w.imageUrl} alt={w.title} />
                <div className="p-5">
                  <p className="text-xs text-[#57534E] mb-1">{w.category} · {w.dimensions}</p>
                  <h3 className="font-display text-lg text-[#1C1917] group-hover:text-[#0E7490]">{w.title}</h3>
                  <p className="text-xs font-mono mt-1.5 tabular-nums text-[#1C1917]">
                    {w.price > 0 ? formatMoney(w.price, w.currency) : 'Exhibition'}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}

        {artistWorkshops.length > 0 && (
          <div className="mt-16 pt-12 border-t border-[#E3DACB]">
            <h2 className="font-display text-3xl text-[#1C1917] mb-8">Upcoming Workshops</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {artistWorkshops.map((ws) => (
                <div key={ws.id} className="p-6 border border-[#E3DACB] bg-[#F1ECE3]/50 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#57534E] mb-1">{ws.dateStr} · {ws.format}</p>
                    <h3 className="font-display text-xl text-[#1C1917]">{ws.title}</h3>
                  </div>
                  <button
                    onClick={() => navigate({ page: 'workshop-detail', id: ws.id })}
                    className="px-4 py-2 bg-[#1C1917] text-[#FBF9F5] text-xs font-semibold cursor-pointer shrink-0"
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
        <CheckCircle2 size={40} className="mx-auto text-[#165B45] mb-4" />
        <h1 className="font-display text-4xl text-[#1C1917] mb-3">Application Received</h1>
        <p className="text-sm text-[#57534E] leading-relaxed mb-4">
          Your portfolio draft is saved securely and awaiting admin verification. Once approved, it
          will appear publicly at <span className="font-mono text-[#1C1917]">paintingcave.com/artists/{successSlug}</span>.
        </p>
        <div className="flex justify-center gap-3 mt-8">
          <button
            onClick={() => navigate({ page: 'artist-dashboard' })}
            className="px-6 py-3 bg-[#1C1917] text-[#FBF9F5] text-sm font-semibold cursor-pointer"
          >
            Open Artist Studio
          </button>
          <button
            onClick={() => navigate({ page: 'home' })}
            className="px-6 py-3 border border-[#D6CEBE] text-[#1C1917] text-sm font-semibold cursor-pointer"
          >
            Return Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[920px] mx-auto px-5 sm:px-8 py-14">
      <div className="mb-10 pb-8 border-b border-[#E3DACB]">
        <p className="text-xs font-medium tracking-[0.12em] text-[#57534E] mb-2">
          Join the Marketplace
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#1C1917] mb-3">
          Artist Registration
        </h1>
        <p className="text-sm text-[#57534E] max-w-2xl leading-relaxed">
          Your private contact details (email and mobile number) are stored in a restricted
          verification record and never exposed publicly on your portfolio URL. Admin approval
          grants the verified artist badge.
        </p>
      </div>

      {!user ? (
        <div className="border border-[#E3DACB] bg-[#F1ECE3] p-10 text-center">
          <h2 className="font-display text-2xl text-[#1C1917] mb-3">Sign in with Google to Apply</h2>
          <p className="text-sm text-[#57534E] mb-6">
            Authenticate your Painting Cave account so we can securely link your portfolio, artworks,
            and workshop bookings.
          </p>
          <button
            onClick={signInWithGoogle}
            className="px-6 py-3 bg-[#1C1917] text-[#FBF9F5] text-sm font-semibold cursor-pointer"
          >
            Continue with Google
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">Full Name *</label>
              <input required minLength={2} maxLength={100} value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3.5 py-2.5 bg-white border border-[#D6CEBE] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">Location (City, Country) *</label>
              <input required maxLength={120} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Mumbai, India" className="w-full px-3.5 py-2.5 bg-white border border-[#D6CEBE] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">Email (Private Verification) *</label>
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2.5 bg-white border border-[#D6CEBE] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">Mobile Number (Private) *</label>
              <input required minLength={5} maxLength={30} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 / +1 ..." className="w-full px-3.5 py-2.5 bg-white border border-[#D6CEBE] text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">Portfolio Headline</label>
              <input maxLength={160} value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="e.g. Contemporary watercolourist & weekend workshop host" className="w-full px-3.5 py-2.5 bg-white border border-[#D6CEBE] text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">Artist Biography (min 10 chars) *</label>
              <textarea required minLength={10} maxLength={2000} rows={4} value={bio} onChange={(e) => setBio(e.target.value)} className="w-full px-3.5 py-2.5 bg-white border border-[#D6CEBE] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">Years of Experience *</label>
              <input required type="number" min={0} max={80} value={experienceYears} onChange={(e) => setExperienceYears(Number(e.target.value))} className="w-full px-3.5 py-2.5 bg-white border border-[#D6CEBE] text-sm tabular-nums" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">Specialisations (comma separated)</label>
              <input value={specializations} onChange={(e) => setSpecializations(e.target.value)} className="w-full px-3.5 py-2.5 bg-white border border-[#D6CEBE] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">Skills (comma separated)</label>
              <input value={skills} onChange={(e) => setSkills(e.target.value)} className="w-full px-3.5 py-2.5 bg-white border border-[#D6CEBE] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">Workshops You Can Conduct</label>
              <input value={workshopsOffered} onChange={(e) => setWorkshopsOffered(e.target.value)} placeholder="e.g. Resin Geode, Kids Canvas" className="w-full px-3.5 py-2.5 bg-white border border-[#D6CEBE] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">Website URL (optional)</label>
              <input type="url" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://..." className="w-full px-3.5 py-2.5 bg-white border border-[#D6CEBE] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">Instagram / Social Handle</label>
              <input value={instagram} onChange={(e) => setInstagram(e.target.value)} placeholder="@yourstudio" className="w-full px-3.5 py-2.5 bg-white border border-[#D6CEBE] text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">Introduction Video URL (optional)</label>
              <input type="url" value={introVideoUrl} onChange={(e) => setIntroVideoUrl(e.target.value)} placeholder="https://youtube.com/..." className="w-full px-3.5 py-2.5 bg-white border border-[#D6CEBE] text-sm" />
            </div>
            <div className="sm:col-span-2 flex flex-wrap gap-6 text-sm text-[#1C1917]">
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

          <div className="border-t border-[#E3DACB] pt-6 grid grid-cols-1 sm:grid-cols-3 gap-6 items-center">
            <div className="sm:col-span-2 grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">Portfolio Cover Style</label>
                <select value={artMotif} onChange={(e) => setArtMotif(e.target.value as ArtMotif)} className="w-full px-3 py-2.5 bg-white border border-[#D6CEBE] text-sm">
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
                <label className="block text-xs font-semibold text-[#1C1917] mb-1.5">Color Palette</label>
                <select value={palette} onChange={(e) => setPalette(e.target.value as PaletteKey)} className="w-full px-3 py-2.5 bg-white border border-[#D6CEBE] text-sm">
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

          {error && <p className="text-xs font-medium text-[#C2410C]">{error}</p>}
          <button
            type="submit"
            disabled={submitting}
            className="px-8 py-3.5 bg-[#1C1917] text-[#FBF9F5] text-sm font-semibold hover:bg-[#3A332E] cursor-pointer disabled:opacity-60"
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
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-14">
      <div className="mb-10 pb-8 border-b border-[#E3DACB] flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <p className="text-xs font-medium tracking-[0.12em] text-[#57534E] mb-2">
            Twelve Curated Mediums
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#1C1917] mb-3">
            Art Gallery
          </h1>
          <p className="text-sm sm:text-base text-[#57534E] max-w-xl">
            Explore canvas paintings, charcoal studies, watercolours, resin art, sculptures, digital
            illustrations, caricatures, and guardian-approved kids artwork.
          </p>
        </div>
        <div className="relative w-full md:w-72">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#57534E]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search artwork or medium..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#D6CEBE] text-sm"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-10 border-b border-[#E3DACB]">
        {GALLERY_CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              category === cat ? 'bg-[#1C1917] text-[#FBF9F5]' : 'text-[#57534E] hover:bg-[#F1ECE3]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="border border-[#E3DACB] bg-[#F1ECE3]/50 p-12 text-center text-sm text-[#57534E]">
          No artworks found in this category yet.
        </div>
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-4 gap-6 space-y-6">
          {filtered.map((item, idx) => (
            <button
              key={item.id}
              onClick={() => navigate({ page: 'artwork-detail', id: item.id })}
              className="break-inside-avoid block w-full text-left border border-[#E3DACB] bg-[#FBF9F5] group cursor-pointer"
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
                <h2 className="font-display text-base font-medium text-[#1C1917] group-hover:text-[#0E7490]">
                  {item.title}
                </h2>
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
      )}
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
        <h1 className="font-display text-3xl text-[#1C1917] mb-3">Artwork Not Found</h1>
        <button onClick={() => navigate({ page: 'gallery' })} className="text-sm font-semibold text-[#0E7490] underline cursor-pointer">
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
        className="text-xs font-semibold text-[#57534E] hover:text-[#1C1917] inline-flex items-center gap-1.5 mb-8 cursor-pointer"
      >
        <ArrowLeft size={14} />
        Back to Art Gallery
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-7 bg-[#F1ECE3] p-6 border border-[#E3DACB]">
          <ArtCanvas
            motif={item.artMotif}
            palette={item.palette}
            imageUrl={item.imageUrl}
            alt={item.title}
            aspectClass="aspect-[4/3]"
          />
          <p className="mt-3 text-xs font-serif italic text-[#57534E]">
            Fig. — {item.title} · {item.medium}
          </p>
        </div>

        <div className="lg:col-span-5">
          <p className="text-xs text-[#57534E] mb-2">
            {item.category} · {item.isSample ? 'Studio Showcase' : item.available ? 'Available for Acquisition' : 'Exhibition Only'}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#1C1917] mb-2">
            {item.title}
          </h1>
          <p className="text-sm text-[#57534E] mb-6">by {item.artistName}</p>
          <p className="text-sm text-[#1C1917] leading-relaxed mb-8">{item.description}</p>

          <dl className="divide-y divide-[#E3DACB] border-y border-[#E3DACB] text-sm mb-8">
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#57534E]">Accession Ref</dt>
              <dd className="font-mono text-xs text-[#1C1917]">{item.id}</dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#57534E]">Medium</dt>
              <dd className="text-right text-[#1C1917]">{item.medium}</dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#57534E]">Dimensions</dt>
              <dd className="font-mono text-xs text-[#1C1917] tabular-nums">{item.dimensions}</dd>
            </div>
            <div className="py-3 flex justify-between gap-4">
              <dt className="text-[#57534E]">Price</dt>
              <dd className="font-mono text-[#1C1917] tabular-nums">
                {item.price > 0 ? formatMoney(item.price, item.currency) : 'Exhibition'}
              </dd>
            </div>
          </dl>

          <div className="flex gap-3 mb-6">
            <button
              onClick={handleSave}
              className="px-5 py-2.5 border border-[#1C1917] text-[#1C1917] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#F1ECE3]"
            >
              <Bookmark size={14} />
              Save to Wishlist
            </button>
          </div>

          <form onSubmit={handleEnquire} className="space-y-3 border-t border-[#E3DACB] pt-6">
            <label className="block text-xs font-semibold text-[#1C1917]">Enquire About This Work</label>
            <textarea
              required
              rows={3}
              value={enquiryText}
              onChange={(e) => setEnquiryText(e.target.value)}
              placeholder="Ask about framing, shipping, or viewing..."
              className="w-full px-3.5 py-2.5 bg-white border border-[#D6CEBE] text-sm"
            />
            <button
              type="submit"
              disabled={sending}
              className="px-5 py-2.5 bg-[#1C1917] text-[#FBF9F5] text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {sending ? 'Sending...' : user ? 'Send Enquiry' : 'Sign In & Enquire'}
            </button>
          </form>
          {note && <p className="mt-4 text-xs font-medium text-[#165B45]">{note}</p>}
        </div>
      </div>
    </div>
  );
};
