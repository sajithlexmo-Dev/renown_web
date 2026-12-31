'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { Star, ArrowLeft, ArrowRight } from 'lucide-react';
import { ScrollReveal } from '@/components/ScrollReveal';
import type { TestimonialItem } from '@/lib/testimonialsDb';

const INITIAL_FALLBACK_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'test-1',
    rating: 5,
    description:
      'A wonderful experience! They knew exactly what they were doing and were incredibly knowledgeable throughout the design, approvals, and construction process.',
    name: 'Sarah & David Mitchell',
    company: 'Custom Residence, North Adelaide',
    imageUrl: '/images/service_project_coordination.jpg',
    createdAt: '2025-02-10T00:00:00.000Z',
  },
  {
    id: 'test-2',
    rating: 5,
    description:
      'From concept to reality, the team turned our vision into a stunning, liveable commercial space. Every technical drawing was builder-ready and delivered on schedule.',
    name: 'Marcus Vance',
    company: 'Vance Commercial Group',
    imageUrl: '/images/hero_modern_exterior.jpg',
    createdAt: '2025-02-11T00:00:00.000Z',
  },
  {
    id: 'test-3',
    rating: 5,
    description:
      'Our rear pavilion extension blends effortlessly with the original home while flooding the kitchen and living zone with natural northern light. Truly thoughtful architecture.',
    name: 'Elena & Thomas Reid',
    company: 'Heritage Renovation Homeowners',
    imageUrl: '/images/hero_pavilion_courtyard.jpg',
    createdAt: '2025-02-12T00:00:00.000Z',
  },
  {
    id: 'test-4',
    rating: 4,
    description:
      'Strategic feasibility advice and practical floor plan layouts helped us unlock genuine value across our site. Open, honest communication made every decision straightforward.',
    name: 'Claire Henderson',
    company: 'Adelaide Hills Developments',
    imageUrl: '/images/service_renovations_extensions.jpg',
    createdAt: '2025-02-13T00:00:00.000Z',
  },
  {
    id: 'test-5',
    rating: 5,
    description:
      'Attention to detail in both 3D visualisations and working drawings saved us from costly on-site surprises. Our builder complimented the clarity of every specification.',
    name: 'Liam O’Connor',
    company: 'Parkside Custom Build',
    imageUrl: '/images/process_step_02_design.jpg',
    createdAt: '2025-02-14T00:00:00.000Z',
  },
];

