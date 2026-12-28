import React, { useMemo, useState } from 'react';
import {
  doc,
  getDoc,
  runTransaction,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { ArrowLeft, Calendar, CheckCircle2, Clock, MapPin, Search, Users } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import type { PageRoute, WorkshopItem } from '../lib/types';
import { ArtCanvas } from '../components/ArtCanvas';
import { WORKSHOP_CATEGORIES } from '../data/showcaseCatalog';
import { CAVE_IMAGES } from '../data/imageLibrary';
import { CaveDivider, CaveStarMark } from '../components/CaveGraphics';
import { clampStr, formatMoney, makeDocId, sanitizeId } from '../lib/validation';

export const WorkshopsPage: React.FC<{
  workshops: WorkshopItem[];
  navigate: (next: PageRoute) => void;
}> = ({ workshops, navigate }) => {
  const [category, setCategory] = useState('All');
  const [format, setFormat] = useState<'all' | 'online' | 'offline' | 'hybrid'>('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return workshops.filter((ws) => {
      if (category !== 'All' && ws.category !== category) return false;
      if (format !== 'all' && ws.format !== format) return false;
      if (!q) return true;
      return (
        ws.title.toLowerCase().includes(q) ||
        ws.venue.toLowerCase().includes(q) ||
        ws.instructorName.toLowerCase().includes(q)
      );
    });
  }, [workshops, category, format, search]);

  return (
    <div className="bg-[#F6F0E5] text-[#19191B]">
      <section className="relative bg-[#D5F16A] text-[#19191B] overflow-hidden">
        <img
          src={CAVE_IMAGES.workshopSplatter}
          alt="Overhead vibrant art workshop table bursting with pigments, brushes, and painted canvases"
          className="absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-multiply"
        />
        <div className="relative max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 pt-16 pb-20 lg:pt-24 lg:pb-28 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-[#19191B] mb-4">
              <CaveStarMark color="#FF6655" size={14} />
              <span>Room 03 · Workshop Marketplace</span>
            </div>
            <h1 className="font-cave text-[clamp(2.8rem,6vw,5.2rem)] font-extrabold leading-[0.94] tracking-[-0.03em] text-[#19191B] mb-4 uppercase">
              The Workshop
              <br />
              <span className="font-atelier italic font-normal normal-case text-[#465BEA]">Cave</span>
            </h1>
            <p className="text-sm sm:text-base text-[#19191B]/85 max-w-xl leading-relaxed">
              Hands-on weekend sessions, resin labs, portrait studies, couple painting, kids
              workshops, and corporate team experiences. Sample INR (₹) fees are editable
              placeholders until finalized by the studio.
            </p>
          </div>
          <div className="relative w-full md:w-72">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#19191B]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search workshops or city..."
              className="w-full pl-10 pr-4 py-2.5 bg-[#FAF6EE] border-2 border-[#19191B] text-[#19191B] placeholder:text-[#555049] text-sm"
            />
          </div>
        </div>
        <CaveDivider variant="paint-drip" bottomColor="#F6F0E5" className="-mb-px" />
      </section>

      <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 py-14">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {WORKSHOP_CATEGORIES.slice(0, 8).map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.06em] whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  category === cat ? 'bg-[#19191B] text-[#D5F16A]' : 'text-[#555049] hover:bg-[#ECE3D3]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1 p-1 bg-[#ECE3D3] border-2 border-[#19191B] self-start shrink-0">
            {(['all', 'online', 'offline', 'hybrid'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFormat(f)}
                className={`px-3 py-1.5 text-xs font-semibold capitalize cursor-pointer ${
                  format === f ? 'bg-[#19191B] text-[#D5F16A]' : 'text-[#555049]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="border-2 border-[#19191B] bg-[#ECE3D3]/60 p-12 text-center text-sm text-[#555049]">
            No workshops match your filters right now.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map((ws) => {
              const seatsLeft = Math.max(0, ws.capacity - ws.bookedSeats);
              return (
                <div key={ws.id} className="border-2 border-[#19191B] bg-[#FAF6EE] flex flex-col justify-between group hover:-translate-y-1 transition-transform duration-300">
                  <div>
                    <ArtCanvas
                      motif={ws.artMotif || 'abstract-ochre'}
                      palette={ws.palette || 'cave-gold'}
                      imageUrl={ws.imageUrl}
                      alt={ws.title}
                      aspectClass="aspect-[4/3]"
                    />
                    <div className="p-6">
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#465BEA] mb-2">
                        {ws.category} · {ws.format} · {ws.isSample ? 'Sample Placeholder' : 'Live Listing'}
                      </p>
                      <h2 className="font-cave text-2xl font-bold text-[#19191B] mb-2">
                        {ws.title}
                      </h2>
                      <p className="text-xs text-[#555049] mb-4">
                        Led by {ws.instructorName} · {ws.skillLevel}
                      </p>
                      <div className="space-y-1.5 text-xs text-[#555049] pt-3 border-t border-[#19191B]/15">
                        <div className="flex items-center gap-2">
                          <Calendar size={13} />
                          <span className="tabular-nums">{ws.dateStr} · {ws.startTime}–{ws.endTime}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin size={13} />
                          <span className="truncate">{ws.venue}</span>
                        </div>
                        <div className="flex items-center justify-between pt-2">
                          <span className="font-mono text-base font-semibold text-[#19191B] tabular-nums">
                            {formatMoney(ws.price, ws.currency)}
                          </span>
                          <span className={`font-semibold tabular-nums ${seatsLeft > 0 ? 'text-[#465BEA]' : 'text-[#FF6655]'}`}>
                            {seatsLeft > 0 ? `${seatsLeft} of ${ws.capacity} seats left` : 'Waitlist Only'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="px-6 pb-6">
                    <button
                      onClick={() => navigate({ page: 'workshop-detail', id: ws.id })}
                      className="w-full py-3 bg-[#19191B] text-[#D5F16A] text-xs font-bold uppercase tracking-[0.12em] hover:bg-[#FF6655] hover:text-[#F6F0E5] transition-colors cursor-pointer"
                    >
                      {seatsLeft > 0 ? 'View Details & Book' : 'Join Waitlist'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export const WorkshopDetailPage: React.FC<{
  id: string;
  workshops: WorkshopItem[];
  navigate: (next: PageRoute) => void;
  onRefresh: () => Promise<void>;
}> = ({ id, workshops, navigate, onRefresh }) => {
  const { user, signInWithGoogle } = useAuth();
  const ws = workshops.find((w) => w.id === id);

  const [participants, setParticipants] = useState(1);
  const [pName, setPName] = useState(user?.displayName || '');
  const [pEmail, setPEmail] = useState(user?.email || '');
  const [pPhone, setPPhone] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);
  const [waitlistJoined, setWaitlistJoined] = useState(false);

  if (!ws) {
    return (
      <div className="max-w-[960px] mx-auto px-5 py-20 text-center">
        <h1 className="font-atelier text-3xl text-[#19191B] mb-3">Workshop Not Found</h1>
        <button onClick={() => navigate({ page: 'workshops' })} className="text-sm font-semibold text-[#465BEA] underline cursor-pointer">
          Back to Workshops
        </button>
      </div>
    );
  }

  const seatsLeft = Math.max(0, ws.capacity - ws.bookedSeats);
  const baseTotal = ws.price * participants;
  const finalTotal = Math.max(0, Math.round(baseTotal * (1 - discountPercent / 100)));

  const handleApplyCoupon = async () => {
    setCouponMsg(null);
    if (!user) {
      setCouponMsg('Sign in first to validate a coupon code.');
      return;
    }
    const clean = sanitizeId(couponCode).toUpperCase();
    if (!clean) return;
    try {
      const snap = await getDoc(doc(db, 'coupons', clean));
      if (snap.exists() && snap.data().active) {
        const pct = Number(snap.data().percentOff) || 0;
        setDiscountPercent(pct);
        setCouponMsg(`${pct}% discount applied (${clean}).`);
      } else {
        setDiscountPercent(0);
        setCouponMsg('Coupon code not found or inactive.');
      }
    } catch {
      setDiscountPercent(0);
      setCouponMsg('Could not verify coupon code.');
    }
  };

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      await signInWithGoogle();
      return;
    }
    setSubmitting(true);
    setError(null);

    try {
      const bookingId = makeDocId('bk');

      if (ws.isSample) {
        // Sample showcase item hasn't been seeded to Firestore yet — save honest reservation enquiry
        const msgId = makeDocId('res');
        await setDoc(doc(db, 'inquiries', msgId), {
          userId: user.uid,
          serviceType: 'Sample Workshop Reservation Request',
          targetId: ws.id,
          name: clampStr(pName || user.displayName || 'Guest', 120),
          email: clampStr(pEmail || user.email || '', 160),
          phone: clampStr(pPhone, 30),
          eventDate: ws.dateStr,
          guestCount: participants,
          notes: clampStr(`Requested ${participants} seat(s) for "${ws.title}" (Sample Preview).`, 2000),
          status: 'new',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setConfirmedRef(msgId);
        return;
      }

      // Atomic Firestore Transaction prevents double-booking beyond capacity
      const wsRef = doc(db, 'workshops', ws.id);
      const bkRef = doc(db, 'bookings', bookingId);

      await runTransaction(db, async (tx) => {
        const wsSnap = await tx.get(wsRef);
        if (!wsSnap.exists()) throw new Error('This workshop is no longer available.');
        const data = wsSnap.data() as WorkshopItem;
        if (data.status !== 'published') throw new Error('Workshop bookings are currently closed.');
        if (data.bookedSeats + participants > data.capacity) {
          throw new Error(`Only ${Math.max(0, data.capacity - data.bookedSeats)} seat(s) remain.`);
        }

        tx.update(wsRef, {
          bookedSeats: data.bookedSeats + participants,
          updatedAt: serverTimestamp(),
        });

        tx.set(bkRef, {
          userId: user.uid,
          workshopId: ws.id,
          workshopTitle: clampStr(ws.title, 140),
          instructorId: data.instructorId,
          dateStr: clampStr(ws.dateStr, 40),
          participantsCount: participants,
          participantName: clampStr(pName || user.displayName || 'Participant', 120),
          participantEmail: clampStr(pEmail || user.email || '', 160),
          participantPhone: clampStr(pPhone, 30),
          couponCode: clampStr(discountPercent > 0 ? couponCode.toUpperCase() : '', 40),
          totalAmount: finalTotal,
          currency: ws.currency,
          status: 'pending_payment',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });

      await onRefresh();
      setConfirmedRef(bookingId);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Booking could not be completed.';
      if (msg.includes('permission') || msg.includes('PERMISSION_DENIED')) {
        handleFirestoreError(err, OperationType.WRITE, `bookings/${ws.id}`);
      }
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleWaitlist = async () => {
    if (!user) {
      await signInWithGoogle();
      return;
    }
    const id = makeDocId('wait');
    try {
      await setDoc(doc(db, 'messages', id), {
        userId: user.uid,
        name: clampStr(user.displayName || 'Guest', 120),
        email: clampStr(user.email || '', 160),
        subject: clampStr(`Waitlist: ${ws.title}`, 160),
        message: clampStr(`Please notify me if a seat opens on ${ws.dateStr}.`, 2000),
        type: 'waitlist',
        status: 'new',
        createdAt: serverTimestamp(),
      });
      setWaitlistJoined(true);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `messages/${id}`);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14">
      <button
        onClick={() => navigate({ page: 'workshops' })}
        className="text-xs font-semibold text-[#555049] hover:text-[#19191B] inline-flex items-center gap-1.5 mb-8 cursor-pointer"
      >
        <ArrowLeft size={14} />
        Back to Workshops
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-7 space-y-8">
          <ArtCanvas
            motif={ws.artMotif || 'abstract-ochre'}
            palette={ws.palette || 'cave-gold'}
            imageUrl={ws.imageUrl}
            alt={ws.title}
            aspectClass="aspect-[16/10]"
            showFrame
          />
          <div>
            <p className="text-xs text-[#555049] mb-2">
              {ws.category} · {ws.format} · {ws.skillLevel} · {ws.isSample ? 'Sample Preview' : 'Live Workshop'}
            </p>
            <h1 className="font-atelier text-3xl sm:text-5xl font-medium text-[#19191B] mb-3">
              {ws.title}
            </h1>
            <p className="text-sm text-[#555049] mb-6">Hosted by {ws.instructorName}</p>
            <p className="text-base text-[#19191B] leading-relaxed">{ws.description}</p>
          </div>

          <dl className="divide-y divide-[#D8CBB6] border-y border-[#D8CBB6] text-sm">
            <div className="py-3.5 flex justify-between gap-4">
              <dt className="text-[#555049] flex items-center gap-2"><Calendar size={15} /> Date &amp; Time</dt>
              <dd className="tabular-nums text-[#19191B]">{ws.dateStr} · {ws.startTime}–{ws.endTime}</dd>
            </div>
            <div className="py-3.5 flex justify-between gap-4">
              <dt className="text-[#555049] flex items-center gap-2"><MapPin size={15} /> Venue</dt>
              <dd className="text-right text-[#19191B]">{ws.venue}</dd>
            </div>
            <div className="py-3.5 flex justify-between gap-4">
              <dt className="text-[#555049] flex items-center gap-2"><Users size={15} /> Age Group</dt>
              <dd className="text-[#19191B]">{ws.ageGroup}</dd>
            </div>
            <div className="py-3.5 flex justify-between gap-4">
              <dt className="text-[#555049] flex items-center gap-2"><Clock size={15} /> Seats Remaining</dt>
              <dd className="tabular-nums font-medium text-[#465BEA]">{seatsLeft} / {ws.capacity}</dd>
            </div>
          </dl>

          {ws.materials && (
            <div>
              <h2 className="font-atelier text-2xl text-[#19191B] mb-2">Required Materials</h2>
              <p className="text-sm text-[#555049] leading-relaxed">{ws.materials}</p>
            </div>
          )}

          {ws.cancellationPolicy && (
            <div>
              <h2 className="font-atelier text-2xl text-[#19191B] mb-2">Cancellation Policy</h2>
              <p className="text-sm text-[#555049] leading-relaxed">{ws.cancellationPolicy}</p>
            </div>
          )}
        </div>

        {/* Sticky Booking Panel */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 bg-[#ECE3D3] border border-[#D8CBB6] p-7">
          {confirmedRef ? (
            <div className="text-center py-6 space-y-4">
              <CheckCircle2 size={36} className="mx-auto text-[#465BEA]" />
              <h2 className="font-atelier text-2xl text-[#19191B]">
                {ws.isSample ? 'Reservation Request Logged' : 'Seat Reserved'}
              </h2>
              <p className="text-xs font-mono text-[#555049]">Ref: {confirmedRef}</p>
              <p className="text-sm text-[#555049] leading-relaxed">
                {ws.isSample
                  ? 'Because this is a sample preview listing, your interest was recorded as an inquiry. Admins can publish live workshops directly from the Admin Panel.'
                  : 'Your seats are atomically reserved as pending payment. Payment gateway checkout (Razorpay/Stripe) and email receipts activate once keys are configured.'}
              </p>
              <button
                onClick={() => navigate({ page: 'dashboard', tab: ws.isSample ? 'inquiries' : 'bookings' })}
                className="w-full py-3 bg-[#19191B] text-[#F6F0E5] text-xs font-semibold cursor-pointer"
              >
                View in My Dashboard
              </button>
            </div>
          ) : seatsLeft === 0 ? (
            <div className="space-y-4">
              <h2 className="font-atelier text-2xl text-[#19191B]">Workshop Full</h2>
              <p className="text-sm text-[#555049]">Join the waitlist to be notified when a seat opens.</p>
              <button
                onClick={handleWaitlist}
                disabled={waitlistJoined}
                className="w-full py-3 bg-[#19191B] text-[#F6F0E5] text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {waitlistJoined ? 'Added to Waitlist' : 'Join Waitlist'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleBook} className="space-y-4">
              <div className="flex items-baseline justify-between pb-4 border-b border-[#D8CBB6]">
                <span className="font-atelier text-3xl text-[#19191B] tabular-nums">
                  {formatMoney(ws.price, ws.currency)}
                </span>
                <span className="text-xs text-[#555049]">per participant</span>
              </div>

              {ws.isSample && (
                <p className="text-xs text-[#465BEA] leading-relaxed">
                  Sample showcase listing — submitting records a reservation request. Admins can seed live workshops for transactional seat deduction.
                </p>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#19191B] mb-1">Participants</label>
                <input
                  type="number"
                  min={1}
                  max={Math.min(10, seatsLeft)}
                  value={participants}
                  onChange={(e) => setParticipants(Math.max(1, Math.min(seatsLeft, Number(e.target.value) || 1)))}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm tabular-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#19191B] mb-1">Participant Name *</label>
                <input
                  required
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#19191B] mb-1">Email *</label>
                <input
                  required
                  type="email"
                  value={pEmail}
                  onChange={(e) => setPEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#19191B] mb-1">Phone (optional)</label>
                <input
                  value={pPhone}
                  onChange={(e) => setPPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm"
                />
              </div>

              {!ws.isSample && (
                <div>
                  <label className="block text-xs font-semibold text-[#19191B] mb-1">Discount Code</label>
                  <div className="flex gap-2">
                    <input
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="e.g. CAVE10"
                      className="flex-1 px-3 py-2 bg-white border border-[#D8CBB6] text-xs font-mono"
                    />
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="px-3.5 py-2 border border-[#19191B] text-xs font-semibold cursor-pointer"
                    >
                      Apply
                    </button>
                  </div>
                  {couponMsg && <p className="mt-1 text-xs text-[#465BEA]">{couponMsg}</p>}
                </div>
              )}

              <div className="pt-3 border-t border-[#D8CBB6] flex justify-between text-sm font-semibold text-[#19191B]">
                <span>Total Due</span>
                <span className="font-mono tabular-nums">{formatMoney(finalTotal, ws.currency)}</span>
              </div>

              {error && <p className="text-xs font-medium text-[#FF6655]">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 bg-[#19191B] text-[#F6F0E5] text-sm font-semibold hover:bg-[#2D2622] cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Reserving...' : user ? 'Reserve Workshop Seat' : 'Sign In with Google to Book'}
              </button>
              <p className="text-[11px] text-[#555049] leading-relaxed">
                Checkout records a pending booking in Firestore without charging a card until a live Razorpay or Stripe key is configured.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
