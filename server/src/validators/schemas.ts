import { z } from 'zod';
import { isSafeHttpOrRelativeUrl } from '../utils/security.js';

const optionalUrl = z
  .string()
  .trim()
  .refine((v) => isSafeHttpOrRelativeUrl(v), {
    message: 'URL invalide ou non sécurisée (seuls http://, https:// ou / sont autorisés)',
  })
  .optional()
  .default('');

const optionalEmail = z
  .string()
  .trim()
  .refine((v) => !v || z.string().email().safeParse(v).success, {
    message: 'Adresse e-mail invalide',
  })
  .optional()
  .default('');

export const mediaRefSchema = z.object({
  url: z.string().trim().min(1),
  publicId: z.string().trim().optional(),
  alt: z.string().trim().max(240).optional().default(''),
  caption: z.string().trim().max(400).optional().default(''),
  filename: z.string().trim().max(240).optional(),
  provider: z.enum(['cloudinary', 'local', 'external']).optional().default('local'),
});

// Auth
export const loginSchema = z.object({
  email: z.string().trim().email('Adresse e-mail invalide'),
  password: z.string().min(1, 'Mot de passe requis'),
});

export const setupAdminSchema = z.object({
  name: z.string().trim().min(2, 'Nom requis').max(120),
  email: z.string().trim().email('Adresse e-mail invalide'),
  password: z
    .string()
    .min(10, 'Le mot de passe doit contenir au moins 10 caractères')
    .max(128),
  setupToken: z.string().trim().optional().default(''),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Adresse e-mail invalide'),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(10, 'Jeton invalide'),
  password: z.string().min(10, 'Le mot de passe doit contenir au moins 10 caractères').max(128),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Mot de passe actuel requis'),
  newPassword: z.string().min(10, 'Le nouveau mot de passe doit contenir au moins 10 caractères').max(128),
});

export const verifyOtpSchema = z.object({
  challengeToken: z.string().trim().min(10, 'Session de vérification invalide'),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Le code OTP doit contenir exactement 6 chiffres'),
});

export const resendOtpSchema = z.object({
  challengeToken: z.string().trim().min(10, 'Session de vérification invalide'),
});

export const toggleOtpSchema = z.object({
  enabled: z.boolean(),
  currentPassword: z.string().min(1, 'Mot de passe actuel requis pour modifier la 2FA'),
});

// Projects
export const projectCategoryEnum = z.enum([
  'web-development',
  'data-ai',
  'business-solutions',
  'ui-ux-design',
  'prototypes-concepts',
]);

export const projectStatusEnum = z.enum([
  'deployed',
  'completed',
  'developed-not-deployed',
  'prototype',
  'conceptual',
  'concept-not-deployed',
]);

export const caseStudySectionSchema = z.object({
  key: z.string().trim().min(1),
  title: z.string().trim().min(1).max(200),
  content: z.string().trim().min(1).max(12000),
});

export const architectureLayerSchema = z.object({
  id: z.string().trim().min(1),
  label: z.string().trim().min(1).max(120),
  subtitle: z.string().trim().max(240).optional().default(''),
  items: z.array(z.string().trim().min(1).max(120)).default([]),
  accent: z.enum(['blue', 'cyan', 'slate', 'indigo']).optional().default('blue'),
});

export const projectSchema = z.object({
  title: z.string().trim().min(2, 'Titre requis').max(160),
  slug: z.string().trim().max(140).optional(),
  shortDescription: z.string().trim().min(10, 'Description courte requise (min 10 caractères)').max(500),
  fullDescription: z.string().trim().max(20000).optional().default(''),
  problem: z.string().trim().max(8000).optional().default(''),
  objectives: z.array(z.string().trim().min(1)).default([]),
  solution: z.string().trim().max(12000).optional().default(''),
  features: z.array(z.string().trim().min(1)).default([]),
  contributions: z.array(z.string().trim().min(1)).default([]),
  technologies: z.array(z.string().trim().min(1)).default([]),
  category: projectCategoryEnum,
  participationType: z.string().trim().min(2).max(160).default('Projet personnel'),
  role: z.string().trim().max(300).optional().default(''),
  status: projectStatusEnum,
  statusLabel: z.string().trim().max(120).optional(),
  disclaimer: z.string().trim().max(600).optional().default(''),
  note: z.string().trim().max(600).optional().default(''),
  coverImage: mediaRefSchema.nullable().optional(),
  gallery: z.array(mediaRefSchema).default([]),
  demoUrl: optionalUrl,
  githubUrl: optionalUrl,
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  isCaseStudy: z.boolean().default(false),
  caseStudySections: z.array(caseStudySectionSchema).default([]),
  architectureLayers: z.array(architectureLayerSchema).default([]),
  priority: z.coerce.number().int().min(-100).max(1000).default(0),
  displayOrder: z.coerce.number().int().min(0).max(10000).default(0),
});

