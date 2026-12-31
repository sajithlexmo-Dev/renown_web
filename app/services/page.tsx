'use client';

import { useState, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import PageHeroBanner from '@/components/PageHeroBanner';
import JoinCommunitySection from '@/components/JoinCommunitySection';
import { ScrollReveal } from '@/components/ScrollReveal';
import { SERVICES_DATA, SERVICE_IMAGES_MAP } from '@/lib/siteData';

const CATEGORIES = [
  'All Services',
  'Architecture & Planning',
  'Interior Solutions',
  'Renovations & Extensions',
  'Documentation & Approvals',
  'Project Management',
  'Visualisation & Layouts',
] as const;

function ServicesContent() {
  const searchParams = useSearchParams();
  const initialCategoryParam = searchParams.get('category');
  const initialServiceParam = searchParams.get('service');

  const [activeCategory, setActiveCategory] = useState<string>(() => {
    if (
      initialCategoryParam &&
      CATEGORIES.includes(initialCategoryParam as (typeof CATEGORIES)[number])
    ) {
      return initialCategoryParam;
    }
    if (initialServiceParam) {
      const matched = SERVICES_DATA.find(
        (s) =>
          s.title.toLowerCase().includes(initialServiceParam.toLowerCase()) ||
          s.slug.toLowerCase().includes(initialServiceParam.toLowerCase())
      );
      if (matched) return matched.category;
    }
    return 'All Services';
  });

  const filteredServices = useMemo(() => {
    return SERVICES_DATA.filter((s) => {
      return activeCategory === 'All Services' || s.category === activeCategory;
    });
  }, [activeCategory]);

  // Distribute filtered cards into 3 columns while keeping left-to-right numbering order
  const columns = useMemo(() => {
    const cols: Array<Array<{ service: (typeof SERVICES_DATA)[number]; globalIndex: number }>> = [
      [],
      [],
      [],
    ];
    filteredServices.forEach((service, idx) => {
      cols[idx % 3].push({ service, globalIndex: idx });
    });
    return cols;
  }, [filteredServices]);

  return (
    <div className="bg-white text-black">
      {/* 0. PAGE HERO BANNER WITH PAGE NAME & BREADCRUMBS */}
      <PageHeroBanner
        title="Services"
        breadcrumbLabel="Services"
        imageSrc="/images/hero_modern_exterior.jpg"
        imageAlt="Renown Building Designs Services"
      />

      {/* 1. SERVICES HEADER SPLIT & STAGGERED GALLERY */}
      <section className="relative overflow-hidden py-16 lg:py-24">
        {/* Subtle Architectural Blueprint Line-Art Crosshair */}
        <div
          aria-hidden="true"
          className="hidden lg:block absolute top-14 left-1/3 w-px h-28 bg-gradient-to-b from-[#D4D4D4] to-transparent pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="hidden lg:block absolute top-24 left-1/4 right-1/3 h-px bg-gradient-to-r from-transparent via-[#D4D4D4] to-transparent pointer-events-none"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 space-y-12">
          {/* Top Split Intro */}
          <ScrollReveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-4 pt-2 space-y-2">
                <p className="text-xs uppercase tracking-[0.18em] font-semibold text-[#7D141B]">
                  Our Services
                </p>
                <p className="text-xs text-black/60 tabular-nums">
                  12 Specialised Offerings · South Australia
                </p>
              </div>

              <div className="lg:col-span-8 space-y-4">
                <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-bold text-black leading-[1.12] tracking-tight text-balance">
                  Complete Building Design,{' '}
                  <span className="text-[#7D141B]">
                    From First Idea to Final Build
                  </span>
                </h2>
                <p className="text-base sm:text-[18px] text-black/75 leading-relaxed max-w-2xl">
                  Design Services That Carry Your Project the Whole Way — uniting
                  creativity, function, and technical precision from initial
                  consultation to on-site completion.
                </p>
              </div>
            </div>
          </ScrollReveal>

          {/* Interactive Category Filter Bar */}
          <ScrollReveal delay={0.08}>
            <div className="flex flex-wrap items-center justify-between gap-4 border-y border-[#E5E5E5] py-4">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
                {CATEGORIES.map((cat) => {
                  const isSelected = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setActiveCategory(cat)}
                      className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isSelected
                          ? 'bg-[#7D141B] text-white'
                          : 'text-black/75 hover:text-[#7D141B] hover:bg-black/5'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              <span className="text-xs text-black/60 tabular-nums shrink-0">
                Showing {filteredServices.length} of {SERVICES_DATA.length} services
              </span>
            </div>
          </ScrollReveal>

          {/* 3-Column Staggered Service Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12 items-start">
            {columns.map((colItems, colIdx) => (
              <div key={colIdx} className="space-y-12">
                {colItems.map(({ service, globalIndex }, rowIdx) => {
                  const images = SERVICE_IMAGES_MAP[service.slug] || {
                    cover: '/images/hero_modern_exterior.jpg',
                    gallery: [
                      '/images/hero_pavilion_courtyard.jpg',
                      '/images/hero_minimalist_interior.jpg',
                    ],
                  };
                  const isTall = (colIdx + rowIdx) % 2 === 1;
                  const displayNum =
                    globalIndex + 1 < 10
                      ? `0${globalIndex + 1}`
                      : `${globalIndex + 1}`;

                  return (
                    <ScrollReveal
                      key={service.id}
                      delay={colIdx * 0.08}
                      amount={0.08}
                    >
                      <Link
                        href={`/services/${service.slug}`}
                        className="group block space-y-4"
                      >
                        <div
                          className={`relative w-full rounded-2xl overflow-hidden bg-black/5 border border-[#E5E5E5] shadow-2xs ${
                            isTall ? 'aspect-[4/5]' : 'aspect-[11/10]'
                          }`}
                        >
                          <Image
                            src={images.cover}
                            alt={service.title}
                            fill
                            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            referrerPolicy="no-referrer"
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                          />

                          {/* Measured Top-Left Contrast Scrim for Index Numeral */}
                          <div className="absolute inset-0 bg-gradient-to-br from-black/55 via-black/15 to-transparent pointer-events-none" />

                          <span className="absolute top-4 left-5 z-10 text-lg font-bold text-white tracking-tight tabular-nums drop-shadow-xs">
                            {service.badgeCode || displayNum}
                          </span>

                          <span
                            aria-hidden="true"
                            className="absolute bottom-4 right-4 z-10 w-10 h-10 rounded-full bg-white text-black flex items-center justify-center opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-hover:bg-[#7D141B] group-hover:text-white transition-all duration-200 shadow-md"
                          >
                            <ArrowUpRight className="w-4 h-4 stroke-[2.2]" />
                          </span>
                        </div>

                        <div className="space-y-1.5 px-0.5">
                          <h3 className="text-xl font-bold text-black group-hover:text-[#7D141B] transition-colors leading-snug">
                            {service.title}
                          </h3>
                          <p className="text-base sm:text-[18px] text-black/75 leading-relaxed line-clamp-3">
                            {service.overview}
                          </p>
                        </div>
                      </Link>
                    </ScrollReveal>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. JOIN THE RENOWN COMMUNITY */}
      <JoinCommunitySection />
    </div>
  );
}

export default function ServicesPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-6 py-24 text-center text-sm text-black/60 bg-white">
          Loading services catalog...
        </div>
      }
    >
      <ServicesContent />
    </Suspense>
  );
}
