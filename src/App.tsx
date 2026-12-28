import React, { useEffect, useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { useCatalog } from './hooks/useCatalog';
import type { PageRoute } from './lib/types';

import { HomePage } from './pages/HomePage';
import {
  ArtistDetailPage,
  ArtistRegisterPage,
  ArtistsPage,
  ArtworkDetailPage,
  GalleryPage,
} from './pages/ArtistsAndGalleryPages';
import { WorkshopDetailPage, WorkshopsPage } from './pages/WorkshopsPages';
import { CourseDetailPage, CoursesPage } from './pages/CoursesPages';
import { CaricaturesPage } from './pages/KidsAndLiveArtPages';
import { YoungArtistsAtelierPage } from './pages/YoungArtistsAtelierPage';
import {
  AboutPage,
  AuthPage,
  CommunityPage,
  ContactPage,
  FaqsPage,
  PolicyPage,
} from './pages/CommunityAndInfoPages';
import { CustomerDashboard } from './pages/CustomerDashboard';
import { ArtistDashboard } from './pages/ArtistDashboard';
import { AdminDashboard } from './pages/AdminDashboard';

import { MotionConfig } from 'framer-motion';

function routeToHash(r: PageRoute): string {
  switch (r.page) {
    case 'home': return '#/';
    case 'artist-detail': return `#/artists/${r.slug}`;
    case 'artwork-detail': return `#/gallery/${r.id}`;
    case 'workshop-detail': return `#/workshops/${r.id}`;
    case 'course-detail': return `#/courses/${r.id}`;
    case 'policy': return `#/policy/${r.kind}`;
    case 'dashboard': return r.tab ? `#/dashboard/${r.tab}` : '#/dashboard';
    default: return `#/${r.page}`;
  }
}

function hashToRoute(hash: string): PageRoute {
  const clean = hash.replace(/^#\/?/, '').trim();
  if (!clean) return { page: 'home' };
  const parts = clean.split('/');
  const first = parts[0];
  if (first === 'artists' && parts[1]) return { page: 'artist-detail', slug: parts[1] };
  if (first === 'gallery' && parts[1]) return { page: 'artwork-detail', id: parts[1] };
  if (first === 'workshops' && parts[1]) return { page: 'workshop-detail', id: parts[1] };
  if (first === 'courses' && parts[1]) return { page: 'course-detail', id: parts[1] };
  if (first === 'policy' && (parts[1] === 'privacy' || parts[1] === 'terms' || parts[1] === 'refunds')) {
    return { page: 'policy', kind: parts[1] };
  }
  if (first === 'dashboard') {
    const t = parts[1] as 'overview' | 'bookings' | 'courses' | 'saved' | 'inquiries' | 'kids' | 'settings' | undefined;
    return { page: 'dashboard', tab: t };
  }
  const simplePages: PageRoute['page'][] = [
    'artists',
    'artist-register',
    'gallery',
    'workshops',
    'courses',
    'kids',
    'programs',
    'caricatures',
    'events',
    'community',
    'about',
    'contact',
    'faqs',
    'auth',
    'artist-dashboard',
    'admin',
  ];
  if (simplePages.includes(first as PageRoute['page'])) {
    return { page: first } as PageRoute;
  }
  return { page: 'home' };
}

const AppShell: React.FC = () => {
  const [route, setRoute] = useState<PageRoute>(() => hashToRoute(window.location.hash));
  const catalog = useCatalog();

  useEffect(() => {
    const onHash = () => setRoute(hashToRoute(window.location.hash));
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    if (route.page === 'programs') {
      const t = window.setTimeout(() => {
        document.getElementById('atelier-programs')?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
      return () => window.clearTimeout(t);
    }
  }, [route.page]);

  const navigate = (next: PageRoute) => {
    const hash = routeToHash(next);
    if (window.location.hash !== hash) {
      window.location.hash = hash;
    }
    setRoute(next);
    if (next.page !== 'programs') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const renderPage = () => {
    switch (route.page) {
      case 'home':
        return (
          <HomePage
            artists={catalog.artists}
            artworks={catalog.artworks}
            workshops={catalog.workshops}
            courses={catalog.courses}
            navigate={navigate}
          />
        );
      case 'artists':
        return <ArtistsPage artists={catalog.artists} navigate={navigate} />;
      case 'artist-detail':
        return (
          <ArtistDetailPage
            slug={route.slug}
            artists={catalog.artists}
            artworks={catalog.artworks}
            workshops={catalog.workshops}
            navigate={navigate}
          />
        );
      case 'artist-register':
        return <ArtistRegisterPage navigate={navigate} onCreated={catalog.refresh} />;
      case 'gallery':
        return <GalleryPage artworks={catalog.artworks} navigate={navigate} />;
      case 'artwork-detail':
        return <ArtworkDetailPage id={route.id} artworks={catalog.artworks} navigate={navigate} />;
      case 'workshops':
        return <WorkshopsPage workshops={catalog.workshops} navigate={navigate} />;
      case 'workshop-detail':
        return (
          <WorkshopDetailPage
            id={route.id}
            workshops={catalog.workshops}
            navigate={navigate}
            onRefresh={catalog.refresh}
          />
        );
      case 'courses':
        return <CoursesPage courses={catalog.courses} navigate={navigate} />;
      case 'course-detail':
        return <CourseDetailPage id={route.id} courses={catalog.courses} navigate={navigate} />;
      case 'kids':
      case 'programs':
        return (
          <YoungArtistsAtelierPage
            kidsEntries={catalog.kidsEntries}
            artworks={catalog.artworks}
            artists={catalog.artists}
            workshops={catalog.workshops}
            navigate={navigate}
          />
        );
      case 'caricatures':
      case 'events':
        return <CaricaturesPage />;
      case 'community':
        return <CommunityPage artworks={catalog.artworks} navigate={navigate} />;
      case 'about':
        return <AboutPage navigate={navigate} />;
      case 'contact':
        return <ContactPage />;
      case 'faqs':
        return <FaqsPage />;
      case 'policy':
        return <PolicyPage kind={route.kind} />;
      case 'auth':
        return <AuthPage navigate={navigate} />;
      case 'dashboard':
        return <CustomerDashboard initialTab={route.tab} navigate={navigate} />;
      case 'artist-dashboard':
        return <ArtistDashboard navigate={navigate} onRefresh={catalog.refresh} />;
      case 'admin':
        return <AdminDashboard onRefresh={catalog.refresh} />;
    }
  };

  return (
    <Layout route={route} navigate={navigate}>
      {renderPage()}
    </Layout>
  );
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary>
        <AuthProvider>
          <AppShell />
        </AuthProvider>
      </ErrorBoundary>
    </MotionConfig>
  );
}
