'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useScroll, useTransform, useSpring } from 'motion/react';
import {
  ShieldCheck,
  ArrowRight,
  ArrowUpRight,
} from 'lucide-react';
import PageHeroBanner from '@/components/PageHeroBanner';
import { ScrollReveal, ScrollStagger, ScrollStaggerItem } from '@/components/ScrollReveal';
import {
  WHO_WE_WORK_WITH,
  WORKFLOW_STEPS,
  POST_CONSTRUCTION_SUPPORT,
  CLIENT_TESTIMONIAL,
} from '@/lib/siteData';

export default function AboutPage() {
  const [activeStep, setActiveStep] = useState<number>(0);
  const aboutSectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: aboutSectionRef,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    restDelta: 0.001,
  });

  const { scrollYProgress: timelineProgress } = useScroll({
    target: timelineRef,
    offset: ['start 80%', 'end 60%'],
  });

  const smoothTimelineProgress = useSpring(timelineProgress, {
    stiffness: 110,
    damping: 24,
    restDelta: 0.001,
  });

  // Left side image moves bottom -> top by 30px on scroll
  const leftImageY = useTransform(smoothProgress, [0, 0.75], [30, 0]);
  // Right side image floats to the right by 30px on scroll
  const rightImageX = useTransform(smoothProgress, [0.15, 0.9], [0, 30]);

  return (
    <div className="pb-20 space-y-20 bg-white text-black">
      {/* 0. PAGE HERO BANNER WITH PAGE NAME & BREADCRUMBS */}
      <PageHeroBanner
        title="About Us"
        breadcrumbLabel="About Us"
        imageSrc="/images/hero_pavilion_courtyard.jpg"
        imageAlt="About Renown Building Designs"
      />

      {/* 1. ROOTED IN SOUTH AUSTRALIA, SHAPED BY EXPERIENCE */}
      <section
        ref={aboutSectionRef}
        className="relative overflow-hidden bg-white border-b border-[#E5E5E5] py-16 lg:py-24 -mt-20"
      >
        {/* Subtle Architectural Blueprint Line-Art on Bottom Left */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 left-0 w-1/2 h-3/4 pointer-events-none select-none overflow-hidden"
        >
          <Image
            src="/assets/aistudio/h1-bg01_ebe4edba.png"
            alt=""
            fill
            sizes="50vw"
            referrerPolicy="no-referrer"
            className="object-cover object-left-bottom opacity-[0.05] grayscale"
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left Side: Badge, Split-Color Heading, Giant 50+ Stat & Interior Photo */}
            <div className="lg:col-span-6 space-y-10">
              <ScrollReveal className="space-y-5">
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-[30px] border border-black/20 bg-white text-[11px] font-semibold uppercase tracking-[0.14em] text-black shadow-2xs">
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[#7D141B]"
                    aria-hidden="true"
                  />
                  <span>About Renown · South Australia Practice</span>
                </span>

                <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-bold text-black leading-[1.12] tracking-tight text-balance">
                  Rooted in{' '}
                  <span className="text-[#7D141B]">South Australia,</span>{' '}
                  <br className="hidden sm:inline" />
                  <span className="text-[#7D141B]">Shaped by</span> Experience
                </h2>
              </ScrollReveal>

              {/* Giant Crimson Number + Secondary Interior Image Row */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-end pt-2">
                <div className="sm:col-span-6 space-y-2">
                  <div className="text-[104px] sm:text-[124px] lg:text-[136px] font-extrabold text-[#7D141B] leading-[0.86] tracking-tighter tabular-nums select-none">
                    50+
                  </div>
                  <div className="pl-2 sm:pl-20 pt-1">
                    <p className="text-sm font-bold text-black leading-snug">
                      Years Of Combined
                      <br />
                      Experience
                    </p>
                  </div>
                </div>

                <div className="sm:col-span-6">
                  <motion.div
                    style={{ y: leftImageY }}
                    className="relative h-64 sm:h-72 w-full rounded-3xl overflow-hidden bg-black shadow-lg will-change-transform"
                  >
                    <Image
                      src="/images/gallery_urban_zen.jpg"
                      alt="Renown Building Designs interior dining space"
                      fill
                      sizes="(max-width: 640px) 100vw, 25vw"
                      referrerPolicy="no-referrer"
                      className="object-cover"
                    />
                  </motion.div>
                </div>
              </div>
            </div>

            {/* Right Side: Tall Featured Architectural Photo, Description & Explore Pill CTA */}
            <div className="lg:col-span-6 space-y-8">
              <motion.div
                style={{ x: rightImageX }}
                className="relative h-[320px] sm:h-[400px] w-full rounded-3xl overflow-hidden bg-black shadow-xl will-change-transform"
              >
                <Image
                  src="/images/hero_modern_exterior.jpg"
                  alt="Renown Building Designs South Australian residence"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  referrerPolicy="no-referrer"
                  className="object-cover"
                />
              </motion.div>

              <div className="space-y-6 max-w-xl">
                <p className="text-base sm:text-[18px] text-black/80 leading-relaxed">
                  Renown Building Designs is a locally owned building design
                  practice based in South Australia, bringing together more than
                  50 years of combined experience across residential and
                  small-scale development design.
                </p>

                <div>
                  <a
                    href="#how-we-work"
                    className="inline-flex items-center gap-3.5 bg-white border border-black/20 hover:border-[#7D141B] rounded-full pl-6 pr-2 py-2 text-sm font-bold text-black shadow-xs transition-colors"
                  >
                    <span>Explore Our Process</span>
                    <span className="w-9 h-9 rounded-full bg-[#7D141B] text-white flex items-center justify-center shrink-0">
                      <ArrowUpRight className="w-4 h-4 stroke-[2.2]" />
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Practice Philosophy Grid */}
          <ScrollStagger className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-12 border-t border-[#E5E5E5]">
            <ScrollStaggerItem className="space-y-3">
              <span className="text-xs uppercase tracking-wider font-bold text-[#7D141B]">
                01. The Focus
              </span>
              <h3 className="text-lg font-bold text-black">
                Honouring Vision, Site &amp; Budget
              </h3>
              <p className="text-base sm:text-[18px] text-black/75 leading-relaxed">
                Across every project, our focus has stayed the same: creating
                clear, practical design outcomes that honour your vision,
                respond thoughtfully to your site, and respect your budget from
                day one.
              </p>
            </ScrollStaggerItem>

            <ScrollStaggerItem className="space-y-3">
              <span className="text-xs uppercase tracking-wider font-bold text-[#7D141B]">
                02. The Communication
              </span>
              <h3 className="text-lg font-bold text-black">
                Transparent From the Outset
              </h3>
              <p className="text-base sm:text-[18px] text-black/75 leading-relaxed">
                For us, good design begins with good communication. We stay
                closely involved throughout, keeping you informed, supported,
                and confident as your project takes shape so decisions feel
                clear and the process stays simple.
              </p>
            </ScrollStaggerItem>

            <ScrollStaggerItem className="space-y-3">
              <span className="text-xs uppercase tracking-wider font-bold text-[#7D141B]">
                03. The Craft
              </span>
              <h3 className="text-lg font-bold text-black">
                Creativity Balanced with Precision
              </h3>
              <p className="text-base sm:text-[18px] text-black/75 leading-relaxed">
                Our work spans custom homes, renovations, extensions, and small
                developments — each shaped with care, technical precision, and
                genuine attention to how a space will be built and lived in.
              </p>
            </ScrollStaggerItem>
          </ScrollStagger>
        </div>
      </section>

      {/* 2. WHO WE WORK WITH */}
      <section className="bg-white py-20 border-b border-[#E5E5E5]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 space-y-12">
          <ScrollReveal className="max-w-2xl space-y-3">
            <span className="text-xs uppercase tracking-widest font-semibold text-[#7D141B]">
              Who We Work With
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-black">
              Partners at Every Stage of the Journey
            </h2>
            <p className="text-base sm:text-[18px] text-black/75 leading-relaxed">
              We collaborate with clients at many different stages of the
              property journey, offering building design support tailored to
              their goals, site conditions, and project scope.
            </p>
          </ScrollReveal>

          <ScrollStagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {WHO_WE_WORK_WITH.map((item, idx) => (
              <ScrollStaggerItem key={idx}>
                <div className="p-6 bg-white rounded-2xl border border-[#E5E5E5] space-y-3 hover:border-[#7D141B] hover:shadow-md transition-all flex flex-col justify-between h-full">
                  <div>
                    <div className="text-xs font-bold text-[#7D141B] mb-1">
                      0{idx + 1}.
                    </div>
                    <h3 className="text-lg font-bold text-black">
                      {item.title}
                    </h3>
                    <p className="text-base sm:text-[18px] text-black/75 leading-relaxed mt-2">
                      {item.desc}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-[#E5E5E5]">
                    <Link
                      href={`/contact?clientType=${encodeURIComponent(item.title)}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7D141B] hover:text-black transition-colors"
                    >
                      <span>Discuss Your Project</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </ScrollStaggerItem>
            ))}

            {/* Guiding statement card */}
            <ScrollStaggerItem>
              <div className="p-6 bg-[#7D141B] text-white rounded-2xl flex flex-col justify-between space-y-4 shadow-sm h-full">
                <div className="space-y-2">
                  <span className="text-xs uppercase tracking-widest text-white/80 font-semibold">
                    Our Commitment
                  </span>
                  <p className="text-base sm:text-[18px] font-medium leading-relaxed">
                    Whether you are shaping a family home, refining an investment
                    property, or planning a commercial environment, our role is to
                    guide the process with clarity and care.
                  </p>
                </div>
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-between w-full p-3 rounded-xl bg-white text-black hover:bg-black hover:text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                >
                  <span>Book Initial Briefing</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </ScrollStaggerItem>
          </ScrollStagger>
        </div>
      </section>

      {/* 3. HOW WE WORK (Architectural Chronological Timeline + Full Website Content) */}
      <section
        id="how-we-work"
        className="relative overflow-hidden bg-white border-b border-[#E5E5E5] py-20 lg:py-24"
      >
        {/* Subtle Architectural Blueprint Line-Art Background */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none select-none overflow-hidden"
        >
          <Image
            src="/assets/aistudio/h1-bg01_ebe4edba.png"
            alt=""
            fill
            sizes="100vw"
            referrerPolicy="no-referrer"
            className="object-cover object-bottom opacity-[0.04] grayscale"
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 space-y-12">
          {/* Top 2-Column Header Split */}
          <ScrollReveal>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
              <div className="lg:col-span-6 space-y-4">
                <p className="text-xs uppercase tracking-[0.18em] font-semibold text-[#7D141B]">
                  How We Work
                </p>

                <h2 className="text-3xl sm:text-4xl lg:text-[46px] font-bold text-black leading-[1.12] tracking-tight text-balance">
                  A Clear Process,{' '}
                  <span className="text-[#7D141B]">From First Conversation</span>{' '}
                  to Final Handover
                </h2>
              </div>

              <div className="lg:col-span-6 lg:pb-1">
                <p className="text-base sm:text-[18px] text-black/75 leading-relaxed max-w-lg lg:ml-auto">
                  Every successful project begins with a shared understanding and
                  open communication. Our experienced team partners with you at
                  each stage, transforming your vision into a design that is
                  functional, beautiful, and genuinely buildable — one that not
                  only meets expectations but exceeds them.
                </p>
              </div>
            </div>
          </ScrollReveal>

          {(() => {
            const stepImages = [
              '/images/process_step_01_consultation.jpg',
              '/images/process_step_02_design.jpg',
              '/images/process_step_03_approval.jpg',
              '/images/process_step_04_detailed.jpg',
              '/images/service_construction_docs.jpg',
              '/images/service_project_coordination.jpg',
              '/images/service_renovations_extensions.jpg',
              '/images/hero_minimalist_interior.jpg',
            ];

            const allStages = [
              ...WORKFLOW_STEPS.map((step) => ({
                ...step,
                isFinalAssurance: false,
              })),
              {
                step: 'Step 08',
                title: POST_CONSTRUCTION_SUPPORT.title,
                description: POST_CONSTRUCTION_SUPPORT.description,
                isFinalAssurance: true,
              },
            ];

            const handleJumpToStage = (idx: number) => {
              setActiveStep(idx);
              const el = document.getElementById(`timeline-stage-${idx + 1}`);
              if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }
            };

            return (
              <div className="space-y-12">
                {/* Interactive Stage Jump Navigator */}
                <nav
                  aria-label="Design process stages"
                  className="flex flex-wrap items-center gap-2 border-y border-[#E5E5E5] py-4"
                >
                  {allStages.map((s, idx) => {
                    const num = `0${idx + 1}`;
                    const isActive = activeStep === idx;
                    return (
                      <button
                        key={s.step}
                        type="button"
                        onClick={() => handleJumpToStage(idx)}
                        className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 ${
                          isActive
                            ? 'bg-[#7D141B] text-white'
                            : 'bg-white text-black border border-[#E5E5E5] hover:border-[#7D141B] hover:text-[#7D141B]'
                        }`}
                      >
                        <span
                          className={`tabular-nums font-bold ${
                            isActive ? 'text-white' : 'text-[#7D141B]'
                          }`}
                        >
                          {num}
                        </span>
                        <span className="hidden sm:inline">{s.title}</span>
                      </button>
                    );
                  })}
                </nav>

                {/* Chronological Vertical Timeline */}
                <div ref={timelineRef} className="relative">
                  {/* Track Spine (Mobile/Tablet Left | Desktop Center) */}
                  <div
                    aria-hidden="true"
                    className="absolute top-6 bottom-6 left-5 lg:left-1/2 lg:-translate-x-1/2 w-[2px] bg-[#E5E5E5]"
                  >
                    <motion.div
                      style={{ scaleY: smoothTimelineProgress }}
                      className="w-full h-full bg-[#7D141B] origin-top will-change-transform"
                    />
                  </div>

                  <ol className="space-y-12 lg:space-y-16">
                    {allStages.map((s, idx) => {
                      const num = `0${idx + 1}`;
                      const imgSrc = stepImages[idx] || stepImages[0];
                      const isEvenRow = idx % 2 === 0;
                      const isActive = activeStep === idx;

                      const textCard = (
                        <div
                          onClick={() => setActiveStep(idx)}
                          className={`rounded-2xl p-6 sm:p-8 border transition-shadow duration-200 space-y-4 ${
                            s.isFinalAssurance
                              ? 'bg-white text-black border-2 border-[#7D141B] shadow-md'
                              : isActive
                                ? 'bg-white text-black border-[#7D141B] shadow-md'
                                : 'bg-white text-black border-[#E5E5E5] hover:border-[#7D141B]/70'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-4">
                            <span
                              className={`text-xs uppercase tracking-[0.16em] font-semibold tabular-nums inline-flex items-center gap-2 ${
                                s.isFinalAssurance
                                  ? 'px-2.5 py-1 rounded bg-[#7D141B] text-white'
                                  : 'text-[#7D141B]'
                              }`}
                            >
                              {s.isFinalAssurance && (
                                <ShieldCheck className="w-4 h-4 shrink-0" />
                              )}
                              <span>
                                {s.isFinalAssurance
                                  ? 'Final Handover Assurance · Stage 08'
                                  : s.step}
                              </span>
                            </span>

                            <span
                              aria-hidden="true"
                              className="text-xs font-bold tabular-nums text-[#7D141B]"
                            >
                              {num} / 08
                            </span>
                          </div>

                          <h3 className="text-xl sm:text-2xl font-bold leading-snug text-black">
                            {s.title}
                          </h3>

                          <p className="text-base sm:text-[18px] text-black/75 leading-relaxed">
                            {s.description}
                          </p>

                          {idx === 6 && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-5 border-t border-[#E5E5E5]">
                              <div className="space-y-2">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-black">
                                  Tendering Phase
                                </h4>
                                <ul className="text-sm space-y-1.5 text-black/75">
                                  <li>• Prepare and manage tender documentation</li>
                                  <li>• Review and compare contractor quotations</li>
                                  <li>• Assist with negotiations and recommendations</li>
                                  <li>• Compare costs against consultant estimates</li>
                                  <li>• Support contract preparation and signing</li>
                                </ul>
                              </div>

                              <div className="space-y-2">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-black">
                                  Construction Administration
                                </h4>
                                <ul className="text-sm space-y-1.5 text-black/75">
                                  <li>• Conducting regular milestone site inspections</li>
                                  <li>• Reviewing drawings &amp; providing clarifications</li>
                                  <li>• Coordinating with builders and certifiers</li>
                                  <li>• Monitoring progress, quality and timelines</li>
                                  <li>• Instructing rectification of defects</li>
                                </ul>
                              </div>
                            </div>
                          )}
                        </div>
                      );

                      const mediaFrame = (
                        <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-black/5 border border-[#E5E5E5] shadow-sm">
                          <Image
                            src={imgSrc}
                            alt={s.title}
                            fill
                            sizes="(max-width: 1024px) 100vw, 42vw"
                            referrerPolicy="no-referrer"
                            className="object-cover"
                          />
                        </div>
                      );

                      return (
                        <li
                          key={s.step}
                          id={`timeline-stage-${idx + 1}`}
                          className="relative pl-14 sm:pl-16 lg:pl-0"
                        >
                          <ScrollReveal amount={0.1}>
                            <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-0">
                              {/* Left Side Column (Desktop) */}
                              <div
                                className={`lg:col-span-5 ${
                                  isEvenRow ? 'order-2 lg:order-1' : 'order-1'
                                }`}
                              >
                                {isEvenRow ? textCard : mediaFrame}
                              </div>

                              {/* Center Timeline Node */}
                              <div className="lg:col-span-2 flex justify-center order-none lg:order-2">
                                <button
                                  type="button"
                                  onClick={() => setActiveStep(idx)}
                                  aria-label={`Focus ${s.step}: ${s.title}`}
                                  className={`absolute left-0 top-1 lg:static w-11 h-11 rounded-full flex items-center justify-center text-xs font-bold tabular-nums border-2 transition-colors duration-200 cursor-pointer z-10 ${
                                    isActive || s.isFinalAssurance
                                      ? 'bg-[#7D141B] text-white border-[#7D141B] shadow-md'
                                      : 'bg-white text-black border-black/25 hover:border-[#7D141B] hover:text-[#7D141B]'
                                  }`}
                                >
                                  {num}
                                </button>
                              </div>

                              {/* Right Side Column (Desktop) */}
                              <div
                                className={`lg:col-span-5 ${
                                  isEvenRow ? 'order-1 lg:order-3' : 'order-2 lg:order-3'
                                }`}
                              >
                                {isEvenRow ? mediaFrame : textCard}
                              </div>
                            </div>
                          </ScrollReveal>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      {/* 4. TESTIMONIAL & SERVICE AREA */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8">
        <ScrollReveal>
          <div className="p-8 sm:p-12 rounded-3xl bg-white border border-[#E5E5E5] shadow-xs grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            <div className="space-y-4">
              <span className="text-xs uppercase tracking-widest font-semibold text-[#7D141B]">
                What Our Clients Say
              </span>
              <blockquote className="text-2xl font-light italic text-black leading-snug">
                &ldquo;{CLIENT_TESTIMONIAL.quote}&rdquo;
              </blockquote>
              <p className="text-sm font-semibold text-[#7D141B]">
                {CLIENT_TESTIMONIAL.highlight}
              </p>
            </div>

            <div className="space-y-4 lg:border-l border-[#E5E5E5] lg:pl-10">
              <span className="text-xs uppercase tracking-widest font-semibold text-[#7D141B]">
                Service Area
              </span>
              <h3 className="text-2xl font-bold text-black">
                Proudly Based in South Australia
              </h3>
              <p className="text-base sm:text-[18px] text-black/75 leading-relaxed">
                Renown Building Designs is based in South Australia and partners
                with clients across residential, commercial, and small development
                projects. Our local knowledge helps us respond thoughtfully to
                site conditions, planning considerations, and the expectations of
                the communities we design within.
              </p>
              <p className="text-sm text-black/65">
                If you are unsure whether your project falls within our service
                area, get in touch and we will be happy to advise.
              </p>
              <div className="pt-2">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white bg-[#7D141B] hover:bg-[#5E0F14] rounded-xl transition-colors shadow-sm"
                >
                  <span>Get in Touch With Our Team</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
