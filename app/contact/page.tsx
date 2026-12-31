'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { Phone, Mail, MapPin, Clock } from 'lucide-react';
import PageHeroBanner from '@/components/PageHeroBanner';
import ContactForm from '@/components/ContactForm';
import OfficeMapCard from '@/components/OfficeMapCard';
import { ScrollReveal, ScrollStagger, ScrollStaggerItem } from '@/components/ScrollReveal';
import { COMPANY_INFO } from '@/lib/siteData';

function ContactContent() {
  const searchParams = useSearchParams();
  const initialService = searchParams.get('service') || undefined;
  const initialProject = searchParams.get('project') || undefined;

  return (
    <div className="pb-24 space-y-20 bg-white text-black">
      {/* 0. PAGE HERO BANNER WITH PAGE NAME & BREADCRUMBS */}
      <PageHeroBanner
        title="Contact Us"
        breadcrumbLabel="Contact Us"
        imageSrc="/images/gallery_luxury_skyline.jpg"
        imageAlt="Contact Renown Building Designs"
      />

      {/* 1. ARCHITECTURAL CONTACT HERO & TWO-COLUMN ENQUIRY SECTION */}
      <section className="relative overflow-hidden bg-white border-b border-[#E5E5E5] py-16 lg:py-24 -mt-20">
        {/* Subtle Architectural Blueprint Line-Art on Top Right */}
        <div
          aria-hidden="true"
          className="absolute top-0 right-0 w-1/2 h-full pointer-events-none select-none overflow-hidden"
        >
          <Image
            src="/assets/aistudio/h1-bg01_ebe4edba.png"
            alt=""
            fill
            sizes="50vw"
            referrerPolicy="no-referrer"
            className="object-cover object-right-top opacity-[0.05] grayscale"
          />
        </div>

        <div className="relative z-10 max-w-[1440px] mx-auto px-6 lg:px-10 space-y-14">
          {/* Top Guide Line + Badge & Split-Color Heading */}
          <ScrollReveal>
            <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pt-8 border-t border-[#E5E5E5]">
              <div
                aria-hidden="true"
                className="hidden lg:block absolute top-0 left-[31%] w-px h-28 bg-gradient-to-b from-[#D4D4D4] to-transparent pointer-events-none"
              />

              {/* Left Pill Badge */}
              <div className="lg:col-span-4 pt-1">
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-[30px] border border-black/20 bg-white text-[11px] font-semibold uppercase tracking-[0.14em] text-black shadow-2xs">
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[#7D141B]"
                    aria-hidden="true"
                  />
                  <span>Get In Touch</span>
                </span>
              </div>

              {/* Right Split-Color Headline & Subtitle */}
              <div className="lg:col-span-8 space-y-4 max-w-3xl">
                <h2 className="text-3xl sm:text-4xl lg:text-[48px] font-bold text-black leading-[1.12] tracking-tight text-balance">
                  Let’s Start the{' '}
                  <span className="text-[#7D141B]">Conversation</span>
                </h2>
                <p className="text-base sm:text-[18px] text-black/75 leading-relaxed max-w-2xl">
                  Whether you’re planning a custom home, a renovation, or a
                  commercial project, our team is ready to discuss your vision.
                  Reach out to schedule your complimentary initial consultation.
                </p>
              </div>
            </div>
          </ScrollReveal>

          {/* Main Split: Left Address/Contact + Split Architectural Photo | Right Rounded Pill Form */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Left Side: Studio Address, Direct Contact & Split Architectural Interior Photo */}
            <ScrollReveal direction="left" className="lg:col-span-5 space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Address Block */}
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-black/60 block">
                    Address:
                  </span>
                  <p className="text-base font-bold text-black leading-relaxed">
                    7 Tait St,
                    <br />
                    Renown Park SA 5008
                    <br />
                    South Australia
                  </p>
                </div>

                {/* Support / Direct Contact Block */}
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-black/60 block">
                    Studio Contact:
                  </span>
                  <div className="space-y-1">
                    <a
                      href="tel:0883403217"
                      className="block text-sm font-bold text-[#7D141B] hover:text-[#5E0F14] transition-colors tabular-nums"
                    >
                      {COMPANY_INFO.phone}
                    </a>
                    <a
                      href="tel:0403050685"
                      className="block text-xs font-semibold text-black/70 hover:text-[#7D141B] transition-colors tabular-nums"
                    >
                      {COMPANY_INFO.mobile}
                    </a>
                    <a
                      href={`mailto:${COMPANY_INFO.email}`}
                      className="block text-sm sm:text-base font-bold text-black hover:text-[#7D141B] transition-colors break-all pt-0.5"
                    >
                      {COMPANY_INFO.email}
                    </a>
                  </div>
                </div>
              </div>

              {/* Signature Split-Band Architectural Interior Photo */}
              <div className="space-y-2.5">
                <div className="relative h-20 sm:h-24 w-full rounded-2xl overflow-hidden bg-black/5 shadow-xs">
                  <Image
                    src="/images/gallery_luxury_skyline.jpg"
                    alt="Renown Building Designs architectural interior"
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    referrerPolicy="no-referrer"
                    className="object-cover object-top"
                  />
                </div>
                <div className="relative h-64 sm:h-80 w-full rounded-3xl overflow-hidden bg-black/5 shadow-md">
                  <Image
                    src="/images/gallery_luxury_skyline.jpg"
                    alt="Renown Building Designs South Australia residential living space"
                    fill
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    referrerPolicy="no-referrer"
                    className="object-cover object-center"
                  />
                </div>
              </div>
            </ScrollReveal>

            {/* Right Side: Rounded Enquiry Form */}
            <ScrollReveal direction="right" delay={0.08} className="lg:col-span-7">
              <ContactForm
                initialService={initialService}
                initialProject={initialProject}
              />
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* 2. QUICK TOUCH 4-CARD STRIP */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8">
        <ScrollStagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <ScrollStaggerItem>
            <div className="p-6 bg-white rounded-2xl border border-[#E5E5E5] space-y-2.5 h-full">
            <div className="w-10 h-10 rounded-xl bg-[#7D141B]/10 text-[#7D141B] flex items-center justify-center">
              <Phone className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-black">Call Us</h3>
            <p className="text-sm text-black/75 leading-relaxed">
              Speak directly with our team about your project and the best way
              to begin.
            </p>
            <div className="pt-2 text-xs font-bold text-black space-y-1">
              <a
                href="tel:0883403217"
                className="block hover:text-[#7D141B] transition-colors"
              >
                (08) 8340 3217
              </a>
              <a
                href="tel:0403050685"
                className="block text-black/65 hover:text-[#7D141B] transition-colors"
              >
                0403 050 685 (Mobile)
              </a>
            </div>
            </div>
          </ScrollStaggerItem>

          <ScrollStaggerItem>
            <div className="p-6 bg-white rounded-2xl border border-[#E5E5E5] space-y-2.5 h-full">
            <div className="w-10 h-10 rounded-xl bg-[#7D141B]/10 text-[#7D141B] flex items-center justify-center">
              <Mail className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-black">Email Us</h3>
            <p className="text-sm text-black/75 leading-relaxed">
              Share your ideas, questions, or site details, and we will respond
              with considered guidance.
            </p>
            <div className="pt-2 text-xs font-medium text-black space-y-1 truncate">
              <a
                href={`mailto:${COMPANY_INFO.email}`}
                className="block hover:text-[#7D141B] transition-colors truncate"
              >
                {COMPANY_INFO.email}
              </a>
              <a
                href={`mailto:${COMPANY_INFO.secondaryEmail}`}
                className="block text-black/65 hover:text-[#7D141B] transition-colors truncate text-[11px]"
              >
                {COMPANY_INFO.secondaryEmail}
              </a>
            </div>
            </div>
          </ScrollStaggerItem>

          <ScrollStaggerItem>
            <div className="p-6 bg-white rounded-2xl border border-[#E5E5E5] space-y-2.5 h-full">
            <div className="w-10 h-10 rounded-xl bg-[#7D141B]/10 text-[#7D141B] flex items-center justify-center">
              <MapPin className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-black">Visit Us</h3>
            <p className="text-sm text-black/75 leading-relaxed">
              Based in South Australia, working with clients across residential,
              commercial, and small development projects.
            </p>
            <div className="pt-2 text-xs font-semibold text-black">
              7 Tait St, Renown Park SA 5008
            </div>
            </div>
          </ScrollStaggerItem>

          <ScrollStaggerItem>
            <div className="p-6 bg-white rounded-2xl border border-[#E5E5E5] space-y-2.5 h-full">
            <div className="w-10 h-10 rounded-xl bg-[#7D141B]/10 text-[#7D141B] flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-black">Response Time</h3>
            <p className="text-sm text-black/75 leading-relaxed">
              We review enquiries daily and aim to respond to every project
              request within one business day.
            </p>
            <div className="pt-2 text-xs font-semibold text-[#7D141B]">
              Prompt &amp; Reliable Follow-up
            </div>
            </div>
          </ScrollStaggerItem>
        </ScrollStagger>
      </section>

      {/* 3. WHAT HAPPENS NEXT */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8 space-y-8">
        <ScrollReveal className="max-w-2xl space-y-2">
          <span className="text-xs uppercase tracking-widest font-semibold text-[#7D141B]">
            Transparency
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-black">
            What Happens Next
          </h2>
          <p className="text-base sm:text-[18px] text-black/75 leading-relaxed">
            Starting a project should feel clear from the outset. Once your
            enquiry reaches us, here is how we guide you forward.
          </p>
        </ScrollReveal>

        <ScrollStagger className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <ScrollStaggerItem>
            <div className="p-6 bg-white rounded-2xl border border-[#E5E5E5] space-y-2 h-full">
              <span className="text-xs font-bold uppercase tracking-wider text-[#7D141B]">
                1. We Review Your Enquiry
              </span>
              <p className="text-base sm:text-[18px] text-black/75 leading-relaxed">
                Our team reviews your project details and site information to
                understand your goals and the most suitable path forward.
              </p>
            </div>
          </ScrollStaggerItem>

          <ScrollStaggerItem>
            <div className="p-6 bg-white rounded-2xl border border-[#E5E5E5] space-y-2 h-full">
              <span className="text-xs font-bold uppercase tracking-wider text-[#7D141B]">
                2. We Arrange a Conversation
              </span>
              <p className="text-base sm:text-[18px] text-black/75 leading-relaxed">
                We reach out to arrange your complimentary initial consultation,
                discussing your vision, budget, and requirements in detail.
              </p>
            </div>
          </ScrollStaggerItem>

          <ScrollStaggerItem>
            <div className="p-6 bg-white rounded-2xl border border-[#E5E5E5] space-y-2 h-full">
              <span className="text-xs font-bold uppercase tracking-wider text-[#7D141B]">
                3. We Outline the Way Forward
              </span>
              <p className="text-base sm:text-[18px] text-black/75 leading-relaxed">
                You receive clear guidance on recommended services, likely
                stages, and how we will partner with you from concept to
                completion.
              </p>
            </div>
          </ScrollStaggerItem>
        </ScrollStagger>
      </section>

      {/* 4. FIND US - INTERACTIVE MAP EMBED */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8 space-y-6">
        <ScrollReveal className="space-y-6">
          <div className="space-y-1">
            <span className="text-xs uppercase tracking-widest font-semibold text-[#7D141B]">
              Find Us
            </span>
            <h2 className="text-2xl font-bold text-black">
              Our South Australia Office Location
            </h2>
          </div>

          <OfficeMapCard />
        </ScrollReveal>
      </section>
    </div>
  );
}

export default function ContactPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-6 py-20 text-center text-sm text-black/60 bg-white">
          Loading contact form...
        </div>
      }
    >
      <ContactContent />
    </Suspense>
  );
}
