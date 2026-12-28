import React, { useState } from 'react';
import { addDoc, collection, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import type { ArtMotif, KidsEntryItem, PageRoute, PaletteKey } from '../lib/types';
import { ArtCanvas } from '../components/ArtCanvas';
import { CARICATURE_PACKAGES } from '../data/showcaseCatalog';
import { clampStr, makeDocId } from '../lib/validation';

/* ---------------- KIDS CREATIVE WORLD ---------------- */
export const KidsWorldPage: React.FC<{
  kidsEntries: KidsEntryItem[];
  navigate: (next: PageRoute) => void;
}> = ({ kidsEntries, navigate }) => {
  const { user, signInWithGoogle } = useAuth();
  const [childFirstName, setChildFirstName] = useState('');
  const [ageBand, setAgeBand] = useState<KidsEntryItem['ageBand']>('7-9');
  const [title, setTitle] = useState('');
  const [challengeName, setChallengeName] = useState('Monthly Imagination Challenge');
  const [parentalConsent, setParentalConsent] = useState(false);
  const [artMotif, setArtMotif] = useState<ArtMotif>('kids-constellation');
  const [palette, setPalette] = useState<PaletteKey>('cerulean');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      await signInWithGoogle();
      return;
    }
    if (!parentalConsent) {
      setMsg('Explicit parental or guardian consent is required before submitting.');
      return;
    }
    setSubmitting(true);
    setMsg(null);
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
      setMsg('Submitted safely for moderation! Approved pieces appear in the Kids Gallery.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `kidsEntries/${id}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section className="bg-[#FDF6E3] border-b border-[#E3DACB] py-16">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#165B45] mb-3">
              <ShieldCheck size={16} />
              <span>Child-Safe · Guardian Managed · Moderated Gallery</span>
            </div>
            <h1 className="font-display text-4xl sm:text-6xl font-medium text-[#1C1917] mb-4">
              Little Hands. Big Imagination.
            </h1>
            <p className="text-base text-[#57534E] leading-relaxed max-w-xl mb-7">
              Drawing classes, colourful painting adventures, weekend holiday camps, and friendly
              challenges built for young creators ages 4–15. No child contact info is ever stored or
              displayed publicly.
            </p>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => navigate({ page: 'workshops' })}
                className="px-6 py-3 bg-[#165B45] text-[#FBF9F5] text-sm font-semibold cursor-pointer"
              >
                Explore Kids Workshops
              </button>
              <button
                onClick={() => navigate({ page: 'courses' })}
                className="px-6 py-3 border border-[#165B45] text-[#165B45] text-sm font-semibold cursor-pointer"
              >
                Kids Online Courses
              </button>
            </div>
          </div>
          <div className="lg:col-span-5">
            <ArtCanvas motif="kids-constellation" palette="cerulean" alt="Kids Creative World banner" aspectClass="aspect-[4/3]" showFrame />
          </div>
        </div>
      </section>

      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-16 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-7">
          <h2 className="font-display text-3xl text-[#1C1917] mb-6">Moderated Young Makers Gallery</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {kidsEntries.map((entry) => (
              <div key={entry.id} className="border border-[#E3DACB] bg-[#FBF9F5]">
                <ArtCanvas motif={entry.artMotif} palette={entry.palette} alt={entry.title} aspectClass="aspect-[4/3]" />
                <div className="p-5">
                  <p className="text-xs text-[#165B45] mb-1">
                    Ages {entry.ageBand} · {entry.isSample ? 'Showcase' : 'Guardian Approved'}
                  </p>
                  <h3 className="font-display text-lg text-[#1C1917]">{entry.title}</h3>
                  <p className="text-xs text-[#57534E] mt-1">
                    By {entry.childFirstName} · {entry.challengeName || 'Free Expression'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <form onSubmit={handleSubmit} className="bg-[#F1ECE3] border border-[#D6CEBE] p-7 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1C1917]">
              <Sparkles size={15} className="text-[#C88A16]" />
              <span>Parent / Guardian Submission</span>
            </div>
            <h2 className="font-display text-2xl text-[#1C1917]">Submit to Creative Challenge</h2>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">Child First Name or Alias (no surname)</label>
              <input required maxLength={40} value={childFirstName} onChange={(e) => setChildFirstName(e.target.value)} className="w-full px-3.5 py-2.5 bg-white border border-[#D6CEBE] text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">Age Band</label>
                <select value={ageBand} onChange={(e) => setAgeBand(e.target.value as KidsEntryItem['ageBand'])} className="w-full px-3 py-2.5 bg-white border border-[#D6CEBE] text-sm">
                  <option value="4-6">4–6 yrs</option>
                  <option value="7-9">7–9 yrs</option>
                  <option value="10-12">10–12 yrs</option>
                  <option value="13-15">13–15 yrs</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">Challenge</label>
                <input maxLength={120} value={challengeName} onChange={(e) => setChallengeName(e.target.value)} className="w-full px-3 py-2.5 bg-white border border-[#D6CEBE] text-sm" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">Artwork Title *</label>
              <input required maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3.5 py-2.5 bg-white border border-[#D6CEBE] text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">Style Motif</label>
                <select value={artMotif} onChange={(e) => setArtMotif(e.target.value as ArtMotif)} className="w-full px-3 py-2 bg-white border border-[#D6CEBE] text-xs">
                  <option value="kids-constellation">Starry Sky</option>
                  <option value="cobalt-waves">River Waves</option>
                  <option value="botanical-wash">Garden Leaf</option>
                  <option value="fluid-terracotta">Colour Splash</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1C1917] mb-1">Palette</label>
                <select value={palette} onChange={(e) => setPalette(e.target.value as PaletteKey)} className="w-full px-3 py-2 bg-white border border-[#D6CEBE] text-xs">
                  <option value="cerulean">Sky Blue</option>
                  <option value="cave-gold">Sunshine Gold</option>
                  <option value="forest">Forest Green</option>
                  <option value="vermilion">Coral Orange</option>
                </select>
              </div>
            </div>
            <label className="flex items-start gap-2.5 text-xs text-[#1C1917] leading-relaxed cursor-pointer">
              <input
                type="checkbox"
                checked={parentalConsent}
                onChange={(e) => setParentalConsent(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                I am the parent or legal guardian and give consent to display this artwork title and
                first-name alias after admin moderation.
              </span>
            </label>
            {msg && <p className="text-xs font-medium text-[#165B45]">{msg}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-[#165B45] text-[#FBF9F5] text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : user ? 'Submit for Moderation' : 'Sign In as Parent / Guardian'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

/* ---------------- CARICATURE & LIVE ART SERVICES ---------------- */
export const CaricaturesPage: React.FC = () => {
  const { user, signInWithGoogle } = useAuth();
  const [serviceType, setServiceType] = useState(CARICATURE_PACKAGES[0].title);
  const [name, setName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [location, setLocation] = useState('');
  const [guestCount, setGuestCount] = useState(50);
  const [budgetRange, setBudgetRange] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [doneId, setDoneId] = useState<string | null>(null);

  const handleQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      await signInWithGoogle();
      return;
    }
    setSubmitting(true);
    try {
      const ref = await addDoc(collection(db, 'inquiries'), {
        userId: user.uid,
        serviceType: clampStr(serviceType, 80),
        name: clampStr(name || user.displayName || 'Event Host', 120),
        email: clampStr(email || user.email || '', 160),
        phone: clampStr(phone, 30),
        eventDate: clampStr(eventDate, 40),
        location: clampStr(location, 160),
        guestCount: Math.max(1, Math.min(5000, Number(guestCount) || 1)),
        budgetRange: clampStr(budgetRange, 60),
        notes: clampStr(notes, 2000),
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setDoneId(ref.id);
      setNotes('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'inquiries');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-14">
      <div className="mb-12 pb-8 border-b border-[#E3DACB]">
        <p className="text-xs font-medium tracking-[0.12em] text-[#57534E] mb-2">
          Live Art Marketplace
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#1C1917] mb-3">
          Caricatures &amp; Live Art Experiences
        </h1>
        <p className="text-sm sm:text-base text-[#57534E] max-w-2xl">
          Book live caricature booths for weddings, corporate offsites, trade shows, birthday art
          parties, or commission bespoke portraits and hand-drawn art gifts.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
        {CARICATURE_PACKAGES.map((pkg) => (
          <div key={pkg.id} className="border border-[#E3DACB] bg-[#FBF9F5] p-6 flex flex-col justify-between">
            <div>
              <ArtCanvas motif={pkg.motif} palette={pkg.palette} alt={pkg.title} aspectClass="aspect-[4/3]" className="mb-4" />
              <h2 className="font-display text-xl text-[#1C1917] mb-1.5">{pkg.title}</h2>
              <p className="text-xs text-[#57534E] mb-4">{pkg.subtitle}</p>
              <ul className="space-y-1.5 text-xs text-[#1C1917] mb-4">
                {pkg.includes.map((inc) => (
                  <li key={inc} className="flex items-start gap-1.5">
                    <CheckCircle2 size={13} className="text-[#165B45] mt-0.5 shrink-0" />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </div>
            <button
              onClick={() => setServiceType(pkg.title)}
              className="w-full py-2 border border-[#1C1917] text-xs font-semibold hover:bg-[#1C1917] hover:text-[#FBF9F5] transition-colors cursor-pointer"
            >
              Select Package
            </button>
          </div>
        ))}
      </div>

      <div className="max-w-[780px] mx-auto bg-[#F1ECE3] border border-[#D6CEBE] p-8 sm:p-10">
        <h2 className="font-display text-3xl text-[#1C1917] mb-2">Request a Custom Quote</h2>
        <p className="text-sm text-[#57534E] mb-6">
          Share your event date, venue city, and estimated guest count. Track responses inside your
          Customer Dashboard.
        </p>

        {doneId ? (
          <div className="py-8 text-center space-y-3">
            <CheckCircle2 size={36} className="mx-auto text-[#165B45]" />
            <h3 className="font-display text-2xl text-[#1C1917]">Quote Request Received</h3>
            <p className="text-xs font-mono text-[#57534E]">Ref: {doneId}</p>
          </div>
        ) : (
          <form onSubmit={handleQuote} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">Service Category</label>
              <select value={serviceType} onChange={(e) => setServiceType(e.target.value)} className="w-full px-3.5 py-2.5 bg-white border border-[#D6CEBE] text-sm">
                {CARICATURE_PACKAGES.map((p) => (
                  <option key={p.id} value={p.title}>{p.title}</option>
                ))}
                <option value="Custom Portrait Commission">Custom Portrait Commission</option>
                <option value="Personalised Art Gift">Personalised Art Gift</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">Your Name *</label>
              <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3.5 py-2.5 bg-white border border-[#D6CEBE] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">Email *</label>
              <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3.5 py-2.5 bg-white border border-[#D6CEBE] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">Phone / WhatsApp</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3.5 py-2.5 bg-white border border-[#D6CEBE] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">Event Date</label>
              <input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} className="w-full px-3.5 py-2.5 bg-white border border-[#D6CEBE] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">City / Venue</label>
              <input value={location} onChange={(e) => setLocation(e.target.value)} className="w-full px-3.5 py-2.5 bg-white border border-[#D6CEBE] text-sm" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">Guest Count</label>
              <input type="number" min={1} max={5000} value={guestCount} onChange={(e) => setGuestCount(Number(e.target.value))} className="w-full px-3.5 py-2.5 bg-white border border-[#D6CEBE] text-sm tabular-nums" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">Budget Range (optional)</label>
              <input value={budgetRange} onChange={(e) => setBudgetRange(e.target.value)} placeholder="e.g. $500–$1,200 or ₹15,000–₹35,000" className="w-full px-3.5 py-2.5 bg-white border border-[#D6CEBE] text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#1C1917] mb-1">Event Details &amp; Custom Notes *</label>
              <textarea required rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Tell us about theme, branding, duration, or framing preferences..." className="w-full px-3.5 py-2.5 bg-white border border-[#D6CEBE] text-sm" />
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={submitting}
                className="px-8 py-3 bg-[#C2410C] text-[#FBF9F5] text-sm font-semibold hover:bg-[#9A3412] cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Sending Quote Request...' : user ? 'Submit Quote Request' : 'Sign In with Google to Request'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
