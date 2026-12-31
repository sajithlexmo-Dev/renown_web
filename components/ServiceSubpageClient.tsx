'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  Compass,
  Ruler,
  Layers,
  Building2,
  CheckCircle2,
  Plus,
  Minus,
} from 'lucide-react';
import PageHeroBanner from '@/components/PageHeroBanner';
import JoinCommunitySection from '@/components/JoinCommunitySection';
import { ScrollReveal } from '@/components/ScrollReveal';
import { useSiteSettings } from '@/components/SiteSettingsProvider';
import {
  ServiceItem,
  SERVICES_DATA,
  SERVICE_IMAGES_MAP,
  COMPANY_INFO,
} from '@/lib/siteData';

const FEATURE_ICONS = [Ruler, Layers, Compass, Building2];

interface ServiceSubpageClientProps {
  service: ServiceItem;
}

export default function ServiceSubpageClient({
  service,
}: ServiceSubpageClientProps) {
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const { settings } = useSiteSettings();

  const images = SERVICE_IMAGES_MAP[service.slug] || {
    cover: '/images/hero_modern_exterior.jpg',
    gallery: [
      '/images/hero_pavilion_courtyard.jpg',
      '/images/hero_minimalist_interior.jpg',
    ],
  };

  const relatedServices = SERVICES_DATA.filter(
    (s) => s.category === service.category && s.slug !== service.slug
  );

  const highlightFeatures = service.whatWeOffer.slice(0, 4).map((raw, idx) => {
    const parts = raw.split('—').map((p) => p.trim());
    if (parts.length >= 2) {
      return {
        title: parts[0],
        description: parts.slice(1).join(' — '),
        Icon: FEATURE_ICONS[idx % FEATURE_ICONS.length],
      };
    }
    return {
      title: raw,
      description: service.subtitle,
      Icon: FEATURE_ICONS[idx % FEATURE_ICONS.length],
    };
  });

  return (
    <div className="bg-white text-black">
      {/* 0. PAGE HERO BANNER WITH SERVICE NAME & BREADCRUMBS */}
      <PageHeroBanner
        title={service.title}
        parentBreadcrumb={{ label: 'Services', href: '/services' }}
        breadcrumbLabel={service.title}
        imageSrc={images.cover}
        imageAlt={service.title}
      />

      {/* 1. MAIN 2-COLUMN SERVICE DETAIL LAYOUT */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* LEFT SIDEBAR */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            <ScrollReveal direction="left" className="space-y-6">
            {/* Other Services Navigation Card */}
            <div className="bg-white rounded-2xl border border-[#E5E5E5] p-6 sm:p-7 shadow-2xs">
              <h2 className="text-xl font-bold text-black mb-4">
                Other Services
              </h2>

              <nav aria-label="Services directory" className="space-y-1">
                {SERVICES_DATA.map((item) => {
                  const isActive = item.slug === service.slug;
                  return (
                    <Link
                      key={item.id}
                      href={`/services/${item.slug}`}
                      className={`flex items-center justify-between gap-3 text-sm transition-colors ${
                        isActive
                          ? 'bg-[#7D141B] text-white font-semibold rounded-xl px-4 py-3 shadow-xs'
                          : 'text-black font-medium hover:text-[#7D141B] px-2 py-3 border-b border-[#E5E5E5] last:border-b-0'
                      }`}
                    >
                      <span className="truncate">{item.title}</span>
                      <ArrowRight
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isActive ? 'text-white' : 'text-black/40'
                        }`}
                      />
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Compact Dark Photo CTA Card */}
            <div className="relative h-44 rounded-2xl overflow-hidden bg-black flex items-center justify-center shadow-sm">
              <Image
                src={images.gallery[0]}
                alt={service.title}
                fill
                sizes="(max-width: 1024px) 100vw, 33vw"
                referrerPolicy="no-referrer"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-black/65" />
              <Link
                href={`/contact?service=${encodeURIComponent(service.title)}`}
                className="relative z-10 w-24 h-24 rounded-full bg-white/15 hover:bg-[#7D141B] backdrop-blur-md border border-white/25 text-white text-xs font-bold leading-tight text-center flex items-center justify-center p-3 transition-colors shadow-lg"
              >
                Get A Call Back
              </Link>
            </div>

            {/* Category & Related Offerings Box */}
            <div className="bg-white rounded-2xl border border-[#E5E5E5] p-6 shadow-2xs space-y-3">
              <p className="text-xs uppercase tracking-[0.16em] font-semibold text-[#7D141B]">
                {service.category}
              </p>
              <p className="text-xs text-black/65 leading-relaxed">
                Service {service.badgeCode} · {service.subtitle}
              </p>

              {relatedServices.length > 0 && (
                <ul className="pt-2 border-t border-[#E5E5E5] space-y-2">
                  {relatedServices.map((rel) => (
                    <li key={rel.id}>
                      <Link
                        href={`/services/${rel.slug}`}
                        className="flex items-center justify-between gap-2 text-sm font-semibold text-black hover:text-[#7D141B] transition-colors py-1"
                      >
                        <span>{rel.title}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#7D141B] shrink-0" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Do You Need Help? Card */}
            <div className="relative rounded-2xl overflow-hidden bg-black text-white p-8 text-center min-h-[360px] flex flex-col items-center justify-center space-y-5 shadow-md">
              <Image
                src={images.gallery[1]}
                alt="Contact Renown Building Designs"
                fill
                sizes="(max-width: 1024px) 100vw, 33vw"
                referrerPolicy="no-referrer"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/85 to-black/95" />

              <div className="relative z-10 flex flex-col items-center space-y-4">
                {settings.siteIconUrl ? (
                  <span className="w-12 h-12 rounded-xl bg-white p-1.5 flex items-center justify-center shadow-md overflow-hidden">
                    <img
                      src={settings.siteIconUrl}
                      alt={settings.siteName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  </span>
                ) : (
                  <span className="w-11 h-11 rounded-xl bg-[#7D141B] text-white flex items-center justify-center shadow-md">
                    <Compass className="w-5 h-5 stroke-[2.2]" />
                  </span>
                )}

                <p className="text-sm font-semibold text-white/90">
                  Do You Need Help?
                </p>

                <div className="space-y-1">
                  <a
                    href="tel:0883403217"
                    className="block text-2xl font-bold text-white underline decoration-[#7D141B] decoration-2 underline-offset-4 hover:text-white/90 transition-colors tabular-nums"
                  >
                    {COMPANY_INFO.phone}
                  </a>
                  <a
                    href={`mailto:${COMPANY_INFO.email}`}
                    className="block text-xs sm:text-sm font-semibold text-white/90 hover:underline transition-colors break-all"
                  >
                    {COMPANY_INFO.email}
                  </a>
                </div>

                <Link
                  href={`/contact?service=${encodeURIComponent(service.title)}`}
                  className="mt-2 w-24 h-24 rounded-full bg-[#7D141B] hover:bg-[#5E0F14] border border-white/25 text-white text-xs font-bold leading-tight text-center flex items-center justify-center p-3 transition-colors shadow-lg"
                >
                  {service.ctaText}
                </Link>
              </div>
            </div>
            </ScrollReveal>
          </aside>

          {/* RIGHT MAIN CONTENT */}
          <main className="lg:col-span-8 space-y-12">
            {/* Featured Rounded Image */}
            <ScrollReveal>
              <div className="relative aspect-[16/10] w-full rounded-3xl overflow-hidden bg-black/5 border border-[#E5E5E5] shadow-md">
                <Image
                  src={images.cover}
                  alt={service.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
              </div>
            </ScrollReveal>

            {/* About The Service */}
            <ScrollReveal className="space-y-4">
              <p className="text-xs uppercase tracking-[0.16em] font-semibold text-[#7D141B]">
                {service.subtitle}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-black tracking-tight">
                About {service.title}
              </h2>
              <p className="text-base sm:text-[18px] text-black/75 leading-relaxed">
                {service.overview}
              </p>
            </ScrollReveal>

            {/* 2x2 Key Focus Icon Grid */}
            <ScrollReveal className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-7 pt-2">
              {highlightFeatures.map((feat, idx) => {
                const Icon = feat.Icon;
                return (
                  <div key={idx} className="flex items-start gap-4">
                    <span className="w-14 h-14 rounded-full bg-[#7D141B]/10 border border-[#7D141B]/25 text-[#7D141B] flex items-center justify-center shrink-0">
                      <Icon className="w-6 h-6 stroke-[1.6]" />
                    </span>
                    <div className="space-y-1">
                      <h3 className="text-base font-bold text-black leading-snug">
                        {feat.title}
                      </h3>
                      <p className="text-sm sm:text-base text-black/75 leading-relaxed">
                        {feat.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </ScrollReveal>

            {/* Two Side-by-Side Rounded Architectural Photos */}
            <ScrollReveal className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {images.gallery.map((imgSrc, idx) => (
                <div
                  key={idx}
                  className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-black/5 border border-[#E5E5E5] shadow-2xs"
                >
                  <Image
                    src={imgSrc}
                    alt={`${service.title} showcase ${idx + 1}`}
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    referrerPolicy="no-referrer"
                    className="object-cover"
                  />
                </div>
              ))}
            </ScrollReveal>

            {/* Projects Supported / Scope */}
            <ScrollReveal className="space-y-4">
              <h2 className="text-2xl sm:text-3xl font-bold text-black tracking-tight">
                {service.projectsSupportedTitle}
              </h2>
              <p className="text-base sm:text-[18px] text-black/75 leading-relaxed">
                Our practice supports projects across South Australia with
                tailored architectural planning, regulatory alignment, and
                thoughtful spatial execution across these project scopes:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 pt-1">
                {service.projectsSupported.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 text-sm font-medium text-black"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#7D141B] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </ScrollReveal>

            {/* Elements & Why Choose Renown */}
            <ScrollReveal className="space-y-6 pt-6 border-t border-[#E5E5E5]">
              <div className="space-y-2">
                <h2 className="text-2xl sm:text-3xl font-bold text-black tracking-tight">
                  {service.elementsTitle}
                </h2>
                <p className="text-base sm:text-[18px] text-black/75 leading-relaxed">
                  Every stage of {service.title.toLowerCase()} brings together
                  practical detailing, code compliance, and enduring design
                  clarity:
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                {service.elements.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 text-sm font-medium text-black"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#7D141B] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <div className="pt-6 border-t border-[#E5E5E5] space-y-4">
                <h3 className="text-lg font-bold text-black">
                  Why Choose Renown Building Designs
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                  {service.whyChoose.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-black/75"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#7D141B] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollReveal>

            {/* Frequently Asked Questions Accordion */}
            <ScrollReveal className="space-y-4 pt-6 border-t border-[#E5E5E5]">
              <h2 className="text-2xl sm:text-3xl font-bold text-black tracking-tight">
                Frequently Asked Questions
              </h2>

              <div className="divide-y divide-[#E5E5E5] border-t border-b border-[#E5E5E5]">
                {service.faqs.map((faq, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div key={idx} className="py-4 sm:py-5">
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="w-full flex items-center justify-between gap-4 text-left cursor-pointer group"
                      >
                        <span className="text-base sm:text-lg font-bold text-black group-hover:text-[#7D141B] transition-colors">
                          {faq.question}
                        </span>
                        <span className="w-7 h-7 rounded-full border border-black/20 flex items-center justify-center text-black shrink-0">
                          {isOpen ? (
                            <Minus className="w-3.5 h-3.5" />
                          ) : (
                            <Plus className="w-3.5 h-3.5" />
                          )}
                        </span>
                      </button>

                      {isOpen && (
                        <p className="mt-3 text-base sm:text-[18px] text-black/75 leading-relaxed pr-8">
                          {faq.answer}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </ScrollReveal>
          </main>
        </div>
      </section>

      {/* 2. JOIN THE RENOWN COMMUNITY */}
      <JoinCommunitySection />
    </div>
  );
}
