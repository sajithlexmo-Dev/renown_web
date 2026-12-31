'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, Compass, Building2, Leaf, Layers } from 'lucide-react';
import {
  ScrollReveal,
  ScrollStagger,
  ScrollStaggerItem,
} from '@/components/ScrollReveal';

const STARTED_HIGHLIGHTS = [
  {
    code: '01',
    title: 'Custom Building Designs',
    icon: Compass,
  },
  {
    code: '02',
    title: 'Residential & Commercial Projects',
    icon: Building2,
  },
  {
    code: '03',
    title: 'Sustainable Design Solutions',
    icon: Leaf,
  },
  {
    code: '04',
    title: 'End-to-End Project Support',
    icon: Layers,
  },
];

export default function StartedIn1986Section() {
  return (
    <section className="relative bg-white text-black py-24 lg:py-28 overflow-hidden">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Asymmetric Architectural Studio Visual */}
          <ScrollReveal
            direction="left"
            className="lg:col-span-5 relative pb-8 sm:pb-12"
          >
            <div className="relative aspect-[4/5] w-full max-w-[490px] rounded-3xl overflow-hidden border border-[#E5E5E5] bg-black/5 shadow-sm">
              <Image
                src="/images/hero_pavilion_courtyard.jpg"
                alt="Custom South Australian architectural pavilion designed by Renown Building Designs"
                fill
                sizes="(max-width: 1024px) 100vw, 490px"
                referrerPolicy="no-referrer"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent pointer-events-none" />

              {/* Heritage Year Plaque */}
              <div className="absolute top-5 left-5 bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-[#E5E5E5] shadow-sm">
                <span className="block text-[11px] uppercase tracking-[0.18em] font-semibold text-[#7D141B]">
                  Established
                </span>
                <span className="block text-2xl font-bold text-black tabular-nums tracking-tight leading-tight">
                  1986
                </span>
              </div>

              <div className="absolute bottom-6 left-6 right-6 text-white">
                <p className="text-xs uppercase tracking-[0.18em] font-semibold text-white/80">
                  South Australia
                </p>
                <p className="text-lg font-bold leading-snug mt-1">
                  40+ Years of Architectural Precision &amp; Care
                </p>
              </div>
            </div>

            {/* Overlapping Framed Detail Cutout */}
            <div className="hidden sm:block absolute bottom-0 right-0 lg:-right-4 w-[210px] h-[220px] rounded-2xl overflow-hidden border-4 border-white shadow-xl bg-black/5">
              <Image
                src="/images/hero_minimalist_interior.jpg"
                alt="Warm architectural living interior crafted for modern living"
                fill
                sizes="210px"
                referrerPolicy="no-referrer"
                className="object-cover"
              />
            </div>
          </ScrollReveal>

          {/* Right Column: Editorial Copy, 4 Key Pillars & More About Us CTA */}
          <div className="lg:col-span-7 space-y-8">
            <ScrollReveal direction="right" className="space-y-5">
              <span className="inline-block text-xs uppercase tracking-[0.18em] font-bold text-[#7D141B] pb-1.5 border-b-2 border-[#7D141B]">
                Started in 1986
              </span>

              <h2 className="text-4xl sm:text-5xl lg:text-[65px] font-bold text-black leading-[1.06] tracking-tight text-balance">
                Where Spaces Inspire{' '}
                <span className="text-[#7D141B]">and Design Comes Alive</span>
              </h2>

              <h3 className="text-xl sm:text-2xl font-bold text-black leading-snug">
                Innovative Design Solutions Crafted for Modern Living
              </h3>

              <p className="text-base sm:text-[18px] text-black/75 leading-relaxed max-w-2xl">
                We create thoughtful, functional and inspiring custom home
                designs that enhance everyday living. From home extensions to
                commercial developments, our team delivers innovative solutions
                tailored to your vision, budget and lifestyle.
              </p>
            </ScrollReveal>

            {/* Clean 2x2 Architectural Capability Matrix */}
            <ScrollStagger className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {STARTED_HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <ScrollStaggerItem key={item.code}>
                    <div className="flex items-center gap-4 p-5 rounded-2xl border border-[#E5E5E5] bg-white hover:border-[#7D141B] transition-colors h-full group">
                      <span className="w-11 h-11 rounded-xl bg-[#7D141B]/10 text-[#7D141B] flex items-center justify-center shrink-0 group-hover:bg-[#7D141B] group-hover:text-white transition-colors">
                        <Icon className="w-5 h-5 stroke-[1.75]" />
                      </span>
                      <div className="min-w-0">
                        <span className="block text-[11px] font-bold tracking-[0.16em] text-[#7D141B] tabular-nums">
                          {item.code}
                        </span>
                        <span className="block text-base font-bold text-black leading-snug mt-0.5">
                          {item.title}
                        </span>
                      </div>
                    </div>
                  </ScrollStaggerItem>
                );
              })}
            </ScrollStagger>

            <ScrollReveal delay={0.12} className="pt-1">
              <Link
                href="/about"
                className="inline-flex items-center gap-4 bg-[#7D141B] hover:bg-[#5E0F14] text-white font-semibold rounded-full pl-7 pr-2.5 py-2.5 transition-colors shadow-sm group"
              >
                <span className="text-sm sm:text-base whitespace-nowrap">
                  More About Us
                </span>
                <span className="w-9 h-9 rounded-full bg-white text-[#7D141B] flex items-center justify-center group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">
                  <ArrowUpRight className="w-4 h-4 stroke-[2.2]" />
                </span>
              </Link>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
