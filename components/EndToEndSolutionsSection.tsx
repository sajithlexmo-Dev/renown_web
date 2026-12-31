'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { ScrollReveal } from '@/components/ScrollReveal';
import { SERVICES_DATA, ServiceItem } from '@/lib/siteData';

const SERVICE_IMAGES: Record<string, string> = {
  'building-design-architecture': '/images/hero_modern_exterior.jpg',
  'interior-design-solutions': '/images/hero_minimalist_interior.jpg',
  'construction-documentation': '/images/service_construction_docs.jpg',
  'project-coordination-support': '/images/service_project_coordination.jpg',
  'renovations-extensions': '/images/service_renovations_extensions.jpg',
  '3d-visualisation-concept-development': '/images/hero_pavilion_courtyard.jpg',
};

interface EndToEndSolutionsSectionProps {
  onSelectService: (service: ServiceItem) => void;
}

export default function EndToEndSolutionsSection({
  onSelectService,
}: EndToEndSolutionsSectionProps) {
  const featuredServices = SERVICES_DATA.slice(0, 6);
  const [activeIndex, setActiveIndex] = useState(0);

  const activeService = featuredServices[activeIndex] || featuredServices[0];

  return (
    <section className="max-w-[1440px] mx-auto px-6 lg:px-10 bg-white text-black">
      {/* Top Architectural Guide Line & Crosshair */}
      <ScrollReveal>
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pt-8">
          {/* Left Side Rounded Bordered Button */}
          <div className="lg:col-span-4 pt-1">
            <Link
              href="/services"
              className="inline-flex items-center px-4 py-1.5 rounded-full border border-black/20 bg-white hover:border-[#7D141B] hover:text-[#7D141B] text-[11px] font-semibold uppercase tracking-[0.14em] text-black transition-colors shadow-2xs"
            >
              End-to-End Solutions
            </Link>
          </div>

          {/* Right Side Split-Tone Title & Description */}
          <div className="lg:col-span-8 space-y-4 max-w-3xl">
            <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-bold text-black leading-[1.12] tracking-tight text-balance">
              Complete Building Design,{' '}
              <span className="text-[#7D141B]">
                From First Idea to Final Build
              </span>
            </h2>
            <p className="text-base sm:text-[18px] text-black/75 leading-relaxed max-w-xl">
              Filter by category or explore all 12 specialized architectural and
              interior design offerings.
            </p>
          </div>
        </div>
      </ScrollReveal>

      {/* Interactive 2-Column Showcase: Left Dynamic Image + Supportive Text / Right Hover List */}
      <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        {/* Left Side: Image with Bottom-Left Glassmorphic Supportive Text */}
        <ScrollReveal direction="left" className="lg:col-span-6">
          <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden shadow-lg bg-black border border-[#E5E5E5]">
            {featuredServices.map((service, idx) => {
              const isActive = idx === activeIndex;
              const imgSrc =
                SERVICE_IMAGES[service.id] || '/images/hero_modern_exterior.jpg';
              return (
                <div
                  key={service.id}
                  aria-hidden={!isActive}
                  className={`absolute inset-0 transition-opacity duration-500 ease-out ${
                    isActive ? 'opacity-100 z-0' : 'opacity-0 z-0 pointer-events-none'
                  }`}
                >
                  <Image
                    src={imgSrc}
                    alt={service.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                </div>
              );
            })}

            {/* Subtle dark gradient at bottom for readability */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent pointer-events-none z-10" />

            {/* Bottom-Left Supportive Text Card */}
            <div className="absolute bottom-5 left-5 right-5 sm:right-auto sm:max-w-[460px] z-20 bg-black/80 backdrop-blur-md text-white p-5 sm:p-6 rounded-2xl border border-white/15 shadow-2xl">
              <p className="text-sm sm:text-[16px] text-white/95 leading-relaxed line-clamp-4">
                {activeService.overview}
              </p>
            </div>
          </div>
        </ScrollReveal>

        {/* Right Side: Interactive Service Headings List (01 - 06) */}
        <ScrollReveal direction="right" delay={0.1} className="lg:col-span-6 flex flex-col">
          {featuredServices.map((service, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={service.id}
                type="button"
                onMouseEnter={() => setActiveIndex(idx)}
                onFocus={() => setActiveIndex(idx)}
                onClick={() => onSelectService(service)}
                className={`w-full text-left py-6 px-2 flex items-center justify-between gap-6 transition-all duration-200 cursor-pointer border-b border-[#E5E5E5] ${
                  idx === 0 ? 'border-t' : ''
                } ${
                  isActive
                    ? 'border-t-2 border-t-[#7D141B]'
                    : 'hover:bg-black/[0.02]'
                }`}
              >
                <div className="flex items-baseline gap-5 min-w-0">
                  <span
                    className={`text-xs font-semibold tabular-nums shrink-0 transition-colors ${
                      isActive ? 'text-[#7D141B]' : 'text-black/45'
                    }`}
                  >
                    {service.badgeCode}
                  </span>
                  <span
                    className={`text-xl sm:text-2xl font-bold tracking-tight transition-colors ${
                      isActive ? 'text-[#7D141B]' : 'text-black'
                    }`}
                  >
                    {service.title}
                  </span>
                </div>

                {/* Right Arrow Indicator */}
                {isActive ? (
                  <span className="w-10 h-10 rounded-full bg-[#7D141B] text-white flex items-center justify-center shrink-0 shadow-sm transition-transform duration-200 scale-100">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                ) : (
                  <span className="w-10 h-10 flex items-center justify-center shrink-0 text-black transition-transform duration-200">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                )}
              </button>
            );
          })}
        </ScrollReveal>
      </div>
    </section>
  );
}
