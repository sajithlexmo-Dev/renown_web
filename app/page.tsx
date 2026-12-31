'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Compass,
  Layers,
  DraftingCompass,
} from 'lucide-react';
import HeroSection from '@/components/HeroSection';
import StartedIn1986Section from '@/components/StartedIn1986Section';
import EndToEndSolutionsSection from '@/components/EndToEndSolutionsSection';
import HowWeWorkSection from '@/components/HowWeWorkSection';
import OurGallerySection from '@/components/OurGallerySection';
import ClientsSaySection from '@/components/ClientsSaySection';
import ServiceAreaHorizontalSection from '@/components/ServiceAreaHorizontalSection';
import JoinCommunitySection from '@/components/JoinCommunitySection';
import ServiceDetailModal from '@/components/ServiceDetailModal';
import { ScrollReveal, ScrollStagger, ScrollStaggerItem } from '@/components/ScrollReveal';
import { ServiceItem } from '@/lib/siteData';

const WHO_WE_ARE_PILLARS = [
  {
    title: 'Architectural Design',
    description:
      'Your vision, translated into form. From concept development and space planning to detailed documentation, we craft designs that are functional, sustainable, and quietly striking tailored to how you want to live and work.',
    href: '/services?category=Architecture+%26+Planning',
    icon: DraftingCompass,
  },
  {
    title: 'Interior Design & Planning',
    description:
      'Spaces that inspire everyday living. We blend aesthetics, function, and thoughtful planning to shape interiors that reflect your lifestyle, improve comfort, and make the most of every square metre.',
    href: '/services?category=Interior+Solutions',
    icon: Layers,
  },
  {
    title: 'Consulting Services',
    description:
      'Clarity at every decision point. We offer strategic design advice, feasibility assessments, and practical recommendations that help you move forward with confidence.',
    href: '/services/planning-design-consultation',
    icon: Compass,
  },
];

export default function HomePage() {
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);

  return (
    <div className="bg-white text-black">
      {/* 1. 100VH HERO SECTION */}
      <HeroSection />

      <div className="space-y-24">
        {/* 2. WHO WE ARE SECTION */}
        <section
          id="who-we-are"
          className="scroll-mt-20 relative overflow-hidden bg-white py-24 lg:py-28"
        >
          {/* Architectural Line-Art Background Image */}
          <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
            <Image
              src="/assets/aistudio/h1-bg01_ebe4edba.png"
              alt=""
              fill
              sizes="100vw"
              referrerPolicy="no-referrer"
              className="object-cover object-left-bottom opacity-[0.05] grayscale"
            />
          </div>

          <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-10 space-y-16">
            {/* Top 2-Column Editorial Split */}
            <ScrollReveal>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                {/* Left Eyebrow Label */}
                <div className="lg:col-span-4 pt-2">
                  <span className="inline-block text-xs uppercase tracking-[0.18em] font-semibold text-black pb-2 border-b-2 border-[#7D141B]">
                    Who We Are
                  </span>
                </div>

                {/* Right Split-Color Display Heading & Copy */}
                <div className="lg:col-span-8 space-y-5 max-w-3xl">
                  <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-bold text-black leading-[1.12] tracking-tight text-balance">
                    Designing Spaces for{' '}
                    <span className="text-[#7D141B]">
                      the Way You Actually Live
                    </span>
                  </h2>
                  <p className="text-base sm:text-[18px] text-black/75 leading-relaxed max-w-2xl">
                    From the earliest concept to the final detail, we create
                    building design solutions shaped around your vision, your
                    site, and your future. Residential homes, commercial spaces,
                    and small developments — each one approached with creativity,
                    technical precision, and a clear sense of purpose.
                  </p>
                </div>
              </div>
            </ScrollReveal>

            {/* Bottom 3 Equal-Height Service Cards */}
            <ScrollStagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {WHO_WE_ARE_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <ScrollStaggerItem key={pillar.title}>
                    <Link
                      href={pillar.href}
                      className="bg-white rounded-2xl p-8 border border-[#E5E5E5] hover:border-[#7D141B] hover:shadow-lg transition-all duration-200 flex flex-col justify-between min-h-[290px] h-full group"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <h3 className="text-xl font-bold text-black leading-snug max-w-[170px] group-hover:text-[#7D141B] transition-colors">
                          {pillar.title}
                        </h3>
                        <Icon className="w-9 h-9 text-[#7D141B] stroke-[1.25] shrink-0" />
                      </div>

                      <div>
                        <div className="my-7 border-t border-[#E5E5E5]" />
                        <p className="text-base sm:text-[18px] text-black/75 leading-relaxed">
                          {pillar.description}
                        </p>
                      </div>
                    </Link>
                  </ScrollStaggerItem>
                );
              })}
            </ScrollStagger>
          </div>
        </section>

        {/* 2B. STARTED IN 1986 HERITAGE & DESIGN SECTION */}
        <StartedIn1986Section />

        {/* 3. END-TO-END SOLUTIONS INTERACTIVE SHOWCASE */}
        <EndToEndSolutionsSection onSelectService={setSelectedService} />

        {/* 4. HOW WE WORK STAGGERED PROCESS */}
        <HowWeWorkSection />

        {/* 5. OUR GALLERY INTERACTIVE CAROUSEL */}
        <OurGallerySection />

        {/* 6. WHAT OUR CLIENTS SAY CAROUSEL */}
        <ClientsSaySection />

        {/* 6B. SOUTH AUSTRALIA SERVICE AREA & HORIZONTAL SCROLL CARDS */}
        <ServiceAreaHorizontalSection />

        {/* 8. JOIN THE RENOWN COMMUNITY SECTION */}
        <JoinCommunitySection />
      </div>

      {/* Modals */}
      <ServiceDetailModal
        service={selectedService}
        onClose={() => setSelectedService(null)}
      />
    </div>
  );
}
