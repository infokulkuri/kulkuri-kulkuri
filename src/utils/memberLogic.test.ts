import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applicationToMemberInput,
  buildMemberCardShareUrl,
  buildMemberPrivacyPayloads,
  extractAvailableBloodGroups,
  extractMemberIdFromSearch,
  extractUniqueDesignations,
  filterAndSortMembers,
  formatFirebaseAuthError,
  formatMemberCardNumber,
  isSafeHttpUrl,
  isValidSafeId,
  toBengaliDigits,
  validateApplicationForm,
  validateContactForm,
} from './memberLogic';
import { Department, MemberApplication, MemberPublic } from '../types/organization';

test('toBengaliDigits converts numeric strings accurately', () => {
  assert.equal(toBengaliDigits(0), '০');
  assert.equal(toBengaliDigits(2026), '২০২৬');
  assert.equal(toBengaliDigits('14 members'), '১৪ members');
});

test('isSafeHttpUrl rejects javascript and invalid schemes', () => {
  assert.equal(isSafeHttpUrl('https://example.com/donate'), true);
  assert.equal(isSafeHttpUrl('http://localhost:3000'), true);
  assert.equal(isSafeHttpUrl('javascript:alert(1)'), false);
  assert.equal(isSafeHttpUrl(''), false);
});

test('isValidSafeId enforces alphanumeric/dash/underscore IDs', () => {
  assert.equal(isValidSafeId('dept_advisory-1'), true);
  assert.equal(isValidSafeId('bad/path'), false);
  assert.equal(isValidSafeId('a'.repeat(129)), false);
});

test('buildMemberPrivacyPayloads enforces strict PII hiding when showPhone/showAddress are false', () => {
  const { publicFields, privateFields } = buildMemberPrivacyPayloads({
    fullName: 'মোঃ করিম',
    designation: 'সভাপতি',
    departmentId: 'dept_executive',
    departmentName: 'কার্যনির্বাহী পরিষদ',
    responsibility: 'পরিচালনা',
    bio: 'সংক্ষিপ্ত পরিচয়',
    bloodGroup: 'O+',
    photoUrl: '',
    joinedDate: '2026-01-01',
    sortOrder: 1,
    isActive: true,
    showPhone: false,
    showAddress: false,
    phone: '01700000000',
    address: 'কুলকুড়ি, ডামুড্যা',
    dateOfBirth: '',
    education: '',
    profession: '',
    notes: '',
  });

  assert.equal(publicFields.publicPhone, '');
  assert.equal(publicFields.publicAddress, '');
  assert.equal(privateFields.phone, '01700000000');
  assert.equal(privateFields.address, 'কুলকুড়ি, ডামুড্যা');

  const revealed = buildMemberPrivacyPayloads({
    fullName: 'মোঃ করিম',
    designation: 'সভাপতি',
    departmentId: 'dept_executive',
    departmentName: 'কার্যনির্বাহী পরিষদ',
    responsibility: '',
    bio: '',
    bloodGroup: '',
    photoUrl: '',
    joinedDate: '',
    sortOrder: 1,
    isActive: true,
    showPhone: true,
    showAddress: true,
    phone: '01700000000',
    address: 'কুলকুড়ি',
    dateOfBirth: '',
    education: '',
    profession: '',
    notes: '',
  });

  assert.equal(revealed.publicFields.publicPhone, '01700000000');
  assert.equal(revealed.publicFields.publicAddress, 'কুলকুড়ি');
});

test('filterAndSortMembers filters inactive members, department, blood group, search and sorts', () => {
  const members: MemberPublic[] = [
    {
      id: 'm1',
      fullName: 'রফিকুল ইসলাম',
      designation: 'সাধারণ সম্পাদক',
      departmentId: 'dept_exec',
      departmentName: 'কার্যনির্বাহী পরিষদ',
      responsibility: 'সমন্বয়',
      bio: '',
      bloodGroup: 'A+',
      photoUrl: '',
      joinedDate: '2025-05-10',
      sortOrder: 2,
      isActive: true,
      showPhone: false,
      showAddress: false,
      publicPhone: '',
      publicAddress: '',
    },
    {
      id: 'm2',
      fullName: 'আব্দুল্লাহ আল মামুন',
      designation: 'সভাপতি',
      departmentId: 'dept_exec',
      departmentName: 'কার্যনির্বাহী পরিষদ',
      responsibility: 'নেতৃত্ব',
      bio: '',
      bloodGroup: 'O+',
      photoUrl: '',
      joinedDate: '2024-01-01',
      sortOrder: 1,
      isActive: true,
      showPhone: false,
      showAddress: false,
      publicPhone: '',
      publicAddress: '',
    },
    {
      id: 'm3',
      fullName: 'নিষ্ক্রিয় সদস্য',
      designation: 'সদস্য',
      departmentId: 'dept_gen',
      departmentName: 'সাধারণ সদস্য',
      responsibility: '',
      bio: '',
      bloodGroup: 'B+',
      photoUrl: '',
      joinedDate: '2024-01-01',
      sortOrder: 3,
      isActive: false,
      showPhone: false,
      showAddress: false,
      publicPhone: '',
      publicAddress: '',
    },
  ];

  const allActive = filterAndSortMembers(members, {
    searchQuery: '',
    departmentId: 'all',
    designation: 'all',
    bloodGroup: 'all',
    sortBy: 'sortOrder',
  });
  assert.equal(allActive.length, 2);
  assert.equal(allActive[0].id, 'm2');

  const bloodFiltered = filterAndSortMembers(members, {
    searchQuery: '',
    departmentId: 'all',
    designation: 'all',
    bloodGroup: 'A+',
    sortBy: 'sortOrder',
  });
  assert.equal(bloodFiltered.length, 1);
  assert.equal(bloodFiltered[0].id, 'm1');

  assert.deepEqual(extractAvailableBloodGroups(members), ['A+', 'O+']);
  assert.equal(extractUniqueDesignations(members).length, 2);
});

