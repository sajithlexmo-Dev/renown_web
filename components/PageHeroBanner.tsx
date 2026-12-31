'use client';

import Link from 'next/link';
import { motion } from 'motion/react';

interface PageHeroBannerProps {
  title: string;
  breadcrumbLabel?: string;
  parentBreadcrumb?: {
    label: string;
    href: string;
  };
  imageSrc?: string;
  imageAlt?: string;
}

export default function PageHeroBanner({
  title,
  breadcrumbLabel,
  parentBreadcrumb,
  imageSrc = '/images/hero_modern_exterior.jpg',
  imageAlt,
}: PageHeroBannerProps) {
  const crumb = breadcrumbLabel || title;

  return (
    <section className="relative w-full h-[320px] sm:h-[380px] bg-black overflow-hidden flex flex-col justify-end">
      <img
        src={imageSrc}
        alt={imageAlt || `${title} — Renown Building Designs`}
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
        <h1 className="text-4xl sm:text-5xl lg:text-[65px] leading-[1.06] font-extrabold text-white tracking-tight text-balance">
          {title}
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
          {parentBreadcrumb && (
            <>
              <span aria-hidden="true" className="text-white/50">
                &gt;
              </span>
              <Link
                href={parentBreadcrumb.href}
                className="hover:underline decoration-[#7D141B] decoration-2 underline-offset-4 transition-colors"
              >
                {parentBreadcrumb.label}
              </Link>
            </>
          )}
          <span aria-hidden="true" className="text-white/50">
            &gt;
          </span>
          <span className="text-white font-semibold border-b-2 border-[#7D141B] pb-0.5">
            {crumb}
          </span>
        </nav>
      </motion.div>
    </section>
  );
}
