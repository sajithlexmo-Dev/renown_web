'use client';

import { useState } from 'react';
import { ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { ScrollReveal } from '@/components/ScrollReveal';

export default function JoinCommunitySection() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [error, setError] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Please provide a valid email address.');
      return;
    }
    setError('');
    setSubscribed(true);
  };

  return (
    <section
      id="join-community"
      className="relative overflow-hidden bg-[#161718] text-white py-24 sm:py-28 lg:py-32"
    >
      {/* Attached Architectural Line-Art Background Image */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none select-none overflow-hidden"
      >
        <img
          src="/assets/aistudio/image_9ef402af.png"
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center opacity-95"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#161718]/35 via-transparent to-black/85" />
      </div>

      {/* Centered Content Container */}
      <ScrollReveal className="relative z-10 max-w-3xl mx-auto px-6 text-center space-y-6">
        {/* Centered Pill Button with small border & 30px radius */}
        <div className="flex justify-center">
          <a
            href="#community-email"
            className="inline-flex items-center gap-2.5 px-5 py-1.5 rounded-[30px] border border-white/25 bg-white/[0.05] hover:border-[#7D141B] backdrop-blur-xs text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em] text-white transition-colors"
          >
            <span
              className="w-2 h-2 rounded-full bg-[#7D141B] shrink-0"
              aria-hidden="true"
            />
            <span>Join the Renown Community</span>
          </a>
        </div>

        {/* Display Heading */}
        <h2 className="text-4xl sm:text-5xl lg:text-[54px] font-bold leading-[1.12] tracking-tight text-white">
          Stay{' '}
          <span className="underline decoration-[#7D141B] decoration-4 underline-offset-8">
            Informed.
          </span>
          <br />
          <span className="inline-block mt-2 px-3 py-0.5 rounded-lg bg-[#7D141B] text-white">
            Stay
          </span>{' '}
          Ahead.
        </h2>

        {/* Centered Subtitle */}
        <p className="text-base sm:text-[18px] text-white/85 max-w-xl mx-auto leading-relaxed">
          Partner with a team that keeps builders and architects at the
          forefront of residential design. Subscribe for industry insights,
          emerging design trends, and exclusive practice updates delivered
          straight to your inbox.
        </p>

        {/* Minimalist Bottom-Border Email Input + Circular Crimson Arrow Button */}
        <div className="max-w-md mx-auto pt-4">
          {subscribed ? (
            <div className="inline-flex items-center justify-center gap-3 px-5 py-3.5 rounded-[30px] bg-white/[0.08] border border-[#7D141B] text-sm text-white">
              <CheckCircle2 className="w-5 h-5 text-white shrink-0" />
              <span>
                Thank you for subscribing. You’re now part of the Renown design
                community.
              </span>
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="space-y-2.5">
              <div className="flex items-center gap-3 pb-2.5 border-b border-white/35 focus-within:border-[#7D141B] transition-colors">
                <input
                  id="community-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Email address.."
                  aria-label="Email address for newsletter"
                  className="flex-1 bg-transparent text-base sm:text-[18px] text-white placeholder-white/55 focus:outline-none py-1.5"
                />
                <button
                  type="submit"
                  aria-label="Subscribe to the Renown newsletter"
                  className="w-10 h-10 rounded-full bg-[#7D141B] hover:bg-[#5E0F14] text-white flex items-center justify-center shrink-0 transition-colors shadow-md cursor-pointer"
                >
                  <ArrowUpRight className="w-4 h-4 stroke-[2.2]" />
                </button>
              </div>
              {error && (
                <p className="text-xs text-rose-400 text-left">{error}</p>
              )}
            </form>
          )}
        </div>
      </ScrollReveal>
    </section>
  );
}
