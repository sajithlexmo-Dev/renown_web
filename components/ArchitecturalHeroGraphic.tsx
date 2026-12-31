'use client';

export default function ArchitecturalHeroGraphic() {
  return (
    <div className="relative w-full h-full min-h-[420px] lg:min-h-[500px] rounded-2xl overflow-hidden bg-[#1C232D] text-white p-6 sm:p-8 flex flex-col justify-between border border-[#2E3746] shadow-xl group">
      {/* Subtle blueprint grid overlay */}
      <div
        className="absolute inset-0 opacity-15 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, #C28E5C 1px, transparent 0)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Modern Architectural Exterior SVG Vector Illustration */}
      <div className="absolute inset-0 flex items-center justify-center p-6 opacity-35 pointer-events-none">
        <svg
          viewBox="0 0 600 400"
          className="w-full h-full object-contain"
          fill="none"
          stroke="#C28E5C"
          strokeWidth="1.2"
        >
          {/* Ground Plane */}
          <line x1="40" y1="340" x2="560" y2="340" strokeWidth="2" stroke="#9CA3AF" />
          
          {/* Two-storey Modern Cantilever Pavilion */}
          {/* Lower Pavilion Ground Level */}
          <rect x="100" y="200" width="280" height="140" stroke="#FAF9F5" strokeWidth="1.5" />
          {/* Floor to ceiling glass sliders */}
          <line x1="130" y1="200" x2="130" y2="340" stroke="#A5784A" strokeDasharray="3 3" />
          <line x1="200" y1="200" x2="200" y2="340" stroke="#A5784A" />
          <line x1="270" y1="200" x2="270" y2="340" stroke="#A5784A" />
          <line x1="340" y1="200" x2="340" y2="340" stroke="#A5784A" />
          
          {/* Upper Cantilever Volume */}
          <polygon points="140,90 460,90 460,210 140,210" stroke="#C28E5C" strokeWidth="2" />
          {/* Timber Battens Screen */}
          <line x1="170" y1="90" x2="170" y2="210" stroke="#C28E5C" strokeWidth="0.8" />
          <line x1="190" y1="90" x2="190" y2="210" stroke="#C28E5C" strokeWidth="0.8" />
          <line x1="210" y1="90" x2="210" y2="210" stroke="#C28E5C" strokeWidth="0.8" />
          <line x1="230" y1="90" x2="230" y2="210" stroke="#C28E5C" strokeWidth="0.8" />
          <line x1="250" y1="90" x2="250" y2="210" stroke="#C28E5C" strokeWidth="0.8" />
          <line x1="270" y1="90" x2="270" y2="210" stroke="#C28E5C" strokeWidth="0.8" />
          
          {/* Architectural Feature Ribbon Glazing */}
          <rect x="300" y="120" width="130" height="60" stroke="#93C5FD" strokeWidth="1.5" />
          
          {/* Minimalist Pergola & Outdoor Trellis */}
          <line x1="380" y1="220" x2="520" y2="220" stroke="#FAF9F5" strokeWidth="1.5" />
          <line x1="520" y1="220" x2="520" y2="340" stroke="#FAF9F5" strokeWidth="1.5" />
          <line x1="410" y1="220" x2="410" y2="200" stroke="#C28E5C" />
          <line x1="440" y1="220" x2="440" y2="200" stroke="#C28E5C" />
          <line x1="470" y1="220" x2="470" y2="200" stroke="#C28E5C" />
          <line x1="500" y1="220" x2="500" y2="200" stroke="#C28E5C" />

          {/* Dimension Witness Lines */}
          <line x1="100" y1="360" x2="380" y2="360" stroke="#6B7280" strokeDasharray="2 2" />
          <text x="220" y="375" fill="#9CA3AF" fontSize="11" fontFamily="sans-serif">24,500 mm</text>
        </svg>
      </div>

      {/* Top Floating Technical Metadata Tag */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#C28E5C]" />
          <span className="text-xs uppercase tracking-widest text-[#E5E7EB] font-medium">
            Renown Studio SA · Practice Archive
          </span>
        </div>
        <div className="text-[11px] font-mono tabular-nums text-[#9CA3AF]">
          REF: REN-SA-2026
        </div>
      </div>

      {/* Central Architectural Render Callout */}
      <div className="relative z-10 my-auto py-6">
        <div className="max-w-xs p-4 rounded-xl bg-black/40 backdrop-blur-md border border-white/10 space-y-1">
          <div className="text-[10px] uppercase tracking-wider text-[#C28E5C] font-semibold">
            Modern Exterior Vision
          </div>
          <div className="text-sm font-semibold text-white">
            Contemporary Adelaide Residence
          </div>
          <p className="text-xs text-[#9CA3AF] leading-relaxed">
            Passive solar alignment, cantilevered steel framing, and natural
            limestone masonry.
          </p>
        </div>
      </div>

      {/* Bottom Pillars Strip from prompt */}
      <div className="relative z-10 pt-4 border-t border-white/10 grid grid-cols-3 gap-2 text-center text-xs">
        <div className="p-2 rounded-lg bg-white/5 border border-white/5">
          <span className="block text-[#C28E5C] font-bold text-sm">01</span>
          <span className="text-white font-medium">Concept Designs</span>
        </div>
        <div className="p-2 rounded-lg bg-white/5 border border-white/5">
          <span className="block text-[#C28E5C] font-bold text-sm">02</span>
          <span className="text-white font-medium">Architectural Drawings</span>
        </div>
        <div className="p-2 rounded-lg bg-white/5 border border-white/5">
          <span className="block text-[#C28E5C] font-bold text-sm">03</span>
          <span className="text-white font-medium">3D Visualisation</span>
        </div>
      </div>
    </div>
  );
}