test('validateApplicationForm and validateContactForm enforce required fields', () => {
  const appErrors = validateApplicationForm({
    fullName: '',
    dateOfBirth: '',
    phone: '123',
    address: '',
    education: '',
    profession: '',
    bloodGroup: '',
    photoUrl: '',
    statement: '',
    consentAccepted: false,
  });
  assert.ok(appErrors.fullName);
  assert.ok(appErrors.phone);
  assert.ok(appErrors.address);
  assert.ok(appErrors.statement);
  assert.ok(appErrors.consentAccepted);

  const validAppErrors = validateApplicationForm({
    fullName: 'তারিকুল ইসলাম',
    dateOfBirth: '1998-04-12',
    phone: '01712345678',
    address: 'কুলকুড়ি, ডামুড্যা',
    education: 'স্নাতক',
    profession: 'শিক্ষকতা',
    bloodGroup: 'B+',
    photoUrl: '',
    statement: 'সমাজসেবায় যুক্ত হতে চাই।',
    consentAccepted: true,
  });
  assert.deepEqual(validAppErrors, {});

  const contactErrors = validateContactForm({
    name: '',
    phone: '',
    subject: '',
    message: '',
  });
  assert.equal(Object.keys(contactErrors).length, 4);
});

test('applicationToMemberInput defaults phone/address visibility to shown', () => {
  const app: MemberApplication = {
    id: 'app_1',
    fullName: 'হাবিবুর রহমান',
    dateOfBirth: '1995-01-01',
    phone: '01811112222',
    address: 'কুলকুড়ি',
    education: 'এইচএসসি',
    profession: 'ব্যবসা',
    bloodGroup: 'AB+',
    photoUrl: '',
    statement: 'আগ্রহী',
    consentAccepted: true,
    status: 'pending',
    adminNote: '',
    reviewedBy: '',
  };
  const dept: Department = {
    id: 'dept_general',
    name: 'সাধারণ সদস্য',
    description: '',
    sortOrder: 4,
    isActive: true,
  };
  const memberInput = applicationToMemberInput(app, dept, 'সাধারণ সদস্য', 10);
  assert.equal(memberInput.showPhone, true);
  assert.equal(memberInput.showAddress, true);
  assert.equal(memberInput.phone, '01811112222');
});

test('smart ID card number formatting, QR share URL, and search param parsing work cleanly', () => {
  assert.equal(formatMemberCardNumber('mbr_m9x2_abc123', '2026-11-28'), 'ASBP-26-ABC123');
  assert.equal(
    buildMemberCardShareUrl('https://kulkuri.example.org/', 'mbr_abc123'),
    'https://kulkuri.example.org/?member=mbr_abc123'
  );
  assert.equal(extractMemberIdFromSearch('?member=mbr_abc123'), 'mbr_abc123');
  assert.equal(extractMemberIdFromSearch('?member=bad/id<script>'), null);
  assert.equal(extractMemberIdFromSearch(''), null);
});

test('formatFirebaseAuthError maps common Firebase Auth errors to helpful Bengali messages', () => {
  const unauthDomain = formatFirebaseAuthError({ code: 'auth/unauthorized-domain' }, 'example.vercel.app');
  assert.ok(unauthDomain.includes('example.vercel.app'));
  assert.ok(unauthDomain.includes('Authorized Domains'));

  const opNotAllowed = formatFirebaseAuthError({ code: 'auth/operation-not-allowed' });
  assert.ok(opNotAllowed.includes('Email/Password'));

  const invalidCred = formatFirebaseAuthError({ code: 'auth/invalid-credential' });
  assert.ok(invalidCred.includes('পাসওয়ার্ড'));

  const emailInUse = formatFirebaseAuthError({ code: 'auth/email-already-in-use' });
  assert.ok(emailInUse.includes('আগে থেকেই নিবন্ধিত'));
});

