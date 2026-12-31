'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ArrowUpRight, ArrowDown, ArrowRight } from 'lucide-react';

interface HeroSlide {
  id: string;
  image: string;
  title: string;
  subtitle: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'modern-exterior',
    image: '/images/hero_modern_exterior.jpg',
    title: 'Modern Exterior Architecture',
    subtitle: 'Custom Residential · South Australia',
  },
  {
    id: 'minimalist-interior',
    image: '/images/hero_minimalist_interior.jpg',
    title: 'Minimalist Living Interiors',
    subtitle: 'Natural Light & Tactile Joinery',
  },
  {
    id: 'pavilion-courtyard',
    image: '/images/hero_pavilion_courtyard.jpg',
    title: 'Indoor-Outdoor Pavilions',
    subtitle: 'Seamless Architectural Flow',
  },
];

export default function HeroSection() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const nextIndex = (currentIndex + 1) % HERO_SLIDES.length;
  const nextSlide = HERO_SLIDES[nextIndex];

  const handleNextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      handleNextSlide();
    }, 6000);
    return () => clearInterval(timer);
  }, [isPaused, handleNextSlide]);

  const handleScrollToNextSection = () => {
    const el = document.getElementById('who-we-are');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      aria-label="Hero showcase"
      className="relative w-full h-screen min-h-[680px] overflow-hidden bg-black text-white group"
    >
      {/* Full-Bleed Crossfading Background Images */}
      {HERO_SLIDES.map((slide, idx) => {
        const isActive = idx === currentIndex;
        return (
          <div
            key={slide.id}
            aria-hidden={!isActive}
            className={`absolute inset-0 transition-all duration-1000 ease-out ${
              isActive
                ? 'opacity-100 scale-100 z-0'
                : 'opacity-0 scale-105 z-0 pointer-events-none'
            }`}
          >
            <Image
              src={slide.image}
              alt={slide.title}
              fill
              priority={idx === 0}
              sizes="100vw"
              referrerPolicy="no-referrer"
              className="object-cover"
            />
          </div>
        );
      })}

      {/* Contrast Scrim Overlays */}
      <div className="absolute inset-0 z-10 bg-gradient-to-r from-black/80 via-black/45 to-black/25 pointer-events-none" />
      <div className="absolute inset-0 z-10 bg-gradient-to-t from-black/75 via-transparent to-black/40 pointer-events-none" />

      {/* Main Hero Foreground Grid */}
      <div className="relative z-20 max-w-[1440px] mx-auto h-full px-6 lg:px-10 pt-24 pb-16 flex flex-col justify-between">
        {/* Top spacer for vertical balance */}
        <div className="hidden lg:block h-4" />

        {/* Middle & Bottom Content Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end my-auto lg:my-0 lg:mb-6">
          {/* Left Hero Copy Column */}
          <motion.div
            initial={{ opacity: 1, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#7D141B] text-white text-xs font-semibold tracking-widest uppercase shadow-xs">
              <span>Renown Building Designs</span>
              <span aria-hidden="true">·</span>
              <span>South Australia</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[65px] font-bold text-white leading-[1.06] tracking-tight text-balance max-w-4xl">
              Thoughtful Design, Built Around Your Life
            </h1>

            <div className="space-y-2 max-w-2xl">
              <p className="text-base sm:text-[18px] font-semibold text-white">
                Exceptional Homes, Shaped by People Who Listen
              </p>
              <p className="text-base sm:text-[18px] text-white/85 leading-relaxed">
                For more than 40 years combined, our team has turned ideas into
                spaces that feel considered, practical, and genuinely yours.
                From first sketch to final handover, we design with care and
                build with purpose.
              </p>
            </div>

            {/* Primary CTA Button */}
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Link
                href="/contact"
                className="inline-flex items-center gap-4 pl-6 pr-2 py-2 rounded-full border border-white/40 bg-black/45 backdrop-blur-md hover:bg-black/65 hover:border-[#7D141B] transition-all duration-200 group/cta"
              >
                <span className="text-sm font-semibold text-white whitespace-nowrap">
                  Book A Free Consultation
                </span>
                <span className="w-9 h-9 rounded-full bg-[#7D141B] text-white flex items-center justify-center group-hover/cta:bg-[#5E0F14] group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5 transition-all">
                  <ArrowUpRight className="w-4 h-4 stroke-[2.2]" />
                </span>
              </Link>
            </div>
          </motion.div>

          {/* Right Bottom Column: 40+ Years Glass Card + Hover Next-Slide 200x200 Image */}
          <motion.div
            initial={{ opacity: 1, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 flex flex-col sm:flex-row items-start sm:items-end justify-end gap-4"
          >
            {/* Dark Glass 40+ Years Stats Card */}
            <div className="w-full sm:w-[240px] p-6 rounded-2xl bg-black/65 backdrop-blur-md border border-white/15 shadow-2xl">
              <div className="text-4xl font-bold text-white tabular-nums tracking-tight">
                40+
              </div>
              <p className="text-xs text-white/80 leading-relaxed mt-1.5">
                Years of Trusted Experience in Design and Detail
              </p>
            </div>

            {/* Next Slide Preview Image */}
            <button
              type="button"
              onClick={handleNextSlide}
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              aria-label={`Switch hero background to ${nextSlide.title}`}
              className="relative w-[200px] h-[200px] rounded-2xl overflow-hidden border-2 border-white/25 hover:border-[#7D141B] shadow-2xl shrink-0 cursor-pointer text-left transition-all duration-300 ease-out md:opacity-0 md:translate-y-3 md:pointer-events-none md:group-hover:opacity-100 md:group-hover:translate-y-0 md:group-hover:pointer-events-auto focus-visible:opacity-100 focus-visible:translate-y-0 focus-visible:pointer-events-auto group/next"
            >
              <Image
                src={nextSlide.image}
                alt={`Next slide: ${nextSlide.title}`}
                width={200}
                height={200}
                referrerPolicy="no-referrer"
                className="w-[200px] h-[200px] object-cover group-hover/next:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent flex flex-col justify-between p-3.5">
                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded bg-[#7D141B] text-[10px] font-bold uppercase tracking-widest text-white">
                    Next Slide
                  </span>
                  <span className="w-6 h-6 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white group-hover/next:bg-[#7D141B] transition-colors">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
                <div>
                  <div className="text-xs font-bold text-white leading-tight line-clamp-1">
                    {nextSlide.title}
                  </div>
                  <div className="text-[10px] text-white/75 line-clamp-1 mt-0.5">
                    {nextSlide.subtitle}
                  </div>
                </div>
              </div>
            </button>
          </motion.div>
        </div>
      </div>

      {/* Bottom Center Arrow Button to Next Section */}
      <button
        type="button"
        onClick={handleScrollToNextSection}
        aria-label="Scroll to next section"
        className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 w-12 h-12 rounded-full bg-white text-black hover:bg-[#7D141B] hover:text-white shadow-xl flex items-center justify-center transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
      >
        <ArrowDown className="w-5 h-5" />
      </button>
    </section>
  );
}
