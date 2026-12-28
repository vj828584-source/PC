import React, { useEffect, useState } from 'react';
import { addDoc, collection, getDocs, limit, query, serverTimestamp, where } from 'firebase/firestore';
import { CheckCircle2, Star } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import type { ArtworkItem, PageRoute, ReviewItem } from '../lib/types';
import { ArtCanvas } from '../components/ArtCanvas';
import { FAQ_ITEMS } from '../data/showcaseCatalog';
import { CAVE_IMAGES } from '../data/imageLibrary';
import { clampStr } from '../lib/validation';

/* ---------------- COMMUNITY ---------------- */
export const CommunityPage: React.FC<{
  artworks: ArtworkItem[];
  navigate: (next: PageRoute) => void;
}> = ({ artworks, navigate }) => {
  const { user, signInWithGoogle } = useAuth();
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const snap = await getDocs(
          query(collection(db, 'reviews'), where('status', '==', 'published'), limit(20))
        );
        setReviews(snap.docs.map((d) => ({ ...(d.data() as Omit<ReviewItem, 'id'>), id: d.id })));
      } catch (e) {
        console.warn('Reviews fetch:', e);
      }
    };
    load();
  }, []);

  const handleReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      await signInWithGoogle();
      return;
    }
    try {
      const ref = await addDoc(collection(db, 'reviews'), {
        userId: user.uid,
        userName: clampStr(user.displayName || 'Community Member', 100),
        targetType: 'workshop',
        targetId: 'painting-cave-community',
        rating,
        comment: clampStr(comment, 1000),
        status: 'published',
        createdAt: serverTimestamp(),
      });
      setReviews((prev) => [
        {
          id: ref.id,
          userId: user.uid,
          userName: user.displayName || 'Community Member',
          targetType: 'workshop',
          targetId: 'painting-cave-community',
          rating,
          comment,
          status: 'published',
        },
        ...prev,
      ]);
      setComment('');
      setSavedMsg('Thank you for sharing your authentic voice!');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'reviews');
    }
  };

  return (
    <div className="bg-[#F6F0E5] text-[#19191B]">
      <section className="relative bg-[#19191B] text-[#F6F0E5] overflow-hidden">
        <img
          src={CAVE_IMAGES.atelierExhibition}
          alt="Museum-style exhibition wall displaying framed artworks"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#19191B] via-[#19191B]/75 to-[#19191B]/45" />
        <div className="relative max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 py-16 lg:py-24">
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#C77A45] mb-3">
            Shared Studio Life
          </p>
          <h1 className="font-atelier text-4xl sm:text-6xl font-normal text-[#F6F0E5] mb-3">
            The Cave Community
          </h1>
          <p className="text-sm sm:text-base text-[#D8CBB6] max-w-2xl leading-relaxed">
            Student highlights, verified member reflections, and creative challenges — built
            exclusively from real signed-in Painting Cave members.
          </p>
        </div>
      </section>
      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 py-14 space-y-16">

      <section>
        <div className="flex items-end justify-between mb-6">
          <h2 className="font-atelier text-3xl text-[#19191B]">Featured Wall Highlights</h2>
          <button onClick={() => navigate({ page: 'gallery' })} className="text-xs font-semibold text-[#465BEA] underline cursor-pointer">
            View Full Gallery
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {artworks.slice(0, 4).map((a) => (
            <button key={a.id} onClick={() => navigate({ page: 'artwork-detail', id: a.id })} className="text-left border border-[#D8CBB6] bg-[#F6F0E5] cursor-pointer">
              <ArtCanvas motif={a.artMotif} palette={a.palette} imageUrl={a.imageUrl} alt={a.title} aspectClass="aspect-square" />
              <div className="p-4">
                <h3 className="font-atelier text-base text-[#19191B]">{a.title}</h3>
                <p className="text-xs text-[#555049] mt-0.5">{a.artistName}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 border-t border-[#D8CBB6] pt-12">
        <div className="lg:col-span-7 space-y-6">
          <h2 className="font-atelier text-3xl text-[#19191B]">Verified Member Reflections</h2>
          {reviews.length === 0 ? (
            <div className="p-8 border border-[#D8CBB6] bg-[#ECE3D3]/50 text-sm text-[#555049]">
              No community reviews posted yet. Be the first signed-in member to share your story!
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div key={rev.id} className="p-6 border border-[#D8CBB6] bg-[#F6F0E5]">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-sm text-[#19191B]">{rev.userName}</span>
                    <span className="flex items-center gap-0.5 text-[#C77A45]">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} size={13} fill="currentColor" />
                      ))}
                    </span>
                  </div>
                  <p className="text-sm text-[#555049] leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <form onSubmit={handleReview} className="bg-[#ECE3D3] border border-[#D8CBB6] p-7 space-y-4">
            <h3 className="font-atelier text-2xl text-[#19191B]">Share Your Experience</h3>
            <div>
              <label className="block text-xs font-semibold text-[#19191B] mb-1">Rating</label>
              <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="w-full px-3 py-2 bg-white border border-[#D8CBB6] text-sm">
                <option value={5}>5 — Extraordinary</option>
                <option value={4}>4 — Very Good</option>
                <option value={3}>3 — Good</option>
                <option value={2}>2 — Fair</option>
                <option value={1}>1 — Needs Care</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#19191B] mb-1">Your Reflection *</label>
              <textarea required minLength={3} maxLength={1000} rows={4} value={comment} onChange={(e) => setComment(e.target.value)} className="w-full px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm" />
            </div>
            {savedMsg && <p className="text-xs font-medium text-[#465BEA]">{savedMsg}</p>}
            <button type="submit" className="w-full py-3 bg-[#19191B] text-[#F6F0E5] text-xs font-semibold cursor-pointer">
              {user ? 'Post Verified Review' : 'Sign In with Google to Post'}
            </button>
          </form>
        </div>
      </section>
      </div>
    </div>
  );
};

/* ---------------- ABOUT ---------------- */
export const AboutPage: React.FC<{ navigate: (next: PageRoute) => void }> = ({ navigate }) => (
  <div className="max-w-[960px] mx-auto px-5 sm:px-8 py-16 space-y-12">
    <div>
      <p className="text-xs font-medium tracking-[0.12em] text-[#555049] mb-2">Our Manifesto</p>
      <h1 className="font-atelier text-4xl sm:text-5xl font-medium text-[#19191B] mb-6">
        Enter the Cave. Discover Your Creativity.
      </h1>
      <p className="text-base text-[#555049] leading-relaxed">
        Painting Cave brings together the warmth of an intimate neighborhood art studio and the
        reach of an international gallery marketplace. From earliest cave paintings to contemporary
        mixed media, human imagination has always sought a shelter where curiosity feels welcome.
      </p>
    </div>
    <div className="overflow-hidden border border-[#D8CBB6] bg-[#ECE3D3] p-3">
      <img
        src={CAVE_IMAGES.caveHero}
        alt="Architectural underground cave-inspired contemporary art museum hall"
        className="w-full aspect-[16/9] object-cover"
      />
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-[#D8CBB6] pt-10 text-sm">
      <div>
        <h2 className="font-atelier text-xl text-[#19191B] mb-2">For Artists</h2>
        <p className="text-[#555049] leading-relaxed">Unique public portfolios, admin verification, workshop creation, and artwork curation with zero hidden clutter.</p>
      </div>
      <div>
        <h2 className="font-atelier text-xl text-[#19191B] mb-2">For Learners</h2>
        <p className="text-[#555049] leading-relaxed">Live studio and online workshops, structured course paths, progress tracking, and completion certificates.</p>
      </div>
      <div>
        <h2 className="font-atelier text-xl text-[#19191B] mb-2">For Families</h2>
        <p className="text-[#555049] leading-relaxed">A parent-managed Kids Creative World built around explicit guardian consent and moderated artwork displays.</p>
      </div>
    </div>
    <div className="flex flex-wrap gap-3">
      <button onClick={() => navigate({ page: 'artist-register' })} className="px-6 py-3 bg-[#19191B] text-[#F6F0E5] text-sm font-semibold cursor-pointer">
        Join as an Artist
      </button>
      <button onClick={() => navigate({ page: 'workshops' })} className="px-6 py-3 border border-[#D8CBB6] text-sm font-semibold cursor-pointer">
        Explore Workshops
      </button>
    </div>
  </div>
);

/* ---------------- CONTACT ---------------- */
export const ContactPage: React.FC = () => {
  const { user, signInWithGoogle } = useAuth();
  const [name, setName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      await signInWithGoogle();
      return;
    }
    try {
      await addDoc(collection(db, 'messages'), {
        userId: user.uid,
        name: clampStr(name || user.displayName || 'Visitor', 120),
        email: clampStr(email || user.email || '', 160),
        subject: clampStr(subject, 160),
        message: clampStr(message, 2000),
        type: 'contact',
        status: 'new',
        createdAt: serverTimestamp(),
      });
      setDone(true);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'messages');
    }
  };

  return (
    <div className="max-w-[780px] mx-auto px-5 sm:px-8 py-16">
      <h1 className="font-atelier text-4xl sm:text-5xl font-medium text-[#19191B] mb-3">Contact Us</h1>
      <p className="text-sm text-[#555049] mb-10">
        Questions about workshops, artist onboarding, corporate events, or kids classes? Reach the
        Painting Cave studio desk directly.
      </p>
      {done ? (
        <div className="p-10 border border-[#D8CBB6] bg-[#ECE3D3] text-center space-y-3">
          <CheckCircle2 size={36} className="mx-auto text-[#465BEA]" />
          <h2 className="font-atelier text-2xl text-[#19191B]">Message Sent</h2>
          <p className="text-sm text-[#555049]">Our studio team will review your note from the admin inbox.</p>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4 border border-[#D8CBB6] bg-[#F6F0E5] p-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm" />
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Your email" className="px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm" />
          </div>
          <input required value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject" className="w-full px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm" />
          <textarea required rows={5} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="How can we help?" className="w-full px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm" />
          <button type="submit" className="px-6 py-3 bg-[#19191B] text-[#F6F0E5] text-sm font-semibold cursor-pointer">
            {user ? 'Send Message' : 'Sign In with Google to Message'}
          </button>
        </form>
      )}
    </div>
  );
};

/* ---------------- FAQS ---------------- */
export const FaqsPage: React.FC = () => (
  <div className="max-w-[820px] mx-auto px-5 sm:px-8 py-16">
    <h1 className="font-atelier text-4xl sm:text-5xl font-medium text-[#19191B] mb-10">
      Frequently Asked Questions
    </h1>
    <div className="divide-y divide-[#D8CBB6] border-y border-[#D8CBB6]">
      {FAQ_ITEMS.map((item) => (
        <div key={item.q} className="py-6">
          <h2 className="font-atelier text-xl text-[#19191B] mb-2">{item.q}</h2>
          <p className="text-sm text-[#555049] leading-relaxed">{item.a}</p>
        </div>
      ))}
    </div>
  </div>
);

/* ---------------- POLICIES ---------------- */
export const PolicyPage: React.FC<{ kind: 'privacy' | 'terms' | 'refunds' }> = ({ kind }) => {
  const title =
    kind === 'privacy'
      ? 'Privacy Policy'
      : kind === 'terms'
      ? 'Terms & Conditions'
      : 'Cancellation & Refund Policy';

  return (
    <div className="max-w-[820px] mx-auto px-5 sm:px-8 py-16 space-y-6">
      <h1 className="font-atelier text-4xl font-medium text-[#19191B]">{title}</h1>
      <div className="space-y-4 text-sm text-[#555049] leading-relaxed">
        {kind === 'privacy' && (
          <>
            <p>Painting Cave isolates all personally identifiable contact records (email, phone, booking details, and artist verification applications) in owner- and admin-only collections.</p>
            <p>Children’s artwork in Kids Creative World requires explicit parental or guardian consent, displays only a first-name alias and age band, and undergoes moderation before public publication.</p>
          </>
        )}
        {kind === 'terms' && (
          <>
            <p>Artists retain copyright over works uploaded to their portfolios. Submitting an artist application does not guarantee verification until reviewed by the Painting Cave admin team.</p>
            <p>All workshop bookings, course enrollments, and caricature quotes must represent genuine requests submitted by verified account holders.</p>
          </>
        )}
        {kind === 'refunds' && (
          <>
            <p>Standard studio and online workshops offer full refunds up to 48 hours before start time unless otherwise stated on the workshop listing (e.g., epoxy resin kits require 72 hours notice).</p>
            <p>Members can submit cancellation or refund requests directly inside their Customer Dashboard under Workshop Bookings. Refunds are processed once payment gateway keys are configured.</p>
          </>
        )}
      </div>
    </div>
  );
};

/* ---------------- AUTH PAGE ---------------- */
export const AuthPage: React.FC<{ navigate: (next: PageRoute) => void }> = ({ navigate }) => {
  const { user, authError, signInWithGoogle, logout } = useAuth();

  return (
    <div className="max-w-[520px] mx-auto px-5 py-20">
      <div className="border border-[#D8CBB6] bg-[#ECE3D3] p-10 text-center space-y-6">
        <img
          src="/assets/aistudio/image_cf31c184.png"
          alt="Painting Cave"
          className="w-20 h-20 mx-auto object-contain mix-blend-multiply"
        />
        <h1 className="font-atelier text-3xl text-[#19191B]">
          {user ? 'You are signed in' : 'Enter Painting Cave'}
        </h1>
        <p className="text-sm text-[#555049] leading-relaxed">
          {user
            ? `Signed in as ${user.email}. Visit your dashboard to manage bookings, courses, or your artist portfolio.`
            : 'Sign in securely with your Google account to book workshops, track online art courses, submit kids artwork as a parent, or apply as a verified artist.'}
        </p>
        {authError && <p className="text-xs text-[#FF6655]">{authError}</p>}
        {user ? (
          <div className="flex flex-col gap-3">
            <button
              onClick={() => navigate({ page: 'dashboard' })}
              className="w-full py-3 bg-[#19191B] text-[#F6F0E5] text-sm font-semibold cursor-pointer"
            >
              Open My Account
            </button>
            <button
              onClick={logout}
              className="w-full py-2.5 border border-[#D8CBB6] text-xs font-semibold text-[#555049] cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <button
            onClick={signInWithGoogle}
            className="w-full py-3.5 bg-[#19191B] text-[#F6F0E5] text-sm font-semibold hover:bg-[#2D2622] cursor-pointer"
          >
            Continue with Google
          </button>
        )}
      </div>
    </div>
  );
};
