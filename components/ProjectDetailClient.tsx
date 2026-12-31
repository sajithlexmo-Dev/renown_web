'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ScrollReveal } from '@/components/ScrollReveal';
import {
  BedDouble,
  Bath,
  Sofa,
  Car,
  Mail,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  X,
} from 'lucide-react';
import type { ProjectRecord } from '@/lib/projectsDb';

interface ProjectDetailClientProps {
  project: ProjectRecord;
}

export default function ProjectDetailClient({
  project,
}: ProjectDetailClientProps) {
  const hasFloorPlans = project.floorPlanImages.length > 0;
  const hasPhotos = project.images.length > 0;

  const [activeMediaTab, setActiveMediaTab] = useState<'plans' | 'photos'>(
    hasFloorPlans ? 'plans' : 'photos'
  );
  const [slideIndex, setSlideIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const activeSlides =
    activeMediaTab === 'plans' && hasFloorPlans
      ? project.floorPlanImages
      : hasPhotos
      ? project.images
      : ['/images/hero_modern_exterior.jpg'];

  const safeIndex = slideIndex >= activeSlides.length ? 0 : slideIndex;
  const heroBg =
    project.images[0] ||
    project.floorPlanImages[0] ||
    '/images/hero_modern_exterior.jpg';

  const handleTabSwitch = (tab: 'plans' | 'photos') => {
    setActiveMediaTab(tab);
    setSlideIndex(0);
  };

  const handlePrev = () => {
    setSlideIndex(
      (prev) => (prev - 1 + activeSlides.length) % activeSlides.length
    );
  };

  const handleNext = () => {
    setSlideIndex((prev) => (prev + 1) % activeSlides.length);
  };

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowLeft') {
        setSlideIndex(
          (prev) => (prev - 1 + activeSlides.length) % activeSlides.length
        );
      }
      if (e.key === 'ArrowRight') {
        setSlideIndex((prev) => (prev + 1) % activeSlides.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, activeSlides.length]);

  const showSubtitle =
    project.title.trim().toLowerCase() !==
    project.projectCode.trim().toLowerCase();

  return (
    <div className="bg-white text-black min-h-screen">
      {/* 1. HERO SECTION — Project Cover Image + Centered Project Code & Breadcrumbs */}
      <section className="relative w-full h-[300px] sm:h-[360px] bg-black overflow-hidden flex items-center justify-center">
        <img
          src={heroBg}
          alt={project.projectCode}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/60" />

        <motion.div
          initial={{ opacity: 1, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 max-w-5xl mx-auto px-6 text-center space-y-3"
        >
          <h1 className="text-4xl sm:text-5xl lg:text-[65px] leading-[1.06] font-extrabold text-white tracking-tight">
            {project.projectCode}
          </h1>

          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm font-medium text-white/85"
          >
            <Link
              href="/"
              className="hover:underline decoration-[#7D141B] decoration-2 underline-offset-4 transition-colors"
            >
              Home
            </Link>
            <span aria-hidden="true" className="text-white/50">
              &gt;
            </span>
            <Link
              href="/projects"
              className="hover:underline decoration-[#7D141B] decoration-2 underline-offset-4 transition-colors"
            >
              Projects
            </Link>
            <span aria-hidden="true" className="text-white/50">
              &gt;
            </span>
            <span className="text-white font-semibold border-b-2 border-[#7D141B] pb-0.5">
              {project.projectCode}
            </span>
          </nav>
        </motion.div>
      </section>

      {/* 2. INTRODUCTION & FULL PROJECT DESCRIPTION */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8 pt-12 pb-10 border-b border-[#E5E5E5]">
        <ScrollReveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-2">
              <h2 className="text-lg font-bold text-black">Introduction</h2>
              <p className="text-base sm:text-[18px] font-medium text-black/80">
                {project.projectCode}
              </p>
              {showSubtitle && (
                <p className="text-base sm:text-[18px] text-black/70">
                  {project.title}
                </p>
              )}
              <p className="text-xs font-semibold uppercase tracking-wider text-[#7D141B] pt-1">
                {project.category}
              </p>
            </div>

            <div className="lg:col-span-7 space-y-2.5">
              <h2 className="text-lg font-bold text-black">
                Full Project Description
              </h2>
              <p className="text-base sm:text-[18px] text-black/75 leading-relaxed whitespace-pre-line">
                {project.description}
              </p>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 3. DETAILS TABLE + PROPERTY FEATURES + ENQUIRY BOX | INTERACTIVE CAROUSEL */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Details Spec Card, Property Features, Enquiry Box */}
          <ScrollReveal direction="left" className="lg:col-span-6 space-y-8">
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-black">Details</h2>

              <div className="bg-white border border-[#E5E5E5] rounded-xl p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                  <div className="pb-3 border-b border-[#E5E5E5] space-y-1">
                    <span className="text-xs text-black/60 block">
                      Lot Size
                    </span>
                    <span className="text-sm font-bold text-black tabular-nums">
                      {project.lotSize ? `${project.lotSize} m²` : '—'}
                    </span>
                  </div>

                  <div className="pb-3 border-b border-[#E5E5E5] space-y-1">
                    <span className="text-xs text-black/60 block">
                      Front Width
                    </span>
                    <span className="text-sm font-bold text-black tabular-nums">
                      {project.frontWidth ? `${project.frontWidth} m` : '—'}
                    </span>
                  </div>

                  <div className="pb-3 border-b border-[#E5E5E5] space-y-1">
                    <span className="text-xs text-black/60 block">Length</span>
                    <span className="text-sm font-bold text-black tabular-nums">
                      {project.length ? `${project.length} m` : '—'}
                    </span>
                  </div>

                  <div className="pb-3 border-b border-[#E5E5E5] space-y-1">
                    <span className="text-xs text-black/60 block">
                      Floor Levels
                    </span>
                    <span className="text-sm font-bold text-black">
                      {project.floorLevels || '—'}
                    </span>
                  </div>

                  <div className="pb-3 border-b border-[#E5E5E5] space-y-1">
                    <span className="text-xs text-black/60 block">
                      House Area
                    </span>
                    <span className="text-sm font-bold text-black tabular-nums">
                      {project.houseArea ? `${project.houseArea} m²` : '—'}
                    </span>
                  </div>

                  <div className="pb-3 border-b border-[#E5E5E5] space-y-1">
                    <span className="text-xs text-black/60 block">
                      Bedrooms
                    </span>
                    <span className="text-sm font-bold text-black tabular-nums">
                      {project.bedrooms}{' '}
                      {project.bedrooms === 1 ? 'Bedroom' : 'Bedrooms'}
                    </span>
                  </div>

                  <div className="pb-3 border-b border-[#E5E5E5] space-y-1">
                    <span className="text-xs text-black/60 block">
                      Bathrooms
                    </span>
                    <span className="text-sm font-bold text-black tabular-nums">
                      {project.bathrooms}{' '}
                      {project.bathrooms === 1 ? 'Bathroom' : 'Bathrooms'}
                    </span>
                  </div>

                  <div className="pb-3 border-b border-[#E5E5E5] space-y-1">
                    <span className="text-xs text-black/60 block">
                      Living Areas
                    </span>
                    <span className="text-sm font-bold text-black tabular-nums">
                      {project.livingAreas}{' '}
                      {project.livingAreas === 1
                        ? 'Living Area'
                        : 'Living Areas'}
                    </span>
                  </div>

                  <div className="pb-3 sm:pb-0 border-b sm:border-b-0 border-[#E5E5E5] space-y-1">
                    <span className="text-xs text-black/60 block">
                      Carport
                    </span>
                    <span className="text-sm font-bold text-black tabular-nums">
                      {project.carport}{' '}
                      {project.carport === 1 ? 'Carport' : 'Carports'}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <span className="text-xs text-black/60 block">
                      Year Built
                    </span>
                    <span className="text-sm font-bold text-black tabular-nums">
                      {project.yearBuilt || '—'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Property Features 4 Icon Boxes */}
            <div className="space-y-3">
              <h3 className="text-base font-bold text-black">
                Property Features
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white border border-[#E5E5E5] rounded-lg px-3.5 py-3 flex items-center gap-3">
                  <BedDouble className="w-5 h-5 text-[#7D141B] shrink-0" />
                  <div className="leading-tight">
                    <span className="block text-sm font-bold text-black tabular-nums">
                      {project.bedrooms}
                    </span>
                    <span className="block text-[11px] text-black/60">
                      Bedrooms
                    </span>
                  </div>
                </div>

                <div className="bg-white border border-[#E5E5E5] rounded-lg px-3.5 py-3 flex items-center gap-3">
                  <Bath className="w-5 h-5 text-[#7D141B] shrink-0" />
                  <div className="leading-tight">
                    <span className="block text-sm font-bold text-black tabular-nums">
                      {project.bathrooms}
                    </span>
                    <span className="block text-[11px] text-black/60">
                      Bathrooms
                    </span>
                  </div>
                </div>

                <div className="bg-white border border-[#E5E5E5] rounded-lg px-3.5 py-3 flex items-center gap-3">
                  <Sofa className="w-5 h-5 text-[#7D141B] shrink-0" />
                  <div className="leading-tight">
                    <span className="block text-sm font-bold text-black tabular-nums">
                      {project.livingAreas}
                    </span>
                    <span className="block text-[11px] text-black/60">
                      Living Areas
                    </span>
                  </div>
                </div>

                <div className="bg-white border border-[#E5E5E5] rounded-lg px-3.5 py-3 flex items-center gap-3">
                  <Car className="w-5 h-5 text-[#7D141B] shrink-0" />
                  <div className="leading-tight">
                    <span className="block text-sm font-bold text-black tabular-nums">
                      {project.carport}
                    </span>
                    <span className="block text-[11px] text-black/60">
                      Carports
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Customized Floor Plans Enquiry Card */}
            <div className="bg-white border border-[#E5E5E5] rounded-xl p-6 space-y-4">
              <h3 className="text-base font-bold text-black">
                For Customized Floor Plans Send us an inquiry
              </h3>
              <Link
                href={`/contact?project=${encodeURIComponent(project.projectCode)}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#7D141B] hover:bg-[#5E0F14] text-white text-xs font-bold tracking-wide transition-colors shadow-xs"
              >
                <Mail className="w-4 h-4" />
                <span>Make an Enquiry</span>
              </Link>
            </div>
          </ScrollReveal>

          {/* Right Column: Interactive Floor Plan / Project Photo Carousel */}
          <ScrollReveal direction="right" delay={0.08} className="lg:col-span-6 space-y-3">
            {hasFloorPlans && hasPhotos && (
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => handleTabSwitch('plans')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    activeMediaTab === 'plans'
                      ? 'bg-[#7D141B] text-white'
                      : 'bg-white border border-[#E5E5E5] text-black/75 hover:text-[#7D141B]'
                  }`}
                >
                  Floor Plans ({project.floorPlanImages.length})
                </button>
                <button
                  type="button"
                  onClick={() => handleTabSwitch('photos')}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    activeMediaTab === 'photos'
                      ? 'bg-[#7D141B] text-white'
                      : 'bg-white border border-[#E5E5E5] text-black/75 hover:text-[#7D141B]'
                  }`}
                >
                  Project Gallery ({project.images.length})
                </button>
              </div>
            )}

            <div className="relative bg-white border border-[#E5E5E5] rounded-xl p-4 sm:p-6 shadow-xs">
              {/* Top-Right Fullscreen Expand Button */}
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Expand image view"
                className="absolute top-4 right-4 z-10 w-8 h-8 rounded-md bg-black hover:bg-[#7D141B] text-white flex items-center justify-center transition-colors shadow-sm cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
              </button>

              {/* Main Carousel Viewport */}
              <div className="relative aspect-[4/3] w-full flex items-center justify-center bg-white rounded-lg overflow-hidden">
                <img
                  src={activeSlides[safeIndex]}
                  alt={`${project.projectCode} ${
                    activeMediaTab === 'plans' ? 'floor plan' : 'photo'
                  } ${safeIndex + 1}`}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full ${
                    activeMediaTab === 'plans' && hasFloorPlans
                      ? 'object-contain p-2'
                      : 'object-cover'
                  }`}
                />

                {activeSlides.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrev}
                      aria-label="Previous slide"
                      className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-md bg-black hover:bg-[#7D141B] text-white flex items-center justify-center transition-colors shadow-md cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNext}
                      aria-label="Next slide"
                      className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-md bg-black hover:bg-[#7D141B] text-white flex items-center justify-center transition-colors shadow-md cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>

              {/* Bottom-Center Counter Pill */}
              <div className="mt-4 flex justify-center">
                <span className="inline-block px-3 py-1 rounded-md bg-black text-white text-xs font-semibold tabular-nums">
                  {safeIndex + 1} / {activeSlides.length}
                </span>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 4. BOTTOM CTA BANNER */}
      <section className="bg-white border-t border-[#E5E5E5] text-black py-14 sm:py-16">
        <ScrollReveal>
          <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="space-y-2.5 max-w-2xl">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-black tracking-tight">
                Ready to Start Your Project?
              </h2>
              <p className="text-base sm:text-[18px] text-black/75 leading-relaxed">
                Empowering Builders &amp; Clients with Innovative Residential
                Designs, Precision Drafting, Seamless Collaboration and South
                Australian Excellence.
              </p>
            </div>

            <Link
              href={`/contact?project=${encodeURIComponent(project.projectCode)}`}
              className="inline-flex items-center justify-center gap-2.5 px-6 py-3 rounded-lg bg-[#7D141B] hover:bg-[#5E0F14] text-white text-xs font-bold tracking-wide transition-colors shrink-0 shadow-md"
            >
              <Mail className="w-4 h-4" />
              <span>Make an Enquiry</span>
            </Link>
          </div>
        </ScrollReveal>
      </section>

      {/* FULLSCREEN LIGHTBOX MODAL */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${project.projectCode} preview`}
          onClick={() => setLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-xs flex items-center justify-center p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl w-full bg-white rounded-2xl p-4 sm:p-6 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close fullscreen preview"
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-black text-white hover:bg-[#7D141B] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="relative aspect-[16/10] w-full flex items-center justify-center bg-white rounded-xl overflow-hidden border border-[#E5E5E5]">
              <img
                src={activeSlides[safeIndex]}
                alt={`${project.projectCode} enlarged view ${safeIndex + 1}`}
                referrerPolicy="no-referrer"
                className="max-w-full max-h-full object-contain"
              />

              {activeSlides.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous slide"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/85 hover:bg-[#7D141B] text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next slide"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/85 hover:bg-[#7D141B] text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            <div className="mt-3 flex items-center justify-between text-xs text-black/70 px-1">
              <span className="font-semibold text-black">
                {project.projectCode}
              </span>
              <span className="tabular-nums font-medium">
                {safeIndex + 1} / {activeSlides.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
