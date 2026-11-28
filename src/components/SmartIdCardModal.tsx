import React, { useEffect, useState } from 'react';
import { Check, Copy, Loader2, Phone, Printer, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import { MemberPublic, SiteContent } from '../types/organization';
import { buildMemberCardShareUrl, normalizePhoneForTel } from '../utils/memberLogic';
import { SmartIdCard } from './SmartIdCard';

interface SmartIdCardModalProps {
  memberId: string | null;
  member: MemberPublic | null;
  loading: boolean;
  siteContent: SiteContent;
  onClose: () => void;
}

export const SmartIdCardModal: React.FC<SmartIdCardModalProps> = ({
  memberId,
  member,
  loading,
  siteContent,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!memberId) return;
    setCopied(false);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [memberId, onClose]);

  if (!memberId) return null;

  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'https://kulkuri.org';
  const shareUrl = member ? buildMemberCardShareUrl(origin, member.id) : '';
  const canShowPhone = Boolean(member && member.showPhone && member.publicPhone);

  const handleCopyLink = async () => {
    if (!shareUrl || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // clipboard permission blocked
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="smart-id-modal-title"
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[480px] my-auto space-y-3"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Action Bar */}
        <div className="flex items-center justify-between gap-3 px-1 text-white">
          <div className="flex items-center gap-2 min-w-0">
            <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
            <h2 id="smart-id-modal-title" className="font-display font-semibold text-sm truncate">
              {member ? `${member.fullName} — ডিজিটাল সদস্য পরিচয়পত্র` : 'সদস্য পরিচয়পত্র যাচাই'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="আইডি কার্ড বন্ধ করুন"
            className="w-9 h-9 rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center shrink-0 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Card Body */}
        {loading && !member ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center space-y-3 shadow-2xl">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-800 mx-auto" />
            <p className="text-sm font-medium text-slate-700">
              সদস্যের ডিজিটাল আইডি কার্ড লোড হচ্ছে...
            </p>
          </div>
        ) : !member ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-4 shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-700 mx-auto flex items-center justify-center">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display font-bold text-lg text-slate-900">
                আইডি কার্ডটি পাওয়া যায়নি
              </h3>
              <p className="text-sm text-slate-600">
                অনুসন্ধানকৃত সদস্যের পরিচয়পত্র বর্তমানে সক্রিয় নয় অথবা তালিকা থেকে অপসারিত হয়েছে।
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold transition-colors"
            >
              সদস্য তালিকা দেখুন
            </button>
          </div>
        ) : (
          <>
            <div id="smart-id-card-print-area">
              <SmartIdCard member={member} siteContent={siteContent} variant="detail" />
            </div>

            {/* External Action Bar (outside card itself) */}
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              {canShowPhone && (
                <a
                  href={`tel:${normalizePhoneForTel(member.publicPhone)}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  <Phone className="w-3.5 h-3.5 shrink-0" />
                  <span>কল করুন</span>
                </a>
              )}
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-emerald-950 text-xs font-bold transition-colors whitespace-nowrap"
              >
                <Printer className="w-3.5 h-3.5 shrink-0" />
                <span>প্রিন্ট / পিডিএফ</span>
              </button>
              <button
                type="button"
                onClick={() => void handleCopyLink()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/25 text-xs font-semibold transition-colors whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 shrink-0 text-amber-300" />
                    <span>লিংক কপি হয়েছে</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 shrink-0" />
                    <span>লিংক কপি করুন</span>
                  </>
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
