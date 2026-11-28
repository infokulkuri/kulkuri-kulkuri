import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  BOOTSTRAPPED_SUPER_ADMIN_EMAIL,
  DEFAULT_SITE_CONTENT,
  EXAMPLE_DEPARTMENTS,
} from '../constants/defaultContent';
import {
  AdminRole,
  AdminUser,
  ApplicationStatus,
  AuditLog,
  ContactMessage,
  Department,
  MemberApplication,
  MemberCombined,
  MemberPrivatePii,
  MemberPublic,
  MessageStatus,
  SiteContent,
} from '../types/organization';
import {
  ApplicationFormInput,
  applicationToMemberInput,
  buildMemberPrivacyPayloads,
  clampString,
  ContactFormInput,
  generateSafeId,
  MemberEditorInput,
} from '../utils/memberLogic';

export function subscribeSiteContent(
  onData: (content: SiteContent, existsInDb: boolean) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'site_content/main';
  return onSnapshot(
    doc(db, 'site_content', 'main'),
    (snap) => {
      if (snap.exists()) {
        const data = snap.data() as Partial<SiteContent>;
        onData({ ...DEFAULT_SITE_CONTENT, ...data }, true);
      } else {
        onData(DEFAULT_SITE_CONTENT, false);
      }
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

export function subscribePublicDepartments(
  onData: (departments: Department[], fromDb: boolean) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'departments';
  const q = query(collection(db, 'departments'), where('isActive', '==', true));
  return onSnapshot(
    q,
    (snap) => {
      if (snap.empty) {
        onData([], false);
      } else {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<Department, 'id'>) }))
          .sort((a, b) => a.sortOrder - b.sortOrder);
        onData(list, true);
      }
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeAllDepartments(
  onData: (departments: Department[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'departments';
  return onSnapshot(
    collection(db, 'departments'),
    (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<Department, 'id'>) }))
        .sort((a, b) => a.sortOrder - b.sortOrder);
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribePublicMembers(
  onData: (members: MemberPublic[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'members';
  const q = query(collection(db, 'members'), where('isActive', '==', true));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<MemberPublic, 'id'>),
      }));
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeAllMembers(
  onData: (members: MemberPublic[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'members';
  return onSnapshot(
    collection(db, 'members'),
    (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<MemberPublic, 'id'>) }))
        .sort((a, b) => a.sortOrder - b.sortOrder);
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeApplications(
  onData: (applications: MemberApplication[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'applications';
  const q = query(collection(db, 'applications'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<MemberApplication, 'id'>),
      }));
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeContactMessages(
  onData: (messages: ContactMessage[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'contact_messages';
  const q = query(collection(db, 'contact_messages'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ContactMessage, 'id'>),
      }));
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeAuditLogs(
  onData: (logs: AuditLog[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'audit_logs';
  const q = query(collection(db, 'audit_logs'), orderBy('createdAt', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<AuditLog, 'id'>),
      }));
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeAdmins(
  onData: (admins: AdminUser[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'admins';
  return onSnapshot(
    collection(db, 'admins'),
    (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<AdminUser, 'id'>),
      }));
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeAdminInvites(
  onData: (invites: AdminUser[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'admin_invites';
  return onSnapshot(
    collection(db, 'admin_invites'),
    (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<AdminUser, 'id'>),
      }));
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
      else handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export async function resolveCurrentAdminAccess(): Promise<AdminUser | null> {
  const user = auth.currentUser;
  if (!user || !user.email || !user.emailVerified) return null;

  if (user.email.toLowerCase() === BOOTSTRAPPED_SUPER_ADMIN_EMAIL.toLowerCase()) {
    return {
      id: user.uid,
      email: user.email,
      displayName: user.displayName || 'প্রধান অ্যাডমিন',
      role: 'super_admin',
      canManageMembers: true,
      canReviewApplications: true,
      canEditContent: true,
    };
  }

  try {
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    if (adminSnap.exists()) {
      return { id: adminSnap.id, ...(adminSnap.data() as Omit<AdminUser, 'id'>) };
    }

    const inviteQ = query(collection(db, 'admin_invites'), where('email', '==', user.email));
    const inviteSnap = await getDocs(inviteQ);
    if (!inviteSnap.empty) {
      const inviteDoc = inviteSnap.docs[0];
      const inviteData = inviteDoc.data() as Omit<AdminUser, 'id'>;
      const newAdminPayload = {
        email: user.email,
        displayName: clampString(user.displayName || inviteData.displayName || user.email, 150),
        role: inviteData.role,
        canManageMembers: Boolean(inviteData.canManageMembers),
        canReviewApplications: Boolean(inviteData.canReviewApplications),
        canEditContent: Boolean(inviteData.canEditContent),
        addedBy: inviteData.addedBy || '',
        inviteId: inviteDoc.id,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db, 'admins', user.uid), newAdminPayload);
      await deleteDoc(doc(db, 'admin_invites', inviteDoc.id));
      return { id: user.uid, ...newAdminPayload };
    }

    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `admins/${user.uid}`);
  }
}

export async function logAdminAction(
  action: string,
  targetType: string,
  summary: string,
  targetId?: string
): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.email) return;
  const logId = generateSafeId('log');
  const path = `audit_logs/${logId}`;
  try {
    await setDoc(doc(db, 'audit_logs', logId), {
      actorUid: user.uid,
      actorEmail: clampString(user.email, 200),
      action: clampString(action, 120),
      targetType: clampString(targetType, 80),
      ...(targetId ? { targetId: clampString(targetId, 128) } : {}),
      summary: clampString(summary, 500),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function ensureInitialOrganizationSetup(admin: AdminUser): Promise<void> {
  try {
    if (admin.canEditContent) {
      const contentSnap = await getDoc(doc(db, 'site_content', 'main'));
      if (!contentSnap.exists()) {
        await setDoc(doc(db, 'site_content', 'main'), {
          ...DEFAULT_SITE_CONTENT,
          updatedAt: serverTimestamp(),
          updatedBy: auth.currentUser?.uid || admin.id,
        });
      }
    }

    if (admin.canManageMembers) {
      const deptSnap = await getDocs(collection(db, 'departments'));
      if (deptSnap.empty) {
        const batch = writeBatch(db);
        for (const dept of EXAMPLE_DEPARTMENTS) {
          batch.set(doc(db, 'departments', dept.id), {
            name: dept.name,
            description: dept.description,
            sortOrder: dept.sortOrder,
            isActive: dept.isActive,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        await batch.commit();
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'site_content/main');
  }
}

export async function saveSiteContent(content: SiteContent): Promise<void> {
  const path = 'site_content/main';
  try {
    const payload: Record<string, unknown> = {
      orgName: clampString(content.orgName, 200),
      orgLocationTag: clampString(content.orgLocationTag, 100),
      orgTagline: clampString(content.orgTagline, 300),
      logoUrl: (content.logoUrl ?? '').trim().slice(0, 150000),
      topAddress: clampString(content.topAddress, 300),
      topPhone: clampString(content.topPhone, 60),
      topExtraInfo: clampString(content.topExtraInfo, 200),
      heroKicker: clampString(content.heroKicker, 200),
      heroTitle: clampString(content.heroTitle, 400),
      heroSubtitle: clampString(content.heroSubtitle, 1000),
      heroImageUrl: (content.heroImageUrl ?? '').trim().slice(0, 150000),
      donationUrl: clampString(content.donationUrl, 500),
      aboutIntroTitle: clampString(content.aboutIntroTitle, 200),
      aboutIntroText: clampString(content.aboutIntroText, 5000),
      aboutBackgroundTitle: clampString(content.aboutBackgroundTitle, 200),
      aboutBackgroundText: clampString(content.aboutBackgroundText, 5000),
      aboutImageUrl: (content.aboutImageUrl ?? '').trim().slice(0, 150000),
      missionTitle: clampString(content.missionTitle, 150),
      missionText: clampString(content.missionText, 1000),
      visionTitle: clampString(content.visionTitle, 150),
      visionText: clampString(content.visionText, 1000),
      programsTitle: clampString(content.programsTitle, 200),
      programs: (content.programs || []).slice(0, 20).map((p) => clampString(p, 500)),
      highlights: (content.highlights || []).slice(0, 20).map((h) => ({
        id: clampString(h.id, 60),
        title: clampString(h.title, 150),
        description: clampString(h.description, 500),
        iconKey: clampString(h.iconKey, 40),
      })),
      contactAddress: clampString(content.contactAddress, 300),
      contactPhone: clampString(content.contactPhone, 60),
      contactEmail: clampString(content.contactEmail, 150),
      contactWhatsapp: clampString(content.contactWhatsapp, 60),
      contactStatement: clampString(content.contactStatement, 1000),
      footerAbout: clampString(content.footerAbout, 1000),
      footerCopyright: clampString(content.footerCopyright, 300),
      facebookUrl: clampString(content.facebookUrl, 500),
      youtubeUrl: clampString(content.youtubeUrl, 500),
      presidentSignatureName: clampString(content.presidentSignatureName, 150),
      updatedAt: serverTimestamp(),
      updatedBy: auth.currentUser?.uid || '',
    };

    await setDoc(doc(db, 'site_content', 'main'), payload);
    await logAdminAction('SITE_CONTENT_UPDATED', 'site_content', 'ওয়েবসাইটের কনটেন্ট ও সেটিংস হালনাগাদ করা হয়েছে।', 'main');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function savePresidentSignatureName(
  currentSiteContent: SiteContent,
  presidentSignatureName: string
): Promise<void> {
  return saveSiteContent({
    ...currentSiteContent,
    presidentSignatureName: clampString(presidentSignatureName, 150),
  });
}

export async function saveDepartment(
  dept: { id?: string; name: string; description: string; sortOrder: number; isActive: boolean }
): Promise<string> {
  const isNew = !dept.id;
  const deptId = dept.id || generateSafeId('dept');
  const path = `departments/${deptId}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'departments', deptId), {
        name: clampString(dept.name, 150),
        description: clampString(dept.description, 500),
        sortOrder: Number(dept.sortOrder) || 1,
        isActive: Boolean(dept.isActive),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await logAdminAction('DEPARTMENT_CREATED', 'department', `নতুন বিভাগ যুক্ত: ${dept.name}`, deptId);
    } else {
      await updateDoc(doc(db, 'departments', deptId), {
        name: clampString(dept.name, 150),
        description: clampString(dept.description, 500),
        sortOrder: Number(dept.sortOrder) || 1,
        isActive: Boolean(dept.isActive),
        updatedAt: serverTimestamp(),
      });
      await logAdminAction('DEPARTMENT_UPDATED', 'department', `বিভাগ সম্পাদনা: ${dept.name}`, deptId);
    }
    return deptId;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteDepartment(deptId: string, deptName: string): Promise<void> {
  const path = `departments/${deptId}`;
  try {
    await deleteDoc(doc(db, 'departments', deptId));
    await logAdminAction('DEPARTMENT_DELETED', 'department', `বিভাগ মুছে ফেলা হয়েছে: ${deptName}`, deptId);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function getMemberPrivateDetails(memberId: string): Promise<MemberPrivatePii | null> {
  const path = `members/${memberId}/private/details`;
  try {
    const snap = await getDoc(doc(db, 'members', memberId, 'private', 'details'));
    if (!snap.exists()) return null;
    return snap.data() as MemberPrivatePii;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveMember(
  input: MemberEditorInput,
  existingMember?: MemberPublic | null
): Promise<string> {
  const isNew = !existingMember;
  const memberId = existingMember?.id || generateSafeId('mbr');
  const path = `members/${memberId}`;

  try {
    // Ensure department exists in Firestore if admin started from fallback example list
    const deptSnap = await getDoc(doc(db, 'departments', input.departmentId));
    if (!deptSnap.exists()) {
      const example = EXAMPLE_DEPARTMENTS.find((d) => d.id === input.departmentId);
      await setDoc(doc(db, 'departments', input.departmentId), {
        name: example?.name || input.departmentName || 'সাধারণ সদস্য',
        description: example?.description || '',
        sortOrder: example?.sortOrder || 10,
        isActive: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    const { publicFields, privateFields } = buildMemberPrivacyPayloads(input);
    const batch = writeBatch(db);
    const publicRef = doc(db, 'members', memberId);
    const privateRef = doc(db, 'members', memberId, 'private', 'details');

    if (isNew) {
      batch.set(publicRef, {
        ...publicFields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.update(publicRef, {
        ...publicFields,
        updatedAt: serverTimestamp(),
      });
    }

    batch.set(privateRef, {
      ...privateFields,
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
    await logAdminAction(
      isNew ? 'MEMBER_CREATED' : 'MEMBER_UPDATED',
      'member',
      `${isNew ? 'নতুন সদস্য যুক্ত' : 'সদস্যের তথ্য হালনাগাদ'}: ${publicFields.fullName} (${publicFields.designation})`,
      memberId
    );
    return memberId;
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function toggleMemberActive(member: MemberPublic): Promise<void> {
  const path = `members/${member.id}`;
  try {
    await updateDoc(doc(db, 'members', member.id), {
      isActive: !member.isActive,
      updatedAt: serverTimestamp(),
    });
    await logAdminAction(
      member.isActive ? 'MEMBER_DEACTIVATED' : 'MEMBER_ACTIVATED',
      'member',
      `${member.fullName}-এর প্রোফাইল ${member.isActive ? 'নিষ্ক্রিয়' : 'সক্রিয়'} করা হয়েছে`,
      member.id
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteMember(member: MemberPublic): Promise<void> {
  const path = `members/${member.id}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'members', member.id, 'private', 'details'));
    batch.delete(doc(db, 'members', member.id));
    await batch.commit();
    await logAdminAction('MEMBER_DELETED', 'member', `সদস্য মুছে ফেলা হয়েছে: ${member.fullName}`, member.id);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function publishMemberContactVisibility(member: MemberPublic): Promise<void> {
  const path = `members/${member.id}`;
  try {
    const pii = await getMemberPrivateDetails(member.id);
    const phone = clampString(pii?.phone || member.publicPhone, 60);
    const address = clampString(pii?.address || member.publicAddress, 300);
    await updateDoc(doc(db, 'members', member.id), {
      showPhone: true,
      showAddress: true,
      publicPhone: phone,
      publicAddress: address,
      updatedAt: serverTimestamp(),
    });
    await logAdminAction(
      'MEMBER_CONTACT_PUBLISHED',
      'member',
      `${member.fullName}-এর মোবাইল নম্বর ও ঠিকানা ওয়েবসাইটে প্রদর্শনের জন্য অনুমোদিত হয়েছে`,
      member.id
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function submitMembershipApplication(input: ApplicationFormInput): Promise<string> {
  const appId = generateSafeId('app');
  const path = `applications/${appId}`;
  try {
    await setDoc(doc(db, 'applications', appId), {
      fullName: clampString(input.fullName, 150),
      dateOfBirth: clampString(input.dateOfBirth, 40),
      phone: clampString(input.phone, 40),
      address: clampString(input.address, 400),
      education: clampString(input.education, 200),
      profession: clampString(input.profession, 200),
      bloodGroup: clampString(input.bloodGroup, 20),
      photoUrl: (input.photoUrl ?? '').trim().slice(0, 150000),
      statement: clampString(input.statement, 2000),
      consentAccepted: true,
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return appId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateApplicationDetails(
  appId: string,
  updates: Partial<MemberApplication>
): Promise<void> {
  const path = `applications/${appId}`;
  try {
    await updateDoc(doc(db, 'applications', appId), {
      ...(updates.fullName !== undefined ? { fullName: clampString(updates.fullName, 150) } : {}),
      ...(updates.dateOfBirth !== undefined ? { dateOfBirth: clampString(updates.dateOfBirth, 40) } : {}),
      ...(updates.phone !== undefined ? { phone: clampString(updates.phone, 40) } : {}),
      ...(updates.address !== undefined ? { address: clampString(updates.address, 400) } : {}),
      ...(updates.education !== undefined ? { education: clampString(updates.education, 200) } : {}),
      ...(updates.profession !== undefined ? { profession: clampString(updates.profession, 200) } : {}),
      ...(updates.bloodGroup !== undefined ? { bloodGroup: clampString(updates.bloodGroup, 20) } : {}),
      ...(updates.statement !== undefined ? { statement: clampString(updates.statement, 2000) } : {}),
      ...(updates.status !== undefined ? { status: updates.status } : {}),
      ...(updates.adminNote !== undefined ? { adminNote: clampString(updates.adminNote, 500) } : {}),
      reviewedBy: auth.currentUser?.uid || '',
      updatedAt: serverTimestamp(),
    });
    await logAdminAction('APPLICATION_UPDATED', 'application', `সদস্য আবেদন (${appId}) হালনাগাদ করা হয়েছে`, appId);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function approveApplicationAndCreateMember(
  app: MemberApplication,
  department: Department,
  designation: string,
  sortOrder: number,
  showPhone: boolean,
  showAddress: boolean,
  adminNote: string
): Promise<string> {
  const memberId = generateSafeId('mbr');
  const path = `applications/${app.id}`;
  try {
    const deptSnap = await getDoc(doc(db, 'departments', department.id));
    if (!deptSnap.exists()) {
      await setDoc(doc(db, 'departments', department.id), {
        name: department.name,
        description: department.description || '',
        sortOrder: department.sortOrder,
        isActive: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    const baseInput = applicationToMemberInput(app, department, designation, sortOrder);
    baseInput.showPhone = showPhone;
    baseInput.showAddress = showAddress;
    baseInput.notes = adminNote;
    const { publicFields, privateFields } = buildMemberPrivacyPayloads(baseInput);

    const batch = writeBatch(db);
    batch.set(doc(db, 'members', memberId), {
      ...publicFields,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    batch.set(doc(db, 'members', memberId, 'private', 'details'), {
      ...privateFields,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'applications', app.id), {
      status: 'approved' as ApplicationStatus,
      adminNote: clampString(adminNote, 500),
      reviewedBy: auth.currentUser?.uid || '',
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
    await logAdminAction(
      'APPLICATION_APPROVED',
      'application',
      `আবেদন অনুমোদন করে সদস্য তালিকায় যুক্ত করা হয়েছে: ${app.fullName} (${designation})`,
      app.id
    );
    return memberId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function rejectApplication(app: MemberApplication, adminNote: string): Promise<void> {
  const path = `applications/${app.id}`;
  try {
    await updateDoc(doc(db, 'applications', app.id), {
      status: 'rejected' as ApplicationStatus,
      adminNote: clampString(adminNote, 500),
      reviewedBy: auth.currentUser?.uid || '',
      updatedAt: serverTimestamp(),
    });
    await logAdminAction('APPLICATION_REJECTED', 'application', `আবেদন বাতিল করা হয়েছে: ${app.fullName}`, app.id);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteApplication(app: MemberApplication): Promise<void> {
  const path = `applications/${app.id}`;
  try {
    await deleteDoc(doc(db, 'applications', app.id));
    await logAdminAction('APPLICATION_DELETED', 'application', `আবেদন মুছে ফেলা হয়েছে: ${app.fullName}`, app.id);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function submitContactMessage(input: ContactFormInput): Promise<string> {
  const msgId = generateSafeId('msg');
  const path = `contact_messages/${msgId}`;
  try {
    await setDoc(doc(db, 'contact_messages', msgId), {
      name: clampString(input.name, 150),
      phone: clampString(input.phone, 40),
      subject: clampString(input.subject, 200),
      message: clampString(input.message, 3000),
      status: 'unread' as MessageStatus,
      createdAt: serverTimestamp(),
    });
    return msgId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateMessageStatus(msgId: string, status: MessageStatus): Promise<void> {
  const path = `contact_messages/${msgId}`;
  try {
    await updateDoc(doc(db, 'contact_messages', msgId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteContactMessage(msgId: string): Promise<void> {
  const path = `contact_messages/${msgId}`;
  try {
    await deleteDoc(doc(db, 'contact_messages', msgId));
    await logAdminAction('MESSAGE_DELETED', 'contact_message', `যোগাযোগ বার্তা মুছে ফেলা হয়েছে`, msgId);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function inviteAdminUser(invite: {
  email: string;
  displayName: string;
  role: AdminRole;
  canManageMembers: boolean;
  canReviewApplications: boolean;
  canEditContent: boolean;
}): Promise<string> {
  const inviteId = generateSafeId('inv');
  const path = `admin_invites/${inviteId}`;
  try {
    await setDoc(doc(db, 'admin_invites', inviteId), {
      email: clampString(invite.email.toLowerCase(), 200),
      displayName: clampString(invite.displayName, 150),
      role: invite.role,
      canManageMembers: Boolean(invite.canManageMembers),
      canReviewApplications: Boolean(invite.canReviewApplications),
      canEditContent: Boolean(invite.canEditContent),
      addedBy: auth.currentUser?.uid || '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await logAdminAction('ADMIN_INVITED', 'admin', `নতুন অ্যাডমিন আমন্ত্রণ: ${invite.email}`, inviteId);
    return inviteId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateAdminPermissions(admin: AdminUser): Promise<void> {
  const path = `admins/${admin.id}`;
  try {
    await updateDoc(doc(db, 'admins', admin.id), {
      email: clampString(admin.email, 200),
      displayName: clampString(admin.displayName, 150),
      role: admin.role,
      canManageMembers: Boolean(admin.canManageMembers),
      canReviewApplications: Boolean(admin.canReviewApplications),
      canEditContent: Boolean(admin.canEditContent),
      updatedAt: serverTimestamp(),
    });
    await logAdminAction('ADMIN_UPDATED', 'admin', `অ্যাডমিনের অনুমতি হালনাগাদ: ${admin.email}`, admin.id);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function revokeAdminUser(admin: AdminUser, isInvite = false): Promise<void> {
  const col = isInvite ? 'admin_invites' : 'admins';
  const path = `${col}/${admin.id}`;
  try {
    await deleteDoc(doc(db, col, admin.id));
    await logAdminAction('ADMIN_REVOKED', 'admin', `অ্যাডমিন অ্যাক্সেস প্রত্যাহার: ${admin.email}`, admin.id);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function exportFullBackup(
  siteContent: SiteContent,
  departments: Department[],
  members: MemberPublic[],
  applications: MemberApplication[]
): Promise<string> {
  const enrichedMembers: MemberCombined[] = await Promise.all(
    members.map(async (m) => {
      try {
        const privateDetails = await getMemberPrivateDetails(m.id);
        return { ...m, privateDetails: privateDetails || undefined };
      } catch {
        return { ...m };
      }
    })
  );

  const backup = {
    exportedAt: new Date().toISOString(),
    organization: siteContent.orgName,
    siteContent,
    departments,
    members: enrichedMembers,
    applications,
  };

  await logAdminAction('BACKUP_EXPORTED', 'system', 'সম্পূর্ণ সাংগঠনিক ডেটা ব্যাকআপ ডাউনলোড করা হয়েছে।');
  return JSON.stringify(backup, null, 2);
}

export async function restoreFromBackupJson(rawJson: string): Promise<{ restoredDepartments: number; restoredMembers: number }> {
  const parsed = JSON.parse(rawJson) as {
    siteContent?: SiteContent;
    departments?: Department[];
    members?: MemberCombined[];
  };

  let restoredDepartments = 0;
  let restoredMembers = 0;

  if (parsed.siteContent) {
    await saveSiteContent(parsed.siteContent);
  }

  if (Array.isArray(parsed.departments)) {
    for (const dept of parsed.departments) {
      if (dept.id && dept.name) {
        await setDoc(doc(db, 'departments', dept.id), {
          name: clampString(dept.name, 150),
          description: clampString(dept.description, 500),
          sortOrder: Number(dept.sortOrder) || 1,
          isActive: dept.isActive !== false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        restoredDepartments++;
      }
    }
  }

  if (Array.isArray(parsed.members)) {
    for (const m of parsed.members) {
      if (m.id && m.fullName && m.departmentId) {
        await saveMember(
          {
            fullName: m.fullName,
            designation: m.designation || 'সদস্য',
            departmentId: m.departmentId,
            departmentName: m.departmentName || 'সাধারণ সদস্য',
            responsibility: m.responsibility || '',
            bio: m.bio || '',
            bloodGroup: m.bloodGroup || '',
            photoUrl: m.photoUrl || '',
            joinedDate: m.joinedDate || '',
            sortOrder: Number(m.sortOrder) || 1,
            isActive: m.isActive !== false,
            showPhone: Boolean(m.showPhone),
            showAddress: Boolean(m.showAddress),
            phone: m.privateDetails?.phone || m.publicPhone || '',
            address: m.privateDetails?.address || m.publicAddress || '',
            dateOfBirth: m.privateDetails?.dateOfBirth || '',
            education: m.privateDetails?.education || '',
            profession: m.privateDetails?.profession || '',
            notes: m.privateDetails?.notes || '',
          },
          m
        );
        restoredMembers++;
      }
    }
  }

  await logAdminAction(
    'BACKUP_RESTORED',
    'system',
    `ব্যাকআপ পুনরুদ্ধার সম্পন্ন (${restoredDepartments}টি বিভাগ, ${restoredMembers}জন সদস্য)`
  );

  return { restoredDepartments, restoredMembers };
}
