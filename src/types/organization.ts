export interface HighlightItem {
  id: string;
  title: string;
  description: string;
  iconKey: string;
}

export interface SiteContent {
  orgName: string;
  orgLocationTag: string;
  orgTagline: string;
  logoUrl: string;
  topAddress: string;
  topPhone: string;
  topExtraInfo: string;
  heroKicker: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  donationUrl: string;
  aboutIntroTitle: string;
  aboutIntroText: string;
  aboutBackgroundTitle: string;
  aboutBackgroundText: string;
  aboutImageUrl: string;
  missionTitle: string;
  missionText: string;
  visionTitle: string;
  visionText: string;
  programsTitle: string;
  programs: string[];
  highlights: HighlightItem[];
  contactAddress: string;
  contactPhone: string;
  contactEmail: string;
  contactWhatsapp: string;
  contactStatement: string;
  footerAbout: string;
  footerCopyright: string;
  facebookUrl: string;
  youtubeUrl: string;
  presidentSignatureName: string;
  updatedAt?: unknown;
  updatedBy?: string;
}

export interface Department {
  id: string;
  name: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MemberPublic {
  id: string;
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
  publicPhone: string;
  publicAddress: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MemberPrivatePii {
  phone: string;
  address: string;
  dateOfBirth: string;
  education: string;
  profession: string;
  notes: string;
  updatedAt?: unknown;
}

export interface MemberCombined extends MemberPublic {
  privateDetails?: MemberPrivatePii;
}

export type ApplicationStatus = 'pending' | 'approved' | 'rejected';

export interface MemberApplication {
  id: string;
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
  status: ApplicationStatus;
  adminNote: string;
  reviewedBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type MessageStatus = 'unread' | 'read' | 'replied';

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  subject: string;
  message: string;
  status: MessageStatus;
  createdAt?: unknown;
}

export type AdminRole = 'super_admin' | 'editor';

export interface AdminUser {
  id: string;
  email: string;
  displayName: string;
  role: AdminRole;
  canManageMembers: boolean;
  canReviewApplications: boolean;
  canEditContent: boolean;
  addedBy?: string;
  inviteId?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AuditLog {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId?: string;
  summary: string;
  createdAt?: unknown;
}

export type ActiveView = 'public' | 'admin';
