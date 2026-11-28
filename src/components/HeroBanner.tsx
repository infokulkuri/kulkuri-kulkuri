import React from 'react';
import { motion } from 'motion/react';
import { HeartHandshake, UserPlus, Users } from 'lucide-react';
import { SiteContent } from '../types/organization';
import { isSafeHttpUrl } from '../utils/memberLogic';

interface HeroBannerProps {
  siteContent: SiteContent;
  onApplyClick: () => void;
  onMembersClick: () => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({
  siteContent,
  onApplyClick,
  onMembersClick,
}) => {
  const showDonationButton = isSafeHttpUrl(siteContent.donationUrl);

  return (
    <section id="home" className="scroll-mt-24 sm:scroll-mt-28 pt-5 pb-10 sm:pt-8 sm:pb-12 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl bg-[#053D2A] shadow-xl border border-emerald-900/30">
          {/* Background Image with Measured Contrast Scrim */}
          {siteContent.heroImageUrl && (
            <img
              src={siteContent.heroImageUrl}
              alt="কুলকুড়ি গ্রামের প্রাকৃতিক ও সামাজিক পরিবেশ"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-luminosity"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-[#032E1F]/95 via-[#064E3B]/88 to-[#046C4E]/85"
          />

          {/* Subtle Decorative Arch & Book Emblem Watermark matching reference */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-4 sm:right-12 top-1/2 -translate-y-1/2 w-64 h-64 sm:w-96 sm:h-96 opacity-10"
          >
            <svg viewBox="0 0 200 200" fill="none" className="w-full h-full">
              <path
                d="M45 135C45 88 68 48 100 28C132 48 155 88 155 135"
                stroke="#FBBF24"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <path
                d="M65 128C65 92 80 62 100 46C120 62 135 92 135 128"
                stroke="#34D399"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path
                d="M100 50L114 92L100 112L86 92L100 50Z"
                fill="#FBBF24"
              />
              <path
                d="M42 142C62 134 80 136 100 148C120 136 138 134 158 142L150 166C132 158 116 160 100 170C84 160 68 158 50 166L42 142Z"
                fill="#A7F3D0"
              />
            </svg>
          </div>

          <div className="relative z-10 px-6 py-12 sm:px-12 sm:py-16 lg:px-16 lg:py-20">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-3xl"
            >
              {siteContent.heroKicker && (
                <p className="inline-block text-xs sm:text-sm font-semibold tracking-wide text-amber-300 border border-amber-400/35 bg-emerald-950/50 rounded-lg px-3.5 py-1.5 mb-5">
                  {siteContent.heroKicker}
                </p>
              )}

              <h1 className="font-display text-2xl sm:text-4xl lg:text-[2.65rem] font-bold text-white leading-[1.32] tracking-tight mb-5 [text-wrap:balance]">
                {siteContent.heroTitle}
              </h1>

              {siteContent.heroSubtitle && (
                <p className="text-sm sm:text-base lg:text-lg text-emerald-50/90 leading-relaxed max-w-2xl mb-8">
                  {siteContent.heroSubtitle}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={onApplyClick}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-semibold text-sm sm:text-base shadow-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <UserPlus className="w-4 h-4 shrink-0" />
                  <span>অনলাইন সদস্য আবেদন</span>
                </button>

                {showDonationButton && (
                  <a
                    href={siteContent.donationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-emerald-50 text-emerald-950 font-semibold text-sm sm:text-base shadow-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                  >
                    <HeartHandshake className="w-4 h-4 shrink-0 text-emerald-700" />
                    <span>তহবিলে অনুদান দিন</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={onMembersClick}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-emerald-400/40 bg-emerald-900/50 hover:bg-emerald-800/70 text-white font-medium text-sm sm:text-base transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <Users className="w-4 h-4 shrink-0 text-amber-300" />
                  <span>সদস্য তালিকা দেখুন</span>
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
