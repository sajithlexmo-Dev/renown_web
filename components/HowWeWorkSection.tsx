'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ScrollReveal, ScrollStagger, ScrollStaggerItem } from '@/components/ScrollReveal';
import { WORKFLOW_STEPS } from '@/lib/siteData';

const STEP_IMAGES = [
  '/images/process_step_01_consultation.jpg',
  '/images/process_step_02_design.jpg',
  '/images/process_step_03_approval.jpg',
  '/images/process_step_04_detailed.jpg',
];

const STAGGER_OFFSETS = ['lg:mt-0', 'lg:mt-8', 'lg:mt-16', 'lg:mt-24'];

export default function HowWeWorkSection() {
  const previewSteps = WORKFLOW_STEPS.slice(0, 4);

  return (
    <section className="relative overflow-hidden bg-white py-20 lg:py-28 text-black">
      {/* Subtle Architectural Line-Art Background */}
      <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
        <Image
          src="/assets/aistudio/h1-bg01_ebe4edba.png"
          alt=""
          fill
          sizes="100vw"
          referrerPolicy="no-referrer"
          className="object-cover object-bottom opacity-[0.05] grayscale"
        />
      </div>

      <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-10 space-y-14">
        <ScrollReveal>
          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pt-8">
            {/* Left Side Rounded Bordered Button */}
            <div className="lg:col-span-4 pt-1">
              <Link
                href="/about#how-we-work"
                className="inline-flex items-center px-4 py-1.5 rounded-full border border-black/20 bg-white hover:border-[#7D141B] hover:text-[#7D141B] text-[11px] font-semibold uppercase tracking-[0.14em] text-black transition-colors shadow-2xs"
              >
                How We Work
              </Link>
            </div>

            {/* Right Side Split-Tone Title & Description */}
            <div className="lg:col-span-8 space-y-4 max-w-3xl">
              <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-bold text-black leading-[1.12] tracking-tight text-balance">
                A Clear Process,{' '}
                <span className="text-[#7D141B]">
                  From First Conversation to Final Handover
                </span>
              </h2>
              <p className="text-base sm:text-[18px] text-black/75 leading-relaxed max-w-2xl">
                Every successful project begins with a shared understanding and
                open communication. We partner with you at every stage.
              </p>
            </div>
          </div>
        </ScrollReveal>

        {/* Staggered 4-Step Cards */}
        <ScrollStagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-start">
          {previewSteps.map((s, idx) => {
            const num = `0${idx + 1}`;
            const imgSrc = STEP_IMAGES[idx] || STEP_IMAGES[0];
            const staggerClass = STAGGER_OFFSETS[idx] || '';

            return (
              <ScrollStaggerItem key={s.step} className={staggerClass}>
                <Link
                  href="/about#how-we-work"
                  className="bg-white rounded-2xl p-4 sm:p-5 border border-[#E5E5E5] hover:border-[#7D141B] hover:shadow-xl transition-all duration-200 flex flex-col justify-between relative overflow-hidden group h-full"
                >
                {/* Top Photo */}
                <div>
                  <div className="relative w-full aspect-[16/10] rounded-xl overflow-hidden bg-black/5">
                    <Image
                      src={imgSrc}
                      alt={s.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      referrerPolicy="no-referrer"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  {/* Step Title */}
                  <h3 className="text-lg font-bold text-black leading-snug mt-5 group-hover:text-[#7D141B] transition-colors">
                    <span className="text-[#7D141B] tabular-nums mr-1.5">
                      {num}.
                    </span>
                    {s.title}
                  </h3>

                  {/* Step Description */}
                  <p className="text-base sm:text-[18px] text-black/75 leading-relaxed mt-2.5 line-clamp-4 pr-2">
                    {s.description}
                  </p>
                </div>

                {/* Bottom-Right Subtle Index Numeral */}
                <div className="flex justify-end mt-4">
                  <span
                    aria-hidden="true"
                    className="text-5xl font-extrabold text-black/10 tabular-nums leading-none select-none group-hover:text-[#7D141B]/20 transition-colors"
                  >
                    {num}
                  </span>
                </div>
                </Link>
              </ScrollStaggerItem>
            );
          })}
        </ScrollStagger>
      </div>
    </section>
  );
}
