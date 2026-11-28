import React, { useState } from 'react';
import { Mail, MapPin, Menu, Phone, ShieldCheck, X } from 'lucide-react';
import { ActiveView, AdminUser, SiteContent } from '../types/organization';
import { normalizePhoneForTel } from '../utils/memberLogic';
import { OrgEmblem } from './OrgEmblem';

interface HeaderProps {
  siteContent: SiteContent;
  activeView: ActiveView;
  onNavigateSection: (sectionId: string) => void;
  onSwitchView: (view: ActiveView) => void;
  currentAdmin: AdminUser | null;
}

const NAV_LINKS = [
  { id: 'home', label: 'হোম' },
  { id: 'about', label: 'পরিচিতি' },
  { id: 'programs', label: 'কার্যক্রম' },
  { id: 'members', label: 'সদস্যবৃন্দ' },
  { id: 'apply', label: 'সদস্য আবেদন' },
  { id: 'contact', label: 'যোগাযোগ' },
];

export const Header: React.FC<HeaderProps> = ({
  siteContent,
  activeView,
  onNavigateSection,
  onSwitchView,
  currentAdmin,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (sectionId: string) => {
    setMobileMenuOpen(false);
    if (activeView !== 'public') {
      onSwitchView('public');
      setTimeout(() => onNavigateSection(sectionId), 80);
    } else {
      onNavigateSection(sectionId);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full shadow-sm">
      {/* Top Utility Info Bar (desktop/tablet) */}
      <div className="hidden md:block bg-[#043624] text-emerald-100/90 border-b border-emerald-900/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-4 min-w-0 truncate">
            {siteContent.topAddress && (
              <span className="inline-flex items-center gap-1.5 truncate">
                <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span className="truncate">{siteContent.topAddress}</span>
              </span>
            )}
            {siteContent.topPhone && (
              <>
                <span aria-hidden="true" className="text-emerald-700">·</span>
                <a
                  href={`tel:${normalizePhoneForTel(siteContent.topPhone)}`}
                  className="inline-flex items-center gap-1.5 hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span>{siteContent.topPhone}</span>
                </a>
              </>
            )}
            {siteContent.topExtraInfo && (
              <>
                <span aria-hidden="true" className="text-emerald-700 hidden lg:inline">·</span>
                <span className="hidden lg:inline text-emerald-200/80 truncate">
                  {siteContent.topExtraInfo}
                </span>
              </>
            )}
          </div>
          {siteContent.contactEmail && (
            <a
              href={`mailto:${siteContent.contactEmail}`}
              className="inline-flex items-center gap-1.5 hover:text-amber-300 transition-colors whitespace-nowrap shrink-0"
            >
              <Mail className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{siteContent.contactEmail}</span>
            </a>
          )}
        </div>
      </div>

      {/* Main Sticky Navigation Bar */}
      <div className="bg-[#064E3B] text-white border-b border-emerald-800/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Brand Emblem & Organization Name */}
          <button
            type="button"
            onClick={() => handleLinkClick('home')}
            className="flex items-center gap-3 text-left min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-lg py-1"
          >
            <OrgEmblem
              logoUrl={siteContent.logoUrl}
              orgName={siteContent.orgName}
              sizeClass="w-10 h-10 sm:w-11 sm:h-11"
            />
            <span className="flex items-baseline gap-1.5 min-w-0">
              <span className="font-display font-bold text-base sm:text-lg tracking-tight text-white truncate">
                {siteContent.orgName}
              </span>
              {siteContent.orgLocationTag && (
                <span className="hidden sm:inline font-display font-bold text-base sm:text-lg text-amber-300 whitespace-nowrap shrink-0">
                  — {siteContent.orgLocationTag}
                </span>
              )}
            </span>
          </button>

          {/* Zone 2: Primary Desktop Navigation */}
          <nav
            aria-label="প্রধান নেভিগেশন"
            className="hidden lg:flex items-center gap-6 text-sm font-medium text-emerald-50/90"
          >
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleLinkClick(link.id)}
                className="py-1.5 hover:text-amber-300 border-b-2 border-transparent hover:border-amber-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-sm"
              >
                {link.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Primary Action & Mobile Toggle */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onSwitchView(activeView === 'admin' ? 'public' : 'admin');
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold bg-amber-400 hover:bg-amber-300 text-emerald-950 transition-colors whitespace-nowrap shrink-0 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>
                {activeView === 'admin'
                  ? 'ওয়েবসাইটে ফিরুন'
                  : currentAdmin
                    ? 'অ্যাডমিন প্যানেল'
                    : 'লগইন / অ্যাডমিন'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'মেনু বন্ধ করুন' : 'নেভিগেশন মেনু খুলুন'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg bg-emerald-900/80 hover:bg-emerald-800 text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#053E2E] border-b border-emerald-800 text-white px-4 py-4 space-y-3 shadow-lg">
          <nav aria-label="মোবাইল নেভিগেশন" className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => handleLinkClick(link.id)}
                className="text-left px-3.5 py-2.5 rounded-lg bg-emerald-900/50 hover:bg-emerald-800 text-sm font-medium text-emerald-50 transition-colors"
              >
                {link.label}
              </button>
            ))}
          </nav>

          <div className="pt-2 border-t border-emerald-800/80 space-y-2 text-xs text-emerald-100/90">
            {siteContent.topAddress && (
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>{siteContent.topAddress}</span>
              </div>
            )}
            {siteContent.topPhone && (
              <a
                href={`tel:${normalizePhoneForTel(siteContent.topPhone)}`}
                className="flex items-center gap-2 hover:text-amber-300"
              >
                <Phone className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>{siteContent.topPhone}</span>
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onSwitchView(activeView === 'admin' ? 'public' : 'admin');
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-sm font-semibold bg-amber-400 hover:bg-amber-300 text-emerald-950 transition-colors"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>
              {activeView === 'admin'
                ? 'ওয়েবসাইটে ফিরুন'
                : currentAdmin
                  ? 'অ্যাডমিন প্যানেল'
                  : 'লগইন / অ্যাডমিন'}
            </span>
          </button>
        </div>
      )}
    </header>
  );
};
