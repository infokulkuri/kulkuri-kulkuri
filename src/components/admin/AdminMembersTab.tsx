import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  FolderPlus,
  ImagePlus,
  Loader2,
  PenLine,
  Plus,
  Power,
  Save,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { BLOOD_GROUPS } from '../../constants/defaultContent';
import {
  deleteDepartment,
  deleteMember,
  getMemberPrivateDetails,
  publishMemberContactVisibility,
  saveDepartment,
  saveMember,
  savePresidentSignatureName,
  toggleMemberActive,
} from '../../services/firestoreService';
import { Department, MemberPublic, SiteContent } from '../../types/organization';
import { uploadOptimizedImage } from '../../utils/imageOptimizer';
import { generateSafeId, MemberEditorInput, toBengaliDigits } from '../../utils/memberLogic';

interface AdminMembersTabProps {
  members: MemberPublic[];
  departments: Department[];
  siteContent: SiteContent;
  canEditContent: boolean;
}

const EMPTY_MEMBER_INPUT = (departments: Department[]): MemberEditorInput => ({
  fullName: '',
  designation: '',
  departmentId: departments[0]?.id || 'dept_general',
  departmentName: departments[0]?.name || 'সাধারণ সদস্য',
  responsibility: '',
  bio: '',
  bloodGroup: '',
  photoUrl: '',
  joinedDate: new Date().toISOString().slice(0, 10),
  sortOrder: 1,
  isActive: true,
  showPhone: true,
  showAddress: true,
  phone: '',
  address: '',
  dateOfBirth: '',
  education: '',
  profession: '',
  notes: '',
});

