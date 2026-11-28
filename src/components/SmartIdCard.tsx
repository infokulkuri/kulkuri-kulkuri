import React from 'react';
import { Calendar, Droplets, MapPin, Phone, ShieldCheck, User } from 'lucide-react';
import { MemberPublic, SiteContent } from '../types/organization';
import {
  buildMemberCardShareUrl,
  formatMemberCardNumber,
  toBengaliDigits,
} from '../utils/memberLogic';
import { OrgEmblem } from './OrgEmblem';
import { QrCodeSvg } from './QrCodeSvg';

interface SmartIdCardProps {
  member: MemberPublic;
  siteContent: SiteContent;
  variant?: 'grid' | 'detail';
  onOpenCard?: (member: MemberPublic) => void;
}

export const SmartIdCard: React.FC<SmartIdCardProps> = ({
  member,
  siteContent,
  variant = 'grid',
  onOpenCard,
}) => {
  const isDetail = variant === 'detail';
  const canShowPhone = member.showPhone && Boolean(member.publicPhone);
  const canShowAddress = member.showAddress && Boolean(member.publicAddress);
  const cardNumber = formatMemberCardNumber(member.id, member.joinedDate);

  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://kulkuri.org';
  const shareUrl = buildMemberCardShareUrl(origin, member.id);
  const presidentSignature = siteContent.presidentSignatureName?.trim() || '';

  return (
    <article
      className={`group relative rounded-2xl overflow-hidden bg-[#FDFCF9] border border-slate-300/90 text-slate-900 flex flex-col justify-between transition-all duration-200 ${
        isDetail
          ? 'w-full max-w-[440px] mx-auto shadow-2xl'
          : 'shadow-sm hover:shadow-lg hover:border-emerald-700/50'
      }`}
    >
      {/* Full-card accessible button trigger in grid mode (no "বিস্তারিত দেখুন" clutter) */}
      {!isDetail && onOpenCard && (
        <button
          type="button"
          onClick={() => onOpenCard(member)}
          aria-label={`${member.fullName}-এর স্মার্ট আইডি কার্ড দেখুন`}
          className="absolute inset-0 z-10 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 cursor-pointer"
        />
      )}

      {/* Top Official Smart Card Band */}
      <div>
        <div className="bg-[#064E3B] text-white px-4 py-3 relative overflow-hidden">
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="shrink-0">
                <OrgEmblem
                  logoUrl={siteContent.logoUrl}
                  orgName={siteContent.orgName}
                  sizeClass={isDetail ? 'w-10 h-10' : 'w-9 h-9'}
                />
              </div>
              <div className="min-w-0">
                <h3 className="font-display font-bold text-xs sm:text-[13px] leading-tight text-white truncate">
                  {siteContent.orgName}
                </h3>
                <p className="text-[10px] text-emerald-100/85 truncate mt-0.5">
                  {siteContent.orgLocationTag ? `${siteContent.orgLocationTag}, ` : ''}ডামুড্যা, শরীয়তপুর
                </p>
              </div>
            </div>
            <div className="shrink-0 text-right">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-wide text-amber-300">
                <ShieldCheck className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>সদস্য আইডি</span>
              </span>
            </div>
          </div>
        </div>
        {/* Metallic Gold Security Trim */}
        <div className="h-1 bg-gradient-to-r from-amber-600 via-amber-300 to-amber-600" />

        {/* ID Serial + Blood Group Row */}
        <div className="px-4 pt-3 pb-1 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[9px] text-slate-500 font-medium leading-none">আইডি নম্বর</p>
            <p className="font-mono text-[11px] font-bold text-slate-800 tracking-wider tabular-nums mt-0.5 truncate">
              {cardNumber}
            </p>
          </div>

          {member.bloodGroup && (
            <div className="shrink-0 text-right">
              <p className="text-[9px] text-slate-500 font-medium leading-none">রক্তের গ্রুপ</p>
              <p className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 mt-0.5">
                <Droplets className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>{member.bloodGroup}</span>
              </p>
            </div>
          )}
        </div>

        {/* Portrait Photo + Member Primary Identity */}
        <div className="px-4 py-2.5 flex items-center gap-3.5">
          <div
            className={`${
              isDetail ? 'w-24 h-28' : 'w-[76px] h-[92px]'
            } rounded-xl overflow-hidden bg-emerald-50 border-2 border-[#064E3B]/80 ring-2 ring-amber-400/50 shrink-0 flex items-center justify-center shadow-xs`}
          >
            {member.photoUrl ? (
              <img
                src={member.photoUrl}
                alt={member.fullName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
                loading={isDetail ? 'eager' : 'lazy'}
              />
            ) : (
              <User className="w-8 h-8 text-emerald-800/60" aria-hidden="true" />
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <h4
              className={`font-display font-bold text-slate-950 leading-snug ${
                isDetail ? 'text-xl' : 'text-[17px]'
              }`}
            >
              {member.fullName}
            </h4>
            <div>
              <span className="inline-block px-2 py-0.5 rounded bg-[#064E3B] text-amber-200 text-xs font-semibold">
                {member.designation}
              </span>
            </div>
            <p className="text-xs font-medium text-slate-700 truncate">{member.departmentName}</p>
            {member.responsibility && (
              <p className={`text-[11px] text-slate-600 leading-snug ${isDetail ? '' : 'line-clamp-1'}`}>
                দায়িত্ব: {member.responsibility}
              </p>
            )}
          </div>
        </div>

        {/* Card Holder Key Details Strip */}
        <div className="mx-4 py-2.5 border-t border-slate-200/90 space-y-1.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-slate-500 shrink-0">
              <Phone className="w-3.5 h-3.5 text-emerald-800" aria-hidden="true" />
              <span>মোবাইল:</span>
            </span>
            <span className="font-semibold text-slate-900 tabular-nums text-right truncate">
              {canShowPhone ? member.publicPhone : 'সংরক্ষিত'}
            </span>
          </div>

          <div className="flex items-start justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-slate-500 shrink-0 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-800" aria-hidden="true" />
              <span>ঠিকানা:</span>
            </span>
            <span
              className={`font-medium text-slate-800 text-right ${
                isDetail ? '' : 'line-clamp-1'
              }`}
            >
              {canShowAddress ? member.publicAddress : 'সংরক্ষিত'}
            </span>
          </div>

          {member.joinedDate && (
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-slate-500 shrink-0">
                <Calendar className="w-3.5 h-3.5 text-emerald-800" aria-hidden="true" />
                <span>যোগদান:</span>
              </span>
              <span className="font-semibold text-slate-800 tabular-nums">
                {toBengaliDigits(member.joinedDate)}
              </span>
            </div>
          )}

          {isDetail && member.bio && (
            <div className="pt-2 mt-1 border-t border-slate-200/70">
              <p className="text-[11px] font-semibold text-slate-600 mb-0.5">সংক্ষিপ্ত পরিচিতি</p>
              <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-line">{member.bio}</p>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Security Verification Strip: President Signature + Scannable QR Code */}
      <div className="px-4 py-3 bg-[#F5F2EA] border-t border-slate-200/90 flex items-end justify-between gap-3">
        <div className="min-w-[130px] flex-1">
          <div className="min-h-[34px] flex flex-col justify-end pb-1">
            {presidentSignature ? (
              <div className="inline-block">
                <p className="font-display italic font-bold text-sm sm:text-[15px] text-[#064E3B] tracking-wide leading-tight">
                  {presidentSignature}
                </p>
                <svg
                  width="96"
                  height="6"
                  viewBox="0 0 96 6"
                  aria-hidden="true"
                  className="text-emerald-900/60 mt-0.5"
                >
                  <path
                    d="M2 4.5C28 1.5 58 1.5 94 3.5"
                    stroke="currentColor"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                    fill="none"
                  />
                </svg>
              </div>
            ) : (
              <span className="text-[10px] italic text-slate-400">স্বাক্ষর নির্ধারিত</span>
            )}
          </div>
          <div className="border-t border-slate-400/80 pt-1">
            <p className="text-[10px] font-semibold text-slate-700 tracking-wide">
              সভাপতির স্বাক্ষর
            </p>
          </div>
        </div>

        <div className="shrink-0 flex flex-col items-center">
          <div className="p-1 bg-white border border-slate-300 rounded-lg shadow-2xs">
            <QrCodeSvg
              value={shareUrl}
              size={isDetail ? 74 : 58}
              label={`${member.fullName}-এর আইডি কার্ড যাচাই কিউআর কোড`}
            />
          </div>
          <span className="text-[9px] font-medium text-slate-600 mt-1">
            স্ক্যান করে যাচাই করুন
          </span>
        </div>
      </div>
    </article>
  );
};
