import { useCallback, useEffect, useState } from 'react';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import type {
  ArtistProfile,
  ArtworkItem,
  CourseItem,
  KidsEntryItem,
  WorkshopItem,
} from '../lib/types';
import {
  SHOWCASE_ARTISTS,
  SHOWCASE_ARTWORKS,
  SHOWCASE_COURSES,
  SHOWCASE_KIDS_ENTRIES,
  SHOWCASE_WORKSHOPS,
} from '../data/showcaseCatalog';

export interface CatalogState {
  artists: ArtistProfile[];
  artworks: ArtworkItem[];
  workshops: WorkshopItem[];
  courses: CourseItem[];
  kidsEntries: KidsEntryItem[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useCatalog(): CatalogState {
  const [liveArtists, setLiveArtists] = useState<ArtistProfile[]>([]);
  const [liveArtworks, setLiveArtworks] = useState<ArtworkItem[]>([]);
  const [liveWorkshops, setLiveWorkshops] = useState<WorkshopItem[]>([]);
  const [liveCourses, setLiveCourses] = useState<CourseItem[]>([]);
  const [liveKids, setLiveKids] = useState<KidsEntryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [artistsSnap, artSnap, wsSnap, courseSnap, kidsSnap] = await Promise.all([
        getDocs(query(collection(db, 'artists'), where('status', '==', 'approved'), limit(40))),
        getDocs(query(collection(db, 'artworks'), where('status', '==', 'approved'), limit(60))),
        getDocs(query(collection(db, 'workshops'), where('status', '==', 'published'), limit(40))),
        getDocs(query(collection(db, 'courses'), where('status', '==', 'published'), limit(40))),
        getDocs(query(collection(db, 'kidsEntries'), where('status', '==', 'approved'), limit(40))),
      ]);

      setLiveArtists(
        artistsSnap.docs.map((d) => ({ ...(d.data() as Omit<ArtistProfile, 'id'>), id: d.id }))
      );
      setLiveArtworks(
        artSnap.docs.map((d) => ({ ...(d.data() as Omit<ArtworkItem, 'id'>), id: d.id }))
      );
      setLiveWorkshops(
        wsSnap.docs.map((d) => ({ ...(d.data() as Omit<WorkshopItem, 'id'>), id: d.id }))
      );
      setLiveCourses(
        courseSnap.docs.map((d) => ({ ...(d.data() as Omit<CourseItem, 'id'>), id: d.id }))
      );
      setLiveKids(
        kidsSnap.docs.map((d) => ({ ...(d.data() as Omit<KidsEntryItem, 'id'>), id: d.id }))
      );
    } catch (err) {
      console.warn('Public catalog fetch note:', err);
      setError('Showing curated studio showcase while live catalog syncs.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  // Deduplicate by ID so seeded live records cleanly replace sample previews
  const merge = <T extends { id: string }>(live: T[], sample: T[]): T[] => {
    const ids = new Set(live.map((x) => x.id));
    return [...live, ...sample.filter((s) => !ids.has(s.id))];
  };

  return {
    artists: merge(liveArtists, SHOWCASE_ARTISTS),
    artworks: merge(liveArtworks, SHOWCASE_ARTWORKS),
    workshops: merge(liveWorkshops, SHOWCASE_WORKSHOPS),
    courses: merge(liveCourses, SHOWCASE_COURSES),
    kidsEntries: merge(liveKids, SHOWCASE_KIDS_ENTRIES),
    loading,
    error,
    refresh: fetchAll,
  };
}
