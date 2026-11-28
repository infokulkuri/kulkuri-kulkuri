import React, { useState } from 'react';
import { CheckCircle2, ImagePlus, Loader2, Send, User } from 'lucide-react';
import { BLOOD_GROUPS } from '../constants/defaultContent';
import { submitMembershipApplication } from '../services/firestoreService';
import { uploadOptimizedImage } from '../utils/imageOptimizer';
import { ApplicationFormInput, generateSafeId, validateApplicationForm } from '../utils/memberLogic';

const INITIAL_FORM: ApplicationFormInput = {
  fullName: '',
  dateOfBirth: '',
  phone: '',
  address: '',
  education: '',
  profession: '',
  bloodGroup: '',
  photoUrl: '',
  statement: '',
  consentAccepted: false,
};

export const ApplicationFormSection: React.FC = () => {
  const [form, setForm] = useState<ApplicationFormInput>(INITIAL_FORM);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedId, setSubmittedId] = useState('');

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setSubmitError('');
    try {
      const url = await uploadOptimizedImage(file, 'applications', generateSafeId('photo'), 420);
      setForm((prev) => ({ ...prev, photoUrl: url }));
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'ছবি আপলোড করা যায়নি।');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateApplicationForm(form);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    setSubmitError('');
    try {
      const appId = await submitMembershipApplication(form);
      setSubmittedId(appId);
      setForm(INITIAL_FORM);
      setErrors({});
    } catch {
      setSubmitError('আবেদন জমা দিতে সমস্যা হয়েছে। অনুগ্রহ করে ইন্টারনেট সংযোগ যাচাই করে আবার চেষ্টা করুন।');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="apply" className="scroll-mt-24 sm:scroll-mt-28 py-12 sm:py-16 bg-slate-50 border-t border-slate-200/80">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-semibold text-emerald-800 tracking-wide mb-2">
            সংগঠনে যোগদান
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            অনলাইন সদস্য আবেদন ফর্ম
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
            আদর্শ সমাজ বাস্তবায়ন পরিষদ — কুলকুড়ির সদস্য হতে নিচের তথ্যগুলো সঠিকভাবে পূরণ করে জমা দিন।
            কার্যনির্বাহী পরিষদের যাচাই-বাছাই ও অনুমোদনের পর আপনার নাম সদস্য তালিকায় যুক্ত হবে।
          </p>
        </div>

        {submittedId ? (
          <div className="rounded-2xl bg-white border border-emerald-200 p-8 sm:p-10 text-center shadow-sm">
            <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="font-display text-2xl font-bold text-slate-900 mb-2">
              আপনার সদস্য আবেদন সফলভাবে জমা হয়েছে
            </h3>
            <p className="text-sm sm:text-base text-slate-600 max-w-lg mx-auto leading-relaxed mb-6">
              আপনার আবেদনটি বর্তমানে অ্যাডমিন প্যানেলে যাচাইয়ের জন্য অপেক্ষমাণ (Pending) রয়েছে।
              অনুমোদন সম্পন্ন হলে সাংগঠনিকভাবে যোগাযোগ করা হবে।
            </p>
            <button
              type="button"
              onClick={() => setSubmittedId('')}
              className="px-6 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold transition-colors"
            >
              আরেকটি আবেদন জমা দিন
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6"
          >
            {/* Photo Upload Row */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-slate-200">
              <div className="w-24 h-24 rounded-full overflow-hidden bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center">
                {form.photoUrl ? (
                  <img
                    src={form.photoUrl}
                    alt="আবেদনকারীর ছবি"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-10 h-10 text-slate-400" />
                )}
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="app-photo"
                  className="block text-sm font-semibold text-slate-900"
                >
                  আবেদনকারীর ছবি আপলোড (ঐচ্ছিক)
                </label>
                <p className="text-xs text-slate-500">
                  স্পষ্ট পাসপোর্ট বা মুখমণ্ডল দৃশ্যমান ছবি নির্বাচন করুন। ছবি স্বয়ংক্রিয়ভাবে অপ্টিমাইজ হবে।
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <label
                    htmlFor="app-photo"
                    className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 text-xs font-semibold transition-colors"
                  >
                    {uploadingPhoto ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <ImagePlus className="w-4 h-4" />
                    )}
                    <span>{uploadingPhoto ? 'প্রসেসিং হচ্ছে...' : 'ছবি নির্বাচন করুন'}</span>
                    <input
                      id="app-photo"
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      className="sr-only"
                    />
                  </label>
                  {form.photoUrl && (
                    <button
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, photoUrl: '' }))}
                      className="text-xs text-rose-700 hover:underline"
                    >
                      ছবি সরান
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="app-fullName" className="block text-sm font-semibold text-slate-800 mb-1.5">
                  আবেদনকারীর পূর্ণ নাম <span className="text-rose-600">*</span>
                </label>
                <input
                  id="app-fullName"
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="যেমন: মোঃ আব্দুল্লাহ আল মামুন"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
                {errors.fullName && <p className="text-xs text-rose-600 mt-1">{errors.fullName}</p>}
              </div>

              <div>
                <label htmlFor="app-dob" className="block text-sm font-semibold text-slate-800 mb-1.5">
                  জন্মতারিখ (ঐচ্ছিক)
                </label>
                <input
                  id="app-dob"
                  type="date"
                  value={form.dateOfBirth}
                  onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label htmlFor="app-phone" className="block text-sm font-semibold text-slate-800 mb-1.5">
                  মোবাইল নম্বর <span className="text-rose-600">*</span>
                </label>
                <input
                  id="app-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="01XXXXXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
                {errors.phone && <p className="text-xs text-rose-600 mt-1">{errors.phone}</p>}
              </div>

              <div>
                <label htmlFor="app-bloodGroup" className="block text-sm font-semibold text-slate-800 mb-1.5">
                  রক্তের গ্রুপ (ঐচ্ছিক)
                </label>
                <select
                  id="app-bloodGroup"
                  value={form.bloodGroup}
                  onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
                >
                  <option value="">নির্বাচন করুন</option>
                  {BLOOD_GROUPS.map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="app-education" className="block text-sm font-semibold text-slate-800 mb-1.5">
                  শিক্ষাগত যোগ্যতা (ঐচ্ছিক)
                </label>
                <input
                  id="app-education"
                  type="text"
                  value={form.education}
                  onChange={(e) => setForm({ ...form, education: e.target.value })}
                  placeholder="যেমন: এইচএসসি / স্নাতক / আলিম"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label htmlFor="app-profession" className="block text-sm font-semibold text-slate-800 mb-1.5">
                  পেশা (ঐচ্ছিক)
                </label>
                <input
                  id="app-profession"
                  type="text"
                  value={form.profession}
                  onChange={(e) => setForm({ ...form, profession: e.target.value })}
                  placeholder="যেমন: শিক্ষার্থী / শিক্ষক / ব্যবসায়ী"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
            </div>

            <div>
              <label htmlFor="app-address" className="block text-sm font-semibold text-slate-800 mb-1.5">
                পূর্ণ ঠিকানা <span className="text-rose-600">*</span>
              </label>
              <input
                id="app-address"
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="গ্রাম, ডাকঘর, উপজেলা, জেলা"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
              {errors.address && <p className="text-xs text-rose-600 mt-1">{errors.address}</p>}
            </div>

            <div>
              <label htmlFor="app-statement" className="block text-sm font-semibold text-slate-800 mb-1.5">
                সদস্য হওয়ার আগ্রহ ও সংক্ষিপ্ত পরিচিতি <span className="text-rose-600">*</span>
              </label>
              <textarea
                id="app-statement"
                rows={4}
                value={form.statement}
                onChange={(e) => setForm({ ...form, statement: e.target.value })}
                placeholder="আপনি কেন সংগঠনে যুক্ত হতে চান এবং সমাজকল্যাণে কী ধরনের ভূমিকা রাখতে আগ্রহী..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
              {errors.statement && <p className="text-xs text-rose-600 mt-1">{errors.statement}</p>}
            </div>

            <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/80 p-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.consentAccepted}
                  onChange={(e) => setForm({ ...form, consentAccepted: e.target.checked })}
                  className="mt-1 w-4 h-4 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                />
                <span className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  আমি অঙ্গীকার করছি যে, প্রদত্ত সকল তথ্য সঠিক। আমি “আদর্শ সমাজ বাস্তবায়ন পরিষদ — কুলকুড়ি”-এর
                  গঠনতন্ত্র, শান্তিপূর্ণ ও আইনসম্মত নীতিমালা এবং মানবকল্যাণমূলক আদর্শের প্রতি পূর্ণ আনুগত্য রাখব।
                </span>
              </label>
              {errors.consentAccepted && (
                <p className="text-xs text-rose-600 mt-2">{errors.consentAccepted}</p>
              )}
            </div>

            {submitError && (
              <div role="alert" className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
                {submitError}
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting || uploadingPhoto}
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white font-semibold text-sm sm:text-base transition-colors shadow-sm"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>{submitting ? 'আবেদন জমা হচ্ছে...' : 'আবেদন জমা দিন'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
};
