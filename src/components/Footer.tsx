import React from 'react';
import { Facebook, Mail, MapPin, Phone, Youtube } from 'lucide-react';
import { SiteContent } from '../types/organization';
import { isSafeHttpUrl, normalizePhoneForTel } from '../utils/memberLogic';
import { OrgEmblem } from './OrgEmblem';

interface FooterProps {
  siteContent: SiteContent;
  onNavigateSection: (sectionId: string) => void;
  onAdminClick: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  siteContent,
  onNavigateSection,
  onAdminClick,
}) => {
  const hasFacebook = isSafeHttpUrl(siteContent.facebookUrl);
  const hasYoutube = isSafeHttpUrl(siteContent.youtubeUrl);

  return (
    <footer className="bg-[#042B1E] text-emerald-100 border-t border-emerald-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10">
          {/* Brand & About */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <OrgEmblem
                logoUrl={siteContent.logoUrl}
                orgName={siteContent.orgName}
                sizeClass="w-12 h-12"
              />
              <div>
                <h3 className="font-display font-bold text-lg text-white">
                  {siteContent.orgName}
                </h3>
                {siteContent.orgLocationTag && (
                  <p className="text-xs text-amber-300 font-semibold">
                    {siteContent.orgLocationTag} · {siteContent.orgTagline}
                  </p>
                )}
              </div>
            </div>
            <p className="text-sm text-emerald-100/80 leading-relaxed">{siteContent.footerAbout}</p>

            {(hasFacebook || hasYoutube) && (
              <div className="flex items-center gap-3 pt-1">
                {hasFacebook && (
                  <a
                    href={siteContent.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="ফেসবুক পেজ"
                    className="w-9 h-9 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-white flex items-center justify-center transition-colors"
                  >
                    <Facebook className="w-4 h-4" />
                  </a>
                )}
                {hasYoutube && (
                  <a
                    href={siteContent.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="ইউটিউব চ্যানেল"
                    className="w-9 h-9 rounded-lg bg-emerald-900 hover:bg-emerald-800 text-white flex items-center justify-center transition-colors"
                  >
                    <Youtube className="w-4 h-4" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Navigation Links */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="font-display font-bold text-sm text-white">দ্রুত লিংক</h4>
            <ul className="space-y-2 text-sm text-emerald-100/80">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('home')}
                  className="hover:text-amber-300 transition-colors"
                >
                  হোম
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('about')}
                  className="hover:text-amber-300 transition-colors"
                >
                  সংগঠনের পরিচিতি
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('programs')}
                  className="hover:text-amber-300 transition-colors"
                >
                  মূল লক্ষ্য ও কর্মসূচি
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('members')}
                  className="hover:text-amber-300 transition-colors"
                >
                  সদস্যদের তালিকা
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigateSection('apply')}
                  className="hover:text-amber-300 transition-colors"
                >
                  অনলাইন সদস্য আবেদন
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onAdminClick}
                  className="hover:text-amber-300 transition-colors"
                >
                  অ্যাডমিন প্যানেল
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Address */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="font-display font-bold text-sm text-white">যোগাযোগের তথ্য</h4>
            <ul className="space-y-2.5 text-sm text-emerald-100/80">
              {siteContent.contactAddress && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>{siteContent.contactAddress}</span>
                </li>
              )}
              {siteContent.contactPhone && (
                <li className="flex items-center gap-2.5 tabular-nums">
                  <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                  <a
                    href={`tel:${normalizePhoneForTel(siteContent.contactPhone)}`}
                    className="hover:text-amber-300 transition-colors"
                  >
                    {siteContent.contactPhone}
                  </a>
                </li>
              )}
              {siteContent.contactEmail && (
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-amber-400 shrink-0" />
                  <a
                    href={`mailto:${siteContent.contactEmail}`}
                    className="hover:text-amber-300 transition-colors break-all"
                  >
                    {siteContent.contactEmail}
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-emerald-900/90 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-emerald-200/70">
          <p>{siteContent.footerCopyright}</p>
          <p>সামাজিক, অরাজনৈতিক ও জনকল্যাণমূলক সংগঠন</p>
        </div>
      </div>
    </footer>
  );
};
