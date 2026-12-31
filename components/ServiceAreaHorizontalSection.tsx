'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { ScrollReveal } from '@/components/ScrollReveal';
import { SERVICES_DATA, SERVICE_IMAGES_MAP } from '@/lib/siteData';

const FEATURED_SERVICES = SERVICES_DATA.slice(0, 6);

function getShortOverview(overview: string): string {
  const sentences = overview.match(/[^.!?]+[.!?]+/g);
  if (!sentences || sentences.length === 0) return overview;
  const firstTwo = sentences.slice(0, 2).join(' ').trim();
  return firstTwo.length <= 210 ? firstTwo : sentences[0].trim();
}

export default function ServiceAreaHorizontalSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 170,
    damping: 26,
    mass: 0.35,
  });

  const totalCards = FEATURED_SERVICES.length;
  const endTranslatePercent = -((totalCards - 1) / totalCards) * 100;

  const trackX = useTransform(
    smoothProgress,
    [0, 0.05, 0.95, 1],
    ['0%', '0%', `${endTranslatePercent}%`, `${endTranslatePercent}%`]
  );

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const normalized = Math.min(1, Math.max(0, (latest - 0.05) / 0.9));
    const idx = Math.min(
      totalCards - 1,
      Math.max(0, Math.round(normalized * (totalCards - 1)))
    );
    setActiveIndex(idx);
  });

  const scrollToCard = (targetIdx: number) => {
    const clampedIdx = Math.min(totalCards - 1, Math.max(0, targetIdx));
    if (prefersReducedMotion) {
      setActiveIndex(clampedIdx);
      return;
    }

    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    const sectionTop = sectionEl.getBoundingClientRect().top + window.scrollY;
    const scrollableDistance = sectionEl.offsetHeight - window.innerHeight;
    if (scrollableDistance <= 0) return;

    const fraction = clampedIdx / (totalCards - 1);
    const mappedProgress = 0.05 + fraction * 0.9;
    window.scrollTo({
      top: sectionTop + scrollableDistance * mappedProgress,
      behavior: 'smooth',
    });
  };

  return (
    <section
      ref={sectionRef}
      className={`relative bg-white text-black ${
        prefersReducedMotion ? 'py-20' : 'min-h-[420vh]'
      }`}
    >
      <div
        className={
          prefersReducedMotion
            ? 'max-w-[1440px] mx-auto px-6 lg:px-10 space-y-10'
            : 'sticky top-0 pt-[92px] pb-6 lg:pb-8 min-h-screen flex flex-col justify-center'
        }
      >
        <div className="max-w-[1440px] mx-auto w-full px-6 lg:px-10 space-y-5 lg:space-y-7">
          {/* Centered Service Area Heading & Paragraph */}
          <ScrollReveal className="max-w-3xl mx-auto text-center space-y-2.5 lg:space-y-3">
            <span className="inline-block text-xs uppercase tracking-[0.18em] text-[#7D141B] font-bold pb-1.5 border-b-2 border-[#7D141B]">
              Service Area
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-black leading-[1.12] tracking-tight text-balance">
              Proudly Based in{' '}
              <span className="text-[#7D141B]">South Australia</span>
            </h2>
            <p className="text-base sm:text-[18px] text-black/75 leading-relaxed">
              Renown Building Designs is based in South Australia and partners
              with clients across residential, commercial, and small development
              projects. Our local knowledge helps us respond thoughtfully to
              site conditions, planning considerations, and the expectations of
              the communities we design within.
            </p>
          </ScrollReveal>

          {/* Single-Card Viewport Showcase (Right-to-Left Scroll Track) */}
          <div className="max-w-[1140px] mx-auto w-full space-y-4">
            <div className="overflow-hidden w-full py-1">
              <motion.div
                className="flex"
                style={{
                  width: `${totalCards * 100}%`,
                  x: prefersReducedMotion
                    ? `-${(activeIndex / totalCards) * 100}%`
                    : trackX,
                }}
              >
                {FEATURED_SERVICES.map((service) => {
                  const images = SERVICE_IMAGES_MAP[service.slug];
                  const coverImage =
                    images?.cover || '/images/hero_modern_exterior.jpg';

                  return (
                    <div
                      key={service.id}
                      style={{ width: `${100 / totalCards}%` }}
                      className="shrink-0 px-1 sm:px-2"
                    >
                      <Link
                        href={`/services/${service.slug}`}
                        className="group grid grid-cols-1 lg:grid-cols-12 items-stretch rounded-[30px] border border-[#E5E5E5] hover:border-[#7D141B] bg-white shadow-[0_6px_22px_rgba(0,0,0,0.06)] hover:shadow-[0_14px_32px_rgba(125,20,27,0.1)] transition-all duration-300 overflow-hidden"
                      >
                        {/* Left Side: Service Image */}
                        <div className="lg:col-span-6 relative min-h-[210px] sm:min-h-[260px] lg:min-h-[340px] h-full bg-black/5 overflow-hidden">
                          <Image
                            src={coverImage}
                            alt={service.title}
                            fill
                            sizes="(max-width: 1024px) 100vw, 570px"
                            referrerPolicy="no-referrer"
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>

                        {/* Right Side: Service Content */}
                        <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-5 bg-white">
                          <div className="space-y-4">
                            <div className="flex items-center justify-between gap-4">
                              <span className="text-sm font-bold tracking-widest text-[#7D141B] tabular-nums">
                                {service.badgeCode} / 0{totalCards}
                              </span>
                              <ArrowUpRight
                                aria-hidden="true"
                                className="w-5 h-5 text-black/35 group-hover:text-[#7D141B] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all shrink-0"
                              />
                            </div>

                            <div className="space-y-1.5">
                              <h3 className="text-2xl sm:text-3xl font-bold text-black group-hover:text-[#7D141B] transition-colors leading-snug">
                                {service.title}
                              </h3>
                              <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-black/55">
                                {service.subtitle}
                              </p>
                            </div>

                            <p className="text-base sm:text-[18px] text-black/75 leading-relaxed">
                              {getShortOverview(service.overview)}
                            </p>
                          </div>

                          <div className="pt-5 border-t border-[#E5E5E5] space-y-2.5">
                            {service.summaryPoints.slice(0, 3).map((point) => (
                              <div
                                key={point}
                                className="flex items-start gap-2.5 text-sm sm:text-base text-black/80"
                              >
                                <Check
                                  aria-hidden="true"
                                  className="w-4 h-4 text-[#7D141B] shrink-0 mt-1 stroke-[2.25]"
                                />
                                <span>{point}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </Link>
                    </div>
                  );
                })}
              </motion.div>
            </div>

            {/* Clean Step Progress & Direct Card Switcher */}
            <div className="flex items-center justify-between gap-4 px-1">
              <span className="text-xs sm:text-sm font-semibold text-black/60 tabular-nums">
                0{activeIndex + 1} / 0{totalCards} —{' '}
                <span className="text-black">
                  {FEATURED_SERVICES[activeIndex]?.title}
                </span>
              </span>

              <div className="flex items-center gap-3">
                <div className="hidden sm:flex items-center gap-1.5">
                  {FEATURED_SERVICES.map((service, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={service.id}
                        type="button"
                        onClick={() => scrollToCard(idx)}
                        aria-label={`View ${service.title}`}
                        className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                          isActive
                            ? 'w-8 bg-[#7D141B]'
                            : 'w-3 bg-black/20 hover:bg-black/40'
                        }`}
                      />
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => scrollToCard(activeIndex - 1)}
                    disabled={activeIndex === 0}
                    aria-label="Previous service"
                    className="w-9 h-9 rounded-full border border-[#E5E5E5] bg-white text-black hover:border-[#7D141B] hover:text-[#7D141B] disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToCard(activeIndex + 1)}
                    disabled={activeIndex === totalCards - 1}
                    aria-label="Next service"
                    className="w-9 h-9 rounded-full border border-[#E5E5E5] bg-white text-black hover:border-[#7D141B] hover:text-[#7D141B] disabled:opacity-35 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
