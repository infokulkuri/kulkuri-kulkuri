import {
  Department,
  MemberApplication,
  MemberPrivatePii,
  MemberPublic,
} from '../types/organization';

const BENGALI_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBengaliDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => BENGALI_DIGITS[Number(d)] ?? d);
}

export function generateSafeId(prefix: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20) || 'doc';
  const rand = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36);
  return `${cleanPrefix}_${ts}_${rand}`;
}

export function isValidSafeId(id: string): boolean {
  return typeof id === 'string' && id.length >= 1 && id.length <= 128 && /^[a-zA-Z0-9_-]+$/.test(id);
}

export function isSafeHttpUrl(url: string | undefined | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function normalizePhoneForTel(phone: string): string {
  return phone.replace(/[^\d+]/g, '');
}

export function normalizeWhatsappLink(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('01') && digits.length === 11) {
    return `https://wa.me/88${digits}`;
  }
  return `https://wa.me/${digits}`;
}

export function formatMemberCardNumber(memberId: string, joinedDate?: string): string {
  const yearMatch = (joinedDate || '').match(/(\d{4})/);
  const yearPart = yearMatch ? yearMatch[1].slice(-2) : '26';
  const cleanId = (memberId || '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  const suffix = cleanId.length >= 6 ? cleanId.slice(-6) : cleanId.padStart(6, '0');
  return `ASBP-${yearPart}-${suffix}`;
}

export function buildMemberCardShareUrl(origin: string, memberId: string): string {
  const cleanOrigin = (origin || '').replace(/\/+$/, '');
  return `${cleanOrigin}/?member=${encodeURIComponent(memberId)}`;
}

export function extractMemberIdFromSearch(search: string): string | null {
  if (!search) return null;
  try {
    const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
    const candidate = params.get('member')?.trim() || '';
    return isValidSafeId(candidate) ? candidate : null;
  } catch {
    return null;
  }
}

export type MemberSortOption = 'sortOrder' | 'nameAsc' | 'joinedDesc';

export interface MemberFilterOptions {
  searchQuery: string;
  departmentId: string;
  designation: string;
  bloodGroup: string;
  sortBy: MemberSortOption;
}

export function filterAndSortMembers(
  members: MemberPublic[],
  options: MemberFilterOptions
): MemberPublic[] {
  const query = options.searchQuery.trim().toLowerCase();

  const filtered = members.filter((member) => {
    if (!member.isActive) return false;
    if (options.departmentId && options.departmentId !== 'all' && member.departmentId !== options.departmentId) {
      return false;
    }
    if (options.designation && options.designation !== 'all' && member.designation !== options.designation) {
      return false;
    }
    if (options.bloodGroup && options.bloodGroup !== 'all' && member.bloodGroup !== options.bloodGroup) {
      return false;
    }
    if (query) {
      const haystack = [
        member.fullName,
        member.designation,
        member.departmentName,
        member.responsibility,
        member.bloodGroup,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (options.sortBy === 'nameAsc') {
      return a.fullName.localeCompare(b.fullName, 'bn');
    }
    if (options.sortBy === 'joinedDesc') {
      const da = a.joinedDate || '';
      const db = b.joinedDate || '';
      if (da !== db) return db.localeCompare(da);
      return a.sortOrder - b.sortOrder;
    }
    if (a.sortOrder !== b.sortOrder) {
      return a.sortOrder - b.sortOrder;
    }
    return a.fullName.localeCompare(b.fullName, 'bn');
  });
}

export function extractUniqueDesignations(members: MemberPublic[]): string[] {
  const set = new Set<string>();
  for (const m of members) {
    if (m.isActive && m.designation.trim()) {
      set.add(m.designation.trim());
    }
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b, 'bn'));
}

export function extractAvailableBloodGroups(members: MemberPublic[]): string[] {
  const set = new Set<string>();
  for (const m of members) {
    if (m.isActive && m.bloodGroup && m.bloodGroup.trim()) {
      set.add(m.bloodGroup.trim());
    }
  }
  return Array.from(set).sort();
}

export function groupMembersByDepartment(
  members: MemberPublic[],
  departments: Department[]
): Array<{ department: Department; members: MemberPublic[] }> {
  const sortedDepts = [...departments].sort((a, b) => a.sortOrder - b.sortOrder);
  const groups: Array<{ department: Department; members: MemberPublic[] }> = [];
  const usedIds = new Set<string>();

  for (const dept of sortedDepts) {
    const deptMembers = members.filter((m) => m.departmentId === dept.id);
    if (deptMembers.length > 0) {
      groups.push({ department: dept, members: deptMembers });
      deptMembers.forEach((m) => usedIds.add(m.id));
    }
  }

  const remaining = members.filter((m) => !usedIds.has(m.id));
  if (remaining.length > 0) {
    groups.push({
      department: {
        id: 'other',
        name: 'অন্যান্য বিভাগ',
        description: '',
        sortOrder: 999,
        isActive: true,
      },
      members: remaining,
    });
  }

  return groups;
}

export interface MemberEditorInput {
  fullName: string;
  designation: string;
  departmentId: string;
  departmentName: string;
  responsibility: string;
  bio: string;
  bloodGroup: string;
  photoUrl: string;
  joinedDate: string;
  sortOrder: number;
  isActive: boolean;
  showPhone: boolean;
  showAddress: boolean;
  phone: string;
  address: string;
  dateOfBirth: string;
  education: string;
  profession: string;
  notes: string;
}

export function clampString(val: string | undefined | null, maxLen: number): string {
  return (val ?? '').trim().slice(0, maxLen);
}

export function buildMemberPrivacyPayloads(input: MemberEditorInput): {
  publicFields: Omit<MemberPublic, 'id' | 'createdAt' | 'updatedAt'>;
  privateFields: Omit<MemberPrivatePii, 'updatedAt'>;
} {
  const cleanPhone = clampString(input.phone, 60);
  const cleanAddress = clampString(input.address, 300);

  return {
    publicFields: {
      fullName: clampString(input.fullName, 150),
      designation: clampString(input.designation, 150),
      departmentId: clampString(input.departmentId, 128),
      departmentName: clampString(input.departmentName, 150),
      responsibility: clampString(input.responsibility, 500),
      bio: clampString(input.bio, 1500),
      bloodGroup: clampString(input.bloodGroup, 20),
      photoUrl: (input.photoUrl ?? '').trim().slice(0, 150000),
      joinedDate: clampString(input.joinedDate, 40),
      sortOrder: Number.isFinite(input.sortOrder) ? Number(input.sortOrder) : 100,
      isActive: Boolean(input.isActive),
      showPhone: Boolean(input.showPhone),
      showAddress: Boolean(input.showAddress),
      publicPhone: input.showPhone ? cleanPhone : '',
      publicAddress: input.showAddress ? cleanAddress : '',
    },
    privateFields: {
      phone: cleanPhone,
      address: clampString(input.address, 400),
      dateOfBirth: clampString(input.dateOfBirth, 40),
      education: clampString(input.education, 200),
      profession: clampString(input.profession, 200),
      notes: clampString(input.notes, 1000),
    },
  };
}

export interface ApplicationFormInput {
  fullName: string;
  dateOfBirth: string;
  phone: string;
  address: string;
  education: string;
  profession: string;
  bloodGroup: string;
  photoUrl: string;
  statement: string;
  consentAccepted: boolean;
}

export function validateApplicationForm(input: ApplicationFormInput): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.fullName.trim()) {
    errors.fullName = 'আবেদনকারীর পূর্ণ নাম লিখুন।';
  } else if (input.fullName.trim().length > 150) {
    errors.fullName = 'নাম সর্বোচ্চ ১৫০ অক্ষরের মধ্যে হতে হবে।';
  }

  const digits = input.phone.replace(/[^\d+]/g, '');
  if (!digits || digits.length < 6 || digits.length > 20) {
    errors.phone = 'সঠিক মোবাইল নম্বর প্রদান করুন।';
  }

  if (!input.address.trim() || input.address.trim().length < 2) {
    errors.address = 'পূর্ণ ঠিকানা লিখুন।';
  }

  if (!input.statement.trim()) {
    errors.statement = 'সদস্য হওয়ার আগ্রহ ও সংক্ষিপ্ত পরিচিতি লিখুন।';
  } else if (input.statement.trim().length > 2000) {
    errors.statement = 'পরিচিতি সর্বোচ্চ ২০০০ অক্ষরের মধ্যে হতে হবে।';
  }

  if (!input.consentAccepted) {
    errors.consentAccepted = 'সংগঠনের আদর্শ ও নীতিমালায় সম্মতি প্রদান আবশ্যক।';
  }

  return errors;
}

