'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Phone, Compass, ArrowUpRight } from 'lucide-react';
import { COMPANY_INFO } from '@/lib/siteData';
import { useSiteSettings } from '@/components/SiteSettingsProvider';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/services', label: 'Services' },
  { href: '/projects', label: 'Projects' },
  { href: '/contact', label: 'Contact' },
];

export default function Header() {
  const pathname = usePathname();
  const isHome = pathname === '/';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { settings } = useSiteSettings();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const isOverlayHero = isHome && !scrolled;

  const headerBgClass = isHome
    ? scrolled
      ? 'fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-md border-b border-black/10 shadow-sm text-black'
      : 'fixed top-0 left-0 right-0 bg-gradient-to-b from-black/75 via-black/40 to-transparent text-white'
    : 'sticky top-0 bg-white border-b border-black/10 shadow-2xs text-black';

  const brandName = settings.siteName?.trim() || 'Renown Building Designs';
  const activeLogoSrc =
    isOverlayHero && settings.logoUrl === '/images/renown-logo.png'
      ? '/images/renown-logo-light.png'
      : settings.logoUrl;
  const activeIconSrc =
    isOverlayHero && settings.siteIconUrl === '/images/renown-logo.png'
      ? '/images/renown-logo-light.png'
      : settings.siteIconUrl;

  return (
    <header className={`z-50 transition-all duration-300 ${headerBgClass}`}>
      <div className="max-w-[1440px] mx-auto flex items-center justify-between lg:grid lg:grid-cols-[auto_1fr_auto] xl:grid-cols-[1fr_auto_1fr] gap-4 lg:gap-6 px-6 lg:px-10 h-[88px]">
        {/* Left Side: Transparent PNG Brand Logo (70px) */}
        <div className="flex items-center lg:justify-self-start shrink-0">
          <Link
            href="/"
            aria-label={brandName}
            className="flex items-center gap-3 whitespace-nowrap shrink-0 group"
          >
            {activeLogoSrc ? (
              <img
                src={activeLogoSrc}
                alt={brandName}
                referrerPolicy="no-referrer"
                className="h-[70px] w-auto max-w-[160px] object-contain block"
              />
            ) : (
              <span className="flex items-center gap-3">
                {activeIconSrc ? (
                  <img
                    src={activeIconSrc}
                    alt={`${brandName} icon`}
                    referrerPolicy="no-referrer"
                    className="h-[70px] w-[70px] object-contain shrink-0 block"
                  />
                ) : (
                  <span className="h-[70px] w-[70px] rounded-xl bg-[#7D141B] text-white flex items-center justify-center shadow-sm group-hover:bg-[#5E0F14] transition-colors shrink-0">
                    <Compass className="w-7 h-7 stroke-[2.2]" />
                  </span>
                )}
                <span
                  className={`text-[18px] font-bold tracking-tight ${
                    isOverlayHero ? 'text-white' : 'text-black'
                  }`}
                >
                  {brandName}
                </span>
              </span>
            )}
          </Link>
        </div>

        {/* Center: Navigation Menus */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center justify-center lg:justify-self-center gap-6 xl:gap-8 text-[18px] font-medium"
        >
          {NAV_LINKS.map((link) => {
            const isActive =
              link.href === '/'
                ? pathname === '/'
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`whitespace-nowrap shrink-0 py-1.5 transition-colors relative ${
                  isOverlayHero
                    ? isActive
                      ? 'text-white font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[#7D141B]'
                      : 'text-white/85 hover:text-white'
                    : isActive
                    ? 'text-[#7D141B] font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-[#7D141B]'
                    : 'text-black/80 hover:text-[#7D141B]'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Side: Phone Number with Icon + Book A Free Consultation Button */}
        <div className="hidden lg:flex items-center gap-5 xl:gap-6 shrink-0 lg:justify-self-end">
          <a
            href="tel:0883403217"
            className={`flex items-center gap-3 transition-colors group whitespace-nowrap shrink-0 ${
              isOverlayHero
                ? 'text-white hover:text-white/90'
                : 'text-black hover:text-[#7D141B]'
            }`}
          >
            <span
              className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors ${
                isOverlayHero
                  ? 'border-white/30 bg-[#7D141B] text-white'
                  : 'border-black/15 text-[#7D141B] group-hover:border-[#7D141B] group-hover:bg-[#7D141B] group-hover:text-white'
              }`}
            >
              <Phone className="w-4 h-4" />
            </span>
            <span className="flex flex-col leading-tight">
              <span
                className={`text-[11px] font-medium ${
                  isOverlayHero ? 'text-white/75' : 'text-black/60'
                }`}
              >
                Call Us Phone
              </span>
              <span className="text-sm font-bold tabular-nums tracking-tight">
                {COMPANY_INFO.phone}
              </span>
            </span>
          </a>

          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-6 py-3 text-xs font-bold tracking-wide text-white bg-[#7D141B] hover:bg-[#5E0F14] rounded-full transition-all duration-200 whitespace-nowrap shrink-0 shadow-sm"
          >
            <span>Book A Free Consultation</span>
          </Link>
        </div>

        {/* Mobile Right Controls */}
        <div className="flex lg:hidden items-center gap-3 shrink-0">
          <a
            href="tel:0883403217"
            aria-label="Call Renown Building Designs"
            className={`p-2 rounded-full border transition-colors ${
              isOverlayHero
                ? 'border-white/30 text-white bg-[#7D141B]/90'
                : 'border-black/15 text-[#7D141B] hover:bg-black/5'
            }`}
          >
            <Phone className="w-4 h-4" />
          </a>
          <Link
            href="/contact"
            className="px-3.5 py-2 text-xs font-bold text-white bg-[#7D141B] hover:bg-[#5E0F14] rounded-full whitespace-nowrap shrink-0"
          >
            Free Consult
          </Link>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`p-2 rounded-lg transition-colors cursor-pointer ${
              isOverlayHero
                ? 'text-white hover:bg-white/10'
                : 'text-black hover:bg-black/5'
            }`}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-black/10 bg-white text-black px-6 py-6 space-y-4 shadow-2xl">
          <nav className="flex flex-col space-y-2">
            {NAV_LINKS.map((link) => {
              const isActive =
                link.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`text-[18px] font-medium py-2.5 px-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-[#7D141B]/10 text-[#7D141B] font-semibold'
                      : 'text-black/85 hover:text-[#7D141B] hover:bg-black/5'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="pt-4 border-t border-black/10 space-y-3">
            <a
              href="tel:0883403217"
              className="flex items-center gap-3 text-sm font-semibold text-black"
            >
              <Phone className="w-4 h-4 text-[#7D141B]" />
              <span>
                {COMPANY_INFO.phone} · {COMPANY_INFO.mobile}
              </span>
            </a>
            <Link
              href="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-center gap-2 w-full py-3 text-xs font-bold uppercase tracking-wider text-white bg-[#7D141B] hover:bg-[#5E0F14] rounded-full"
            >
              <span>Book A Free Consultation</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