export const projectPatchSchema = projectSchema.partial();

// Experiences
export const experienceSchema = z.object({
  organization: z.string().trim().min(2, 'Organisation requise').max(160),
  role: z.string().trim().min(2, 'Poste requis').max(160),
  period: z.string().trim().max(120).optional().default(''),
  location: z.string().trim().max(120).optional().default(''),
  type: z.string().trim().max(120).optional().default('Expérience professionnelle'),
  description: z.string().trim().max(4000).optional().default(''),
  responsibilities: z.array(z.string().trim().min(1)).default([]),
  contributions: z.array(z.string().trim().min(1)).default([]),
  technologies: z.array(z.string().trim().min(1)).default([]),
  periodNote: z.string().trim().max(300).optional().default(''),
  isPublished: z.boolean().default(true),
  displayOrder: z.coerce.number().int().min(0).max(10000).default(0),
});

// Education
export const educationSchema = z.object({
  title: z.string().trim().min(2, 'Intitulé requis').max(200),
  institution: z.string().trim().max(200).optional().default(''),
  period: z.string().trim().max(120).optional().default(''),
  category: z
    .enum(['diploma', 'certification', 'attestation', 'seminar', 'training'])
    .default('diploma'),
  status: z.string().trim().max(120).optional().default(''),
  description: z.string().trim().max(4000).optional().default(''),
  isEditableNotice: z.string().trim().max(400).optional().default(''),
  credentialUrl: optionalUrl,
  isPublished: z.boolean().default(true),
  displayOrder: z.coerce.number().int().min(0).max(10000).default(0),
});

// Skills
export const skillCategorySchema = z.object({
  name: z.string().trim().min(2, 'Nom de catégorie requis').max(120),
  slug: z.string().trim().max(120).optional(),
  description: z.string().trim().max(600).optional().default(''),
  icon: z.string().trim().max(60).optional().default('code'),
  displayOrder: z.coerce.number().int().min(0).max(10000).default(0),
  isPublished: z.boolean().default(true),
});

export const skillSchema = z.object({
  name: z.string().trim().min(1, 'Nom de compétence requis').max(120),
  category: z.string().trim().min(1, 'Catégorie requise'),
  description: z.string().trim().max(400).optional().default(''),
  displayOrder: z.coerce.number().int().min(0).max(10000).default(0),
  isPublished: z.boolean().default(true),
});

// Profile
export const profileSchema = z.object({
  fullName: z.string().trim().min(2).max(160),
  brandName: z.string().trim().min(1).max(60).default('FAYOMI'),
  logoMarkLetter: z.string().trim().min(1).max(4).optional().default('F'),
  logoDark: mediaRefSchema.nullable().optional(),
  logoLight: mediaRefSchema.nullable().optional(),
  title: z.string().trim().min(2).max(200),
  headline: z.string().trim().min(5).max(500),
  editorialIntro: z.string().trim().max(2000).optional().default(''),
  shortDomains: z.array(z.string().trim().min(1)).default([]),
  biography: z.array(z.string().trim().min(1)).default([]),
  vision: z.string().trim().max(3000).optional().default(''),
  pedagogySummary: z.string().trim().max(3000).optional().default(''),
  nationality: z.string().trim().max(80).optional().default('Béninoise'),
  location: z.string().trim().max(120).optional().default('Bénin'),
  email: optionalEmail,
  whatsapp: z.string().trim().max(120).optional().default(''),
  linkedin: optionalUrl,
  github: optionalUrl,
  photo: mediaRefSchema.nullable().optional(),
  cv: mediaRefSchema.nullable().optional(),
  availability: z.object({
    available: z.boolean().default(true),
    label: z.string().trim().max(160).default(''),
    note: z.string().trim().max(400).optional().default(''),
  }),
  expertise: z
    .array(
      z.object({
        title: z.string().trim().min(2).max(120),
        subtitle: z.string().trim().max(160).optional().default(''),
        description: z.string().trim().min(5).max(800),
        icon: z.string().trim().max(60).optional().default('layers'),
      }),
    )
    .default([]),
});

// Contact message
export const contactMessageSchema = z.object({
  name: z.string().trim().min(2, 'Veuillez indiquer votre nom').max(120),
  email: z.string().trim().email('Adresse e-mail invalide').max(180),
  subject: z.string().trim().min(3, 'Veuillez indiquer un sujet').max(200),
  message: z
    .string()
    .trim()
    .min(10, 'Votre message doit contenir au moins 10 caractères')
    .max(5000),
  website: z.string().max(0, 'Requête invalide').optional().default(''),
  visitorId: z.string().trim().max(100).optional().default(''),
});

