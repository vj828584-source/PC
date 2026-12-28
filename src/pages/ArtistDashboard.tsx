import React, { useEffect, useState } from 'react';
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
import { CheckCircle2, Plus } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import type {
  ArtistProfile,
  ArtMotif,
  ArtworkItem,
  BookingItem,
  Currency,
  PageRoute,
  PaletteKey,
  WorkshopItem,
} from '../lib/types';
import { GALLERY_CATEGORIES, WORKSHOP_CATEGORIES } from '../data/showcaseCatalog';
import { clampStr, clampUrl, formatMoney, makeDocId } from '../lib/validation';

export const ArtistDashboard: React.FC<{
  navigate: (next: PageRoute) => void;
  onRefresh: () => Promise<void>;
}> = ({ navigate, onRefresh }) => {
  const { user, isAdmin, authReady } = useAuth();
  const [myArtist, setMyArtist] = useState<ArtistProfile | null>(null);
  const [myWorks, setMyWorks] = useState<ArtworkItem[]>([]);
  const [myWorkshops, setMyWorkshops] = useState<WorkshopItem[]>([]);
  const [incomingBookings, setIncomingBookings] = useState<BookingItem[]>([]);
  const [tab, setTab] = useState<'overview' | 'artwork' | 'workshop'>('overview');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // New Artwork state
  const [artTitle, setArtTitle] = useState('');
  const [artCat, setArtCat] = useState(GALLERY_CATEGORIES[1]);
  const [artMedium, setArtMedium] = useState('Acrylic on canvas');
  const [artDim, setArtDim] = useState('60 × 45 cm');
  const [artPrice, setArtPrice] = useState(4500);
  const [artCurrency, setArtCurrency] = useState<Currency>('INR');
  const [artDesc, setArtDesc] = useState('');
  const [artUrl, setArtUrl] = useState('');
  const [artMotif, setArtMotif] = useState<ArtMotif>('abstract-ochre');
  const [artPalette, setArtPalette] = useState<PaletteKey>('cave-gold');

  // New Workshop state
  const [wsTitle, setWsTitle] = useState('');
  const [wsCat, setWsCat] = useState(WORKSHOP_CATEGORIES[1]);
  const [wsDesc, setWsDesc] = useState('');
  const [wsDate, setWsDate] = useState('2027-02-20');
  const [wsStart, setWsStart] = useState('11:00');
  const [wsEnd, setWsEnd] = useState('13:30');
  const [wsVenue, setWsVenue] = useState('Online Live Session');
  const [wsFormat, setWsFormat] = useState<'online' | 'offline' | 'hybrid'>('online');
  const [wsPrice, setWsPrice] = useState(950);
  const [wsCurrency, setWsCurrency] = useState<Currency>('INR');
  const [wsCapacity, setWsCapacity] = useState(15);

  useEffect(() => {
    if (!authReady || !user) return;
    const load = async () => {
      try {
        const [aSnap, wSnap, wsSnap, bSnap] = await Promise.all([
          getDocs(query(collection(db, 'artists'), where('ownerId', '==', user.uid), limit(1))),
          getDocs(query(collection(db, 'artworks'), where('ownerId', '==', user.uid), limit(40))),
          getDocs(query(collection(db, 'workshops'), where('instructorId', '==', user.uid), limit(30))),
          getDocs(query(collection(db, 'bookings'), where('instructorId', '==', user.uid), limit(30))),
        ]);
        if (!aSnap.empty) {
          setMyArtist({ ...(aSnap.docs[0].data() as Omit<ArtistProfile, 'id'>), id: aSnap.docs[0].id });
        }
        setMyWorks(wSnap.docs.map((d) => ({ ...(d.data() as Omit<ArtworkItem, 'id'>), id: d.id })));
        setMyWorkshops(wsSnap.docs.map((d) => ({ ...(d.data() as Omit<WorkshopItem, 'id'>), id: d.id })));
        setIncomingBookings(bSnap.docs.map((d) => ({ ...(d.data() as Omit<BookingItem, 'id'>), id: d.id })));
      } catch (err) {
        console.warn('Artist dashboard load:', err);
      }
    };
    load();
  }, [authReady, user]);

  if (!user) {
    return (
      <div className="max-w-[640px] mx-auto px-5 py-20 text-center space-y-4">
        <h1 className="font-atelier text-3xl text-[#19191B]">Artist Studio Sign In</h1>
        <p className="text-sm text-[#555049]">Sign in with Google to manage your portfolio, artworks, and workshops.</p>
        <button onClick={() => navigate({ page: 'auth' })} className="px-6 py-3 bg-[#19191B] text-[#F6F0E5] text-sm font-semibold cursor-pointer">
          Sign In
        </button>
      </div>
    );
  }

  const handleAddArtwork = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    const id = makeDocId('art');
    const artistId = myArtist?.id || `artist-${user.uid.slice(0, 8)}`;
    const artistName = myArtist?.name || user.displayName || 'Artist';
    try {
      await setDoc(doc(db, 'artworks', id), {
        ownerId: user.uid,
        artistId,
        artistName: clampStr(artistName, 100),
        title: clampStr(artTitle, 140),
        category: clampStr(artCat, 60),
        medium: clampStr(artMedium, 120),
        dimensions: clampStr(artDim, 80),
        price: Math.max(0, Number(artPrice) || 0),
        currency: artCurrency,
        available: true,
        description: clampStr(artDesc, 1500),
        artMotif,
        palette: artPalette,
        imageUrl: clampUrl(artUrl, 2000),
        status: isAdmin ? 'approved' : 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setMyWorks((prev) => [
        {
          id,
          ownerId: user.uid,
          artistId,
          artistName,
          title: artTitle,
          category: artCat,
          medium: artMedium,
          dimensions: artDim,
          price: Number(artPrice) || 0,
          currency: artCurrency,
          available: true,
          description: artDesc,
          artMotif,
          palette: artPalette,
          imageUrl: artUrl,
          status: isAdmin ? 'approved' : 'pending',
        },
        ...prev,
      ]);
      setArtTitle('');
      setArtDesc('');
      setArtUrl('');
      setStatusMsg(isAdmin ? 'Artwork published directly to the gallery!' : 'Artwork submitted for admin moderation.');
      await onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `artworks/${id}`);
    }
  };

  const handleProposeWorkshop = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    const id = makeDocId('ws');
    const instructorName = myArtist?.name || user.displayName || 'Artist Instructor';
    try {
      await setDoc(doc(db, 'workshops', id), {
        instructorId: user.uid,
        instructorName: clampStr(instructorName, 100),
        title: clampStr(wsTitle, 140),
        category: clampStr(wsCat, 60),
        description: clampStr(wsDesc, 2000),
        dateStr: clampStr(wsDate, 40),
        startTime: clampStr(wsStart, 20),
        endTime: clampStr(wsEnd, 20),
        venue: clampStr(wsVenue, 180),
        format: wsFormat,
        ageGroup: 'All Ages',
        skillLevel: 'All Levels',
        price: Math.max(0, Number(wsPrice) || 0),
        currency: wsCurrency,
        capacity: Math.max(1, Math.min(500, Number(wsCapacity) || 15)),
        bookedSeats: 0,
        artMotif: 'abstract-ochre',
        palette: 'cave-gold',
        status: isAdmin ? 'published' : 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setMyWorkshops((prev) => [
        {
          id,
          instructorId: user.uid,
          instructorName,
          title: wsTitle,
          category: wsCat,
          description: wsDesc,
          dateStr: wsDate,
          startTime: wsStart,
          endTime: wsEnd,
          venue: wsVenue,
          format: wsFormat,
          ageGroup: 'All Ages',
          skillLevel: 'All Levels',
          price: Number(wsPrice) || 0,
          currency: wsCurrency,
          capacity: Number(wsCapacity) || 15,
          bookedSeats: 0,
          status: isAdmin ? 'published' : 'pending',
        },
        ...prev,
      ]);
      setWsTitle('');
      setWsDesc('');
      setStatusMsg(isAdmin ? 'Workshop published live!' : 'Workshop proposal submitted for admin approval.');
      await onRefresh();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `workshops/${id}`);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#D8CBB6] mb-8">
        <div>
          <p className="text-xs text-[#555049] mb-1">
            {myArtist
              ? `Portfolio status: ${myArtist.status}${myArtist.verified ? ' · Verified' : ''}`
              : 'Not yet registered as an artist'}
          </p>
          <h1 className="font-atelier text-3xl sm:text-4xl font-medium text-[#19191B]">
            Artist Studio Dashboard
          </h1>
        </div>
        <div className="flex gap-2.5">
          {!myArtist ? (
            <button
              onClick={() => navigate({ page: 'artist-register' })}
              className="px-5 py-2.5 bg-[#19191B] text-[#F6F0E5] text-xs font-semibold cursor-pointer"
            >
              Complete Artist Registration
            </button>
          ) : (
            <button
              onClick={() => navigate({ page: 'artist-detail', slug: myArtist.slug })}
              className="px-5 py-2.5 border border-[#19191B] text-xs font-semibold cursor-pointer"
            >
              View Public Portfolio
            </button>
          )}
        </div>
      </div>

      <div className="flex gap-1 mb-8 border-b border-[#D8CBB6] pb-4">
        <button onClick={() => setTab('overview')} className={`px-4 py-2 text-xs font-medium cursor-pointer ${tab === 'overview' ? 'bg-[#19191B] text-[#F6F0E5]' : 'text-[#555049]'}`}>
          Studio Overview
        </button>
        <button onClick={() => setTab('artwork')} className={`px-4 py-2 text-xs font-medium inline-flex items-center gap-1 cursor-pointer ${tab === 'artwork' ? 'bg-[#19191B] text-[#F6F0E5]' : 'text-[#555049]'}`}>
          <Plus size={13} /> Upload Artwork
        </button>
        <button onClick={() => setTab('workshop')} className={`px-4 py-2 text-xs font-medium inline-flex items-center gap-1 cursor-pointer ${tab === 'workshop' ? 'bg-[#19191B] text-[#F6F0E5]' : 'text-[#555049]'}`}>
          <Plus size={13} /> Propose Workshop
        </button>
      </div>

      {statusMsg && (
        <div className="mb-6 p-4 bg-[#EEF1FE] border border-[#465BEA]/30 text-xs font-medium text-[#465BEA] flex items-center gap-2">
          <CheckCircle2 size={15} />
          <span>{statusMsg}</span>
        </div>
      )}

      {tab === 'overview' && (
        <div className="space-y-10">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="p-6 border border-[#D8CBB6] bg-[#F6F0E5]">
              <p className="text-xs text-[#555049]">Uploaded Artworks</p>
              <p className="font-atelier text-3xl text-[#19191B] tabular-nums mt-1">{myWorks.length}</p>
            </div>
            <div className="p-6 border border-[#D8CBB6] bg-[#F6F0E5]">
              <p className="text-xs text-[#555049]">Workshop Proposals</p>
              <p className="font-atelier text-3xl text-[#19191B] tabular-nums mt-1">{myWorkshops.length}</p>
            </div>
            <div className="p-6 border border-[#D8CBB6] bg-[#F6F0E5]">
              <p className="text-xs text-[#555049]">Workshop Bookings</p>
              <p className="font-atelier text-3xl text-[#465BEA] tabular-nums mt-1">{incomingBookings.length}</p>
            </div>
          </div>

          <div>
            <h2 className="font-atelier text-2xl text-[#19191B] mb-4">Your Artworks</h2>
            {myWorks.length === 0 ? (
              <p className="text-sm text-[#555049]">No artworks uploaded yet.</p>
            ) : (
              <div className="divide-y divide-[#D8CBB6] border border-[#D8CBB6] bg-[#F6F0E5]">
                {myWorks.map((w) => (
                  <div key={w.id} className="p-4 flex items-center justify-between gap-4 text-sm">
                    <div>
                      <p className="font-medium text-[#19191B]">{w.title}</p>
                      <p className="text-xs text-[#555049]">{w.category} · {w.dimensions} · Status: {w.status}</p>
                    </div>
                    <span className="font-mono text-xs tabular-nums">{formatMoney(w.price, w.currency)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'artwork' && (
        <form onSubmit={handleAddArtwork} className="max-w-2xl space-y-4 bg-[#ECE3D3] border border-[#D8CBB6] p-8">
          <h2 className="font-atelier text-2xl text-[#19191B]">Publish Artwork to Gallery</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input required value={artTitle} onChange={(e) => setArtTitle(e.target.value)} placeholder="Artwork Title *" className="px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm" />
            <select value={artCat} onChange={(e) => setArtCat(e.target.value)} className="px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm">
              {GALLERY_CATEGORIES.filter((c) => c !== 'All').map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input required value={artMedium} onChange={(e) => setArtMedium(e.target.value)} placeholder="Medium *" className="px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm" />
            <input required value={artDim} onChange={(e) => setArtDim(e.target.value)} placeholder="Dimensions (e.g. 60×45 cm) *" className="px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm" />
            <input required type="number" min={0} value={artPrice} onChange={(e) => setArtPrice(Number(e.target.value))} placeholder="Price" className="px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm tabular-nums" />
            <select value={artCurrency} onChange={(e) => setArtCurrency(e.target.value as Currency)} className="px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm">
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
            </select>
            <select value={artMotif} onChange={(e) => setArtMotif(e.target.value as ArtMotif)} className="px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm">
              <option value="abstract-ochre">Abstract Ochre Preview</option>
              <option value="cave-horizon">Cave Horizon Preview</option>
              <option value="botanical-wash">Botanical Wash Preview</option>
              <option value="cobalt-waves">Cobalt Waves Preview</option>
              <option value="charcoal-study">Charcoal Study Preview</option>
              <option value="resin-geode">Resin Geode Preview</option>
            </select>
            <select value={artPalette} onChange={(e) => setArtPalette(e.target.value as PaletteKey)} className="px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm">
              <option value="cave-gold">Cave Gold</option>
              <option value="cerulean">Cerulean</option>
              <option value="vermilion">Vermilion</option>
              <option value="forest">Forest</option>
              <option value="charcoal">Charcoal</option>
              <option value="amber-dusk">Amber Dusk</option>
            </select>
          </div>
          <input type="url" value={artUrl} onChange={(e) => setArtUrl(e.target.value)} placeholder="Optional HTTPS Artwork Image URL" className="w-full px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm" />
          <textarea required rows={3} value={artDesc} onChange={(e) => setArtDesc(e.target.value)} placeholder="Describe the piece, inspiration, and finish..." className="w-full px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm" />
          <button type="submit" className="px-6 py-3 bg-[#19191B] text-[#F6F0E5] text-xs font-semibold cursor-pointer">
            Submit Artwork
          </button>
        </form>
      )}

      {tab === 'workshop' && (
        <form onSubmit={handleProposeWorkshop} className="max-w-2xl space-y-4 bg-[#ECE3D3] border border-[#D8CBB6] p-8">
          <h2 className="font-atelier text-2xl text-[#19191B]">Create Workshop Proposal</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input required value={wsTitle} onChange={(e) => setWsTitle(e.target.value)} placeholder="Workshop Title *" className="px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm" />
            <select value={wsCat} onChange={(e) => setWsCat(e.target.value)} className="px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm">
              {WORKSHOP_CATEGORIES.filter((c) => c !== 'All').map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <input required type="date" value={wsDate} onChange={(e) => setWsDate(e.target.value)} className="px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm" />
            <div className="flex gap-2">
              <input required value={wsStart} onChange={(e) => setWsStart(e.target.value)} placeholder="10:30" className="w-1/2 px-3 py-2.5 bg-white border border-[#D8CBB6] text-sm" />
              <input required value={wsEnd} onChange={(e) => setWsEnd(e.target.value)} placeholder="13:00" className="w-1/2 px-3 py-2.5 bg-white border border-[#D8CBB6] text-sm" />
            </div>
            <input required value={wsVenue} onChange={(e) => setWsVenue(e.target.value)} placeholder="City venue or Online *" className="px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm" />
            <select value={wsFormat} onChange={(e) => setWsFormat(e.target.value as 'online' | 'offline' | 'hybrid')} className="px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm">
              <option value="online">Online</option>
              <option value="offline">Offline / Studio</option>
              <option value="hybrid">Hybrid</option>
            </select>
            <input required type="number" min={0} value={wsPrice} onChange={(e) => setWsPrice(Number(e.target.value))} placeholder="Price" className="px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm tabular-nums" />
            <div className="flex gap-2">
              <select value={wsCurrency} onChange={(e) => setWsCurrency(e.target.value as Currency)} className="w-1/2 px-3 py-2.5 bg-white border border-[#D8CBB6] text-sm">
                <option value="INR">INR</option>
                <option value="USD">USD</option>
              </select>
              <input required type="number" min={1} max={500} value={wsCapacity} onChange={(e) => setWsCapacity(Number(e.target.value))} placeholder="Seats" className="w-1/2 px-3 py-2.5 bg-white border border-[#D8CBB6] text-sm tabular-nums" />
            </div>
          </div>
          <textarea required rows={3} value={wsDesc} onChange={(e) => setWsDesc(e.target.value)} placeholder="Describe what students will paint and learn..." className="w-full px-3.5 py-2.5 bg-white border border-[#D8CBB6] text-sm" />
          <button type="submit" className="px-6 py-3 bg-[#19191B] text-[#F6F0E5] text-xs font-semibold cursor-pointer">
            Submit Workshop
          </button>
        </form>
      )}
    </div>
  );
};
