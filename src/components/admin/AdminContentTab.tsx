import React, { useEffect, useState } from 'react';
import { CheckCircle2, ImagePlus, Loader2, Save } from 'lucide-react';
import { saveSiteContent } from '../../services/firestoreService';
import { SiteContent } from '../../types/organization';
import { uploadOptimizedImage } from '../../utils/imageOptimizer';

interface AdminContentTabProps {
  siteContent: SiteContent;
}

export const AdminContentTab: React.FC<AdminContentTabProps> = ({ siteContent }) => {
  const [draft, setDraft] = useState<SiteContent>(siteContent);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [uploadingField, setUploadingField] = useState<'logoUrl' | 'heroImageUrl' | 'aboutImageUrl' | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setDraft(siteContent);
  }, [siteContent]);

  const handleImageUpload = async (
    field: 'logoUrl' | 'heroImageUrl' | 'aboutImageUrl',
    file: File | undefined
  ) => {
    if (!file) return;
    setUploadingField(field);
    setError('');
    try {
      const maxDim = field === 'logoUrl' ? 280 : 960;
      const url = await uploadOptimizedImage(file, 'site', field, maxDim);
      setDraft((prev) => ({ ...prev, [field]: url }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ছবি আপলোড করা যায়নি।');
    } finally {
      setUploadingField(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    setError('');
    try {
      await saveSiteContent(draft);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'তথ্য সংরক্ষণ করা যায়নি।');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl p-4 sticky top-20 z-20 shadow-xs">
        <div>
          <h3 className="font-display font-bold text-base text-slate-900">
            ওয়েবসাইট কনটেন্ট ও সেটিংস ব্যবস্থাপনা
          </h3>
          <p className="text-xs text-slate-500">
            হোম পেজ, হিরো ব্যানার, পরিচিতি, লক্ষ্য-উদ্দেশ্য, লোগো, যোগাযোগ ও ফুটার পরিবর্তন করুন।
          </p>
        </div>
        <div className="flex items-center gap-3">
          {savedNotice && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-lg">
              <CheckCircle2 className="w-4 h-4" />
              সংরক্ষিত হয়েছে
            </span>
          )}
          <button
            type="submit"
            disabled={saving || uploadingField !== null}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-sm font-semibold"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{saving ? 'সংরক্ষণ হচ্ছে...' : 'পরিবর্তন সংরক্ষণ করুন'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
          {error}
        </div>
      )}

      {/* Brand, Logo & Header */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
        <h4 className="font-display font-bold text-lg text-slate-900 border-b border-slate-100 pb-2">
          ১. সংগঠনের নাম, লোগো ও হেডার তথ্য
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <label className="block font-semibold text-slate-800 mb-1">সংগঠনের নাম</label>
            <input
              type="text"
              value={draft.orgName}
              onChange={(e) => setDraft({ ...draft, orgName: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-800 mb-1">এলাকার নাম (ট্যাগ)</label>
            <input
              type="text"
              value={draft.orgLocationTag}
              onChange={(e) => setDraft({ ...draft, orgLocationTag: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-800 mb-1">হেডার ঠিকানা</label>
            <input
              type="text"
              value={draft.topAddress}
              onChange={(e) => setDraft({ ...draft, topAddress: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-800 mb-1">হেডার মোবাইল নম্বর</label>
            <input
              type="text"
              value={draft.topPhone}
              onChange={(e) => setDraft({ ...draft, topPhone: e.target.value })}
              placeholder="যেমন: +880 1XXX-XXXXXX"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-800 mb-1">
              আইডি কার্ডে সভাপতির স্বাক্ষরের নাম
            </label>
            <input
              type="text"
              value={draft.presidentSignatureName || ''}
              onChange={(e) => setDraft({ ...draft, presidentSignatureName: e.target.value })}
              placeholder="বর্তমান সভাপতির নাম লিখুন (যেমন: মোঃ সাব্বির)"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
            />
            <p className="text-xs text-slate-500 mt-1">
              এখানে লেখা নামটি প্রতিটি সদস্যের স্মার্ট আইডি কার্ডে সভাপতির স্বাক্ষর হিসেবে প্রদর্শিত হবে।
            </p>
          </div>
          <div>
            <label className="block font-semibold text-slate-800 mb-1">হেডার অতিরিক্ত তথ্য / স্লোগান</label>
            <input
              type="text"
              value={draft.topExtraInfo}
              onChange={(e) => setDraft({ ...draft, topExtraInfo: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
            />
          </div>
          <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
            <div className="flex-1 min-w-[220px]">
              <label className="block font-semibold text-slate-800 mb-1">
                কাস্টম লোগো URL (খালি রাখলে ডিফল্ট লোগো দেখাবে)
              </label>
              <input
                type="text"
                value={draft.logoUrl}
                onChange={(e) => setDraft({ ...draft, logoUrl: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
              />
            </div>
            <label className="cursor-pointer mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-xs font-semibold">
              <ImagePlus className="w-4 h-4" />
              <span>{uploadingField === 'logoUrl' ? 'আপলোড হচ্ছে...' : 'লোগো আপলোড'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => void handleImageUpload('logoUrl', e.target.files?.[0])}
                className="sr-only"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Hero Banner */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
        <h4 className="font-display font-bold text-lg text-slate-900 border-b border-slate-100 pb-2">
          ২. হিরো ব্যানার ও অনুদান বাটন সেটিংস
        </h4>
        <div className="space-y-4 text-sm">
          <div>
            <label className="block font-semibold text-slate-800 mb-1">উপরের ছোট শিরোনাম</label>
            <input
              type="text"
              value={draft.heroKicker}
              onChange={(e) => setDraft({ ...draft, heroKicker: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-800 mb-1">মূল হিরো শিরোনাম</label>
            <textarea
              rows={2}
              value={draft.heroTitle}
              onChange={(e) => setDraft({ ...draft, heroTitle: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-800 mb-1">হিরো বিবরণ</label>
            <textarea
              rows={3}
              value={draft.heroSubtitle}
              onChange={(e) => setDraft({ ...draft, heroSubtitle: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-800 mb-1">
                “তহবিলে অনুদান দিন” বাটনের বাহ্যিক URL
              </label>
              <input
                type="url"
                value={draft.donationUrl}
                onChange={(e) => setDraft({ ...draft, donationUrl: e.target.value })}
                placeholder="https://..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
              />
              <p className="text-xs text-slate-500 mt-1">
                URL খালি থাকলে হিরো ব্যানারে অনুদান বাটনটি প্রদর্শিত হবে না।
              </p>
            </div>
            <div>
              <label className="block font-semibold text-slate-800 mb-1">হিরো ব্যাকগ্রাউন্ড ছবি</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={draft.heroImageUrl}
                  onChange={(e) => setDraft({ ...draft, heroImageUrl: e.target.value })}
                  className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300"
                />
                <label className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold shrink-0">
                  <ImagePlus className="w-4 h-4" />
                  <span>{uploadingField === 'heroImageUrl' ? '...' : 'আপলোড'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleImageUpload('heroImageUrl', e.target.files?.[0])}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* About, Mission, Vision & Programs */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
        <h4 className="font-display font-bold text-lg text-slate-900 border-b border-slate-100 pb-2">
          ৩. সংগঠনের পরিচিতি, লক্ষ্য ও কর্মসূচি
        </h4>
        <div className="space-y-4 text-sm">
          <div>
            <label className="block font-semibold text-slate-800 mb-1">পরিচিতি অংশের লেখা</label>
            <textarea
              rows={5}
              value={draft.aboutIntroText}
              onChange={(e) => setDraft({ ...draft, aboutIntroText: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-800 mb-1">পটভূমি অংশের লেখা</label>
            <textarea
              rows={5}
              value={draft.aboutBackgroundText}
              onChange={(e) => setDraft({ ...draft, aboutBackgroundText: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-800 mb-1">আমাদের লক্ষ্য (Mission)</label>
              <textarea
                rows={2}
                value={draft.missionText}
                onChange={(e) => setDraft({ ...draft, missionText: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-800 mb-1">আমাদের উদ্দেশ্য (Vision)</label>
              <textarea
                rows={2}
                value={draft.visionText}
                onChange={(e) => setDraft({ ...draft, visionText: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold text-slate-800 mb-2">মূল কর্মসূচিসমূহ</label>
            <div className="space-y-2">
              {draft.programs.map((prog, idx) => (
                <input
                  key={idx}
                  type="text"
                  value={prog}
                  onChange={(e) => {
                    const updated = [...draft.programs];
                    updated[idx] = e.target.value;
                    setDraft({ ...draft, programs: updated });
                  }}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Contact & Footer */}
      <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
        <h4 className="font-display font-bold text-lg text-slate-900 border-b border-slate-100 pb-2">
          ৪. যোগাযোগ ও ফুটার তথ্য
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <label className="block font-semibold text-slate-800 mb-1">অফিসের ঠিকানা</label>
            <input
              type="text"
              value={draft.contactAddress}
              onChange={(e) => setDraft({ ...draft, contactAddress: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-800 mb-1">যোগাযোগের মোবাইল</label>
            <input
              type="text"
              value={draft.contactPhone}
              onChange={(e) => setDraft({ ...draft, contactPhone: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-800 mb-1">অফিসিয়াল ইমেইল</label>
            <input
              type="email"
              value={draft.contactEmail}
              onChange={(e) => setDraft({ ...draft, contactEmail: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-800 mb-1">WhatsApp নম্বর</label>
            <input
              type="text"
              value={draft.contactWhatsapp}
              onChange={(e) => setDraft({ ...draft, contactWhatsapp: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-800 mb-1">Facebook লিংক (ঐচ্ছিক)</label>
            <input
              type="url"
              value={draft.facebookUrl}
              onChange={(e) => setDraft({ ...draft, facebookUrl: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-800 mb-1">YouTube লিংক (ঐচ্ছিক)</label>
            <input
              type="url"
              value={draft.youtubeUrl}
              onChange={(e) => setDraft({ ...draft, youtubeUrl: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-semibold text-slate-800 mb-1">ফুটার সংক্ষিপ্ত পরিচিতি</label>
            <textarea
              rows={2}
              value={draft.footerAbout}
              onChange={(e) => setDraft({ ...draft, footerAbout: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-semibold text-slate-800 mb-1">কপিরাইট বার্তা</label>
            <input
              type="text"
              value={draft.footerCopyright}
              onChange={(e) => setDraft({ ...draft, footerCopyright: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
            />
          </div>
        </div>
      </div>
    </form>
  );
};
