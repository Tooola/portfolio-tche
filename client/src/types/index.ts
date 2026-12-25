export interface MediaRef {
  url: string;
  publicId?: string;
  alt?: string;
  caption?: string;
  filename?: string;
  provider?: 'cloudinary' | 'local' | 'external';
}

export type ProjectCategory =
  | 'web-development'
  | 'data-ai'
  | 'business-solutions'
  | 'ui-ux-design'
  | 'prototypes-concepts';

export type ProjectStatus =
  | 'deployed'
  | 'completed'
  | 'developed-not-deployed'
  | 'prototype'
  | 'conceptual'
  | 'concept-not-deployed';

export interface CaseStudySection {
  key: string;
  title: string;
  content: string;
}

export interface ArchitectureLayer {
  id: string;
  label: string;
  subtitle: string;
  items: string[];
  accent?: 'blue' | 'cyan' | 'slate' | 'indigo';
}

export interface Project {
  _id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  problem: string;
  objectives: string[];
  solution: string;
  features: string[];
  contributions: string[];
  technologies: string[];
  category: ProjectCategory;
  participationType: string;
  role: string;
  status: ProjectStatus;
  statusLabel?: string;
  disclaimer?: string;
  note?: string;
  coverImage?: MediaRef | null;
  gallery: MediaRef[];
  demoUrl?: string;
  githubUrl?: string;
  isFeatured: boolean;
  isPublished: boolean;
  isCaseStudy: boolean;
  caseStudySections: CaseStudySection[];
  architectureLayers: ArchitectureLayer[];
  priority: number;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface Experience {
  _id: string;
  organization: string;
  role: string;
  period: string;
  location: string;
  type: string;
  description: string;
  responsibilities: string[];
  contributions: string[];
  technologies: string[];
  periodNote?: string;
  isPublished: boolean;
  displayOrder: number;
}

export type EducationCategory = 'diploma' | 'certification' | 'attestation' | 'seminar' | 'training';

export interface Education {
  _id: string;
  title: string;
  institution: string;
  period: string;
  category: EducationCategory;
  status: string;
  description: string;
  isEditableNotice?: string;
  credentialUrl?: string;
  isPublished: boolean;
  displayOrder: number;
}

export interface Skill {
  _id: string;
  name: string;
  category: string;
  description: string;
  displayOrder: number;
  isPublished: boolean;
}

export interface SkillCategory {
  _id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  displayOrder: number;
  isPublished: boolean;
  skills?: Skill[];
}

export interface ExpertiseItem {
  title: string;
  subtitle: string;
  description: string;
  icon: string;
}

export interface Profile {
  _id?: string;
  fullName: string;
  brandName: string;
  logoMarkLetter?: string;
  logoDark?: MediaRef | null;
  logoLight?: MediaRef | null;
  title: string;
  headline: string;
  editorialIntro: string;
  shortDomains: string[];
  biography: string[];
  vision: string;
  pedagogySummary: string;
  nationality: string;
  location: string;
  email: string;
  whatsapp: string;
  linkedin: string;
  github: string;
  photo?: MediaRef | null;
  cv?: MediaRef | null;
  availability: {
    available: boolean;
    label: string;
    note: string;
  };
  expertise: ExpertiseItem[];
}

export interface SiteSettings {
  _id?: string;
  siteTitle: string;
  siteTagline: string;
  metaDescription: string;
  metaKeywords: string[];
  defaultTheme: 'dark' | 'light';
  ogImage?: MediaRef | null;
  contactEmail: string;
  whatsapp: string;
  whatsappEnabled: boolean;
  whatsappDefaultMessage: string;
  linkedin: string;
  github: string;
  location: string;
  footerText: string;
  availabilityEnabled: boolean;
  heroCarouselAutoplay?: boolean;
  heroCarouselIntervalMs?: number;
  heroIncludeDefaultSlide?: boolean;
  heroTimezone?: string;
}

export type CampaignPublishMode = 'draft' | 'immediate' | 'scheduled';
export type CampaignDisplayMode = 'carousel-with-default' | 'replace-hero';
export type CampaignVisualEffect = 'none' | 'snow' | 'sparkles' | 'confetti' | 'petals';
export type ComputedCampaignStatus = 'active' | 'scheduled' | 'expired' | 'draft' | 'paused';

export interface HeroCampaign {
  _id: string;
  title: string;
  publishMode: CampaignPublishMode;
  isEnabled: boolean;
  startAt?: string | null;
  endAt?: string | null;
  repeatYearly: boolean;
  priority: number;
  displayMode: CampaignDisplayMode;
  badgeLabel: string;
  headline: string;
  subtitle: string;
  ctaLabel: string;
  ctaUrl: string;
  secondaryCtaLabel: string;
  secondaryCtaUrl: string;
  backgroundImage?: MediaRef | null;
  backgroundImageMobile?: MediaRef | null;
  portraitOverride?: MediaRef | null;
  logoOverride?: MediaRef | null;
  overlayOpacity: number;
  accentColor: string;
  visualEffect: CampaignVisualEffect;
  computedStatus?: ComputedCampaignStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface HeroCarouselConfig {
  autoplay: boolean;
  intervalMs: number;
  includeDefaultSlide: boolean;
  timeZone: string;
}

export interface AnalyticsVisitItem {
  _id: string;
  visitorId: string;
  sessionId: string;
  path: string;
  pageTitle: string;
  referrerSource: string;
  deviceType: 'mobile' | 'tablet' | 'desktop';
  os: string;
  browser: string;
  language: string;
  screenWidth?: number;
  screenHeight?: number;
  country: string;
  region: string;
  city: string;
  timezone: string;
  durationSeconds: number;
  identifiedName?: string;
  identifiedEmail?: string;
  createdAt: string;
  lastSeenAt: string;
}

export interface AnalyticsResponse {
  range: string;
  summary: {
    totalViews: number;
    uniqueVisitors: number;
    activeNow: number;
    identifiedVisitors: number;
    avgDurationSeconds: number;
    totalDurationSeconds: number;
  };
  topPages: Array<{ path: string; views: number; avgDurationSeconds: number }>;
  devices: Array<{ label: string; count: number }>;
  browsers: Array<{ label: string; count: number }>;
  operatingSystems: Array<{ label: string; count: number }>;
  countries: Array<{ label: string; count: number }>;
  cities: Array<{ city: string; country: string; count: number }>;
  referrers: Array<{ label: string; count: number }>;
  dailySeries: Array<{ date: string; views: number; uniqueVisitors: number }>;
  recentVisits: AnalyticsVisitItem[];
}

export type MessageStatus = 'unread' | 'read' | 'archived';

export interface ContactMessage {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: MessageStatus;
  readAt?: string;
  createdAt: string;
}

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: 'superadmin' | 'admin';
  isActive: boolean;
  otpEnabled?: boolean;
  lastLoginAt?: string;
}

export interface AuditLogItem {
  _id: string;
  email: string;
  action: string;
  status: 'success' | 'warning' | 'danger';
  details: string;
  ipHash?: string;
  createdAt: string;
}

export interface DashboardStats {
  counts: {
    totalProjects: number;
    deployedProjects: number;
    draftProjects: number;
    featuredProjects: number;
    totalExperiences: number;
    totalEducation: number;
    totalSkills: number;
    totalSkillCategories: number;
    totalMessages: number;
    unreadMessages: number;
    totalMedia: number;
  };
  recentMessages: Pick<ContactMessage, '_id' | 'name' | 'email' | 'subject' | 'status' | 'createdAt'>[];
  recentProjects: Pick<Project, '_id' | 'title' | 'slug' | 'status' | 'isPublished' | 'isFeatured' | 'category' | 'updatedAt'>[];
}
