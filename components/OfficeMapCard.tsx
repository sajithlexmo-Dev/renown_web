'use client';

import { MapPin, Navigation, ExternalLink } from 'lucide-react';
import { COMPANY_INFO } from '@/lib/siteData';

export default function OfficeMapCard() {
  const mapAddress = encodeURIComponent(COMPANY_INFO.address);
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${mapAddress}`;

  return (
    <div className="bg-white rounded-2xl border border-[#E5E5E5] overflow-hidden shadow-xs text-black">
      {/* Map Header */}
      <div className="p-6 border-b border-[#E5E5E5] bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-widest font-semibold text-[#7D141B]">
            Find Us in South Australia
          </div>
          <h3 className="text-xl font-bold text-black mt-0.5">
            {COMPANY_INFO.name} Head Office
          </h3>
          <p className="text-sm text-black/70 mt-0.5">
            Conveniently positioned in Renown Park, 10 minutes northwest of Adelaide CBD.
          </p>
        </div>

        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white bg-[#7D141B] hover:bg-[#5E0F14] rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-xs"
        >
          <Navigation className="w-3.5 h-3.5" />
          <span>Get Directions</span>
          <ExternalLink className="w-3 h-3 opacity-70" />
        </a>
      </div>

      {/* Map Embed Frame */}
      <div className="relative w-full h-80 sm:h-96 bg-black/5">
        <iframe
          title="Renown Building Designs Office Location"
          width="100%"
          height="100%"
          style={{ border: 0 }}
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
          src="https://maps.google.com/maps?q=7+Tait+St,+Renown+Park+SA+5008,+Australia&t=&z=15&ie=UTF8&iwloc=&output=embed"
          className="w-full h-full grayscale-[25%] contrast-[105%]"
        />

        {/* Floating Location Overlay Badge */}
        <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:max-w-sm bg-white/95 backdrop-blur-md p-4 rounded-xl border border-[#E5E5E5] shadow-lg text-xs space-y-1.5">
          <div className="flex items-center gap-2 font-bold text-black">
            <MapPin className="w-4 h-4 text-[#7D141B]" />
            <span>{COMPANY_INFO.address}</span>
          </div>
          <p className="text-black/70">
            On-site visitor parking available. Consultations by appointment.
          </p>
          <div className="pt-1 flex items-center gap-3 text-black font-medium border-t border-[#E5E5E5]">
            <span>{COMPANY_INFO.phone}</span>
            <span className="text-black/30">·</span>
            <span>{COMPANY_INFO.mobile}</span>
          </div>
        </div>
      </div>

      {/* Travel & Appointment Information Strip */}
      <div className="p-6 bg-white border-t border-[#E5E5E5] grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs text-black/75">
        <div>
          <strong className="block font-semibold text-black mb-1">
            Metropolitan Adelaide
          </strong>
          Minutes from Port Road and South Road arterial corridors, providing quick access from Western, Northern, and Eastern suburbs.
        </div>
        <div>
          <strong className="block font-semibold text-black mb-1">
            Site Visits Across SA
          </strong>
          We regularly conduct on-site feasibility and consultation visits across Greater Adelaide, the Adelaide Hills, and the Fleurieu Peninsula.
        </div>
        <div>
          <strong className="block font-semibold text-black mb-1">
            Initial Consultations
          </strong>
          Complimentary 45-minute project briefing in our studio or on-site to review your plans and council opportunities.
        </div>
      </div>
    </div>
  );
}