export const AdminMembersTab: React.FC<AdminMembersTabProps> = ({
  members,
  departments,
  siteContent,
  canEditContent,
}) => {
  const [subTab, setSubTab] = useState<'members' | 'departments'>('members');
  const [signatureInput, setSignatureInput] = useState(siteContent.presidentSignatureName || '');
  const [savingSignature, setSavingSignature] = useState(false);
  const [signatureSaved, setSignatureSaved] = useState(false);
  const [signatureError, setSignatureError] = useState('');

  useEffect(() => {
    setSignatureInput(siteContent.presidentSignatureName || '');
  }, [siteContent.presidentSignatureName]);

  const [editingMember, setEditingMember] = useState<MemberPublic | null>(null);
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [memberForm, setMemberForm] = useState<MemberEditorInput>(() =>
    EMPTY_MEMBER_INPUT(departments)
  );
  const [loadingPrivate, setLoadingPrivate] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [savingMember, setSavingMember] = useState(false);
  const [memberError, setMemberError] = useState('');
  const [confirmDeleteMember, setConfirmDeleteMember] = useState<MemberPublic | null>(null);

  // Department editor state
  const [deptForm, setDeptForm] = useState<{
    id?: string;
    name: string;
    description: string;
    sortOrder: number;
    isActive: boolean;
  } | null>(null);
  const [savingDept, setSavingDept] = useState(false);
  const [deptError, setDeptError] = useState('');

  const openNewMemberModal = () => {
    setEditingMember(null);
    const nextOrder = members.length > 0 ? Math.max(...members.map((m) => m.sortOrder)) + 1 : 1;
    setMemberForm({ ...EMPTY_MEMBER_INPUT(departments), sortOrder: nextOrder });
    setMemberError('');
    setMemberModalOpen(true);
  };

  const openEditMemberModal = async (member: MemberPublic) => {
    setEditingMember(member);
    setMemberError('');
    setMemberModalOpen(true);
    setLoadingPrivate(true);
    setMemberForm({
      fullName: member.fullName,
      designation: member.designation,
      departmentId: member.departmentId,
      departmentName: member.departmentName,
      responsibility: member.responsibility || '',
      bio: member.bio || '',
      bloodGroup: member.bloodGroup || '',
      photoUrl: member.photoUrl || '',
      joinedDate: member.joinedDate || '',
      sortOrder: member.sortOrder,
      isActive: member.isActive,
      showPhone: member.showPhone,
      showAddress: member.showAddress,
      phone: member.publicPhone || '',
      address: member.publicAddress || '',
      dateOfBirth: '',
      education: '',
      profession: '',
      notes: '',
    });

    try {
      const pii = await getMemberPrivateDetails(member.id);
      if (pii) {
        setMemberForm((prev) => ({
          ...prev,
          phone: pii.phone || prev.phone,
          address: pii.address || prev.address,
          dateOfBirth: pii.dateOfBirth || '',
          education: pii.education || '',
          profession: pii.profession || '',
          notes: pii.notes || '',
        }));
      }
    } catch {
      // keep existing fields if private doc missing
    } finally {
      setLoadingPrivate(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setMemberError('');
    try {
      const url = await uploadOptimizedImage(
        file,
        'members',
        editingMember?.id || generateSafeId('mbr'),
        420
      );
      setMemberForm((prev) => ({ ...prev, photoUrl: url }));
    } catch (err) {
      setMemberError(err instanceof Error ? err.message : 'ছবি আপলোড করা যায়নি।');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberForm.fullName.trim() || !memberForm.designation.trim()) {
      setMemberError('সদস্যের পূর্ণ নাম এবং পদবি অবশ্যই লিখতে হবে।');
      return;
    }
    const chosenDept = departments.find((d) => d.id === memberForm.departmentId);
    const updatedInput: MemberEditorInput = {
      ...memberForm,
      departmentName: chosenDept?.name || memberForm.departmentName || 'সাধারণ সদস্য',
    };

    setSavingMember(true);
    setMemberError('');
    try {
      await saveMember(updatedInput, editingMember);
      setMemberModalOpen(false);
      setEditingMember(null);
    } catch (err) {
      setMemberError(err instanceof Error ? err.message : 'সদস্যের তথ্য সংরক্ষণ করা যায়নি।');
    } finally {
      setSavingMember(false);
    }
  };

  const handleSaveDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deptForm || !deptForm.name.trim()) {
      setDeptError('বিভাগের নাম লিখুন।');
      return;
    }
    setSavingDept(true);
    setDeptError('');
    try {
      await saveDepartment(deptForm);
      setDeptForm(null);
    } catch (err) {
      setDeptError(err instanceof Error ? err.message : 'বিভাগ সংরক্ষণ করা যায়নি।');
    } finally {
      setSavingDept(false);
    }
  };

  const handleSavePresidentSignature = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditContent) return;
    setSavingSignature(true);
    setSignatureSaved(false);
    setSignatureError('');
    try {
      await savePresidentSignatureName(siteContent, signatureInput);
      setSignatureSaved(true);
      setTimeout(() => setSignatureSaved(false), 3000);
    } catch (err) {
      setSignatureError(err instanceof Error ? err.message : 'সভাপতির স্বাক্ষর সংরক্ষণ করা যায়নি।');
    } finally {
      setSavingSignature(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setSubTab('members')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
              subTab === 'members'
                ? 'bg-white text-emerald-950 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            সদস্য তালিকা ({toBengaliDigits(members.length)})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('departments')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
              subTab === 'departments'
                ? 'bg-white text-emerald-950 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            বিভাগ ও পর্ষদ ({toBengaliDigits(departments.length)})
          </button>
        </div>

        {subTab === 'members' ? (
          <button
            type="button"
            onClick={openNewMemberModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>নতুন সদস্য যুক্ত করুন</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() =>
              setDeptForm({
                name: '',
                description: '',
                sortOrder: departments.length + 1,
                isActive: true,
              })
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold transition-colors"
          >
            <FolderPlus className="w-4 h-4" />
            <span>নতুন বিভাগ তৈরি করুন</span>
          </button>
        )}
      </div>

      {subTab === 'members' && canEditContent && (
        <form
          onSubmit={handleSavePresidentSignature}
          className="rounded-2xl bg-white border border-emerald-200/80 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4 shadow-xs"
        >
          <div className="flex-1 min-w-[220px]">
            <label
              htmlFor="president-signature-quick"
              className="flex items-center gap-1.5 text-sm font-bold text-slate-900 mb-1"
            >
              <PenLine className="w-4 h-4 text-emerald-800" />
              <span>স্মার্ট আইডি কার্ডে সভাপতির স্বাক্ষরের নাম</span>
            </label>
            <input
              id="president-signature-quick"
              type="text"
              value={signatureInput}
              onChange={(e) => setSignatureInput(e.target.value)}
              placeholder="যেমন: মোঃ সাব্বির (বর্তমান সভাপতির নাম লিখুন)"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
            {signatureError && <p className="text-xs text-rose-700 mt-1">{signatureError}</p>}
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            {signatureSaved && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl">
                <CheckCircle2 className="w-3.5 h-3.5" />
                সংরক্ষিত
              </span>
            )}
            <button
              type="submit"
              disabled={savingSignature}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white text-xs font-semibold whitespace-nowrap"
            >
              {savingSignature ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
              <span>স্বাক্ষর সংরক্ষণ করুন</span>
            </button>
          </div>
        </form>
      )}

      {subTab === 'members' ? (
        members.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center">
            <p className="text-base font-semibold text-slate-800 mb-2">
              এখনো কোনো সদস্য যুক্ত করা হয়নি
            </p>
            <p className="text-sm text-slate-600 mb-5">
              নতুন সদস্য যুক্ত করুন অথবা অনলাইন আবেদন থেকে অনুমোদন করুন।
            </p>
            <button
              type="button"
              onClick={openNewMemberModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-800 text-white text-sm font-semibold hover:bg-emerald-900"
            >
              <Plus className="w-4 h-4" />
              <span>প্রথম সদস্য যুক্ত করুন</span>
            </button>
          </div>
        ) : (
          <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                  <tr>
                    <th className="py-3.5 px-4 font-semibold">ক্রম</th>
                    <th className="py-3.5 px-4 font-semibold">সদস্য</th>
                    <th className="py-3.5 px-4 font-semibold">পদবি ও বিভাগ</th>
                    <th className="py-3.5 px-4 font-semibold">গোপনীয়তা</th>
                    <th className="py-3.5 px-4 font-semibold">অবস্থা</th>
                    <th className="py-3.5 px-4 font-semibold text-right">ব্যবস্থাপনা</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {members.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4 tabular-nums font-medium text-slate-600">
                        {toBengaliDigits(m.sortOrder)}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full overflow-hidden bg-emerald-50 border border-slate-200 shrink-0 flex items-center justify-center">
                            {m.photoUrl ? (
                              <img
                                src={m.photoUrl}
                                alt={m.fullName}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <User className="w-5 h-5 text-emerald-700/60" />
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">{m.fullName}</p>
                            {m.bloodGroup && (
                              <p className="text-xs text-rose-700">রক্ত: {m.bloodGroup}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-emerald-900">{m.designation}</p>
                        <p className="text-xs text-slate-500">{m.departmentName}</p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 space-y-1">
                        <div className="flex items-center gap-1.5">
                          {m.showPhone ? (
                            <Eye className="w-3.5 h-3.5 text-emerald-700" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                          )}
                          <span>ফোন: {m.showPhone ? (m.publicPhone || 'প্রকাশিত') : 'গোপন'}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {m.showAddress ? (
                            <Eye className="w-3.5 h-3.5 text-emerald-700" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                          )}
                          <span>ঠিকানা: {m.showAddress ? (m.publicAddress || 'প্রকাশিত') : 'গোপন'}</span>
                        </div>
                        {(!m.showPhone || !m.showAddress) && (
                          <button
                            type="button"
                            onClick={() => void publishMemberContactVisibility(m)}
                            className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-semibold"
                          >
                            <Eye className="w-3 h-3" />
                            <span>ফোন ও ঠিকানা প্রকাশ করুন</span>
                          </button>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-md text-xs font-semibold ${
                            m.isActive
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : 'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}
                        >
                          {m.isActive ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditMemberModal(m)}
                            aria-label={`সম্পাদনা করুন: ${m.fullName}`}
                            className="p-2 rounded-lg border border-slate-200 hover:bg-emerald-50 text-slate-700 hover:text-emerald-900"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void toggleMemberActive(m)}
                            aria-label={`${m.isActive ? 'নিষ্ক্রিয়' : 'সক্রিয়'} করুন: ${m.fullName}`}
                            className="p-2 rounded-lg border border-slate-200 hover:bg-amber-50 text-slate-700 hover:text-amber-800"
                          >
                            <Power className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteMember(m)}
                            aria-label={`মুছে ফেলুন: ${m.fullName}`}
                            className="p-2 rounded-lg border border-slate-200 hover:bg-rose-50 text-rose-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : (
        <div className="space-y-4">
          {deptForm && (
            <form
              onSubmit={handleSaveDepartment}
              className="rounded-2xl bg-white border border-emerald-200 p-6 space-y-4 shadow-xs"
            >
              <h3 className="font-display font-bold text-lg text-slate-900">
                {deptForm.id ? 'বিভাগ সম্পাদনা' : 'নতুন বিভাগ তৈরি'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold text-slate-800 mb-1">
                    বিভাগের নাম *
                  </label>
                  <input
                    type="text"
                    value={deptForm.name}
                    onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
                    placeholder="যেমন: উপদেষ্টা পরিষদ"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-800 mb-1">
                    প্রদর্শন ক্রম
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={deptForm.sortOrder}
                    onChange={(e) =>
                      setDeptForm({ ...deptForm, sortOrder: Number(e.target.value) || 1 })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1">
                  সংক্ষিপ্ত বিবরণ (ঐচ্ছিক)
                </label>
                <input
                  type="text"
                  value={deptForm.description}
                  onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={deptForm.isActive}
                  onChange={(e) => setDeptForm({ ...deptForm, isActive: e.target.checked })}
                  className="w-4 h-4 rounded border-slate-300 text-emerald-700"
                />
                <span>পাবলিক ওয়েবসাইটে সক্রিয় রাখুন</span>
              </label>
              {deptError && <p className="text-xs text-rose-600">{deptError}</p>}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeptForm(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={savingDept}
                  className="px-5 py-2 rounded-xl bg-emerald-800 text-white text-sm font-semibold hover:bg-emerald-900 disabled:opacity-60"
                >
                  {savingDept ? 'সংরক্ষণ হচ্ছে...' : 'সংরক্ষণ করুন'}
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {departments.map((d) => (
              <div
                key={d.id}
                className="rounded-2xl bg-white border border-slate-200 p-5 flex items-start justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 tabular-nums">
                      ক্রম {toBengaliDigits(d.sortOrder)}
                    </span>
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded ${
                        d.isActive ? 'bg-emerald-50 text-emerald-800' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {d.isActive ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                    </span>
                  </div>
                  <h4 className="font-display font-bold text-lg text-slate-900 mt-2">{d.name}</h4>
                  {d.description && <p className="text-xs text-slate-600 mt-1">{d.description}</p>}
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setDeptForm({
                        id: d.id,
                        name: d.name,
                        description: d.description || '',
                        sortOrder: d.sortOrder,
                        isActive: d.isActive,
                      })
                    }
                    aria-label={`বিভাগ সম্পাদনা: ${d.name}`}
                    className="p-2 rounded-lg border border-slate-200 hover:bg-emerald-50 text-slate-700"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteDepartment(d.id, d.name)}
                    aria-label={`বিভাগ মুছুন: ${d.name}`}
                    className="p-2 rounded-lg border border-slate-200 hover:bg-rose-50 text-rose-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Member Create / Edit Modal */}
      {memberModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200 shadow-2xl">
            <div className="bg-[#064E3B] text-white px-6 py-4 flex items-center justify-between">
              <h3 className="font-display font-bold text-lg">
                {editingMember ? 'সদস্যের তথ্য সম্পাদনা' : 'নতুন সদস্য যুক্ত করুন'}
              </h3>
              <button
                type="button"
                onClick={() => setMemberModalOpen(false)}
                aria-label="বন্ধ করুন"
                className="p-1.5 rounded-lg bg-emerald-900 hover:bg-emerald-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMember} className="p-6 overflow-y-auto space-y-5 text-sm">
              {loadingPrivate && (
                <div className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-50 px-3 py-2 rounded-lg">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>সদস্যের ব্যক্তিগত তথ্য লোড হচ্ছে...</span>
                </div>
              )}

              {/* Photo */}
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-full overflow-hidden bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center">
                  {memberForm.photoUrl ? (
                    <img
                      src={memberForm.photoUrl}
                      alt="সদস্যের ছবি"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-8 h-8 text-slate-400" />
                  )}
                </div>
                <div className="space-y-1.5">
                  <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-xs font-semibold">
                    {uploadingPhoto ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <ImagePlus className="w-4 h-4" />
                    )}
                    <span>{uploadingPhoto ? 'আপলোড হচ্ছে...' : 'ছবি পরিবর্তন / আপলোড'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="sr-only"
                    />
                  </label>
                  {memberForm.photoUrl && (
                    <button
                      type="button"
                      onClick={() => setMemberForm({ ...memberForm, photoUrl: '' })}
                      className="block text-xs text-rose-700 hover:underline"
                    >
                      ছবি মুছে ফেলুন
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">পূর্ণ নাম *</label>
                  <input
                    type="text"
                    value={memberForm.fullName}
                    onChange={(e) => setMemberForm({ ...memberForm, fullName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">পদবি *</label>
                  <input
                    type="text"
                    value={memberForm.designation}
                    onChange={(e) => setMemberForm({ ...memberForm, designation: e.target.value })}
                    placeholder="যেমন: সভাপতি / সাধারণ সম্পাদক / সদস্য"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">বিভাগ *</label>
                  <select
                    value={memberForm.departmentId}
                    onChange={(e) => {
                      const dept = departments.find((d) => d.id === e.target.value);
                      setMemberForm({
                        ...memberForm,
                        departmentId: e.target.value,
                        departmentName: dept?.name || '',
                      });
                    }}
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
                  <label className="block font-semibold text-slate-800 mb-1">প্রদর্শন ক্রম</label>
                  <input
                    type="number"
                    min={1}
                    value={memberForm.sortOrder}
                    onChange={(e) =>
                      setMemberForm({ ...memberForm, sortOrder: Number(e.target.value) || 1 })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">রক্তের গ্রুপ</label>
                  <select
                    value={memberForm.bloodGroup}
                    onChange={(e) => setMemberForm({ ...memberForm, bloodGroup: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  >
                    <option value="">নির্ধারিত নয়</option>
                    {BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">যোগদানের তারিখ</label>
                  <input
                    type="date"
                    value={memberForm.joinedDate}
                    onChange={(e) => setMemberForm({ ...memberForm, joinedDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-800 mb-1">সাংগঠনিক দায়িত্ব</label>
                <input
                  type="text"
                  value={memberForm.responsibility}
                  onChange={(e) => setMemberForm({ ...memberForm, responsibility: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-800 mb-1">সংক্ষিপ্ত পরিচিতি</label>
                <textarea
                  rows={3}
                  value={memberForm.bio}
                  onChange={(e) => setMemberForm({ ...memberForm, bio: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>

              {/* Private PII & Public Privacy Toggles */}
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-4">
                <h4 className="font-semibold text-slate-900">
                  ব্যক্তিগত ও যোগাযোগের তথ্য (গোপনীয়তা নিয়ন্ত্রণসহ)
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      মোবাইল নম্বর
                    </label>
                    <input
                      type="tel"
                      value={memberForm.phone}
                      onChange={(e) => setMemberForm({ ...memberForm, phone: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300"
                    />
                    <label className="mt-2 inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={memberForm.showPhone}
                        onChange={(e) =>
                          setMemberForm({ ...memberForm, showPhone: e.target.checked })
                        }
                        className="w-4 h-4 rounded text-emerald-700"
                      />
                      <span>ওয়েবসাইটে মোবাইল নম্বর প্রকাশের অনুমতি</span>
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      ঠিকানা
                    </label>
                    <input
                      type="text"
                      value={memberForm.address}
                      onChange={(e) => setMemberForm({ ...memberForm, address: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300"
                    />
                    <label className="mt-2 inline-flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={memberForm.showAddress}
                        onChange={(e) =>
                          setMemberForm({ ...memberForm, showAddress: e.target.checked })
                        }
                        className="w-4 h-4 rounded text-emerald-700"
                      />
                      <span>ওয়েবসাইটে ঠিকানা প্রকাশের অনুমতি</span>
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      শিক্ষাগত যোগ্যতা (অ্যাডমিন রেকর্ড)
                    </label>
                    <input
                      type="text"
                      value={memberForm.education}
                      onChange={(e) => setMemberForm({ ...memberForm, education: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      পেশা (অ্যাডমিন রেকর্ড)
                    </label>
                    <input
                      type="text"
                      value={memberForm.profession}
                      onChange={(e) => setMemberForm({ ...memberForm, profession: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300"
                    />
                  </div>
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={memberForm.isActive}
                  onChange={(e) => setMemberForm({ ...memberForm, isActive: e.target.checked })}
                  className="w-4 h-4 rounded text-emerald-700"
                />
                <span>সক্রিয় সদস্য হিসেবে ওয়েবসাইটে প্রদর্শন করুন</span>
              </label>

              {memberError && (
                <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                  {memberError}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setMemberModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-medium"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  disabled={savingMember || uploadingPhoto}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white font-semibold"
                >
                  {savingMember && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{savingMember ? 'সংরক্ষণ হচ্ছে...' : 'সংরক্ষণ করুন'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteMember && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 border border-slate-200 shadow-xl">
            <h4 className="font-display font-bold text-lg text-slate-900">
              সদস্য মুছে ফেলার নিশ্চিতকরণ
            </h4>
            <p className="text-sm text-slate-600">
              আপনি কি নিশ্চিতভাবে <strong>{confirmDeleteMember.fullName}</strong>-এর তথ্য স্থায়ীভাবে
              মুছে ফেলতে চান? চাইলে প্রোফাইলটি নিষ্ক্রিয়ও করে রাখতে পারেন।
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteMember(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={async () => {
                  const target = confirmDeleteMember;
                  try {
                    await deleteMember(target);
                    setConfirmDeleteMember(null);
                  } catch {
                    setConfirmDeleteMember(null);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-sm font-semibold"
              >
                স্থায়ীভাবে মুছুন
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
