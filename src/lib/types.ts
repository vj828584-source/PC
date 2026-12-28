import type { Timestamp } from 'firebase/firestore';

export type UserRole = 'customer' | 'artist' | 'parent' | 'student';
export type Currency = 'USD' | 'INR' | 'EUR' | 'GBP';
export type ArtMotif =
  | 'cave-horizon'
  | 'abstract-ochre'
  | 'botanical-wash'
  | 'cobalt-waves'
  | 'charcoal-study'
  | 'fluid-terracotta'
  | 'kids-constellation'
  | 'portrait-lines'
  | 'caricature-ink'
  | 'sculpture-arches'
  | 'digital-prism'
  | 'resin-geode';

export type PaletteKey =
  | 'cave-gold'
  | 'cerulean'
  | 'vermilion'
  | 'forest'
  | 'charcoal'
  | 'amber-dusk';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  phone?: string;
  photoURL?: string;
  role: UserRole;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ArtistProfile {
  id: string;
  ownerId: string;
  slug: string;
  name: string;
  location: string;
  headline?: string;
  bio: string;
  experienceYears: number;
  specializations: string[];
  skills?: string[];
  workshopsOffered?: string[];
  onlineTeaching: boolean;
  offlineTeaching: boolean;
  website?: string;
  instagram?: string;
  introVideoUrl?: string;
  palette?: PaletteKey;
  artMotif?: ArtMotif;
  imageUrl?: string;
  verified: boolean;
  status: 'pending' | 'approved' | 'rejected' | 'suspended';
  isSample?: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ArtistApplication {
  id: string;
  ownerId: string;
  artistId: string;
  fullName: string;
  email: string;
  phone: string;
  notes?: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ArtworkItem {
  id: string;
  ownerId: string;
  artistId: string;
  artistName: string;
  title: string;
  category: string;
  medium: string;
  dimensions: string;
  collectionName?: string;
  price: number;
  currency: Currency;
  available: boolean;
  description: string;
  artMotif: ArtMotif;
  palette: PaletteKey;
  imageUrl?: string;
  status: 'pending' | 'approved' | 'hidden';
  isSample?: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface WorkshopItem {
  id: string;
  instructorId: string;
  instructorName: string;
  title: string;
  category: string;
  description: string;
  dateStr: string;
  startTime: string;
  endTime: string;
  venue: string;
  format: 'online' | 'offline' | 'hybrid';
  ageGroup: string;
  skillLevel: 'All Levels' | 'Beginner' | 'Intermediate' | 'Advanced';
  materials?: string;
  price: number;
  currency: Currency;
  capacity: number;
  bookedSeats: number;
  cancellationPolicy?: string;
  artMotif?: ArtMotif;
  palette?: PaletteKey;
  imageUrl?: string;
  status: 'pending' | 'published' | 'cancelled';
  isSample?: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface BookingItem {
  id: string;
  userId: string;
  workshopId: string;
  workshopTitle: string;
  instructorId: string;
  dateStr: string;
  participantsCount: number;
  participantName: string;
  participantEmail: string;
  participantPhone?: string;
  couponCode?: string;
  totalAmount: number;
  currency: Currency;
  status: 'pending_payment' | 'confirmed' | 'cancelled' | 'refund_requested' | 'refunded';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface CourseItem {
  id: string;
  instructorId: string;
  instructorName: string;
  title: string;
  category: string;
  description: string;
  outcomes?: string[];
  lessonsCount: number;
  durationLabel: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';
  price: number;
  currency: Currency;
  liveSchedule?: string;
  artMotif?: ArtMotif;
  palette?: PaletteKey;
  imageUrl?: string;
  status: 'pending' | 'published' | 'archived';
  isSample?: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface EnrollmentItem {
  id: string;
  userId: string;
  courseId: string;
  courseTitle: string;
  completedLessons: string[];
  progressPercent: number;
  certificateIssued: boolean;
  status: 'active' | 'completed';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface KidsEntryItem {
  id: string;
  guardianUid: string;
  childFirstName: string;
  ageBand: '4-6' | '7-9' | '10-12' | '13-15';
  title: string;
  challengeName?: string;
  parentalConsent: boolean;
  artMotif: ArtMotif;
  palette: PaletteKey;
  imageUrl?: string;
  status: 'pending' | 'approved' | 'rejected';
  isSample?: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface InquiryItem {
  id: string;
  userId: string;
  serviceType: string;
  targetId?: string;
  name: string;
  email: string;
  phone?: string;
  eventDate?: string;
  location?: string;
  guestCount?: number;
  budgetRange?: string;
  notes: string;
  status: 'new' | 'quoted' | 'booked' | 'closed';
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ReviewItem {
  id: string;
  userId: string;
  userName: string;
  targetType: 'artist' | 'workshop' | 'course';
  targetId: string;
  rating: number;
  comment: string;
  status: 'published' | 'hidden';
  createdAt?: Timestamp;
}

export interface CouponItem {
  id: string;
  code: string;
  percentOff: number;
  active: boolean;
  description?: string;
  updatedAt?: Timestamp;
}

export interface MessageItem {
  id: string;
  userId: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  type: 'contact' | 'waitlist';
  status: 'new' | 'resolved';
  createdAt?: Timestamp;
}

export interface SavedItem {
  id: string;
  userId: string;
  targetType: 'artist' | 'artwork' | 'workshop' | 'course';
  targetId: string;
  title: string;
  subtitle?: string;
  createdAt?: Timestamp;
}

export type PageRoute =
  | { page: 'home' }
  | { page: 'artists' }
  | { page: 'artist-detail'; slug: string }
  | { page: 'artist-register' }
  | { page: 'gallery' }
  | { page: 'artwork-detail'; id: string }
  | { page: 'workshops' }
  | { page: 'workshop-detail'; id: string }
  | { page: 'courses' }
  | { page: 'course-detail'; id: string }
  | { page: 'kids' }
  | { page: 'programs' }
  | { page: 'caricatures' }
  | { page: 'events' }
  | { page: 'community' }
  | { page: 'about' }
  | { page: 'contact' }
  | { page: 'faqs' }
  | { page: 'policy'; kind: 'privacy' | 'terms' | 'refunds' }
  | { page: 'auth' }
  | { page: 'dashboard'; tab?: 'overview' | 'bookings' | 'courses' | 'saved' | 'inquiries' | 'kids' | 'settings' }
  | { page: 'artist-dashboard' }
  | { page: 'admin' };