export const analyticsPageviewSchema = z.object({
  visitorId: z.string().trim().min(4).max(100),
  sessionId: z.string().trim().min(4).max(100),
  path: z.string().trim().min(1).max(300),
  pageTitle: z.string().trim().max(200).optional().default(''),
  referrer: z.string().trim().max(500).optional().default(''),
  language: z.string().trim().max(20).optional().default(''),
  screenWidth: z.coerce.number().int().min(0).max(10000).optional(),
  screenHeight: z.coerce.number().int().min(0).max(10000).optional(),
  timezone: z.string().trim().max(60).optional().default(''),
});

export const messageStatusSchema = z.object({
  status: z.enum(['unread', 'read', 'archived']),
});

// Settings
export const siteSettingsSchema = z.object({
  siteTitle: z.string().trim().min(2).max(160),
  siteTagline: z.string().trim().max(240).optional().default(''),
  metaDescription: z.string().trim().max(500).optional().default(''),
  metaKeywords: z.array(z.string().trim().min(1)).default([]),
  defaultTheme: z.enum(['dark', 'light']).default('dark'),
  ogImage: mediaRefSchema.nullable().optional(),
  contactEmail: optionalEmail,
  whatsapp: z.string().trim().max(120).optional().default(''),
  whatsappEnabled: z.boolean().default(true),
  whatsappDefaultMessage: z.string().trim().max(400).optional().default(''),
  linkedin: optionalUrl,
  github: optionalUrl,
  location: z.string().trim().max(120).optional().default('Bénin'),
  footerText: z.string().trim().max(500).optional().default(''),
  availabilityEnabled: z.boolean().default(true),
  heroCarouselAutoplay: z.boolean().optional().default(true),
  heroCarouselIntervalMs: z.coerce.number().int().min(3000).max(30000).optional().default(6500),
  heroIncludeDefaultSlide: z.boolean().optional().default(true),
  heroTimezone: z.string().trim().min(1).max(80).optional().default('Africa/Porto-Novo'),
});

// Hero Seasonal Campaigns
const optionalDateInput = z
  .union([z.string().trim(), z.date(), z.null(), z.undefined()])
  .transform((val) => {
    if (!val) return null;
    const d = val instanceof Date ? val : new Date(val);
    return Number.isNaN(d.getTime()) ? null : d;
  });

export const heroCampaignSchema = z
  .object({
    title: z.string().trim().min(2, 'Nom de campagne requis').max(140),
    publishMode: z.enum(['draft', 'immediate', 'scheduled']).default('draft'),
    isEnabled: z.boolean().default(true),
    startAt: optionalDateInput,
    endAt: optionalDateInput,
    repeatYearly: z.boolean().default(false),
    priority: z.coerce.number().int().min(-100).max(1000).default(10),
    displayMode: z.enum(['carousel-with-default', 'replace-hero']).default('carousel-with-default'),
    badgeLabel: z.string().trim().max(80).optional().default(''),
    headline: z.string().trim().max(220).optional().default(''),
    subtitle: z.string().trim().max(500).optional().default(''),
    ctaLabel: z.string().trim().max(60).optional().default(''),
    ctaUrl: optionalUrl,
    secondaryCtaLabel: z.string().trim().max(60).optional().default(''),
    secondaryCtaUrl: optionalUrl,
    backgroundImage: mediaRefSchema.nullable().optional(),
    backgroundImageMobile: mediaRefSchema.nullable().optional(),
    portraitOverride: mediaRefSchema.nullable().optional(),
    logoOverride: mediaRefSchema.nullable().optional(),
    overlayOpacity: z.coerce.number().min(0).max(90).default(55),
    accentColor: z
      .string()
      .trim()
      .regex(/^#[0-9a-fA-F]{3,8}$/, 'Couleur hexadécimale invalide')
      .default('#2563EB'),
    visualEffect: z.enum(['none', 'snow', 'sparkles', 'confetti', 'petals']).default('none'),
  })
  .superRefine((data, ctx) => {
    if (data.publishMode === 'scheduled') {
      if (!data.startAt) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['startAt'],
          message: 'Une date de début est requise pour programmer une campagne.',
        });
      }
      if (!data.endAt) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['endAt'],
          message: 'Une date de fin est requise pour programmer une campagne.',
        });
      }
    }
    if (data.startAt && data.endAt && !data.repeatYearly && data.endAt <= data.startAt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endAt'],
        message: 'La date de fin doit être postérieure à la date de début.',
      });
    }
  });
