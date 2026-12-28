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
    { label: 'Gallery', target: { page: 'gallery' }, active: route.page === 'gallery' || route.page === 'artwork-detail' },
    { label: 'Artists', target: { page: 'artists' }, active: route.page === 'artists' || route.page === 'artist-detail' },
    { label: 'Workshops', target: { page: 'workshops' }, active: route.page === 'workshops' || route.page === 'workshop-detail' },
    { label: 'Courses', target: { page: 'courses' }, active: route.page === 'courses' || route.page === 'course-detail' },
    { label: 'Atelier', target: { page: 'kids' }, active: route.page === 'kids' || route.page === 'programs' },
  ];

  const handleGo = (target: PageRoute) => {
    setMobileMenuOpen(false);
    navigate(target);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F1E9] text-[#20201E] font-manrope">
      {/* Strict 3-Zone Editorial Top Bar */}
      <header className="sticky top-0 z-40 bg-[#F5F1E9]/95 backdrop-blur-md border-b border-[#D8C7AE]/80">
        <div className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 h-[72px] flex items-center justify-between gap-6">
          {/* Zone 1: Brand mark + single-line wordmark */}
          <button
            onClick={() => handleGo({ page: 'home' })}
            className="flex items-center gap-3 whitespace-nowrap shrink-0 cursor-pointer group"
            aria-label="Painting Cave Home"
          >
            <img
              src="/assets/aistudio/image_cf31c184.png"
              alt="Painting Cave Logo"
              className="w-9 h-9 object-contain mix-blend-multiply"
            />
            <span className="font-atelier text-2xl font-medium tracking-[0.02em] text-[#20201E] whitespace-nowrap shrink-0">
              Painting Cave
            </span>
          </button>

          {/* Zone 2: 5 crisp single-line navigation links */}
          <nav className="hidden md:flex items-center gap-8 text-[12px] font-medium tracking-[0.1em] uppercase text-[#5B554D]" aria-label="Primary">
            {navItems.map((item) => (
              <button
                key={item.label}
                onClick={() => handleGo(item.target)}
                className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  item.active
                    ? 'text-[#20201E] after:content-[""] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[1.5px] after:bg-[#B69A69]'
                    : 'hover:text-[#20201E]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 primary action + drawer toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => handleGo(user ? { page: 'dashboard' } : { page: 'auth' })}
              className="px-5 py-2.5 text-[11px] font-semibold tracking-[0.14em] uppercase bg-[#20201E] text-[#F5F1E9] hover:bg-[#46382E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {user ? (isAdmin ? 'Admin Studio' : 'My Account') : 'Enter / Sign In'}
            </button>
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 text-[#20201E] cursor-pointer"
              aria-label="Toggle Menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#D8C7AE] bg-[#F5F1E9] px-5 py-5">
            <div className="flex flex-col divide-y divide-[#D8C7AE]/60">
              <button
                onClick={() => handleGo({ page: 'home' })}
                className="text-left py-3 font-atelier text-xl text-[#20201E] cursor-pointer"
              >
                Home
              </button>
              {navItems.map((item) => (
                <button
                  key={item.label}
                  onClick={() => handleGo(item.target)}
                  className="text-left py-3 font-atelier text-xl text-[#20201E] cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
              <button
                onClick={() => handleGo({ page: 'programs' })}
                className="text-left py-3 font-atelier text-xl text-[#20201E] cursor-pointer"
              >
                Art Programs
              </button>
              <button
                onClick={() => handleGo({ page: 'caricatures' })}
                className="text-left py-3 font-atelier text-xl text-[#20201E] cursor-pointer"
              >
                Live Art &amp; Caricatures
              </button>
              <button
                onClick={() => handleGo({ page: 'community' })}
                className="text-left py-3 font-atelier text-xl text-[#20201E] cursor-pointer"
              >
                Community
              </button>
              <button
                onClick={() => handleGo({ page: 'about' })}
                className="text-left py-3 font-atelier text-xl text-[#20201E] cursor-pointer"
              >
                About the Cave
              </button>
              <button
                onClick={() => handleGo({ page: 'contact' })}
                className="text-left py-3 font-atelier text-xl text-[#20201E] cursor-pointer"
              >
                Contact
              </button>
              <button
                onClick={() => handleGo({ page: 'artist-register' })}
                className="text-left py-3 font-manrope text-xs font-semibold tracking-[0.14em] uppercase text-[#713B42] cursor-pointer"
              >
                Join as an Artist
              </button>
              {isAdmin && (
                <button
                  onClick={() => handleGo({ page: 'admin' })}
                  className="text-left py-3 font-manrope text-xs font-semibold tracking-[0.14em] uppercase text-[#B69A69] cursor-pointer"
                >
                  Admin Control Panel
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Deep Cave Charcoal Architectural Footer */}
      <footer className="bg-[#20201E] text-[#F5F1E9] border-t border-[#46382E] relative overflow-hidden">
        <div className="absolute inset-0 cave-ambient-glow pointer-events-none" />
        <div className="relative max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 py-20">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-14 border-b border-[#46382E]">
            <div className="md:col-span-4 space-y-5">
              <div className="flex items-center gap-3.5">
                <div className="bg-[#F5F1E9] p-1.5">
                  <img
                    src="/assets/aistudio/image_cf31c184.png"
                    alt="Painting Cave"
                    className="w-10 h-10 object-contain"
                  />
                </div>
                <span className="font-atelier text-3xl font-medium tracking-[0.02em] text-[#F5F1E9]">
                  Painting Cave
                </span>
              </div>
              <p className="text-sm text-[#D8C7AE] leading-relaxed max-w-sm">
                Enter the Cave. Unleash Your Imagination. A sanctuary for contemporary art,
                verified artists, immersive workshops, online study, live sketching, and the Young
                Artists Atelier.
              </p>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#B69A69]">
                Paint · Create · Connect
              </p>
            </div>

            <div className="md:col-span-2 space-y-4">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#B69A69]">Explore</h3>
              <ul className="space-y-3 text-sm text-[#D8C7AE]">
                <li><button onClick={() => navigate({ page: 'artists' })} className="hover:text-[#F5F1E9] transition-colors cursor-pointer">Artists of the Cave</button></li>
                <li><button onClick={() => navigate({ page: 'gallery' })} className="hover:text-[#F5F1E9] transition-colors cursor-pointer">The Art Gallery</button></li>
                <li><button onClick={() => navigate({ page: 'workshops' })} className="hover:text-[#F5F1E9] transition-colors cursor-pointer">Workshops</button></li>
                <li><button onClick={() => navigate({ page: 'courses' })} className="hover:text-[#F5F1E9] transition-colors cursor-pointer">Online Art School</button></li>
                <li><button onClick={() => navigate({ page: 'kids' })} className="hover:text-[#F5F1E9] transition-colors cursor-pointer">Young Artists Atelier</button></li>
                <li><button onClick={() => navigate({ page: 'programs' })} className="hover:text-[#F5F1E9] transition-colors cursor-pointer">Art Programs</button></li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-4">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#B69A69]">Studios &amp; Events</h3>
              <ul className="space-y-3 text-sm text-[#D8C7AE]">
                <li><button onClick={() => navigate({ page: 'artist-register' })} className="hover:text-[#F5F1E9] transition-colors cursor-pointer">Join as an Artist</button></li>
                <li><button onClick={() => navigate({ page: 'artist-dashboard' })} className="hover:text-[#F5F1E9] transition-colors cursor-pointer">Artist Studio Dashboard</button></li>
                <li><button onClick={() => navigate({ page: 'caricatures' })} className="hover:text-[#F5F1E9] transition-colors cursor-pointer">Live Art &amp; Caricatures</button></li>
                <li><button onClick={() => navigate({ page: 'events' })} className="hover:text-[#F5F1E9] transition-colors cursor-pointer">Custom Commissions &amp; Events</button></li>
                <li><button onClick={() => navigate({ page: 'community' })} className="hover:text-[#F5F1E9] transition-colors cursor-pointer">The Cave Community</button></li>
                {isAdmin && (
                  <li><button onClick={() => navigate({ page: 'admin' })} className="text-[#B69A69] hover:text-[#F5F1E9] transition-colors cursor-pointer">Admin Control Panel</button></li>
                )}
              </ul>
            </div>

            <div className="md:col-span-3 space-y-4">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#B69A69]">Institution</h3>
              <ul className="space-y-3 text-sm text-[#D8C7AE]">
                <li><button onClick={() => navigate({ page: 'about' })} className="hover:text-[#F5F1E9] transition-colors cursor-pointer">About Painting Cave</button></li>
                <li><button onClick={() => navigate({ page: 'contact' })} className="hover:text-[#F5F1E9] transition-colors cursor-pointer">Contact &amp; Inquiries</button></li>
                <li><button onClick={() => navigate({ page: 'faqs' })} className="hover:text-[#F5F1E9] transition-colors cursor-pointer">FAQs</button></li>
                <li><button onClick={() => navigate({ page: 'policy', kind: 'privacy' })} className="hover:text-[#F5F1E9] transition-colors cursor-pointer">Privacy Policy</button></li>
                <li><button onClick={() => navigate({ page: 'policy', kind: 'terms' })} className="hover:text-[#F5F1E9] transition-colors cursor-pointer">Terms &amp; Conditions</button></li>
                <li><button onClick={() => navigate({ page: 'policy', kind: 'refunds' })} className="hover:text-[#F5F1E9] transition-colors cursor-pointer">Cancellation &amp; Refunds</button></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#D8C7AE]/75">
            <p>© {new Date().getFullYear()} Painting Cave. All rights reserved.</p>
            <p>Where Creativity Finds Its World.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
