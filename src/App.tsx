import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { AdminPanel } from './components/admin/AdminPanel';
import { AboutSection } from './components/AboutSection';
import { ApplicationFormSection } from './components/ApplicationFormSection';
import { ContactSection } from './components/ContactSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroBanner } from './components/HeroBanner';
import { MembersSection } from './components/MembersSection';
import { SmartIdCardModal } from './components/SmartIdCardModal';
import { DEFAULT_SITE_CONTENT, EXAMPLE_DEPARTMENTS } from './constants/defaultContent';
import { auth } from './firebase';
import {
  resolveCurrentAdminAccess,
  subscribePublicDepartments,
  subscribePublicMembers,
  subscribeSiteContent,
} from './services/firestoreService';
import { ActiveView, AdminUser, Department, MemberPublic, SiteContent } from './types/organization';
import { extractMemberIdFromSearch } from './utils/memberLogic';

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('public');
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [departments, setDepartments] = useState<Department[]>(EXAMPLE_DEPARTMENTS);
  const [members, setMembers] = useState<MemberPublic[]>([]);
  const [membersLoading, setMembersLoading] = useState(true);
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(() =>
    typeof window !== 'undefined' ? extractMemberIdFromSearch(window.location.search) : null
  );

  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [currentAdmin, setCurrentAdmin] = useState<AdminUser | null>(null);
  const [adminChecking, setAdminChecking] = useState(false);
  const [, setAuthRefreshTick] = useState(0);

  useEffect(() => {
    const unsubSite = subscribeSiteContent(
      (content) => setSiteContent(content),
      () => setSiteContent(DEFAULT_SITE_CONTENT)
    );

    const unsubDepts = subscribePublicDepartments(
      (list, fromDb) => {
        if (fromDb) setDepartments(list);
        else setDepartments(EXAMPLE_DEPARTMENTS);
      },
      () => setDepartments(EXAMPLE_DEPARTMENTS)
    );

    const unsubMembers = subscribePublicMembers(
      (list) => {
        setMembers(list);
        setMembersLoading(false);
      },
      () => setMembersLoading(false)
    );

    return () => {
      unsubSite();
      unsubDepts();
      unsubMembers();
    };
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setSelectedMemberId(extractMemberIdFromSearch(window.location.search));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthLoading(false);

      if (!user) {
        setCurrentAdmin(null);
        setAdminChecking(false);
        return;
      }

      setAdminChecking(true);
      try {
        const adminRecord = await resolveCurrentAdminAccess();
        setCurrentAdmin(adminRecord);
      } catch {
        setCurrentAdmin(null);
      } finally {
        setAdminChecking(false);
      }
    });

    return () => unsubAuth();
  }, []);

  const handleRecheckAuth = useCallback(async () => {
    const user = auth.currentUser;
    if (!user) return;
    setAdminChecking(true);
    try {
      await user.reload();
      await user.getIdToken(true);
      setFirebaseUser(auth.currentUser);
      setAuthRefreshTick((t) => t + 1);
      const adminRecord = await resolveCurrentAdminAccess();
      setCurrentAdmin(adminRecord);
    } catch {
      setCurrentAdmin(null);
    } finally {
      setAdminChecking(false);
    }
  }, []);

  const selectedMember = useMemo(
    () => (selectedMemberId ? members.find((m) => m.id === selectedMemberId && m.isActive) ?? null : null),
    [members, selectedMemberId]
  );

  const handleOpenMemberCard = useCallback((member: MemberPublic) => {
    setSelectedMemberId(member.id);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('member', member.id);
      window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
    }
  }, []);

  const handleCloseMemberCard = useCallback(() => {
    setSelectedMemberId(null);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (url.searchParams.has('member')) {
        url.searchParams.delete('member');
        window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
      }
    }
  }, []);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <Header
          siteContent={siteContent}
          activeView={activeView}
          onNavigateSection={scrollToSection}
          onSwitchView={(view) => {
            setActiveView(view);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          currentAdmin={currentAdmin}
        />

        {activeView === 'admin' ? (
          <main className="flex-1">
            <AdminPanel
              firebaseUser={firebaseUser}
              authLoading={authLoading}
              currentAdmin={currentAdmin}
              adminChecking={adminChecking}
              siteContent={siteContent}
              onBackToSite={() => setActiveView('public')}
              onRecheckAuth={handleRecheckAuth}
            />
          </main>
        ) : (
          <main className="flex-1">
            <HeroBanner
              siteContent={siteContent}
              onApplyClick={() => scrollToSection('apply')}
              onMembersClick={() => scrollToSection('members')}
            />
            <AboutSection siteContent={siteContent} />
            <MembersSection
              members={members}
              departments={departments}
              siteContent={siteContent}
              loading={membersLoading}
              onSelectMember={handleOpenMemberCard}
              onApplyClick={() => scrollToSection('apply')}
              onAdminClick={() => {
                setActiveView('admin');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
            <ApplicationFormSection />
            <ContactSection siteContent={siteContent} />
          </main>
        )}

        <SmartIdCardModal
          memberId={activeView === 'public' ? selectedMemberId : null}
          member={selectedMember}
          loading={membersLoading}
          siteContent={siteContent}
          onClose={handleCloseMemberCard}
        />

        <Footer
          siteContent={siteContent}
          onNavigateSection={(sectionId) => {
            if (activeView !== 'public') {
              setActiveView('public');
              setTimeout(() => scrollToSection(sectionId), 80);
            } else {
              scrollToSection(sectionId);
            }
          }}
          onAdminClick={() => {
            setActiveView('admin');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      </div>
    </ErrorBoundary>
  );
}
