import React, { useState } from 'react';
import { CheckCircle2, Loader2, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { submitContactMessage } from '../services/firestoreService';
import { SiteContent } from '../types/organization';
import {
  ContactFormInput,
  normalizePhoneForTel,
  normalizeWhatsappLink,
  validateContactForm,
} from '../utils/memberLogic';

interface ContactSectionProps {
  siteContent: SiteContent;
}

const INITIAL_CONTACT: ContactFormInput = {
  name: '',
  phone: '',
  subject: '',
  message: '',
};

export const ContactSection: React.FC<ContactSectionProps> = ({ siteContent }) => {
  const [form, setForm] = useState<ContactFormInput>(INITIAL_CONTACT);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateContactForm(form);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    setSubmitError('');
    try {
      await submitContactMessage(form);
      setSent(true);
      setForm(INITIAL_CONTACT);
      setErrors({});
    } catch {
      setSubmitError('বার্তা পাঠানো যায়নি। অনুগ্রহ করে পরে আবার চেষ্টা করুন।');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="scroll-mt-24 sm:scroll-mt-28 py-12 sm:py-16 bg-white border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold text-emerald-800 tracking-wide mb-2">
            সরাসরি যোগাযোগ
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            যোগাযোগ ও মতামত
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Official Contact Information */}
          <div className="lg:col-span-5 rounded-2xl bg-emerald-950 text-white p-7 sm:p-8 space-y-6 shadow-sm">
            <div>
              <h3 className="font-display text-xl font-bold text-white mb-2">
                {siteContent.orgName} — {siteContent.orgLocationTag}
              </h3>
              <p className="text-sm text-emerald-100/90 leading-relaxed">
                {siteContent.contactStatement}
              </p>
            </div>

            <div className="space-y-4 pt-2 border-t border-emerald-800/80 text-sm">
              {siteContent.contactAddress && (
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-emerald-900 text-amber-300 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs text-emerald-300/90 font-medium">অফিসের ঠিকানা</p>
                    <p className="text-white mt-0.5 leading-relaxed">{siteContent.contactAddress}</p>
                  </div>
                </div>
              )}

              {siteContent.contactPhone && (
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-emerald-900 text-amber-300 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs text-emerald-300/90 font-medium">যোগাযোগের মোবাইল নম্বর</p>
                    <a
                      href={`tel:${normalizePhoneForTel(siteContent.contactPhone)}`}
                      className="text-white hover:text-amber-300 transition-colors mt-0.5 block font-semibold tabular-nums"
                    >
                      {siteContent.contactPhone}
                    </a>
                  </div>
                </div>
              )}

              {siteContent.contactEmail && (
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-emerald-900 text-amber-300 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs text-emerald-300/90 font-medium">অফিসিয়াল ইমেইল</p>
                    <a
                      href={`mailto:${siteContent.contactEmail}`}
                      className="text-white hover:text-amber-300 transition-colors mt-0.5 block break-all"
                    >
                      {siteContent.contactEmail}
                    </a>
                  </div>
                </div>
              )}

              {siteContent.contactWhatsapp && (
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-lg bg-emerald-900 text-amber-300 flex items-center justify-center shrink-0">
                    <MessageCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs text-emerald-300/90 font-medium">WhatsApp যোগাযোগ</p>
                    <a
                      href={normalizeWhatsappLink(siteContent.contactWhatsapp)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-200 font-semibold mt-0.5 tabular-nums"
                    >
                      <span>{siteContent.contactWhatsapp} (বার্তা পাঠান)</span>
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-7 rounded-2xl bg-slate-50 border border-slate-200 p-6 sm:p-8">
            {sent ? (
              <div className="py-10 text-center space-y-3">
                <div className="w-12 h-12 mx-auto rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h3 className="font-display text-xl font-bold text-slate-900">
                  আপনার বার্তাটি পাঠানো হয়েছে
                </h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  আমাদের সাথে যোগাযোগ করার জন্য ধন্যবাদ। দায়িত্বশীল প্রতিনিধি শীঘ্রই আপনার সাথে যোগাযোগ করবেন।
                </p>
                <button
                  type="button"
                  onClick={() => setSent(false)}
                  className="mt-2 px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold transition-colors"
                >
                  নতুন বার্তা পাঠান
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-sm font-semibold text-slate-800 mb-1.5">
                      আপনার নাম <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="আপনার পূর্ণ নাম"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                    {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name}</p>}
                  </div>

                  <div>
                    <label htmlFor="contact-phone" className="block text-sm font-semibold text-slate-800 mb-1.5">
                      মোবাইল নম্বর <span className="text-rose-600">*</span>
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="01XXXXXXXXX"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    />
                    {errors.phone && <p className="text-xs text-rose-600 mt-1">{errors.phone}</p>}
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject" className="block text-sm font-semibold text-slate-800 mb-1.5">
                    বিষয় <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder="বার্তার বিষয় লিখুন"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                  {errors.subject && <p className="text-xs text-rose-600 mt-1">{errors.subject}</p>}
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-sm font-semibold text-slate-800 mb-1.5">
                    বার্তার বিবরণ <span className="text-rose-600">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    rows={4}
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="আপনার বার্তা বা পরামর্শ বিস্তারিত লিখুন..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                  {errors.message && <p className="text-xs text-rose-600 mt-1">{errors.message}</p>}
                </div>

                {submitError && (
                  <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
                    {submitError}
                  </div>
                )}

                <div className="flex justify-end pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
                  >
                    {submitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                    <span>{submitting ? 'পাঠানো হচ্ছে...' : 'বার্তা পাঠান'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