export interface ContactFormInput {
  name: string;
  phone: string;
  subject: string;
  message: string;
}

export function validateContactForm(input: ContactFormInput): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.name.trim()) {
    errors.name = 'আপনার নাম লিখুন।';
  }
  const digits = input.phone.replace(/[^\d+]/g, '');
  if (!digits || digits.length < 6) {
    errors.phone = 'সঠিক মোবাইল নম্বর লিখুন।';
  }
  if (!input.subject.trim()) {
    errors.subject = 'বার্তার বিষয় লিখুন।';
  }
  if (!input.message.trim()) {
    errors.message = 'বার্তার বিবরণ লিখুন।';
  }
  return errors;
}

export function applicationToMemberInput(
  app: MemberApplication,
  department: Department,
  designation: string,
  sortOrder: number
): MemberEditorInput {
  return {
    fullName: app.fullName,
    designation: designation || 'সদস্য',
    departmentId: department.id,
    departmentName: department.name,
    responsibility: '',
    bio: app.statement,
    bloodGroup: app.bloodGroup || '',
    photoUrl: app.photoUrl || '',
    joinedDate: new Date().toISOString().slice(0, 10),
    sortOrder,
    isActive: true,
    showPhone: true,
    showAddress: true,
    phone: app.phone,
    address: app.address,
    dateOfBirth: app.dateOfBirth || '',
    education: app.education || '',
    profession: app.profession || '',
    notes: app.adminNote || '',
  };
}

