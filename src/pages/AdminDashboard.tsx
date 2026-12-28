import React, { useCallback, useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { CheckCircle2, Database, ShieldCheck } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import type {
  ArtistProfile,
  ArtworkItem,
  BookingItem,
  CouponItem,
  InquiryItem,
  KidsEntryItem,
  MessageItem,
  WorkshopItem,
} from '../lib/types';
import { SHOWCASE_COURSES, SHOWCASE_WORKSHOPS } from '../data/showcaseCatalog';
import { formatMoney, sanitizeId } from '../lib/validation';

type AdminTab = 'overview' | 'artists' | 'artworks' | 'workshops' | 'bookings' | 'kids' | 'inquiries' | 'coupons';

export const AdminDashboard: React.FC<{ onRefresh: () => Promise<void> }> = ({ onRefresh }) => {
  const { user, isAdmin, authReady } = useAuth();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [artists, setArtists] = useState<ArtistProfile[]>([]);
  const [artworks, setArtworks] = useState<ArtworkItem[]>([]);
  const [workshops, setWorkshops] = useState<WorkshopItem[]>([]);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [kids, setKids] = useState<KidsEntryItem[]>([]);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [coupons, setCoupons] = useState<CouponItem[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [couponCode, setCouponCode] = useState('CAVE10');
  const [couponPct, setCouponPct] = useState(10);

  const loadAll = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const [aS, artS, wsS, bkS, kS, inqS, mS, cS] = await Promise.all([
        getDocs(query(collection(db, 'artists'), limit(50))),
        getDocs(query(collection(db, 'artworks'), limit(50))),
        getDocs(query(collection(db, 'workshops'), limit(50))),
        getDocs(query(collection(db, 'bookings'), limit(50))),
        getDocs(query(collection(db, 'kidsEntries'), limit(50))),
        getDocs(query(collection(db, 'inquiries'), limit(50))),
        getDocs(query(collection(db, 'messages'), limit(50))),
        getDocs(query(collection(db, 'coupons'), limit(20))),
      ]);
      setArtists(aS.docs.map((d) => ({ ...(d.data() as Omit<ArtistProfile, 'id'>), id: d.id })));
      setArtworks(artS.docs.map((d) => ({ ...(d.data() as Omit<ArtworkItem, 'id'>), id: d.id })));
      setWorkshops(wsS.docs.map((d) => ({ ...(d.data() as Omit<WorkshopItem, 'id'>), id: d.id })));
      setBookings(bkS.docs.map((d) => ({ ...(d.data() as Omit<BookingItem, 'id'>), id: d.id })));
      setKids(kS.docs.map((d) => ({ ...(d.data() as Omit<KidsEntryItem, 'id'>), id: d.id })));
      setInquiries(inqS.docs.map((d) => ({ ...(d.data() as Omit<InquiryItem, 'id'>), id: d.id })));
      setMessages(mS.docs.map((d) => ({ ...(d.data() as Omit<MessageItem, 'id'>), id: d.id })));
      setCoupons(cS.docs.map((d) => ({ ...(d.data() as Omit<CouponItem, 'id'>), id: d.id })));
    } catch (err) {
      console.warn('Admin load error:', err);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (authReady && isAdmin) loadAll();
  }, [authReady, isAdmin, loadAll]);

  if (!authReady) return <div className="p-16 text-center text-sm text-[#555049]">Checking permissions...</div>;

  if (!user || !isAdmin) {
    return (
      <div className="max-w-[640px] mx-auto px-5 py-20 text-center space-y-3">
        <ShieldCheck size={36} className="mx-auto text-[#FF6655]" />
        <h1 className="font-atelier text-3xl text-[#19191B]">Admin Access Restricted</h1>
        <p className="text-sm text-[#555049]">Sign in with an authorized Painting Cave administrator account.</p>
      </div>
    );
  }

  const updateField = async (coll: string, id: string, data: Record<string, unknown>) => {
    try {
      await updateDoc(doc(db, coll, id), { ...data, updatedAt: serverTimestamp() });
      setNotice(`Updated ${coll}/${id}`);
      await loadAll();
      await onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `${coll}/${id}`);
    }
  };

  const seedStarterCatalog = async () => {
    setNotice(null);
    try {
      // One-click explicit seed (<= 8 documents total) so transactional live booking works out of the box
      for (const ws of SHOWCASE_WORKSHOPS.slice(0, 4)) {
        const { isSample: _omit, id, ...rest } = ws;
        await setDoc(doc(db, 'workshops', id), {
          ...rest,
          instructorId: user.uid,
          bookedSeats: 0,
          status: 'published',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const c of SHOWCASE_COURSES.slice(0, 3)) {
        const { isSample: _omit, id, ...rest } = c;
        await setDoc(doc(db, 'courses', id), {
          ...rest,
          instructorId: user.uid,
          status: 'published',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await setDoc(doc(db, 'coupons', 'CAVE10'), {
        code: 'CAVE10',
        percentOff: 10,
        active: true,
        description: '10% welcome workshop discount',
        updatedAt: serverTimestamp(),
      });
      setNotice('Published 4 live workshops, 3 courses, and coupon CAVE10 to Firestore.');
      await loadAll();
      await onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'seedStarterCatalog');
    }
  };

  const createCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = sanitizeId(couponCode).toUpperCase();
    if (!clean) return;
    try {
      await setDoc(doc(db, 'coupons', clean), {
        code: clean,
        percentOff: Math.max(1, Math.min(90, Number(couponPct) || 10)),
        active: true,
        description: `${couponPct}% off workshop bookings`,
        updatedAt: serverTimestamp(),
      });
      setNotice(`Coupon ${clean} saved.`);
      await loadAll();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `coupons/${clean}`);
    }
  };

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'overview', label: 'Analytics' },
    { id: 'artists', label: `Artists (${artists.length})` },
    { id: 'artworks', label: `Artworks (${artworks.length})` },
    { id: 'workshops', label: `Workshops (${workshops.length})` },
    { id: 'bookings', label: `Bookings (${bookings.length})` },
    { id: 'kids', label: `Kids Queue (${kids.length})` },
    { id: 'inquiries', label: `Enquiries (${inquiries.length + messages.length})` },
    { id: 'coupons', label: `Coupons (${coupons.length})` },
  ];

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#D8CBB6] mb-8">
        <div>
          <p className="text-xs font-semibold text-[#C77A45] mb-1">Super-Admin Control Panel</p>
          <h1 className="font-atelier text-3xl sm:text-4xl font-medium text-[#19191B]">
            Painting Cave Administration
          </h1>
        </div>
        <button
          onClick={seedStarterCatalog}
          className="px-4 py-2.5 bg-[#19191B] text-[#F6F0E5] text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
        >
          <Database size={14} />
          Publish Starter Live Catalog
        </button>
      </div>

      {notice && (
        <div className="mb-6 p-4 bg-[#EEF1FE] border border-[#465BEA]/30 text-xs font-medium text-[#465BEA] flex items-center gap-2">
          <CheckCircle2 size={15} />
          <span>{notice}</span>
        </div>
      )}

      <div className="flex items-center gap-1 overflow-x-auto pb-4 mb-8 border-b border-[#D8CBB6]">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              tab === t.id ? 'bg-[#19191B] text-[#F6F0E5]' : 'text-[#555049] hover:bg-[#ECE3D3]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-6 border border-[#D8CBB6] bg-[#F6F0E5]">
            <p className="text-xs text-[#555049]">Registered Artists</p>
            <p className="font-atelier text-3xl tabular-nums mt-1">{artists.length}</p>
          </div>
          <div className="p-6 border border-[#D8CBB6] bg-[#F6F0E5]">
            <p className="text-xs text-[#555049]">Live Workshops</p>
            <p className="font-atelier text-3xl tabular-nums mt-1">{workshops.length}</p>
          </div>
          <div className="p-6 border border-[#D8CBB6] bg-[#F6F0E5]">
            <p className="text-xs text-[#555049]">Total Bookings</p>
            <p className="font-atelier text-3xl tabular-nums mt-1">{bookings.length}</p>
          </div>
          <div className="p-6 border border-[#D8CBB6] bg-[#F6F0E5]">
            <p className="text-xs text-[#555049]">Pending Kids Moderation</p>
            <p className="font-atelier text-3xl text-[#FF6655] tabular-nums mt-1">
              {kids.filter((k) => k.status === 'pending').length}
            </p>
          </div>
        </div>
      )}

      {tab === 'artists' && (
        <div className="divide-y divide-[#D8CBB6] border border-[#D8CBB6] bg-[#F6F0E5]">
          {artists.length === 0 ? <p className="p-6 text-sm text-[#555049]">No live artist registrations yet.</p> : artists.map((a) => (
            <div key={a.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#555049]">{a.status} {a.verified ? '· Verified' : ''} · {a.location}</p>
                <h3 className="font-atelier text-lg text-[#19191B]">{a.name}</h3>
              </div>
              <div className="flex gap-2">
                <button onClick={() => updateField('artists', a.id, { status: 'approved', verified: true })} className="px-3 py-1.5 bg-[#465BEA] text-white text-xs font-semibold cursor-pointer">
                  Approve &amp; Verify
                </button>
                <button onClick={() => updateField('artists', a.id, { status: 'suspended', verified: false })} className="px-3 py-1.5 border border-[#FF6655] text-[#FF6655] text-xs font-semibold cursor-pointer">
                  Suspend
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'artworks' && (
        <div className="divide-y divide-[#D8CBB6] border border-[#D8CBB6] bg-[#F6F0E5]">
          {artworks.length === 0 ? <p className="p-6 text-sm text-[#555049]">No live artwork submissions yet.</p> : artworks.map((w) => (
            <div key={w.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#555049]">{w.category} · {w.status} · {w.artistName}</p>
                <h3 className="font-atelier text-lg text-[#19191B]">{w.title}</h3>
              </div>
              <div className="flex gap-2">
                <button onClick={() => updateField('artworks', w.id, { status: 'approved' })} className="px-3 py-1.5 bg-[#465BEA] text-white text-xs font-semibold cursor-pointer">Approve</button>
                <button onClick={() => updateField('artworks', w.id, { status: 'hidden' })} className="px-3 py-1.5 border border-[#555049] text-xs font-semibold cursor-pointer">Hide</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'workshops' && (
        <div className="divide-y divide-[#D8CBB6] border border-[#D8CBB6] bg-[#F6F0E5]">
          {workshops.length === 0 ? <p className="p-6 text-sm text-[#555049]">No live workshops yet. Click "Publish Starter Live Catalog" above to seed live sessions.</p> : workshops.map((ws) => (
            <div key={ws.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#555049]">{ws.dateStr} · {ws.bookedSeats}/{ws.capacity} booked · {ws.status}</p>
                <h3 className="font-atelier text-lg text-[#19191B]">{ws.title}</h3>
              </div>
              <div className="flex gap-2">
                <button onClick={() => updateField('workshops', ws.id, { status: 'published' })} className="px-3 py-1.5 bg-[#465BEA] text-white text-xs font-semibold cursor-pointer">Publish</button>
                <button onClick={() => updateField('workshops', ws.id, { status: 'cancelled' })} className="px-3 py-1.5 border border-[#FF6655] text-[#FF6655] text-xs font-semibold cursor-pointer">Cancel</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'bookings' && (
        <div className="divide-y divide-[#D8CBB6] border border-[#D8CBB6] bg-[#F6F0E5]">
          {bookings.length === 0 ? <p className="p-6 text-sm text-[#555049]">No workshop bookings yet.</p> : bookings.map((b) => (
            <div key={b.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#555049]">{b.participantName} · {b.participantEmail} · {b.status}</p>
                <h3 className="font-atelier text-lg text-[#19191B]">{b.workshopTitle} ({b.participantsCount})</h3>
                <p className="text-xs font-mono tabular-nums">{formatMoney(b.totalAmount, b.currency)}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => updateField('bookings', b.id, { status: 'confirmed' })} className="px-3 py-1.5 bg-[#465BEA] text-white text-xs font-semibold cursor-pointer">Confirm</button>
                <button onClick={() => updateField('bookings', b.id, { status: 'refunded' })} className="px-3 py-1.5 border border-[#FF6655] text-[#FF6655] text-xs font-semibold cursor-pointer">Mark Refunded</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'kids' && (
        <div className="divide-y divide-[#D8CBB6] border border-[#D8CBB6] bg-[#F6F0E5]">
          {kids.length === 0 ? <p className="p-6 text-sm text-[#555049]">No kids artwork awaiting moderation.</p> : kids.map((k) => (
            <div key={k.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#465BEA]">Ages {k.ageBand} · Consent: {k.parentalConsent ? 'Yes' : 'No'} · {k.status}</p>
                <h3 className="font-atelier text-lg text-[#19191B]">{k.title} ({k.childFirstName})</h3>
              </div>
              <div className="flex gap-2">
                <button onClick={() => updateField('kidsEntries', k.id, { status: 'approved' })} className="px-3 py-1.5 bg-[#465BEA] text-white text-xs font-semibold cursor-pointer">Approve</button>
                <button onClick={() => updateField('kidsEntries', k.id, { status: 'rejected' })} className="px-3 py-1.5 border border-[#FF6655] text-[#FF6655] text-xs font-semibold cursor-pointer">Reject</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'inquiries' && (
        <div className="space-y-6">
          <div className="divide-y divide-[#D8CBB6] border border-[#D8CBB6] bg-[#F6F0E5]">
            {inquiries.length === 0 ? <p className="p-6 text-sm text-[#555049]">No caricature or commission enquiries yet.</p> : inquiries.map((inq) => (
              <div key={inq.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#555049]">{inq.serviceType} · {inq.name} ({inq.email}) · {inq.status}</p>
                  <p className="text-sm text-[#19191B] mt-1">{inq.notes}</p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button onClick={() => updateField('inquiries', inq.id, { status: 'quoted' })} className="px-3 py-1.5 bg-[#465BEA] text-white text-xs font-semibold cursor-pointer">Quoted</button>
                  <button onClick={() => updateField('inquiries', inq.id, { status: 'booked' })} className="px-3 py-1.5 bg-[#465BEA] text-white text-xs font-semibold cursor-pointer">Booked</button>
                </div>
              </div>
            ))}
          </div>
          {messages.length > 0 && (
            <div className="divide-y divide-[#D8CBB6] border border-[#D8CBB6] bg-[#F6F0E5]">
              {messages.map((m) => (
                <div key={m.id} className="p-5">
                  <p className="text-xs text-[#555049]">{m.type} · {m.name} ({m.email})</p>
                  <p className="text-sm font-medium text-[#19191B]">{m.subject}</p>
                  <p className="text-xs text-[#555049] mt-1">{m.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'coupons' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <form onSubmit={createCoupon} className="bg-[#ECE3D3] border border-[#D8CBB6] p-6 space-y-4">
            <h2 className="font-atelier text-2xl text-[#19191B]">Create / Update Coupon</h2>
            <input required value={couponCode} onChange={(e) => setCouponCode(e.target.value.toUpperCase())} placeholder="CODE" className="w-full px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm font-mono" />
            <input required type="number" min={1} max={90} value={couponPct} onChange={(e) => setCouponPct(Number(e.target.value))} placeholder="Percent Off" className="w-full px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm tabular-nums" />
            <button type="submit" className="px-5 py-2.5 bg-[#19191B] text-[#F6F0E5] text-xs font-semibold cursor-pointer">Save Coupon</button>
          </form>
          <div className="divide-y divide-[#D8CBB6] border border-[#D8CBB6] bg-[#F6F0E5]">
            {coupons.map((c) => (
              <div key={c.id} className="p-4 flex items-center justify-between text-sm">
                <span className="font-mono font-semibold">{c.code}</span>
                <span className="tabular-nums text-[#465BEA]">{c.percentOff}% off</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
