import React, { useEffect, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { Award, LogOut, Trash2 } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import type {
  BookingItem,
  EnrollmentItem,
  InquiryItem,
  KidsEntryItem,
  PageRoute,
  SavedItem,
  UserRole,
} from '../lib/types';
import { formatMoney } from '../lib/validation';

type DashTab = 'overview' | 'bookings' | 'courses' | 'saved' | 'inquiries' | 'kids' | 'settings';

export const CustomerDashboard: React.FC<{
  initialTab?: DashTab;
  navigate: (next: PageRoute) => void;
}> = ({ initialTab = 'overview', navigate }) => {
  const { user, profile, isAdmin, authReady, logout, updateUserRole } = useAuth();
  const [tab, setTab] = useState<DashTab>(initialTab);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [enrollments, setEnrollments] = useState<EnrollmentItem[]>([]);
  const [saved, setSaved] = useState<SavedItem[]>([]);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [kids, setKids] = useState<KidsEntryItem[]>([]);
  const [loading, setLoading] = useState(false);

  const [roleDraft, setRoleDraft] = useState<UserRole>(profile?.role || 'customer');
  const [nameDraft, setNameDraft] = useState(profile?.displayName || '');
  const [phoneDraft, setPhoneDraft] = useState(profile?.phone || '');
  const [settingsMsg, setSettingsMsg] = useState<string | null>(null);

  useEffect(() => {
    setRoleDraft(profile?.role || 'customer');
    setNameDraft(profile?.displayName || '');
    setPhoneDraft(profile?.phone || '');
  }, [profile]);

  useEffect(() => {
    if (!authReady || !user) return;
    const load = async () => {
      setLoading(true);
      try {
        const [bSnap, eSnap, sSnap, iSnap, kSnap] = await Promise.all([
          getDocs(query(collection(db, 'bookings'), where('userId', '==', user.uid), limit(30))),
          getDocs(query(collection(db, 'enrollments'), where('userId', '==', user.uid), limit(30))),
          getDocs(query(collection(db, 'savedItems'), where('userId', '==', user.uid), limit(40))),
          getDocs(query(collection(db, 'inquiries'), where('userId', '==', user.uid), limit(30))),
          getDocs(query(collection(db, 'kidsEntries'), where('guardianUid', '==', user.uid), limit(30))),
        ]);
        setBookings(bSnap.docs.map((d) => ({ ...(d.data() as Omit<BookingItem, 'id'>), id: d.id })));
        setEnrollments(eSnap.docs.map((d) => ({ ...(d.data() as Omit<EnrollmentItem, 'id'>), id: d.id })));
        setSaved(sSnap.docs.map((d) => ({ ...(d.data() as Omit<SavedItem, 'id'>), id: d.id })));
        setInquiries(iSnap.docs.map((d) => ({ ...(d.data() as Omit<InquiryItem, 'id'>), id: d.id })));
        setKids(kSnap.docs.map((d) => ({ ...(d.data() as Omit<KidsEntryItem, 'id'>), id: d.id })));
      } catch (err) {
        console.warn('Dashboard load issue:', err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [authReady, user]);

  if (!user) {
    return (
      <div className="max-w-[640px] mx-auto px-5 py-20 text-center space-y-4">
        <h1 className="font-atelier text-3xl text-[#20201E]">Sign In Required</h1>
        <p className="text-sm text-[#5B554D]">Open your Painting Cave account to manage bookings, courses, and saved items.</p>
        <button onClick={() => navigate({ page: 'auth' })} className="px-6 py-3 bg-[#20201E] text-[#F5F1E9] text-sm font-semibold cursor-pointer">
          Go to Sign In
        </button>
      </div>
    );
  }

  const requestRefund = async (booking: BookingItem) => {
    try {
      await updateDoc(doc(db, 'bookings', booking.id), {
        status: 'refund_requested',
        updatedAt: serverTimestamp(),
      });
      setBookings((prev) =>
        prev.map((b) => (b.id === booking.id ? { ...b, status: 'refund_requested' } : b))
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `bookings/${booking.id}`);
    }
  };

  const removeSaved = async (saveId: string) => {
    try {
      await deleteDoc(doc(db, 'savedItems', saveId));
      setSaved((prev) => prev.filter((s) => s.id !== saveId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `savedItems/${saveId}`);
    }
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsMsg(null);
    await updateUserRole(roleDraft, nameDraft, phoneDraft);
    setSettingsMsg('Profile preferences updated.');
  };

  const tabs: { id: DashTab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'bookings', label: `Bookings (${bookings.length})` },
    { id: 'courses', label: `Courses (${enrollments.length})` },
    { id: 'saved', label: `Saved (${saved.length})` },
    { id: 'inquiries', label: `Enquiries (${inquiries.length})` },
    { id: 'kids', label: `Kids (${kids.length})` },
    { id: 'settings', label: 'Settings' },
  ];

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#D8C7AE] mb-8">
        <div>
          <p className="text-xs text-[#5B554D] mb-1">
            {profile?.role || 'Member'} · {user.email}
          </p>
          <h1 className="font-atelier text-3xl sm:text-4xl font-medium text-[#20201E]">
            Welcome, {profile?.displayName || user.displayName || 'Creator'}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => navigate({ page: 'artist-dashboard' })}
            className="px-4 py-2 border border-[#20201E] text-xs font-semibold hover:bg-[#ECE5D9] cursor-pointer"
          >
            Artist Studio
          </button>
          {isAdmin && (
            <button
              onClick={() => navigate({ page: 'admin' })}
              className="px-4 py-2 bg-[#B69A69] text-[#20201E] text-xs font-semibold hover:bg-[#C9AE7D] cursor-pointer"
            >
              Admin Panel
            </button>
          )}
          <button
            onClick={async () => {
              await logout();
              navigate({ page: 'home' });
            }}
            className="px-4 py-2 border border-[#D8C7AE] text-[#5B554D] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut size={13} />
            Sign Out
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1 overflow-x-auto pb-4 mb-8 border-b border-[#D8C7AE]">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
              tab === t.id ? 'bg-[#20201E] text-[#F5F1E9]' : 'text-[#5B554D] hover:bg-[#ECE5D9]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-[#5B554D] py-8">Loading your studio records...</p>
      ) : (
        <>
          {tab === 'overview' && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="p-6 border border-[#D8C7AE] bg-[#F5F1E9]">
                <p className="text-xs text-[#5B554D] mb-1">Workshop Bookings</p>
                <p className="font-atelier text-3xl text-[#20201E] tabular-nums">{bookings.length}</p>
              </div>
              <div className="p-6 border border-[#D8C7AE] bg-[#F5F1E9]">
                <p className="text-xs text-[#5B554D] mb-1">Enrolled Courses</p>
                <p className="font-atelier text-3xl text-[#20201E] tabular-nums">{enrollments.length}</p>
              </div>
              <div className="p-6 border border-[#D8C7AE] bg-[#F5F1E9]">
                <p className="text-xs text-[#5B554D] mb-1">Saved Items</p>
                <p className="font-atelier text-3xl text-[#20201E] tabular-nums">{saved.length}</p>
              </div>
              <div className="p-6 border border-[#D8C7AE] bg-[#F5F1E9]">
                <p className="text-xs text-[#5B554D] mb-1">Certificates Earned</p>
                <p className="font-atelier text-3xl text-[#4E5B47] tabular-nums">
                  {enrollments.filter((e) => e.certificateIssued).length}
                </p>
              </div>
            </div>
          )}

          {tab === 'bookings' && (
            <div className="space-y-4">
              {bookings.length === 0 ? (
                <p className="text-sm text-[#5B554D]">No workshop bookings yet.</p>
              ) : (
                bookings.map((b) => (
                  <div key={b.id} className="p-5 border border-[#D8C7AE] bg-[#F5F1E9] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="text-xs text-[#5B554D]">{b.dateStr} · {b.participantsCount} participant(s) · Status: {b.status.replace('_', ' ')}</p>
                      <h3 className="font-atelier text-xl text-[#20201E]">{b.workshopTitle}</h3>
                      <p className="text-xs font-mono text-[#20201E] mt-1 tabular-nums">{formatMoney(b.totalAmount, b.currency)}</p>
                    </div>
                    {b.status !== 'cancelled' && b.status !== 'refunded' && b.status !== 'refund_requested' && (
                      <button
                        onClick={() => requestRefund(b)}
                        className="px-4 py-2 border border-[#B96D51] text-[#B96D51] text-xs font-semibold cursor-pointer self-start sm:self-center"
                      >
                        Request Cancellation
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'courses' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {enrollments.length === 0 ? (
                <p className="text-sm text-[#5B554D]">No active course enrollments yet.</p>
              ) : (
                enrollments.map((enr) => (
                  <div key={enr.id} className="p-6 border border-[#D8C7AE] bg-[#F5F1E9] space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs text-[#5B554D] capitalize">{enr.status}</p>
                        <h3 className="font-atelier text-xl text-[#20201E]">{enr.courseTitle}</h3>
                      </div>
                      <span className="font-mono text-sm tabular-nums text-[#4E5B47]">{enr.progressPercent}%</span>
                    </div>
                    <div className="w-full h-2 bg-[#D8C7AE]">
                      <div className="h-full bg-[#4E5B47]" style={{ width: `${enr.progressPercent}%` }} />
                    </div>
                    {enr.certificateIssued && (
                      <p className="text-xs font-semibold text-[#B45309] flex items-center gap-1.5">
                        <Award size={14} /> Completion Certificate Issued
                      </p>
                    )}
                    <button
                      onClick={() => navigate({ page: 'course-detail', id: enr.courseId })}
                      className="text-xs font-semibold text-[#713B42] underline cursor-pointer"
                    >
                      Continue Learning
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'saved' && (
            <div className="space-y-3">
              {saved.length === 0 ? (
                <p className="text-sm text-[#5B554D]">No saved artists or artworks yet.</p>
              ) : (
                saved.map((item) => (
                  <div key={item.id} className="p-4 border border-[#D8C7AE] bg-[#F5F1E9] flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs text-[#5B554D] capitalize">{item.targetType}</p>
                      <h3 className="font-medium text-sm text-[#20201E]">{item.title}</h3>
                    </div>
                    <button onClick={() => removeSaved(item.id)} className="p-2 text-[#5B554D] hover:text-[#B96D51] cursor-pointer" aria-label="Remove">
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'inquiries' && (
            <div className="space-y-4">
              {inquiries.length === 0 ? (
                <p className="text-sm text-[#5B554D]">No caricature quotes or artist enquiries submitted yet.</p>
              ) : (
                inquiries.map((inq) => (
                  <div key={inq.id} className="p-5 border border-[#D8C7AE] bg-[#F5F1E9]">
                    <p className="text-xs text-[#5B554D] mb-1">{inq.serviceType} · Status: {inq.status}</p>
                    <p className="text-sm text-[#20201E] leading-relaxed">{inq.notes}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'kids' && (
            <div className="space-y-4">
              {kids.length === 0 ? (
                <p className="text-sm text-[#5B554D]">No guardian-submitted kids entries yet.</p>
              ) : (
                kids.map((k) => (
                  <div key={k.id} className="p-5 border border-[#D8C7AE] bg-[#F5F1E9]">
                    <p className="text-xs text-[#4E5B47]">Ages {k.ageBand} · Moderation: {k.status}</p>
                    <h3 className="font-atelier text-xl text-[#20201E]">{k.title}</h3>
                    <p className="text-xs text-[#5B554D] mt-1">{k.childFirstName} · {k.challengeName}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'settings' && (
            <form onSubmit={saveSettings} className="max-w-lg space-y-4 bg-[#ECE5D9] border border-[#D8C7AE] p-7">
              <h2 className="font-atelier text-2xl text-[#20201E]">Account Preferences</h2>
              <div>
                <label className="block text-xs font-semibold text-[#20201E] mb-1">Display Name</label>
                <input required value={nameDraft} onChange={(e) => setNameDraft(e.target.value)} className="w-full px-3.5 py-2.5 bg-white border border-[#D8C7AE] text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#20201E] mb-1">Phone (private)</label>
                <input value={phoneDraft} onChange={(e) => setPhoneDraft(e.target.value)} className="w-full px-3.5 py-2.5 bg-white border border-[#D8C7AE] text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#20201E] mb-1">Primary Account Role</label>
                <select value={roleDraft} onChange={(e) => setRoleDraft(e.target.value as UserRole)} className="w-full px-3.5 py-2.5 bg-white border border-[#D8C7AE] text-sm">
                  <option value="customer">Customer / Collector</option>
                  <option value="student">Online Art Student</option>
                  <option value="parent">Parent / Guardian</option>
                  <option value="artist">Artist / Instructor</option>
                </select>
              </div>
              {settingsMsg && <p className="text-xs font-medium text-[#4E5B47]">{settingsMsg}</p>}
              <button type="submit" className="px-6 py-2.5 bg-[#20201E] text-[#F5F1E9] text-xs font-semibold cursor-pointer">
                Save Changes
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
};