export default function ClientsSaySection() {
  const [items, setItems] = useState<TestimonialItem[]>(
    INITIAL_FALLBACK_TESTIMONIALS
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let active = true;

    async function loadTestimonials() {
      try {
        const res = await fetch('/api/testimonials', { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        if (active && Array.isArray(data.items) && data.items.length > 0) {
          setItems(data.items);
          setActiveIndex(0);
        }
      } catch {
        // Keep initial fallback items if request fails
      }
    }

    loadTestimonials();
    return () => {
      active = false;
    };
  }, []);

  const safeIndex = items.length > 0 ? activeIndex % items.length : 0;
  const activeItem = items[safeIndex] || INITIAL_FALLBACK_TESTIMONIALS[0];

  const handlePrev = useCallback(() => {
    if (items.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
  }, [items.length]);

  const handleNext = useCallback(() => {
    if (items.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % items.length);
  }, [items.length]);

  useEffect(() => {
    if (items.length <= 1 || isPaused) return;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, 6500);

    return () => clearInterval(timer);
  }, [items.length, isPaused]);

  const totalReviews = items.length;
  const averageRating =
    totalReviews > 0
      ? items.reduce(
          (acc, item) => acc + Math.min(5, Math.max(1, Number(item.rating) || 5)),
          0
        ) / totalReviews
      : 5;

  const activeImgSrc = brokenImages[activeItem.id]
    ? '/images/service_project_coordination.jpg'
    : activeItem.imageUrl;

  return (
    <section
      id="clients-say"
      className="scroll-mt-20 relative overflow-hidden bg-white text-black py-20 lg:py-28"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-10">
        <ScrollReveal>
          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pt-8">
            {/* Left Side Rounded Bordered Label */}
            <div className="lg:col-span-4 pt-1">
              <Link
                href="/contact"
                className="inline-flex items-center px-4 py-1.5 rounded-full border border-black/20 bg-white hover:border-[#7D141B] hover:text-[#7D141B] text-[11px] font-semibold uppercase tracking-[0.14em] text-black transition-colors shadow-2xs whitespace-nowrap shrink-0"
              >
                Our Clients Say
              </Link>
            </div>

            {/* Right Side Split-Tone Title */}
            <div className="lg:col-span-8 max-w-3xl">
              <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-bold text-black leading-[1.12] tracking-tight text-balance">
                Here&rsquo;s What{' '}
                <span className="text-[#7D141B]">Warm Words Our Clients</span>{' '}
                Say
              </h2>
            </div>
          </div>
        </ScrollReveal>

        {/* Carousel Body: Left Image / Right Testimonial */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* LEFT SIDE: Active Testimonial Image */}
          <ScrollReveal direction="left" className="lg:col-span-6">
            <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-black/5 border border-[#E5E5E5] shadow-md">
              {items.map((item, idx) => {
                const isCurrent = idx === safeIndex;
                const src = brokenImages[item.id]
                  ? '/images/service_project_coordination.jpg'
                  : item.imageUrl;

                return (
                  <div
                    key={item.id}
                    aria-hidden={!isCurrent}
                    className={`absolute inset-0 transition-opacity duration-500 ease-out ${
                      isCurrent
                        ? 'opacity-100 z-10'
                        : 'opacity-0 z-0 pointer-events-none'
                    }`}
                  >
                    <img
                      src={src}
                      alt={`${item.name} project`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenImages((prev) =>
                          prev[item.id] ? prev : { ...prev, [item.id]: true }
                        )
                      }
                      className="w-full h-full object-cover"
                    />
                  </div>
                );
              })}
            </div>
          </ScrollReveal>

          {/* RIGHT SIDE: Rating Summary + Carousel Testimonial */}
          <ScrollReveal direction="right" delay={0.1} className="lg:col-span-6 flex flex-col justify-between space-y-8">
            {/* Top Row: Aggregate Score + Highlight Headline */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-7 border-b border-[#E5E5E5]">
              <div className="flex items-center gap-4 shrink-0">
                <span className="text-4xl sm:text-[46px] font-extrabold text-black tabular-nums leading-none tracking-tight">
                  {averageRating.toFixed(2)}
                </span>
                <div className="space-y-1">
                  <div
                    className="inline-flex items-center gap-0.5 px-2.5 py-1 rounded-full bg-[#7D141B]"
                    aria-label={`Average rating ${averageRating.toFixed(2)} out of 5`}
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-3.5 h-3.5 ${
                          star <= Math.round(averageRating)
                            ? 'fill-white text-white'
                            : 'text-white/40'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="block text-xs text-black/60 tabular-nums">
                    {totalReviews} {totalReviews === 1 ? 'review' : 'reviews'}
                  </span>
                </div>
              </div>

              <p className="text-base sm:text-[18px] font-semibold text-black leading-snug max-w-xs">
                From concept to reality, we turn your vision into a thoughtfully
                crafted, liveable space.
              </p>
            </div>

            {/* Active Slide: Individual Rating (1-5) + Quote Description */}
            <div className="space-y-4 min-h-[150px] flex flex-col justify-center">
              <div className="flex items-center gap-2">
                <div
                  className="flex items-center gap-1"
                  aria-label={`Rated ${activeItem.rating} out of 5 stars`}
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-4 h-4 ${
                        star <= activeItem.rating
                          ? 'fill-[#7D141B] text-[#7D141B]'
                          : 'text-black/20'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs font-bold text-[#7D141B] tabular-nums">
                  {activeItem.rating}.0 / 5
                </span>
              </div>

              <blockquote className="text-xl sm:text-2xl font-medium text-black leading-relaxed">
                &ldquo;{activeItem.description}&rdquo;
              </blockquote>
            </div>

            {/* Bottom Row: Client Avatar, Name, Optional Company & Carousel Controls */}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-6">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-12 h-12 rounded-full overflow-hidden border border-black/15 bg-black shrink-0">
                  <img
                    src={activeImgSrc}
                    alt={activeItem.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-sm sm:text-base font-bold text-black truncate">
                    {activeItem.name}
                  </p>
                  {activeItem.company && (
                    <p className="text-xs text-black/60 truncate">
                      {activeItem.company}
                    </p>
                  )}
                </div>
              </div>

              {/* Carousel Prev/Next & Dots */}
              {items.length > 1 && (
                <div className="flex items-center gap-3 shrink-0">
                  <div className="hidden sm:flex items-center gap-1.5 mr-1">
                    {items.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        aria-label={`Show testimonial ${idx + 1} by ${item.name}`}
                        className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                          idx === safeIndex
                            ? 'w-6 bg-[#7D141B]'
                            : 'w-1.5 bg-black/20 hover:bg-black/40'
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous testimonial"
                    className="w-10 h-10 rounded-full border border-black/20 bg-white hover:border-[#7D141B] hover:text-[#7D141B] text-black flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next testimonial"
                    className="w-10 h-10 rounded-full border border-black/20 bg-white hover:border-[#7D141B] hover:text-[#7D141B] text-black flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
