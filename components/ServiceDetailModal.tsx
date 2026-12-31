'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  X,
  CheckCircle2,
  ChevronDown,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Building2,
  Layers,
} from 'lucide-react';
import { ServiceItem } from '@/lib/siteData';

interface ServiceDetailModalProps {
  service: ServiceItem | null;
  onClose: () => void;
}

export default function ServiceDetailModal({
  service,
  onClose,
}: ServiceDetailModalProps) {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  if (!service) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-[#E5E5E5] overflow-hidden my-8 max-h-[90vh] flex flex-col text-black"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between px-6 sm:px-8 py-6 border-b border-[#E5E5E5] bg-white shrink-0">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#7D141B]">
              <span>Service {service.badgeCode}</span>
              <span aria-hidden="true">·</span>
              <span>{service.category}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-black mt-1">
              {service.title}
            </h2>
            <p className="text-sm font-medium text-black/70 mt-0.5">
              {service.subtitle}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-black/60 hover:text-black hover:bg-black/5 transition-colors cursor-pointer"
            aria-label="Close service modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 sm:p-8 space-y-8 overflow-y-auto flex-1">
          {/* About This Service */}
          <div className="space-y-3">
            <h3 className="text-xs uppercase tracking-widest font-semibold text-[#7D141B]">
              About This Service
            </h3>
            <p className="text-base sm:text-[18px] text-black/80 leading-relaxed">
              {service.overview}
            </p>
          </div>

          {/* Grid: What We Offer & Projects Supported */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div className="p-6 bg-white rounded-xl border border-[#E5E5E5] space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-black">
                <Layers className="w-4 h-4 text-[#7D141B]" />
                <span>{service.whatWeDesignOrOfferTitle}</span>
              </div>
              <ul className="space-y-2 text-sm text-black/75">
                {service.whatWeOffer.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#7D141B] mt-2 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-6 bg-white rounded-xl border border-[#E5E5E5] space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-black">
                <Building2 className="w-4 h-4 text-[#7D141B]" />
                <span>{service.projectsSupportedTitle}</span>
              </div>
              <ul className="space-y-2 text-sm text-black/75">
                {service.projectsSupported.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#7D141B] mt-2 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* The Elements of Great Design */}
          <div className="p-6 bg-white rounded-xl border border-[#E5E5E5] space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-black">
              <Sparkles className="w-4 h-4 text-[#7D141B]" />
              <span>{service.elementsTitle}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-black/80">
              {service.elements.map((elem, idx) => (
                <div key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#7D141B] shrink-0 mt-0.5" />
                  <span>{elem}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Why Choose Renown? */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-black">
              <ShieldCheck className="w-4 h-4 text-[#7D141B]" />
              <span>Why Choose Renown?</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-black/75">
              {service.whyChoose.map((reason, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-white rounded-lg border border-[#E5E5E5] flex items-start gap-2.5"
                >
                  <span className="text-[#7D141B] font-semibold text-xs mt-0.5">
                    0{idx + 1}.
                  </span>
                  <span>{reason}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Frequently Asked Questions */}
          {service.faqs && service.faqs.length > 0 && (
            <div className="space-y-3 pt-2">
              <h4 className="text-sm font-bold text-black">
                Frequently Asked Questions
              </h4>
              <div className="divide-y divide-[#E5E5E5] border border-[#E5E5E5] rounded-xl bg-white overflow-hidden">
                {service.faqs.map((faq, index) => {
                  const isOpen = openFaqIndex === index;
                  return (
                    <div key={index} className="transition-colors">
                      <button
                        onClick={() =>
                          setOpenFaqIndex(isOpen ? null : index)
                        }
                        className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 font-medium text-sm text-black hover:bg-black/[0.02] cursor-pointer"
                      >
                        <span>{faq.question}</span>
                        <ChevronDown
                          className={`w-4 h-4 text-black/60 transition-transform duration-200 shrink-0 ${
                            isOpen ? 'rotate-180 text-[#7D141B]' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-4 pt-1 text-sm text-black/75 leading-relaxed bg-white">
                          {faq.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Call to Action */}
        <div className="px-6 sm:px-8 py-4 bg-white border-t border-[#E5E5E5] flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
          <div className="text-xs text-black/70">
            Speak directly with our South Australia building designers.
          </div>
          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            <button
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-semibold text-black/70 hover:text-black rounded-lg transition-colors cursor-pointer"
            >
              Close
            </button>
            <Link
              href={`/services/${service.slug}`}
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-semibold text-black bg-white border border-black/20 hover:border-[#7D141B] hover:text-[#7D141B] rounded-lg transition-colors flex items-center justify-center gap-1.5"
            >
              <span>Full Service Page</span>
            </Link>
            <Link
              href={`/contact?service=${encodeURIComponent(service.title)}`}
              onClick={onClose}
              className="px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#7D141B] hover:bg-[#5E0F14] rounded-lg transition-colors flex items-center justify-center gap-2 shadow-sm"
            >
              <span>{service.ctaText}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
