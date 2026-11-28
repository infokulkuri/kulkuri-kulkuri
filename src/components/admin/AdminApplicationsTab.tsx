import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Loader2,
  MapPin,
  MessageCircle,
  Phone,
  Trash2,
  User,
  X,
  XCircle,
} from 'lucide-react';
import {
  approveApplicationAndCreateMember,
  deleteApplication,
  rejectApplication,
  updateApplicationDetails,
} from '../../services/firestoreService';
import { ApplicationStatus, Department, MemberApplication } from '../../types/organization';
import {
  normalizePhoneForTel,
  normalizeWhatsappLink,
  toBengaliDigits,
} from '../../utils/memberLogic';

interface AdminApplicationsTabProps {
  applications: MemberApplication[];
  departments: Department[];
}

export const AdminApplicationsTab: React.FC<AdminApplicationsTabProps> = ({
  applications,
  departments,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | ApplicationStatus>('pending');
  const [approvingApp, setApprovingApp] = useState<MemberApplication | null>(null);
  const [editingApp, setEditingApp] = useState<MemberApplication | null>(null);
  const [departmentId, setDepartmentId] = useState<string>(
    departments[departments.length - 1]?.id || departments[0]?.id || 'dept_general'
  );
  const [designation, setDesignation] = useState('সাধারণ সদস্য');
  const [sortOrder, setSortOrder] = useState(10);
  const [showPhone, setShowPhone] = useState(true);
  const [showAddress, setShowAddress] = useState(true);
  const [adminNote, setAdminNote] = useState('');
  const [processing, setProcessing] = useState(false);

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return applications;
    return applications.filter((a) => a.status === statusFilter);
  }, [applications, statusFilter]);

  const counts = useMemo(
    () => ({
      pending: applications.filter((a) => a.status === 'pending').length,
      approved: applications.filter((a) => a.status === 'approved').length,
      rejected: applications.filter((a) => a.status === 'rejected').length,
    }),
    [applications]
  );

  const handleApprove = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!approvingApp) return;
    const dept =
      departments.find((d) => d.id === departmentId) ||
      departments[0] || {
        id: 'dept_general',
        name: 'সাধারণ সদস্য',
        description: '',
        sortOrder: 4,
        isActive: true,
      };
    setProcessing(true);
    try {
      await approveApplicationAndCreateMember(
        approvingApp,
        dept,
        designation.trim() || 'সদস্য',
        sortOrder,
        showPhone,
        showAddress,
        adminNote
      );
      setApprovingApp(null);
      setAdminNote('');
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async (app: MemberApplication) => {
    setProcessing(true);
    try {
      await rejectApplication(app, 'কার্যনির্বাহী যাচাইয়ে বাতিল করা হয়েছে।');
    } finally {
      setProcessing(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingApp) return;
    setProcessing(true);
    try {
      await updateApplicationDetails(editingApp.id, editingApp);
      setEditingApp(null);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Status Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { key: 'pending', label: `অপেক্ষমাণ (${toBengaliDigits(counts.pending)})` },
          { key: 'approved', label: `অনুমোদিত (${toBengaliDigits(counts.approved)})` },
          { key: 'rejected', label: `বাতিল (${toBengaliDigits(counts.rejected)})` },
          { key: 'all', label: `সকল আবেদন (${toBengaliDigits(applications.length)})` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setStatusFilter(tab.key as 'all' | ApplicationStatus)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
              statusFilter === tab.key
                ? 'bg-emerald-800 text-white'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center text-sm text-slate-600">
          এই বিভাগে কোনো আবেদন নেই।
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((app) => (
            <div
              key={app.id}
              className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-full overflow-hidden bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center">
                    {app.photoUrl ? (
                      <img
                        src={app.photoUrl}
                        alt={app.fullName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="w-7 h-7 text-slate-400" />
                    )}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display font-bold text-lg text-slate-900">
                        {app.fullName}
                      </h3>
                      <span
                        className={`px-2.5 py-0.5 rounded-md text-xs font-semibold ${
                          app.status === 'pending'
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : app.status === 'approved'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-rose-50 text-rose-800 border border-rose-200'
                        }`}
                      >
                        {app.status === 'pending'
                          ? 'অপেক্ষমাণ'
                          : app.status === 'approved'
                            ? 'অনুমোদিত'
                            : 'বাতিল'}
                      </span>
                    </div>
                    {app.bloodGroup && (
                      <p className="text-xs text-slate-600 mt-1">রক্তের গ্রুপ: {app.bloodGroup}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-700">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Phone className="w-3.5 h-3.5 text-emerald-700" />
                        {app.phone}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-emerald-700" />
                        {app.address}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Contact & Edit Actions */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <a
                    href={`tel:${normalizePhoneForTel(app.phone)}`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 hover:bg-emerald-50 text-xs font-semibold text-slate-800"
                  >
                    <Phone className="w-3.5 h-3.5 text-emerald-700" />
                    <span>কল</span>
                  </a>
                  <a
                    href={normalizeWhatsappLink(app.phone)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 hover:bg-emerald-50 text-xs font-semibold text-slate-800"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-emerald-700" />
                    <span>WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setEditingApp({ ...app })}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>সম্পাদনা</span>
                  </button>
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 text-sm text-slate-700 space-y-2">
                <div className="flex flex-wrap gap-4 text-xs text-slate-600">
                  {app.education && <span>শিক্ষাগত যোগ্যতা: {app.education}</span>}
                  {app.profession && <span>পেশা: {app.profession}</span>}
                  {app.dateOfBirth && (
                    <span className="tabular-nums">জন্মতারিখ: {toBengaliDigits(app.dateOfBirth)}</span>
                  )}
                </div>
                <p className="leading-relaxed">
                  <strong className="text-slate-900">আগ্রহ ও পরিচিতি: </strong>
                  {app.statement}
                </p>
                {app.adminNote && (
                  <p className="text-xs text-emerald-900 pt-1">
                    <strong>অ্যাডমিন নোট:</strong> {app.adminNote}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                {app.status === 'pending' && (
                  <>
                    <button
                      type="button"
                      disabled={processing}
                      onClick={() => {
                        setApprovingApp(app);
                        setDepartmentId(
                          departments[departments.length - 1]?.id ||
                            departments[0]?.id ||
                            'dept_general'
                        );
                        setDesignation('সাধারণ সদস্য');
                        setShowPhone(true);
                        setShowAddress(true);
                        setAdminNote('');
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>অনুমোদন করুন ও সদস্য যুক্ত করুন</span>
                    </button>
                    <button
                      type="button"
                      disabled={processing}
                      onClick={() => void handleReject(app)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-800 text-xs font-semibold"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>বাতিল করুন</span>
                    </button>
                  </>
                )}
                <button
                  type="button"
                  disabled={processing}
                  onClick={() => void deleteApplication(app)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 hover:bg-rose-50 text-rose-700 text-xs font-medium"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>মুছুন</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Approve Application Modal */}
      {approvingApp && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleApprove}
            className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 border border-slate-200 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-slate-900">
                আবেদন অনুমোদন: {approvingApp.fullName}
              </h3>
              <button
                type="button"
                onClick={() => setApprovingApp(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <label className="block font-semibold text-slate-800 mb-1">বিভাগ নির্বাচন</label>
                <select
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-800 mb-1">পদবি</label>
                <input
                  type="text"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1">
                তালিকায় প্রদর্শন ক্রম
              </label>
              <input
                type="number"
                min={1}
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value) || 1)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-2 text-xs text-slate-700">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showPhone}
                  onChange={(e) => setShowPhone(e.target.checked)}
                  className="w-4 h-4 rounded text-emerald-700"
                />
                <span>পাবলিক প্রোফাইলে মোবাইল নম্বর প্রদর্শন করুন</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showAddress}
                  onChange={(e) => setShowAddress(e.target.checked)}
                  className="w-4 h-4 rounded text-emerald-700"
                />
                <span>পাবলিক প্রোফাইলে ঠিকানা প্রদর্শন করুন</span>
              </label>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-800 mb-1">
                অ্যাডমিন নোট (ঐচ্ছিক)
              </label>
              <input
                type="text"
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
                placeholder="অনুমোদন সংক্রান্ত কোনো মন্তব্য"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setApprovingApp(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={processing}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold disabled:opacity-60"
              >
                {processing && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>নিশ্চিত করুন</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Application Modal */}
      {editingApp && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleSaveEdit}
            className="bg-white rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 border border-slate-200 shadow-2xl text-sm"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-slate-900">আবেদন তথ্য সম্পাদনা</h3>
              <button
                type="button"
                onClick={() => setEditingApp(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold mb-1">পূর্ণ নাম</label>
                <input
                  type="text"
                  value={editingApp.fullName}
                  onChange={(e) => setEditingApp({ ...editingApp, fullName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">রক্তের গ্রুপ</label>
                <input
                  type="text"
                  value={editingApp.bloodGroup}
                  onChange={(e) => setEditingApp({ ...editingApp, bloodGroup: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">মোবাইল</label>
                <input
                  type="tel"
                  value={editingApp.phone}
                  onChange={(e) => setEditingApp({ ...editingApp, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">ঠিকানা</label>
                <input
                  type="text"
                  value={editingApp.address}
                  onChange={(e) => setEditingApp({ ...editingApp, address: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold mb-1">পরিচিতি ও আগ্রহ</label>
              <textarea
                rows={3}
                value={editingApp.statement}
                onChange={(e) => setEditingApp({ ...editingApp, statement: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingApp(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 font-medium"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={processing}
                className="px-5 py-2 rounded-xl bg-emerald-800 text-white font-semibold hover:bg-emerald-900"
              >
                সংরক্ষণ করুন
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