export function formatFirebaseAuthError(error: unknown, hostname = ''): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';
  const message = error instanceof Error ? error.message : String(error ?? '');
  const combined = `${code} ${message}`.toLowerCase();

  if (combined.includes('auth/unauthorized-domain')) {
    const domainLabel = hostname ? ` (${hostname})` : '';
    return `এই ডোমেইনটি${domainLabel} Firebase Authentication-এর Authorized Domains-এ যুক্ত নেই। অনুগ্রহ করে ইমেইল ও পাসওয়ার্ড দিয়ে লগইন করুন অথবা Firebase Console-এ ডোমেইনটি যুক্ত করুন।`;
  }
  if (combined.includes('auth/operation-not-allowed')) {
    return 'Firebase Console-এ Email/Password লগইন পদ্ধতি এখনো চালু (Enable) করা হয়নি। Authentication > Sign-in method থেকে Email/Password চালু করুন।';
  }
  if (
    combined.includes('auth/invalid-credential') ||
    combined.includes('auth/wrong-password') ||
    combined.includes('auth/user-not-found')
  ) {
    return 'ইমেইল বা পাসওয়ার্ড সঠিক নয়, অথবা এই ইমেইলে এখনো পাসওয়ার্ড সেট করা হয়নি। প্রথমবার হলে নিচ থেকে "নতুন পাসওয়ার্ড সেট / অ্যাকাউন্ট তৈরি" ব্যবহার করুন।';
  }
  if (combined.includes('auth/email-already-in-use')) {
    return 'এই ইমেইলটি আগে থেকেই নিবন্ধিত রয়েছে। "পাসওয়ার্ড সেট / ভুলে গেছেন?" বাটনে ক্লিক করে ইমেইলের মাধ্যমে পাসওয়ার্ড সেট করুন অথবা লগইন করুন।';
  }
  if (combined.includes('auth/weak-password')) {
    return 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।';
  }
  if (combined.includes('auth/invalid-email')) {
    return 'অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা লিখুন।';
  }
  if (combined.includes('auth/too-many-requests')) {
    return 'অতিরিক্ত বার চেষ্টার কারণে সাময়িকভাবে ব্লক করা হয়েছে। কিছুক্ষণ অপেক্ষা করে আবার চেষ্টা করুন।';
  }
  if (
    combined.includes('auth/popup-closed-by-user') ||
    combined.includes('auth/popup-blocked') ||
    combined.includes('auth/cancelled-popup-request') ||
    combined.includes('popup')
  ) {
    return 'Google সাইন-ইন পপআপটি ব্লক হয়েছে বা বন্ধ করা হয়েছে। অনুগ্রহ করে ইমেইল ও পাসওয়ার্ড ব্যবহার করুন অথবা পপআপ অনুমতি দিয়ে আবার চেষ্টা করুন।';
  }
  return 'লগইন সম্পন্ন করা যায়নি। অনুগ্রহ করে তথ্য যাচাই করে আবার চেষ্টা করুন।';
}
