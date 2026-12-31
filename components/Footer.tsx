'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, ArrowUp } from 'lucide-react';
import { ScrollReveal } from '@/components/ScrollReveal';
import { COMPANY_INFO } from '@/lib/siteData';
import { useSiteSettings } from '@/components/SiteSettingsProvider';

export default function Footer() {
  const pathname = usePathname();
  const { settings } = useSiteSettings();

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const brandName = settings.siteName?.trim() || 'Renown Building Designs';

  return (
    <footer className="relative overflow-hidden bg-white text-black border-t border-black/10">
      {/* Subtle Architectural Line-Art Watermark on White */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none select-none"
      >
        <img
          src="/images/gallery_luxury_skyline.jpg"
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-[0.04] grayscale"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white/90 via-white/85 to-white" />
      </div>

      {/* Main Footer Content */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-10 py-16 lg:py-20">
        <ScrollReveal>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 items-start">
          {/* Column 1: Brand Logo, Tagline & Studio Location */}
          <div className="lg:col-span-4 space-y-5">
            <Link
              href="/"
              aria-label={brandName}
              className="inline-flex items-center gap-2.5 text-black group"
            >
              {settings.logoUrl ? (
                <img
                  src={settings.logoUrl}
                  alt={brandName}
                  referrerPolicy="no-referrer"
                  className="h-14 w-auto max-w-[190px] object-contain"
                />
              ) : (
                <span className="inline-flex items-center gap-2.5">
                  {settings.siteIconUrl ? (
                    <img
                      src={settings.siteIconUrl}
                      alt={`${brandName} icon`}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 object-contain shrink-0"
                    />
                  ) : (
                    <span className="w-9 h-9 rounded-lg bg-[#7D141B] text-white flex items-center justify-center shadow-sm group-hover:bg-[#5E0F14] transition-colors">
                      <Compass className="w-5 h-5 stroke-[2.2]" />
                    </span>
                  )}
                  <span className="text-xl font-bold tracking-tight text-black">
                    {brandName}
                  </span>
                </span>
              )}
            </Link>

            <p className="text-[18px] font-bold text-black leading-snug max-w-xs">
              {COMPANY_INFO.tagline}.
            </p>

            <div className="text-sm text-black/70 leading-relaxed space-y-1">
              <p>{COMPANY_INFO.address}</p>
              <p>{COMPANY_INFO.openingHours}</p>
              <p>{COMPANY_INFO.license}</p>
            </div>
          </div>

          {/* Column 2: Website Navigation Links */}
          <div className="lg:col-span-2 space-y-2.5">
            <ul className="space-y-2.5 text-sm font-semibold">
              <li>
                <Link
                  href="/"
                  className="text-black hover:text-[#7D141B] transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="text-black hover:text-[#7D141B] transition-colors"
                >
                  About Practice
                </Link>
              </li>
              <li>
                <Link
                  href="/services"
                  className="text-black hover:text-[#7D141B] transition-colors"
                >
                  All Services (12)
                </Link>
              </li>
              <li>
                <Link
                  href="/projects"
                  className="text-black hover:text-[#7D141B] transition-colors"
                >
                  Project Showcase
                </Link>
              </li>
              <li>
                <Link
                  href="/blog"
                  className="text-black hover:text-[#7D141B] transition-colors"
                >
                  Renown Journal
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-black hover:text-[#7D141B] transition-colors"
                >
                  Book Consultation
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Design Offerings Links */}
          <div className="lg:col-span-3 space-y-2.5">
            <ul className="space-y-2.5 text-sm font-semibold">
              <li>
                <Link
                  href="/services?category=Architecture+%26+Planning"
                  className="text-black hover:text-[#7D141B] transition-colors"
                >
                  Building Design &amp; Architecture
                </Link>
              </li>
              <li>
                <Link
                  href="/services?category=Interior+Solutions"
                  className="text-black hover:text-[#7D141B] transition-colors"
                >
                  Interior Design Solutions
                </Link>
              </li>
              <li>
                <Link
                  href="/services?category=Renovations+%26+Extensions"
                  className="text-black hover:text-[#7D141B] transition-colors"
                >
                  Renovations &amp; Extensions
                </Link>
              </li>
              <li>
                <Link
                  href="/services?category=Documentation+%26+Approvals"
                  className="text-black hover:text-[#7D141B] transition-colors"
                >
                  Construction Documentation
                </Link>
              </li>
              <li>
                <Link
                  href="/services?category=Project+Management"
                  className="text-black hover:text-[#7D141B] transition-colors"
                >
                  Project Coordination &amp; Support
                </Link>
              </li>
              <li>
                <Link
                  href="/services?category=Visualisation+%26+Layouts"
                  className="text-black hover:text-[#7D141B] transition-colors"
                >
                  3D Visualisation &amp; Layouts
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Highlighted Phone, Large Email & Secondary Row */}
          <div className="lg:col-span-3 space-y-6">
            <div className="space-y-3">
              <a
                href="tel:0883403217"
                className="inline-block text-2xl sm:text-[26px] font-bold text-[#7D141B] hover:text-[#5E0F14] underline underline-offset-8 decoration-[#7D141B]/65 transition-colors tabular-nums"
              >
                {COMPANY_INFO.phone}
              </a>

              <a
                href={`mailto:${COMPANY_INFO.email}`}
                className="block text-base sm:text-lg font-bold text-black hover:text-[#7D141B] transition-colors break-all"
              >
                {COMPANY_INFO.email}
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold text-black/75">
              <a
                href="tel:0403050685"
                className="hover:text-[#7D141B] transition-colors tabular-nums"
              >
                {COMPANY_INFO.mobile}
              </a>
              <span className="text-black/30">-</span>
              <Link
                href="/contact"
                className="hover:text-[#7D141B] transition-colors"
              >
                Submit Enquiry
              </Link>
              <span className="text-black/30">-</span>
              <Link
                href="/about"
                className="hover:text-[#7D141B] transition-colors"
              >
                NCC / NatHERS
              </Link>
            </div>
          </div>
          </div>
        </ScrollReveal>
      </div>

      {/* Bottom Centered Copyright Bar + Scroll-To-Top Button */}
      <div className="relative z-10 border-t border-black/10">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-10 py-6 flex items-center justify-center relative">
          <p
            suppressHydrationWarning
            className="text-xs text-black/70 text-center"
          >
            © {new Date().getFullYear()}{' '}
            <span className="text-[#7D141B] font-semibold">
              {brandName}
            </span>
            . All rights reserved. South Australia.
          </p>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Scroll to top"
            className="hidden sm:flex absolute right-6 lg:right-10 w-10 h-10 rounded-full bg-black hover:bg-[#7D141B] text-white items-center justify-center transition-colors cursor-pointer"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
        </div>
      </div>
    </footer>
  );
}
