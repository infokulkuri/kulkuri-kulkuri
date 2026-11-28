import React from 'react';
import {
  BookOpen,
  Compass,
  Eye,
  HeartHandshake,
  Landmark,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import { SiteContent } from '../types/organization';
import { toBengaliDigits } from '../utils/memberLogic';

interface AboutSectionProps {
  siteContent: SiteContent;
}

const HIGHLIGHT_ICONS: Record<string, React.ReactNode> = {
  landmark: <Landmark className="w-5 h-5" />,
  book: <BookOpen className="w-5 h-5" />,
  target: <Target className="w-5 h-5" />,
  compass: <Compass className="w-5 h-5" />,
  shield: <ShieldCheck className="w-5 h-5" />,
  sparkles: <Sparkles className="w-5 h-5" />,
  users: <Users className="w-5 h-5" />,
  heart: <HeartHandshake className="w-5 h-5" />,
};

export const AboutSection: React.FC<AboutSectionProps> = ({ siteContent }) => {
  const introParagraphs = siteContent.aboutIntroText
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const backgroundParagraphs = siteContent.aboutBackgroundText
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <>
      {/* Organization Intro & Background */}
      <section id="about" className="scroll-mt-24 sm:scroll-mt-28 py-12 sm:py-16 bg-white border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10">
            <p className="text-xs font-semibold text-emerald-800 tracking-wide mb-2">
              {siteContent.orgName} — {siteContent.orgLocationTag}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              {siteContent.aboutIntroTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-7 space-y-8">
              <div className="space-y-4 text-slate-700 text-base leading-[1.8]">
                {introParagraphs.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              <div className="pt-6 border-t border-slate-200">
                <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900 mb-4">
                  {siteContent.aboutBackgroundTitle}
                </h3>
                <div className="space-y-4 text-slate-700 text-base leading-[1.8]">
                  {backgroundParagraphs.map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-6">
              {/* Documentary Community Visual */}
              <figure className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 shadow-sm">
                {siteContent.aboutImageUrl ? (
                  <img
                    src={siteContent.aboutImageUrl}
                    alt={`${siteContent.orgName} সামাজিক ও শিক্ষামূলক কার্যক্রম`}
                    referrerPolicy="no-referrer"
                    className="w-full aspect-[4/3] object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full aspect-[4/3] bg-gradient-to-br from-emerald-900 to-emerald-700 flex items-center justify-center p-8 text-center text-white">
                    <div>
                      <Landmark className="w-10 h-10 mx-auto mb-3 text-amber-300" />
                      <p className="font-display font-semibold text-lg">{siteContent.orgName}</p>
                    </div>
                  </div>
                )}
                <figcaption className="px-4 py-3 text-xs text-slate-600 bg-white border-t border-slate-200">
                  সামাজিক সচেতনতা, নৈতিক শিক্ষা ও মানবকল্যাণমূলক কার্যক্রমে সম্মিলিত উদ্যোগ — {siteContent.orgLocationTag}
                </figcaption>
              </figure>

              {/* Mission & Vision Cards */}
              <div className="grid grid-cols-1 gap-4">
                <div className="rounded-2xl p-6 bg-emerald-950 text-white shadow-sm">
                  <div className="flex items-center gap-3 mb-2.5">
                    <div className="w-9 h-9 rounded-lg bg-amber-400/20 text-amber-300 flex items-center justify-center shrink-0">
                      <Target className="w-5 h-5" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-white">
                      {siteContent.missionTitle}
                    </h3>
                  </div>
                  <p className="text-emerald-100/95 text-base leading-relaxed">
                    {siteContent.missionText}
                  </p>
                </div>

                <div className="rounded-2xl p-6 bg-emerald-50/70 border border-emerald-200/80">
                  <div className="flex items-center gap-3 mb-2.5">
                    <div className="w-9 h-9 rounded-lg bg-emerald-800 text-white flex items-center justify-center shrink-0">
                      <Eye className="w-5 h-5" />
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      {siteContent.visionTitle}
                    </h3>
                  </div>
                  <p className="text-slate-700 text-base leading-relaxed">
                    {siteContent.visionText}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7 Core Programs & Principles */}
      <section id="programs" className="scroll-mt-24 sm:scroll-mt-28 py-12 sm:py-16 bg-slate-50 border-t border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10">
            <p className="text-xs font-semibold text-emerald-800 tracking-wide mb-2">
              সাংগঠনিক অঙ্গীকার ও কর্মপরিকল্পনা
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              {siteContent.programsTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {siteContent.programs.map((programText, index) => (
              <div
                key={index}
                className={`rounded-2xl bg-white border border-slate-200 p-6 shadow-xs hover:border-emerald-300 transition-colors flex items-start gap-4 ${
                  index === siteContent.programs.length - 1 && siteContent.programs.length % 2 === 1
                    ? 'md:col-span-2'
                    : ''
                }`}
              >
                <span className="w-10 h-10 rounded-xl bg-emerald-800 text-amber-300 font-display font-bold text-base flex items-center justify-center shrink-0 tabular-nums">
                  {toBengaliDigits(String(index + 1).padStart(2, '0'))}
                </span>
                <p className="text-slate-800 text-base leading-relaxed pt-1">{programText}</p>
              </div>
            ))}
          </div>

          {/* 8 Institutional Policy & Feature Cards */}
          {siteContent.highlights && siteContent.highlights.length > 0 && (
            <div className="mt-14 pt-12 border-t border-slate-200">
              <div className="max-w-2xl mb-8">
                <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                  সাংগঠনিক নীতিমালা, বৈশিষ্ট্য ও কর্মক্ষেত্র
                </h3>
                <p className="text-sm text-slate-600 mt-1.5">
                  শৃঙ্খলা, স্বচ্ছতা এবং মানবকল্যাণকে ভিত্তি করে আমাদের প্রতিটি উদ্যোগ পরিচালিত হয়।
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                {siteContent.highlights.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-white border border-slate-200 p-5 hover:border-emerald-300 transition-colors flex flex-col"
                  >
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center mb-4">
                      {HIGHLIGHT_ICONS[item.iconKey] || <BookOpen className="w-5 h-5" />}
                    </div>
                    <h4 className="font-display font-bold text-base text-slate-900 mb-2">
                      {item.title}
                    </h4>
                    <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
};
