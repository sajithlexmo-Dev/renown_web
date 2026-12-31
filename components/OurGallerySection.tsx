'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ScrollReveal } from '@/components/ScrollReveal';
import type { GalleryItem } from '@/lib/galleryDb';

const INITIAL_FALLBACK_ITEMS: GalleryItem[] = [
  {
    id: 'proj-industrial-elegance',
    headline: 'Industrial Elegance Condo',
    description:
      'Exposed board-formed concrete walls, warm American oak joinery, and blackened steel glazing engineered for luminous contemporary living.',
    year: '2025',
    category: 'Residential',
    imageUrl: '/images/gallery_industrial_condo.jpg',
    createdAt: '2025-02-10T00:00:00.000Z',
  },
  {
    id: 'proj-urban-zen',
    headline: 'Urban Zen Apartment',
    description:
      'An integrated indoor-outdoor courtyard sanctuary featuring serene neutral tones, natural limestone, and thoughtful daylight orientation.',
    year: '2025',
    category: 'Landscape',
    imageUrl: '/images/gallery_urban_zen.jpg',
    createdAt: '2025-02-11T00:00:00.000Z',
  },
  {
    id: 'proj-art-deco-revival',
    headline: 'Art Deco Revival',
    description:
      'Comprehensive heritage restoration and rear architectural pavilion honouring period curves with warm timber battens and bronze framing.',
    year: '2025',
    category: 'Single Home',
    imageUrl: '/images/gallery_art_deco.jpg',
    createdAt: '2025-02-12T00:00:00.000Z',
  },
  {
    id: 'proj-bohemian-rhapsody',
    headline: 'Bohemian Rhapsody',
    description:
      'Warm layered textures, bespoke chevron oak cabinetry, honed natural stone benchtops, and effortless open-plan spatial flow.',
    year: '2025',
    category: 'Interiors',
    imageUrl: '/images/gallery_bohemian_rhapsody.jpg',
    createdAt: '2025-02-13T00:00:00.000Z',
  },
  {
    id: 'proj-luxury-skyline',
    headline: 'Luxury Skyline',
    description:
      'A sunlit modern architectural showcase defined by sculptural plaster curves, floor-to-ceiling glazing, and clean proportional clarity.',
    year: '2025',
    category: 'Commercial',
    imageUrl: '/images/gallery_luxury_skyline.jpg',
    createdAt: '2025-02-14T00:00:00.000Z',
  },
];

export default function OurGallerySection() {
  const [items, setItems] = useState<GalleryItem[]>(INITIAL_FALLBACK_ITEMS);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let active = true;

    async function loadGallery() {
      try {
        const res = await fetch('/api/gallery', { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        if (active && Array.isArray(data.items) && data.items.length > 0) {
          setItems(data.items);
        }
      } catch {
        // Keep fallback items if API is momentarily unavailable
      }
    }

    loadGallery();
    return () => {
      active = false;
    };
  }, []);

  // Ensure each half-track has enough items for a seamless marquee loop
  const trackItems = useMemo(() => {
    if (items.length === 0) return [];
    const baseTrack: GalleryItem[] = [...items];
    while (baseTrack.length < 5) {
      baseTrack.push(...items);
    }
    return [...baseTrack, ...baseTrack];
  }, [items]);

  return (
    <section
      id="our-gallery"
      className="scroll-mt-20 relative overflow-hidden bg-white text-black py-20 lg:py-28"
    >
      {/* Subtle Architectural Line-Art Background on Top Right */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <Image
          src="/assets/aistudio/h1-bg01_ebe4edba.png"
          alt=""
          fill
          sizes="100vw"
          referrerPolicy="no-referrer"
          className="object-contain object-right-top opacity-[0.05] grayscale"
        />
      </div>

      {/* Top Architectural Guide Line & Header Split */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-10">
        <ScrollReveal>
          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pt-8">
            {/* Left Side Rounded Bordered Button */}
            <div className="lg:col-span-4 pt-1">
              <Link
                href="/projects"
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-black/20 bg-white hover:border-[#7D141B] hover:text-[#7D141B] text-[11px] font-semibold uppercase tracking-[0.14em] text-black transition-colors shadow-2xs"
              >
                <span
                  aria-hidden="true"
                  className="w-1.5 h-1.5 rounded-full bg-[#7D141B]"
                />
                <span>Our Gallery</span>
              </Link>
            </div>

            {/* Right Side Split-Tone Heading & Copy */}
            <div className="lg:col-span-8 space-y-4 max-w-3xl">
              <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-bold text-black leading-[1.12] tracking-tight text-balance">
                Work That{' '}
                <span className="text-[#7D141B]">Speaks for Itself</span>
              </h2>
              <p className="text-base sm:text-[18px] text-black/75 leading-relaxed max-w-2xl">
                We create thoughtfully designed spaces that unite function,
                aesthetics, and innovation across South Australia.
              </p>
            </div>
          </div>
        </ScrollReveal>
      </div>

      {/* Full-Bleed Continuous Right-to-Left Staggered Gallery Carousel */}
      <ScrollReveal delay={0.1} className="relative z-10 mt-14 marquee-pause-on-hover overflow-hidden">
        <div className="flex items-start w-max animate-gallery-rtl">
          {trackItems.map((item, idx) => {
            const isStaggered = idx % 2 === 1;
            const imgSrc = brokenImages[item.id]
              ? '/images/gallery_industrial_condo.jpg'
              : item.imageUrl;

            return (
              <article
                key={`${item.id}-${idx}`}
                className={`w-[270px] sm:w-[300px] lg:w-[320px] shrink-0 mr-6 sm:mr-7 group/card ${
                  isStaggered ? 'mt-8 sm:mt-10' : 'mt-0'
                }`}
              >
                {/* Portrait Card Image with Top-Left Category Badge */}
                <div className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-black/5 border border-[#E5E5E5]">
                  <img
                    src={imgSrc}
                    alt={item.headline}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setBrokenImages((prev) =>
                        prev[item.id] ? prev : { ...prev, [item.id]: true }
                      )
                    }
                    className="w-full h-full object-cover transition-transform duration-700 group-hover/card:scale-105"
                  />

                  <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#7D141B] text-white text-[10px] font-semibold uppercase tracking-wider shadow-xs">
                    {item.category}
                  </span>
                </div>

                {/* Below Image: Headline, Description, and Year Only */}
                <div className="mt-4 space-y-1.5 px-0.5">
                  <h3 className="text-lg sm:text-xl font-bold text-black leading-snug group-hover/card:text-[#7D141B] transition-colors">
                    {item.headline}
                  </h3>
                  <p className="text-base sm:text-[18px] text-black/75 leading-relaxed line-clamp-2">
                    {item.description}
                  </p>
                  <span className="text-xs font-medium text-black/50 tabular-nums block pt-0.5">
                    {item.year}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </ScrollReveal>
    </section>
  );
}
