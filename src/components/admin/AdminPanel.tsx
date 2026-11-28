import React, { useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  Activity,
  Check,
  DatabaseBackup,
  Download,
  Eye,
  EyeOff,
  FileText,
  History,
  KeyRound,
  LayoutDashboard,
  Loader2,
  LogIn,
  LogOut,
  Mail,
  RefreshCw,
  Shield,
  ShieldAlert,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { auth, googleProvider } from '../../firebase';
import {
  deleteContactMessage,
  ensureInitialOrganizationSetup,
  exportFullBackup,
  inviteAdminUser,
  restoreFromBackupJson,
  revokeAdminUser,
  subscribeAdminInvites,
  subscribeAdmins,
  subscribeAllDepartments,
  subscribeAllMembers,
  subscribeApplications,
  subscribeAuditLogs,
  subscribeContactMessages,
  updateAdminPermissions,
  updateMessageStatus,
} from '../../services/firestoreService';
import {
  AdminRole,
  AdminUser,
  AuditLog,
  ContactMessage,
  Department,
  MemberApplication,
  MemberPublic,
  SiteContent,
} from '../../types/organization';
import {
  formatFirebaseAuthError,
  normalizePhoneForTel,
  toBengaliDigits,
} from '../../utils/memberLogic';
import { AdminApplicationsTab } from './AdminApplicationsTab';
import { AdminContentTab } from './AdminContentTab';
import { AdminMembersTab } from './AdminMembersTab';

interface AdminPanelProps {
  firebaseUser: FirebaseUser | null;
  authLoading: boolean;
  currentAdmin: AdminUser | null;
  adminChecking: boolean;
  siteContent: SiteContent;
  onBackToSite: () => void;
  onRecheckAuth: () => Promise<void>;
}

type AdminTabId =
  | 'overview'
  | 'members'
  | 'applications'
  | 'content'
  | 'messages'
  | 'admins'
  | 'backup';

export const AdminPanel: React.FC<AdminPanelProps> = ({
  firebaseUser,
  authLoading,
  currentAdmin,
  adminChecking,
  siteContent,
  onBackToSite,
  onRecheckAuth,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTabId>('overview');
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [sendingVerification, setSendingVerification] = useState(false);

  // Admin live data
  const [allMembers, setAllMembers] = useState<MemberPublic[]>([]);
  const [allDepartments, setAllDepartments] = useState<Department[]>([]);
  const [applications, setApplications] = useState<MemberApplication[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [adminsList, setAdminsList] = useState<AdminUser[]>([]);
  const [adminInvites, setAdminInvites] = useState<AdminUser[]>([]);

  // Invite form state
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviteRole, setInviteRole] = useState<AdminRole>('editor');
  const [permMembers, setPermMembers] = useState(true);
  const [permApps, setPermApps] = useState(true);
  const [permContent, setPermContent] = useState(false);
  const [inviting, setInviting] = useState(false);

  // Backup state
  const [backupBusy, setBackupBusy] = useState(false);
  const [backupNotice, setBackupNotice] = useState('');

  useEffect(() => {
    if (!currentAdmin) return;
    void ensureInitialOrganizationSetup(currentAdmin);

    const unsubs: Array<() => void> = [
      subscribeAllMembers(setAllMembers),
      subscribeAllDepartments(setAllDepartments),
      subscribeApplications(setApplications),
      subscribeContactMessages(setMessages),
      subscribeAuditLogs(setAuditLogs),
    ];

    if (currentAdmin.role === 'super_admin') {
      unsubs.push(subscribeAdmins(setAdminsList));
      unsubs.push(subscribeAdminInvites(setAdminInvites));
    }

    return () => {
      unsubs.forEach((fn) => fn());
    };
  }, [currentAdmin]);

  const currentHostname = typeof window !== 'undefined' ? window.location.hostname : '';

  const handleEmailPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = loginEmail.trim();
    if (!cleanEmail) {
      setAuthError('অনুগ্রহ করে আপনার অ্যাডমিন ইমেইল লিখুন।');
      return;
    }
    if (loginPassword.length < 6) {
      setAuthError('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
      return;
    }

    setSigningIn(true);
    setAuthError('');
    setAuthNotice('');
    try {
      if (authMode === 'signup') {
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, loginPassword);
        if (!cred.user.emailVerified) {
          await sendEmailVerification(cred.user);
          setAuthNotice(
            'অ্যাকাউন্ট তৈরি হয়েছে এবং আপনার ইমেইলে একটি ভেরিফিকেশন লিংক পাঠানো হয়েছে। অনুগ্রহ করে ইনবক্স থেকে লিংকটি যাচাই করুন।'
          );
        }
      } else {
        await signInWithEmailAndPassword(auth, cleanEmail, loginPassword);
      }
    } catch (err) {
      setAuthError(formatFirebaseAuthError(err, currentHostname));
    } finally {
      setSigningIn(false);
    }
  };

  const handlePasswordReset = async () => {
    const cleanEmail = loginEmail.trim();
    if (!cleanEmail) {
      setAuthError('পাসওয়ার্ড সেট বা রিসেট করতে প্রথমে উপরের ঘরে আপনার ইমেইল লিখুন।');
      return;
    }
    setSigningIn(true);
    setAuthError('');
    setAuthNotice('');
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      setAuthNotice(
        `${cleanEmail} ঠিকানায় পাসওয়ার্ড সেট/রিসেট করার ইমেইল পাঠানো হয়েছে। ইমেইলের লিংকে ক্লিক করে পাসওয়ার্ড সেট করুন (ইনবক্স না পেলে Spam ফোল্ডার দেখুন)।`
      );
    } catch (err) {
      setAuthError(formatFirebaseAuthError(err, currentHostname));
    } finally {
      setSigningIn(false);
    }
  };

  const handleResendVerification = async () => {
    if (!firebaseUser) return;
    setSendingVerification(true);
    setAuthError('');
    setAuthNotice('');
    try {
      await sendEmailVerification(firebaseUser);
      setAuthNotice(
        `${firebaseUser.email} ঠিকানায় নতুন ভেরিফিকেশন লিংক পাঠানো হয়েছে। লিংকে ক্লিক করার পর নিচের "যাচাই সম্পন্ন হয়েছে — প্রবেশ করুন" বাটনে ক্লিক করুন।`
      );
    } catch (err) {
      setAuthError(formatFirebaseAuthError(err, currentHostname));
    } finally {
      setSendingVerification(false);
    }
  };

  const handleGoogleLogin = async () => {
    setSigningIn(true);
    setAuthError('');
    setAuthNotice('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(formatFirebaseAuthError(err, currentHostname));
    } finally {
      setSigningIn(false);
    }
  };

  const handleExportBackup = async () => {
    setBackupBusy(true);
    setBackupNotice('');
    try {
      const jsonStr = await exportFullBackup(siteContent, allDepartments, allMembers, applications);
      const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `asbp-kulkuri-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setBackupNotice('সম্পূর্ণ ব্যাকআপ ফাইল সফলভাবে ডাউনলোড হয়েছে।');
    } catch {
      setBackupNotice('ব্যাকআপ তৈরি করতে সমস্যা হয়েছে।');
    } finally {
      setBackupBusy(false);
    }
  };

  const handleRestoreBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBackupBusy(true);
    setBackupNotice('');
    try {
      const text = await file.text();
      const res = await restoreFromBackupJson(text);
      setBackupNotice(
        `পুনরুদ্ধার সম্পন্ন: ${toBengaliDigits(res.restoredDepartments)}টি বিভাগ এবং ${toBengaliDigits(res.restoredMembers)}জন সদস্য পুনরুদ্ধার হয়েছে।`
      );
    } catch {
      setBackupNotice('ব্যাকআপ ফাইলটি বৈধ নয় অথবা পুনরুদ্ধারে ত্রুটি হয়েছে।');
    } finally {
      setBackupBusy(false);
      e.target.value = '';
    }
  };

  const handleInviteAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    setInviting(true);
    try {
      await inviteAdminUser({
        email: inviteEmail.trim(),
        displayName: inviteName.trim(),
        role: inviteRole,
        canManageMembers: inviteRole === 'super_admin' ? true : permMembers,
        canReviewApplications: inviteRole === 'super_admin' ? true : permApps,
        canEditContent: inviteRole === 'super_admin' ? true : permContent,
      });
      setInviteEmail('');
      setInviteName('');
    } finally {
      setInviting(false);
    }
  };

  const stats = useMemo(
    () => ({
      activeMembers: allMembers.filter((m) => m.isActive).length,
      pendingApps: applications.filter((a) => a.status === 'pending').length,
      unreadMessages: messages.filter((m) => m.status === 'unread').length,
      departmentsCount: allDepartments.length,
    }),
    [allMembers, applications, messages, allDepartments]
  );

  // Loading state
  if (authLoading || adminChecking) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-8 text-center">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-800 mb-3" />
        <p className="text-sm font-medium text-slate-600">অ্যাডমিন অনুমোদন যাচাই হচ্ছে...</p>
      </div>
    );
  }

  // Unauthenticated Login Gate
  if (!firebaseUser) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center p-4 py-10 bg-slate-50">
        <div className="max-w-md w-full rounded-2xl bg-white border border-slate-200 p-7 sm:p-8 shadow-sm space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-100 text-emerald-900 flex items-center justify-center">
              <Shield className="w-7 h-7" />
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              অ্যাডমিন প্যানেল লগইন
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              সদস্য ব্যবস্থাপনা, আবেদন যাচাই এবং ওয়েবসাইটের কনটেন্ট পরিবর্তনের জন্য আপনার অ্যাডমিন
              ইমেইল ও পাসওয়ার্ড অথবা Google অ্যাকাউন্ট দিয়ে সাইন-ইন করুন।
            </p>
          </div>

          {authError && (
            <div role="alert" className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 leading-relaxed">
              {authError}
            </div>
          )}

          {authNotice && (
            <div role="status" className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 leading-relaxed">
              {authNotice}
            </div>
          )}

          {/* Email & Password Form */}
          <form onSubmit={handleEmailPasswordSubmit} className="space-y-4 text-left">
            <div>
              <label htmlFor="admin-login-email" className="block text-xs font-semibold text-slate-800 mb-1.5">
                অ্যাডমিন ইমেইল *
              </label>
              <input
                id="admin-login-email"
                type="email"
                required
                autoComplete="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="info.kulkuri@gmail.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="admin-login-password" className="block text-xs font-semibold text-slate-800">
                  গোপন পাসওয়ার্ড *
                </label>
                <button
                  type="button"
                  onClick={() => void handlePasswordReset()}
                  disabled={signingIn}
                  className="text-xs font-medium text-emerald-800 hover:underline disabled:opacity-60"
                >
                  পাসওয়ার্ড সেট / ভুলে গেছেন?
                </button>
              </div>
              <div className="relative">
                <input
                  id="admin-login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete={authMode === 'signup' ? 'new-password' : 'current-password'}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="আপনার গোপন পাসওয়ার্ড লিখুন"
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                  className="absolute inset-y-0 right-0 px-3 flex items-center text-slate-500 hover:text-slate-800"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={signingIn}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-60 text-white font-semibold text-sm transition-colors"
            >
              {signingIn ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
              <span>
                {signingIn
                  ? 'যাচাই হচ্ছে...'
                  : authMode === 'signup'
                    ? 'পাসওয়ার্ড দিয়ে অ্যাকাউন্ট তৈরি করুন'
                    : 'ইমেইল ও পাসওয়ার্ড দিয়ে লগইন'}
              </span>
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => {
                  setAuthMode((prev) => (prev === 'login' ? 'signup' : 'login'));
                  setAuthError('');
                  setAuthNotice('');
                }}
                className="text-xs font-medium text-emerald-800 hover:underline"
              >
                {authMode === 'login'
                  ? 'প্রথমবার পাসওয়ার্ড ব্যবহার করছেন? নতুন পাসওয়ার্ড অ্যাকাউন্ট তৈরি করুন'
                  : 'আগে থেকেই অ্যাকাউন্ট আছে? লগইন ফর্মে ফিরে যান'}
              </button>
            </div>
          </form>

          <div className="relative flex items-center">
            <div className="flex-grow border-t border-slate-200" />
            <span className="shrink mx-3 text-xs font-medium text-slate-400">অথবা</span>
            <div className="flex-grow border-t border-slate-200" />
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={signingIn}
            className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-60 text-slate-800 font-semibold text-sm transition-colors"
          >
            {signingIn ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4 text-emerald-800" />}
            <span>Google দিয়ে সাইন-ইন করুন</span>
          </button>

          <div className="text-center pt-1">
            <button
              type="button"
              onClick={onBackToSite}
              className="text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              ওয়েবসাইটের হোম পেজে ফিরে যান
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Signed in with Email/Password, but email not yet verified (required by Firestore security rules)
  if (!firebaseUser.emailVerified) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center p-4 bg-slate-50">
        <div className="max-w-md w-full rounded-2xl bg-white border border-amber-200 p-8 shadow-sm text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center">
            <Mail className="w-7 h-7" />
          </div>
          <h1 className="font-display text-xl font-bold text-slate-900">
            ইমেইল ভেরিফিকেশন প্রয়োজন
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            আপনার অ্যাকাউন্ট (<strong>{firebaseUser.email}</strong>)-এ লগইন হয়েছে, তবে নিরাপত্তার জন্য
            প্রথমবার ইমেইল যাচাই (Verify) করা আবশ্যক। আপনার Gmail ইনবক্সে পাঠানো ভেরিফিকেশন লিংকে
            ক্লিক করে নিচের বাটনে চাপুন।
          </p>

          {authError && (
            <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
              {authError}
            </div>
          )}
          {authNotice && (
            <div role="status" className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
              {authNotice}
            </div>
          )}

          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              onClick={() => void onRecheckAuth()}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold"
            >
              <RefreshCw className="w-4 h-4" />
              <span>ভেরিফাই সম্পন্ন হয়েছে — প্রবেশ করুন</span>
            </button>

            <button
              type="button"
              disabled={sendingVerification}
              onClick={() => void handleResendVerification()}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold disabled:opacity-60"
            >
              <Mail className="w-4 h-4 text-emerald-800" />
              <span>{sendingVerification ? 'পাঠানো হচ্ছে...' : 'ভেরিফিকেশন লিংক পুনরায় পাঠান'}</span>
            </button>

            <div className="flex flex-wrap justify-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => void signOut(auth)}
                className="text-xs font-semibold text-rose-700 hover:underline"
              >
                লগআউট করুন
              </button>
              <button
                type="button"
                onClick={onBackToSite}
                className="text-xs font-medium text-slate-500 hover:text-slate-800"
              >
                ওয়েবসাইটে ফিরুন
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Signed in, but not an authorized admin
  if (!currentAdmin) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center p-4 bg-slate-50">
        <div className="max-w-md w-full rounded-2xl bg-white border border-rose-200 p-8 shadow-sm text-center space-y-4">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 text-rose-700 flex items-center justify-center">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="font-display text-xl font-bold text-slate-900">
            অ্যাডমিন অনুমোদন নেই
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            আপনার বর্তমান ইমেইল (<strong>{firebaseUser.email}</strong>) অ্যাডমিন হিসেবে নিবন্ধিত নয়।
            সুপার অ্যাডমিনের মাধ্যমে অনুমোদন নিয়ে পুনরায় চেষ্টা করুন।
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => void signOut(auth)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800"
            >
              <LogOut className="w-4 h-4" />
              <span>অন্য অ্যাকাউন্টে লগইন</span>
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              ওয়েবসাইটে ফিরুন
            </button>
          </div>
        </div>
      </div>
    );
  }

  const navItems: Array<{ id: AdminTabId; label: string; icon: React.ReactNode; visible: boolean; badge?: number }> = [
    {
      id: 'overview',
      label: 'ড্যাশবোর্ড',
      icon: <LayoutDashboard className="w-4 h-4" />,
      visible: true,
    },
    {
      id: 'members',
      label: 'সদস্য ও বিভাগ',
      icon: <Users className="w-4 h-4" />,
      visible: currentAdmin.canManageMembers,
    },
    {
      id: 'applications',
      label: 'সদস্য আবেদন',
      icon: <UserPlus className="w-4 h-4" />,
      visible: currentAdmin.canReviewApplications,
      badge: stats.pendingApps,
    },
    {
      id: 'content',
      label: 'সাইট কনটেন্ট',
      icon: <FileText className="w-4 h-4" />,
      visible: currentAdmin.canEditContent,
    },
    {
      id: 'messages',
      label: 'যোগাযোগ বার্তা',
      icon: <Mail className="w-4 h-4" />,
      visible: true,
      badge: stats.unreadMessages,
    },
    {
      id: 'admins',
      label: 'অ্যাডমিন ও অনুমতি',
      icon: <Shield className="w-4 h-4" />,
      visible: currentAdmin.role === 'super_admin',
    },
    {
      id: 'backup',
      label: 'লগ ও ব্যাকআপ',
      icon: <History className="w-4 h-4" />,
      visible: true,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      {/* Admin Top Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-emerald-800">
              {currentAdmin.role === 'super_admin' ? 'সুপার অ্যাডমিন প্যানেল' : 'অ্যাডমিন প্যানেল'}
            </p>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              {siteContent.orgName} — ব্যবস্থাপনা ড্যাশবোর্ড
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-semibold text-slate-900">{currentAdmin.displayName}</p>
              <p className="text-xs text-slate-500">{currentAdmin.email}</p>
            </div>
            <button
              type="button"
              onClick={() => void signOut(auth)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-800 text-xs font-semibold text-slate-700 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>লগআউট</span>
            </button>
          </div>
        </div>

        {/* Admin Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-2 overflow-x-auto pb-3">
          {navItems
            .filter((t) => t.visible)
            .map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  activeTab === tab.id
                    ? 'bg-emerald-800 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span className="px-1.5 py-0.5 rounded-md text-xs bg-amber-400 text-emerald-950 font-bold tabular-nums">
                    {toBengaliDigits(tab.badge)}
                  </span>
                )}
              </button>
            ))}
        </div>
      </div>

      {/* Main Admin Workspace */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl bg-white border border-slate-200 p-5">
                <p className="text-xs font-semibold text-slate-500">সক্রিয় সদস্য</p>
                <p className="font-display text-3xl font-bold text-emerald-900 mt-1 tabular-nums">
                  {toBengaliDigits(stats.activeMembers)} জন
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-slate-200 p-5">
                <p className="text-xs font-semibold text-slate-500">অপেক্ষমাণ আবেদন</p>
                <p className="font-display text-3xl font-bold text-amber-700 mt-1 tabular-nums">
                  {toBengaliDigits(stats.pendingApps)} টি
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-slate-200 p-5">
                <p className="text-xs font-semibold text-slate-500">অপঠিত যোগাযোগ বার্তা</p>
                <p className="font-display text-3xl font-bold text-slate-900 mt-1 tabular-nums">
                  {toBengaliDigits(stats.unreadMessages)} টি
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-slate-200 p-5">
                <p className="text-xs font-semibold text-slate-500">মোট বিভাগ</p>
                <p className="font-display text-3xl font-bold text-slate-900 mt-1 tabular-nums">
                  {toBengaliDigits(stats.departmentsCount)} টি
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-6">
              <h2 className="font-display font-bold text-lg text-slate-900 mb-4 flex items-center gap-2">
                <Activity className="w-5 h-5 text-emerald-700" />
                <span>সাম্প্রতিক প্রশাসনিক কার্যক্রম</span>
              </h2>
              {auditLogs.length === 0 ? (
                <p className="text-sm text-slate-500">এখনো কোনো কার্যক্রম নথিভুক্ত হয়নি।</p>
              ) : (
                <div className="divide-y divide-slate-100 text-sm">
                  {auditLogs.slice(0, 8).map((log) => (
                    <div key={log.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-medium text-slate-900">{log.summary}</p>
                        <p className="text-xs text-slate-500">{log.actorEmail}</p>
                      </div>
                      <span className="text-xs text-slate-500">{log.action}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'members' && currentAdmin.canManageMembers && (
          <AdminMembersTab
            members={allMembers}
            departments={allDepartments}
            siteContent={siteContent}
            canEditContent={currentAdmin.canEditContent}
          />
        )}

        {activeTab === 'applications' && currentAdmin.canReviewApplications && (
          <AdminApplicationsTab applications={applications} departments={allDepartments} />
        )}

        {activeTab === 'content' && currentAdmin.canEditContent && (
          <AdminContentTab siteContent={siteContent} />
        )}

        {activeTab === 'messages' && (
          <div className="space-y-4">
            {messages.length === 0 ? (
              <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center text-sm text-slate-600">
                কোনো যোগাযোগ বার্তা পাওয়া যায়নি।
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-display font-bold text-base text-slate-900">
                          {msg.subject}
                        </h3>
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-semibold ${
                            msg.status === 'unread'
                              ? 'bg-amber-50 text-amber-800 border border-amber-200'
                              : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          }`}
                        >
                          {msg.status === 'unread'
                            ? 'অপঠিত'
                            : msg.status === 'replied'
                              ? 'উত্তর দেওয়া হয়েছে'
                              : 'পঠিত'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1 tabular-nums">
                        প্রেরক: {msg.name} · মোবাইল:{' '}
                        <a
                          href={`tel:${normalizePhoneForTel(msg.phone)}`}
                          className="text-emerald-800 font-semibold hover:underline"
                        >
                          {msg.phone}
                        </a>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {msg.status === 'unread' && (
                        <button
                          type="button"
                          onClick={() => void updateMessageStatus(msg.id, 'read')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-emerald-50 text-xs font-semibold"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>পঠিত চিহ্নিত করুন</span>
                        </button>
                      )}
                      {currentAdmin.role === 'super_admin' && (
                        <button
                          type="button"
                          onClick={() => void deleteContactMessage(msg.id)}
                          className="p-2 rounded-lg border border-slate-200 hover:bg-rose-50 text-rose-700"
                          aria-label="বার্তা মুছুন"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {msg.message}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'admins' && currentAdmin.role === 'super_admin' && (
          <div className="space-y-6">
            <form
              onSubmit={handleInviteAdmin}
              className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4"
            >
              <h3 className="font-display font-bold text-lg text-slate-900 flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-emerald-800" />
                <span>নতুন অ্যাডমিন ও অনুমতি যুক্ত করুন</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">Google ইমেইল *</label>
                  <input
                    type="email"
                    required
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="example@gmail.com"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">নাম (ঐচ্ছিক)</label>
                  <input
                    type="text"
                    value={inviteName}
                    onChange={(e) => setInviteName(e.target.value)}
                    placeholder="সহকারী অ্যাডমিনের নাম"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-800 mb-1">ভূমিকা</label>
                  <select
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value as AdminRole)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white"
                  >
                    <option value="editor">সীমিত অ্যাডমিন (Editor)</option>
                    <option value="super_admin">সুপার অ্যাডমিন</option>
                  </select>
                </div>
              </div>

              {inviteRole === 'editor' && (
                <div className="flex flex-wrap gap-5 pt-1 text-xs text-slate-700">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={permMembers}
                      onChange={(e) => setPermMembers(e.target.checked)}
                    />
                    <span>সদস্য ও বিভাগ পরিচালনা</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={permApps}
                      onChange={(e) => setPermApps(e.target.checked)}
                    />
                    <span>আবেদন যাচাই ও অনুমোদন</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={permContent}
                      onChange={(e) => setPermContent(e.target.checked)}
                    />
                    <span>সাইট কনটেন্ট পরিবর্তন</span>
                  </label>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={inviting}
                  className="px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold disabled:opacity-60"
                >
                  {inviting ? 'যুক্ত হচ্ছে...' : 'অ্যাডমিন আমন্ত্রণ যুক্ত করুন'}
                </button>
              </div>
            </form>

            {/* Active & Pending Admins */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {adminsList.map((adm) => (
                <div
                  key={adm.id}
                  className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-slate-900">{adm.displayName || adm.email}</p>
                      <p className="text-xs text-slate-500">{adm.email}</p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {adm.role === 'super_admin' ? 'সুপার অ্যাডমিন' : 'সীমিত অ্যাডমিন'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-slate-700">
                    <label className="inline-flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={adm.canManageMembers}
                        disabled={adm.role === 'super_admin'}
                        onChange={(e) =>
                          void updateAdminPermissions({
                            ...adm,
                            canManageMembers: e.target.checked,
                          })
                        }
                      />
                      <span>সদস্য</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={adm.canReviewApplications}
                        disabled={adm.role === 'super_admin'}
                        onChange={(e) =>
                          void updateAdminPermissions({
                            ...adm,
                            canReviewApplications: e.target.checked,
                          })
                        }
                      />
                      <span>আবেদন</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={adm.canEditContent}
                        disabled={adm.role === 'super_admin'}
                        onChange={(e) =>
                          void updateAdminPermissions({
                            ...adm,
                            canEditContent: e.target.checked,
                          })
                        }
                      />
                      <span>কনটেন্ট</span>
                    </label>
                  </div>
                  {adm.id !== firebaseUser.uid && (
                    <button
                      type="button"
                      onClick={() => void revokeAdminUser(adm, false)}
                      className="text-xs font-semibold text-rose-700 hover:underline"
                    >
                      অনুমতি প্রত্যাহার করুন
                    </button>
                  )}
                </div>
              ))}

              {adminInvites.map((inv) => (
                <div
                  key={inv.id}
                  className="rounded-2xl bg-amber-50/50 border border-amber-200 p-5 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-semibold text-slate-900">{inv.displayName || inv.email}</p>
                      <p className="text-xs text-slate-600">{inv.email}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded text-xs font-semibold bg-amber-100 text-amber-900">
                      সাইন-ইন অপেক্ষমাণ
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void revokeAdminUser(inv, true)}
                    className="text-xs font-semibold text-rose-700 hover:underline"
                  >
                    আমন্ত্রণ বাতিল করুন
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'backup' && (
          <div className="space-y-6">
            <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
              <div className="flex items-start gap-3">
                <DatabaseBackup className="w-6 h-6 text-emerald-800 shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-display font-bold text-lg text-slate-900">
                    ডেটা ব্যাকআপ ও পুনরুদ্ধার (Backup & Data Recovery)
                  </h3>
                  <p className="text-sm text-slate-600 mt-1">
                    সকল সদস্যের তথ্য, বিভাগ, আবেদন ও ওয়েবসাইট কনটেন্ট JSON ফরম্যাটে সংরক্ষণ করুন
                    অথবা পূর্বের ব্যাকআপ ফাইল থেকে পুনরুদ্ধার করুন।
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  disabled={backupBusy}
                  onClick={() => void handleExportBackup()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold disabled:opacity-60"
                >
                  <Download className="w-4 h-4" />
                  <span>সম্পূর্ণ ব্যাকআপ ডাউনলোড (.json)</span>
                </button>

                {currentAdmin.role === 'super_admin' && (
                  <label className="cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold">
                    <Upload className="w-4 h-4 text-emerald-800" />
                    <span>ব্যাকআপ থেকে পুনরুদ্ধার করুন</span>
                    <input
                      type="file"
                      accept=".json,application/json"
                      onChange={handleRestoreBackup}
                      className="sr-only"
                    />
                  </label>
                )}
              </div>

              {backupNotice && (
                <p className="text-sm font-medium text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5">
                  {backupNotice}
                </p>
              )}
            </div>

            <div className="rounded-2xl bg-white border border-slate-200 p-6">
              <h3 className="font-display font-bold text-lg text-slate-900 mb-4">
                কার্যক্রম লগ (Activity Log)
              </h3>
              {auditLogs.length === 0 ? (
                <p className="text-sm text-slate-500">কোনো লগ সংরক্ষিত নেই।</p>
              ) : (
                <div className="divide-y divide-slate-100 text-sm">
                  {auditLogs.map((log) => (
                    <div key={log.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-medium text-slate-900">{log.summary}</p>
                        <p className="text-xs text-slate-500">
                          {log.actorEmail} · {log.targetType}
                        </p>
                      </div>
                      <span className="px-2.5 py-0.5 rounded bg-slate-100 text-slate-700 text-xs font-medium">
                        {log.action}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
