import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { PageRoute } from '../lib/types';
import { useAuth } from '../context/AuthContext';
import { ArtisticCursor } from './ArtisticCursor';
import { CaveDivider, LivingPaintRibbon } from './CaveGraphics';

interface LayoutProps {
  route: PageRoute;
  navigate: (next: PageRoute) => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ route, navigate, children }) => {
  const { user, isAdmin } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { label: string; target: PageRoute; active: boolean; dotColor: string }[] = [
    { label: 'Kids Cave', target: { page: 'kids' }, active: route.page === 'kids' || route.page === 'programs', dotColor: '#FF6655' },
    { label: 'Artist Cave', target: { page: 'artists' }, active: route.page === 'artists' || route.page === 'artist-detail', dotColor: '#465BEA' },
    { label: 'Workshops', target: { page: 'workshops' }, active: route.page === 'workshops' || route.page === 'workshop-detail', dotColor: '#D5F16A' },
    { label: 'Gallery', target: { page: 'gallery' }, active: route.page === 'gallery' || route.page === 'artwork-detail', dotColor: '#B9A7E8' },
    { label: 'Courses', target: { page: 'courses' }, active: route.page === 'courses' || route.page === 'course-detail', dotColor: '#C77A45' },
  ];

  const handleGo = (target: PageRoute) => {
    setMobileMenuOpen(false);
    navigate(target);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F0E5] text-[#19191B] font-manrope has-art-cursor">
      <ArtisticCursor />

      {/* Strict 3-Zone Expressive Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-[#F6F0E5]/92 backdrop-blur-md border-b border-[#19191B]/12">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 h-[74px] flex items-center justify-between gap-6">
          {/* Zone 1: Brand mark + single-line wordmark */}
          <button
            onClick={() => handleGo({ page: 'home' })}
            className="flex items-center gap-3 whitespace-nowrap shrink-0 cursor-pointer group"
            aria-label="Painting Cave Home"
          >
            <img
              src="/assets/aistudio/image_cf31c184.png"
              alt="Painting Cave Logo"
              className="w-10 h-10 object-contain mix-blend-multiply transition-transform duration-300 group-hover:rotate-[-4deg]"
            />
            <span className="font-cave text-lg sm:text-xl font-bold tracking-[-0.02em] text-[#19191B] whitespace-nowrap shrink-0">
              Painting Cave
            </span>
          </button>

          {/* Zone 2: 5 crisp single-line Creative Doorway links */}
          <nav className="hidden md:flex items-center gap-7 lg:gap-8 text-[12px] font-semibold tracking-[0.06em] text-[#555049]" aria-label="Primary">
            {navItems.map((item) => (
              <button
                key={item.label}
                onClick={() => handleGo(item.target)}
                className={`relative py-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  item.active ? 'text-[#19191B]' : 'hover:text-[#19191B]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-[2.5px] transition-transform duration-300 origin-left ${
                    item.active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                  }`}
                  style={{ backgroundColor: item.dotColor }}
                />
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 primary CTA + mobile menu toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => handleGo(user ? { page: 'dashboard' } : { page: 'auth' })}
              className="px-5 py-2.5 text-[11px] font-bold tracking-[0.12em] uppercase bg-[#19191B] text-[#F6F0E5] hover:bg-[#465BEA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {user ? (isAdmin ? 'Admin Studio' : 'My Account') : 'Enter Cave'}
            </button>
            <button
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 text-[#19191B] cursor-pointer"
              aria-label="Toggle Menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#19191B]/12 bg-[#F6F0E5] px-5 py-6">
            <div className="flex flex-col divide-y divide-[#19191B]/10">
              <button
                onClick={() => handleGo({ page: 'home' })}
                className="text-left py-3 font-cave text-xl font-bold text-[#19191B] cursor-pointer"
              >
                Infinite Cave (Home)
              </button>
              {navItems.map((item) => (
                <button
                  key={item.label}
                  onClick={() => handleGo(item.target)}
                  className="text-left py-3 font-cave text-xl font-bold text-[#19191B] flex items-center justify-between cursor-pointer"
                >
                  <span>{item.label}</span>
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: item.dotColor }}
                  />
                </button>
              ))}
              <button
                onClick={() => handleGo({ page: 'caricatures' })}
                className="text-left py-3 font-cave text-xl font-bold text-[#19191B] cursor-pointer"
              >
                Live Art &amp; Caricatures
              </button>
              <button
                onClick={() => handleGo({ page: 'community' })}
                className="text-left py-3 font-cave text-xl font-bold text-[#19191B] cursor-pointer"
              >
                Community
              </button>
              <button
                onClick={() => handleGo({ page: 'about' })}
                className="text-left py-3 font-cave text-xl font-bold text-[#19191B] cursor-pointer"
              >
                About Painting Cave
              </button>
              <button
                onClick={() => handleGo({ page: 'contact' })}
                className="text-left py-3 font-cave text-xl font-bold text-[#19191B] cursor-pointer"
              >
                Contact
              </button>
              <button
                onClick={() => handleGo({ page: 'artist-register' })}
                className="text-left py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-[#465BEA] cursor-pointer"
              >
                Join as an Artist →
              </button>
              {isAdmin && (
                <button
                  onClick={() => handleGo({ page: 'admin' })}
                  className="text-left py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#FF6655] cursor-pointer"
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

      {/* Organic Cave Transition Into Deep Ink Footer */}
      <CaveDivider variant="cave-arch" bottomColor="#19191B" />

      {/* Living Art Cave Deep Ink Footer */}
      <footer className="bg-[#19191B] text-[#F6F0E5] relative overflow-hidden">
        <div className="absolute inset-x-0 top-6 opacity-25 pointer-events-none">
          <LivingPaintRibbon className="w-full h-36" />
        </div>

        <div className="relative max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 pt-16 pb-16">
          <div className="pb-12 mb-12 border-b border-[#F6F0E5]/15 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
            <h2 className="font-cave text-4xl sm:text-6xl font-bold leading-[0.98] tracking-[-0.03em] max-w-3xl">
              Painting Cave is not just a website about art.{' '}
              <span className="font-atelier italic font-normal text-[#D5F16A]">
                It is a world that makes people feel art.
              </span>
            </h2>
            <button
              onClick={() => navigate({ page: 'workshops' })}
              className="self-start lg:self-end px-7 py-4 bg-[#D5F16A] text-[#19191B] text-xs font-bold uppercase tracking-[0.14em] hover:bg-[#FF6655] hover:text-[#F6F0E5] transition-colors cursor-pointer whitespace-nowrap"
            >
              Book a Creative Session
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-12 border-b border-[#F6F0E5]/15">
            <div className="md:col-span-4 space-y-5">
              <div className="flex items-center gap-3.5">
                <div className="bg-[#F6F0E5] p-1.5">
                  <img
                    src="/assets/aistudio/image_cf31c184.png"
                    alt="Painting Cave"
                    className="w-10 h-10 object-contain"
                  />
                </div>
                <span className="font-cave text-2xl font-bold tracking-[-0.02em] text-[#F6F0E5]">
                  Painting Cave
                </span>
              </div>
              <p className="text-sm text-[#F6F0E5]/75 leading-relaxed max-w-sm">
                The Living Art Cave. Where imagination becomes art, young minds grow bold, and
                artists build worlds across India &amp; beyond.
              </p>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#D5F16A]">
                Default Currency · INR (₹)
              </p>
            </div>

            <div className="md:col-span-2 space-y-4">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#FF6655]">Four Worlds</h3>
              <ul className="space-y-3 text-sm text-[#F6F0E5]/80">
                <li><button onClick={() => navigate({ page: 'kids' })} className="hover:text-[#D5F16A] transition-colors cursor-pointer">The Kids Cave</button></li>
                <li><button onClick={() => navigate({ page: 'artists' })} className="hover:text-[#D5F16A] transition-colors cursor-pointer">The Artist Cave</button></li>
                <li><button onClick={() => navigate({ page: 'workshops' })} className="hover:text-[#D5F16A] transition-colors cursor-pointer">The Workshop Cave</button></li>
                <li><button onClick={() => navigate({ page: 'gallery' })} className="hover:text-[#D5F16A] transition-colors cursor-pointer">The Gallery Cave</button></li>
                <li><button onClick={() => navigate({ page: 'courses' })} className="hover:text-[#D5F16A] transition-colors cursor-pointer">Online Art School</button></li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-4">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#B9A7E8]">Create &amp; Gather</h3>
              <ul className="space-y-3 text-sm text-[#F6F0E5]/80">
                <li><button onClick={() => navigate({ page: 'artist-register' })} className="hover:text-[#D5F16A] transition-colors cursor-pointer">Join as an Artist</button></li>
                <li><button onClick={() => navigate({ page: 'artist-dashboard' })} className="hover:text-[#D5F16A] transition-colors cursor-pointer">Artist Studio Dashboard</button></li>
                <li><button onClick={() => navigate({ page: 'caricatures' })} className="hover:text-[#D5F16A] transition-colors cursor-pointer">Live Art &amp; Caricatures</button></li>
                <li><button onClick={() => navigate({ page: 'events' })} className="hover:text-[#D5F16A] transition-colors cursor-pointer">Corporate &amp; Events</button></li>
                <li><button onClick={() => navigate({ page: 'community' })} className="hover:text-[#D5F16A] transition-colors cursor-pointer">Community Wall</button></li>
                {isAdmin && (
                  <li><button onClick={() => navigate({ page: 'admin' })} className="text-[#D5F16A] hover:text-[#F6F0E5] transition-colors cursor-pointer">Admin Control Panel</button></li>
                )}
              </ul>
            </div>

            <div className="md:col-span-3 space-y-4">
              <h3 className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#C77A45]">About</h3>
              <ul className="space-y-3 text-sm text-[#F6F0E5]/80">
                <li><button onClick={() => navigate({ page: 'about' })} className="hover:text-[#D5F16A] transition-colors cursor-pointer">Our Story</button></li>
                <li><button onClick={() => navigate({ page: 'contact' })} className="hover:text-[#D5F16A] transition-colors cursor-pointer">Contact Us</button></li>
                <li><button onClick={() => navigate({ page: 'faqs' })} className="hover:text-[#D5F16A] transition-colors cursor-pointer">FAQs</button></li>
                <li><button onClick={() => navigate({ page: 'policy', kind: 'privacy' })} className="hover:text-[#D5F16A] transition-colors cursor-pointer">Privacy Policy</button></li>
                <li><button onClick={() => navigate({ page: 'policy', kind: 'terms' })} className="hover:text-[#D5F16A] transition-colors cursor-pointer">Terms &amp; Conditions</button></li>
                <li><button onClick={() => navigate({ page: 'policy', kind: 'refunds' })} className="hover:text-[#D5F16A] transition-colors cursor-pointer">Cancellation &amp; Refunds</button></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#F6F0E5]/55">
            <p>© {new Date().getFullYear()} Painting Cave. All rights reserved.</p>
            <p>Enter. Explore. Create.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
