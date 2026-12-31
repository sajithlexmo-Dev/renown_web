'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { motion } from 'motion/react';
import { ScrollReveal } from '@/components/ScrollReveal';
import {
  ChevronDown,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  BedDouble,
  Bath,
  Sofa,
  Car,
  Building2,
} from 'lucide-react';
import type { ProjectCategory, ProjectRecord } from '@/lib/projectsDb';

interface ProjectsListingClientProps {
  categories: ProjectCategory[];
  projects: ProjectRecord[];
}

function ProjectBoxCard({ project }: { project: ProjectRecord }) {
  const slides =
    project.images.length > 0
      ? project.images
      : ['/images/hero_modern_exterior.jpg'];
  const [imgIndex, setImgIndex] = useState(0);

  const safeIndex = imgIndex >= slides.length ? 0 : imgIndex;

  const handlePrev = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setImgIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setImgIndex((prev) => (prev + 1) % slides.length);
  };

  const showSubtitle =
    project.title.trim().toLowerCase() !==
    project.projectCode.trim().toLowerCase();

  return (
    <article className="bg-white rounded-2xl border border-[#E5E5E5] overflow-hidden shadow-[0_2px_14px_rgba(0,0,0,0.04)] hover:shadow-[0_14px_34px_rgba(0,0,0,0.09)] hover:border-[#7D141B]/60 transition-all duration-300 flex flex-col">
      {/* Multi-Image Carousel */}
      <div className="relative aspect-[4/3] w-full bg-black overflow-hidden group">
        <img
          src={slides[safeIndex]}
          alt={`${project.projectCode} - view ${safeIndex + 1}`}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/25 pointer-events-none" />

        {/* Top-left Category Label */}
        <div className="absolute top-3.5 left-3.5 z-10">
          <span className="inline-block px-3 py-1 rounded-full bg-black/80 backdrop-blur-xs text-white text-[11px] font-semibold tracking-wide">
            {project.category}
          </span>
        </div>

        {/* Top-right Image Count */}
        {slides.length > 1 && (
          <div className="absolute top-3.5 right-3.5 z-10">
            <span className="inline-block px-2.5 py-1 rounded-full bg-black/65 text-white text-[11px] font-medium tabular-nums">
              {safeIndex + 1} / {slides.length}
            </span>
          </div>
        )}

        {/* Carousel Prev / Next Arrows */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label={`Previous image of ${project.projectCode}`}
              className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/80 hover:bg-[#7D141B] text-white flex items-center justify-center transition-colors shadow-md cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label={`Next image of ${project.projectCode}`}
              className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/80 hover:bg-[#7D141B] text-white flex items-center justify-center transition-colors shadow-md cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Bottom Carousel Dots */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5">
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setImgIndex(idx);
                  }}
                  aria-label={`View slide ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === safeIndex
                      ? 'w-5 bg-[#7D141B]'
                      : 'w-1.5 bg-white/60 hover:bg-white'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Card Body */}
      <div className="p-6 flex-1 flex flex-col justify-between gap-5">
        <div className="space-y-1.5">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-xl font-bold text-black tracking-tight">
              {project.projectCode}
            </h2>
            {project.yearBuilt && (
              <span className="text-xs font-medium text-black/60 tabular-nums shrink-0">
                {project.yearBuilt}
              </span>
            )}
          </div>
          {showSubtitle && (
            <p className="text-base sm:text-[18px] font-medium text-black/75">
              {project.title}
            </p>
          )}
        </div>

        {/* Bedrooms / Bathrooms / Living / Carport Icon Bar */}
        <div className="grid grid-cols-4 gap-2 py-3.5 px-3 rounded-xl bg-white border border-[#E5E5E5]">
          <div className="flex flex-col items-center text-center gap-1">
            <BedDouble className="w-4 h-4 text-[#7D141B]" />
            <span className="text-sm font-bold text-black tabular-nums leading-none">
              {project.bedrooms}
            </span>
            <span className="text-[10px] font-medium text-black/60">
              Beds
            </span>
          </div>

          <div className="flex flex-col items-center text-center gap-1 border-l border-[#E5E5E5]">
            <Bath className="w-4 h-4 text-[#7D141B]" />
            <span className="text-sm font-bold text-black tabular-nums leading-none">
              {project.bathrooms}
            </span>
            <span className="text-[10px] font-medium text-black/60">
              Baths
            </span>
          </div>

          <div className="flex flex-col items-center text-center gap-1 border-l border-[#E5E5E5]">
            <Sofa className="w-4 h-4 text-[#7D141B]" />
            <span className="text-sm font-bold text-black tabular-nums leading-none">
              {project.livingAreas}
            </span>
            <span className="text-[10px] font-medium text-black/60">
              Living
            </span>
          </div>

          <div className="flex flex-col items-center text-center gap-1 border-l border-[#E5E5E5]">
            <Car className="w-4 h-4 text-[#7D141B]" />
            <span className="text-sm font-bold text-black tabular-nums leading-none">
              {project.carport}
            </span>
            <span className="text-[10px] font-medium text-black/60">
              Carport
            </span>
          </div>
        </div>

        {/* Details Action Button */}
        <div className="pt-1 flex items-center justify-between gap-3">
          <div className="text-xs text-black/60 tabular-nums">
            {project.houseArea ? (
              <span>
                Area:{' '}
                <strong className="text-black">{project.houseArea} m²</strong>
              </span>
            ) : project.lotSize ? (
              <span>
                Lot:{' '}
                <strong className="text-black">{project.lotSize} m²</strong>
              </span>
            ) : (
              <span>{project.floorLevels}</span>
            )}
          </div>

          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-black hover:bg-[#7D141B] text-white text-xs font-bold tracking-wide transition-colors shrink-0"
          >
            <span>Details</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function ProjectsListingClient({
  categories,
  projects,
}: ProjectsListingClientProps) {
  const [pendingCategory, setPendingCategory] = useState<string>('All Categories');
  const [appliedCategory, setAppliedCategory] = useState<string>('All Categories');

  const categoryOptions = useMemo(() => {
    const names = new Set<string>();
    categories.forEach((c) => {
      if (c.name.trim()) names.add(c.name.trim());
    });
    projects.forEach((p) => {
      if (p.category.trim()) names.add(p.category.trim());
    });
    return Array.from(names);
  }, [categories, projects]);

  const filteredProjects = useMemo(() => {
    if (appliedCategory === 'All Categories') return projects;
    return projects.filter(
      (p) => p.category.toLowerCase() === appliedCategory.toLowerCase()
    );
  }, [projects, appliedCategory]);

  const handleApplyFilter = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedCategory(pendingCategory);
  };

  return (
    <div className="bg-white text-black min-h-screen">
      {/* 1. HERO SECTION */}
      <section className="relative w-full h-[320px] sm:h-[380px] bg-black overflow-hidden flex flex-col justify-end">
        <img
          src="/images/hero_modern_exterior.jpg"
          alt="Renown Building Designs Architectural Projects"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/35" />

        <motion.div
          initial={{ opacity: 1, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 max-w-7xl mx-auto w-full px-6 pb-10 sm:pb-12 text-center space-y-3"
        >
          <h1 className="text-4xl sm:text-5xl lg:text-[65px] leading-[1.06] font-extrabold text-white tracking-tight">
            Projects
          </h1>

          <nav
            aria-label="Breadcrumb"
            className="flex items-center justify-center gap-2 text-xs sm:text-sm font-medium text-white/85"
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
            <span className="text-white font-semibold border-b-2 border-[#7D141B] pb-0.5">
              Projects
            </span>
          </nav>
        </motion.div>
      </section>

      {/* 2. FILTER BY CATEGORIES */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8 pt-12 sm:pt-14 pb-8">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-4">
            <h2 className="text-2xl sm:text-[26px] font-bold text-black tracking-tight">
              Filter By Categories
            </h2>

            <form
              onSubmit={handleApplyFilter}
              className="flex flex-wrap items-center gap-3"
            >
              <div className="relative">
                <select
                  aria-label="Filter By Categories"
                  value={pendingCategory}
                  onChange={(e) => setPendingCategory(e.target.value)}
                  className="appearance-none bg-white border border-[#E5E5E5] rounded-full pl-6 pr-12 py-3.5 text-sm font-medium text-black shadow-xs focus:outline-none focus:border-[#7D141B] min-w-[230px] sm:min-w-[260px] cursor-pointer"
                >
                  <option value="All Categories">All Categories</option>
                  {categoryOptions.map((catName) => (
                    <option key={catName} value={catName}>
                      {catName}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-black/60 pointer-events-none absolute right-5 top-1/2 -translate-y-1/2" />
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-3 bg-white border border-black/20 hover:border-[#7D141B] rounded-full pl-6 pr-2 py-2 text-sm font-bold text-black shadow-xs transition-colors cursor-pointer"
              >
                <span>Filter</span>
                <span className="w-9 h-9 rounded-full bg-[#7D141B] text-white flex items-center justify-center shrink-0">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </button>
            </form>
          </div>

          <div className="text-sm sm:text-[18px] text-black/75 tabular-nums">
            Showing <strong className="text-black">{filteredProjects.length}</strong>{' '}
            {filteredProjects.length === 1 ? 'project' : 'projects'}
            {appliedCategory !== 'All Categories' && (
              <>
                {' '}
                in <strong className="text-[#7D141B]">{appliedCategory}</strong>
              </>
            )}
          </div>
          </div>
        </ScrollReveal>
      </section>

      {/* 3. PROJECTS BOX GRID */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8 pb-24">
        {filteredProjects.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E5E5E5] p-12 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-[#7D141B]/10 text-[#7D141B] flex items-center justify-center mx-auto">
              <Building2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-black">
                No projects found in this category
              </h3>
              <p className="text-base sm:text-[18px] text-black/75">
                Try selecting &ldquo;All Categories&rdquo; or add a new project
                from the Admin panel.
              </p>
            </div>
            {appliedCategory !== 'All Categories' && (
              <button
                type="button"
                onClick={() => {
                  setPendingCategory('All Categories');
                  setAppliedCategory('All Categories');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#7D141B] text-white text-xs font-bold hover:bg-[#5E0F14] transition-colors cursor-pointer"
              >
                Show All Categories
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProjects.map((project, idx) => (
              <ScrollReveal key={project.id} delay={(idx % 3) * 0.08} amount={0.08}>
                <ProjectBoxCard project={project} />
              </ScrollReveal>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
