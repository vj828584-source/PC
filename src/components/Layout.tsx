import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { PageRoute } from '../lib/types';
import { useAuth } from '../context/AuthContext';

interface LayoutProps {
  route: PageRoute;
  navigate: (next: PageRoute) => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ route, navigate, children }) => {
  const { user, isAdmin } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { label: string; target: PageRoute; active: boolean }[] = [
    { label: 'Artists', target: { page: 'artists' }, active: route.page === 'artists' || route.page === 'artist-detail' },
    { label: 'Workshops', target: { page: 'workshops' }, active: route.page === 'workshops' || route.page === 'workshop-detail' },
    { label: 'Gallery', target: { page: 'gallery' }, active: route.page === 'gallery' || route.page === 'artwork-detail' },
    { label: 'Courses', target: { page: 'courses' }, active: route.page === 'courses' || route.page === 'course-detail' },
    { label: 'Kids', target: { page: 'kids' }, active: route.page === 'kids' },
  ];

  const handleGo = (target: PageRoute) => {
    setMobileMenuOpen(false);
    navigate(target);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F5] text-[#1C1917]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#FBF9F5]/95 backdrop-blur-md border-b border-[#E3DACB]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand mark + single-line wordmark */}
          <button
            onClick={() => handleGo({ page: 'home' })}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer group"
            aria-label="Painting Cave Home"
          >
            <img
              src="/assets/aistudio/image_cf31c184.png"
              alt="Painting Cave Logo"
              className="w-9 h-9 object-contain rounded-sm mix-blend-multiply"
            />
            <span className="font-display text-lg font-semibold tracking-tight text-[#1C1917] whitespace-nowrap shrink-0">
              Painting Cave
            </span>
          </button>

          {/* Zone 2: 5 clean single-line text links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#57534E]" aria-label="Primary">
            {navItems.map((item) => (
              <button
                key={item.label}
                onClick={() => handleGo(item.target)}
                className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  item.active
                    ? 'text-[#1C1917] after:content-[""] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[1.5px] after:bg-[#C88A16]'
                    : 'hover:text-[#1C1917]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 primary action + mobile menu toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => handleGo(user ? { page: 'dashboard' } : { page: 'auth' })}
              className="px-4 py-2 text-xs font-semibold tracking-wide bg-[#1C1917] text-[#FBF9F5] hover:bg-[#3A332E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {user ? (isAdmin ? 'Admin & Studio' : 'My Account') : 'Sign In'}
            </button>
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 text-[#1C1917] cursor-pointer"
              aria-label="Toggle Menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#E3DACB] bg-[#FBF9F5] px-5 py-4">
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <button
                  key={item.label}
                  onClick={() => handleGo(item.target)}
                  className="text-left py-2.5 text-base font-medium text-[#1C1917] border-b border-[#E3DACB]/60 cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
              <button
                onClick={() => handleGo({ page: 'caricatures' })}
                className="text-left py-2.5 text-base font-medium text-[#1C1917] border-b border-[#E3DACB]/60 cursor-pointer"
              >
                Live Art &amp; Caricatures
              </button>
              <button
                onClick={() => handleGo({ page: 'community' })}
                className="text-left py-2.5 text-base font-medium text-[#1C1917] border-b border-[#E3DACB]/60 cursor-pointer"
              >
                Community
              </button>
              <button
                onClick={() => handleGo({ page: 'artist-register' })}
                className="text-left py-2.5 text-base font-medium text-[#0E7490] cursor-pointer"
              >
                Join as an Artist
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Comprehensive Editorial Footer */}
      <footer className="bg-[#1C1917] text-[#F1ECE3] border-t border-[#292524] mt-20">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-12 border-b border-[#3A332E]">
            <div className="md:col-span-4 space-y-4">
              <div className="flex items-center gap-3">
                <div className="bg-[#FBF9F5] p-1.5 rounded-sm">
                  <img
                    src="/assets/aistudio/image_cf31c184.png"
                    alt="Painting Cave"
                    className="w-10 h-10 object-contain"
                  />
                </div>
                <span className="font-display text-2xl font-medium tracking-tight text-[#FBF9F5]">
                  Painting Cave
                </span>
              </div>
              <p className="text-sm text-[#D6CEBE] leading-relaxed max-w-sm">
                Enter the Cave. Discover Your Creativity. A global home for verified artists, tactile
                workshops, structured art education, young makers, and live event sketching.
              </p>
              <p className="text-xs text-[#A8A29E] tracking-wide">
                Paint · Create · Connect
              </p>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h3 className="text-xs font-semibold tracking-wider text-[#D99B26]">Explore</h3>
              <ul className="space-y-2.5 text-sm text-[#D6CEBE]">
                <li><button onClick={() => navigate({ page: 'artists' })} className="hover:text-[#FBF9F5] cursor-pointer">Discover Artists</button></li>
                <li><button onClick={() => navigate({ page: 'gallery' })} className="hover:text-[#FBF9F5] cursor-pointer">Art Gallery</button></li>
                <li><button onClick={() => navigate({ page: 'workshops' })} className="hover:text-[#FBF9F5] cursor-pointer">Workshops</button></li>
                <li><button onClick={() => navigate({ page: 'courses' })} className="hover:text-[#FBF9F5] cursor-pointer">Online Art School</button></li>
                <li><button onClick={() => navigate({ page: 'kids' })} className="hover:text-[#FBF9F5] cursor-pointer">Kids Creative World</button></li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="text-xs font-semibold tracking-wider text-[#D99B26]">Artists &amp; Events</h3>
              <ul className="space-y-2.5 text-sm text-[#D6CEBE]">
                <li><button onClick={() => navigate({ page: 'artist-register' })} className="hover:text-[#FBF9F5] cursor-pointer">Join as an Artist</button></li>
                <li><button onClick={() => navigate({ page: 'artist-dashboard' })} className="hover:text-[#FBF9F5] cursor-pointer">Artist Studio Dashboard</button></li>
                <li><button onClick={() => navigate({ page: 'caricatures' })} className="hover:text-[#FBF9F5] cursor-pointer">Live Art &amp; Caricatures</button></li>
                <li><button onClick={() => navigate({ page: 'community' })} className="hover:text-[#FBF9F5] cursor-pointer">Community &amp; Stories</button></li>
                {isAdmin && (
                  <li><button onClick={() => navigate({ page: 'admin' })} className="text-[#D99B26] hover:text-[#FBF9F5] cursor-pointer">Admin Control Panel</button></li>
                )}
              </ul>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h3 className="text-xs font-semibold tracking-wider text-[#D99B26]">Platform</h3>
              <ul className="space-y-2.5 text-sm text-[#D6CEBE]">
                <li><button onClick={() => navigate({ page: 'about' })} className="hover:text-[#FBF9F5] cursor-pointer">About Painting Cave</button></li>
                <li><button onClick={() => navigate({ page: 'contact' })} className="hover:text-[#FBF9F5] cursor-pointer">Contact Us</button></li>
                <li><button onClick={() => navigate({ page: 'faqs' })} className="hover:text-[#FBF9F5] cursor-pointer">FAQs</button></li>
                <li><button onClick={() => navigate({ page: 'policy', kind: 'privacy' })} className="hover:text-[#FBF9F5] cursor-pointer">Privacy Policy</button></li>
                <li><button onClick={() => navigate({ page: 'policy', kind: 'terms' })} className="hover:text-[#FBF9F5] cursor-pointer">Terms &amp; Conditions</button></li>
                <li><button onClick={() => navigate({ page: 'policy', kind: 'refunds' })} className="hover:text-[#FBF9F5] cursor-pointer">Cancellation &amp; Refunds</button></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#A8A29E]">
            <p>© {new Date().getFullYear()} Painting Cave. All rights reserved.</p>
            <p>Payments, email notifications, and live video classrooms are integration-ready.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
