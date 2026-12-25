import crypto from 'node:crypto';
import type { Request, Response } from 'express';
import { Project } from '../models/Project.js';
import { Experience } from '../models/Experience.js';
import { Education } from '../models/Education.js';
import { SkillCategory } from '../models/SkillCategory.js';
import { Skill } from '../models/Skill.js';
import { Profile } from '../models/Profile.js';
import { SiteSettings } from '../models/SiteSettings.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { HeroCampaign } from '../models/HeroCampaign.js';
import { AnalyticsVisit } from '../models/AnalyticsVisit.js';
import { isCampaignActiveNow } from '../services/heroCampaignService.js';
import {
  sendContactNotificationEmail,
  sendTelegramContactAlert,
} from '../services/emailService.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getPublicProjects = asyncHandler(async (req: Request, res: Response) => {
  const filter: Record<string, unknown> = { isPublished: true };

  if (typeof req.query.category === 'string' && req.query.category !== 'all') {
    filter.category = req.query.category;
  }
  if (req.query.featured === 'true') {
    filter.isFeatured = true;
  }
  if (typeof req.query.search === 'string' && req.query.search.trim()) {
    const escaped = req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    filter.$or = [
      { title: { $regex: escaped, $options: 'i' } },
      { shortDescription: { $regex: escaped, $options: 'i' } },
      { technologies: { $regex: escaped, $options: 'i' } },
    ];
  }

  const projects = await Project.find(filter)
    .sort({ displayOrder: 1, priority: -1, createdAt: -1 })
    .lean();

  res.json({ success: true, data: projects });
});

export const getPublicProjectBySlug = asyncHandler(async (req: Request, res: Response) => {
  const { slug } = req.params;
  const project = await Project.findOne({ slug: slug.toLowerCase(), isPublished: true }).lean();

  if (!project) {
    throw new ApiError(404, 'Projet introuvable ou non publié.');
  }

  const related = await Project.find({
    _id: { $ne: project._id },
    isPublished: true,
    $or: [
      { category: project.category },
      { technologies: { $in: project.technologies.slice(0, 3) } },
    ],
  })
    .sort({ priority: -1, displayOrder: 1 })
    .limit(3)
    .select('title slug shortDescription category status statusLabel technologies coverImage participationType')
    .lean();

  res.json({
    success: true,
    data: {
      project,
      related,
    },
  });
});

export const getPublicExperiences = asyncHandler(async (_req: Request, res: Response) => {
  const experiences = await Experience.find({ isPublished: true })
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean();

  res.json({ success: true, data: experiences });
});

export const getPublicEducation = asyncHandler(async (_req: Request, res: Response) => {
  const education = await Education.find({ isPublished: true })
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean();

  res.json({ success: true, data: education });
});

export const getPublicSkills = asyncHandler(async (_req: Request, res: Response) => {
  const [categories, skills] = await Promise.all([
    SkillCategory.find({ isPublished: true }).sort({ displayOrder: 1, createdAt: 1 }).lean(),
    Skill.find({ isPublished: true }).sort({ displayOrder: 1, name: 1 }).lean(),
  ]);

  const grouped = categories.map((cat) => ({
    ...cat,
    skills: skills.filter((skill) => String(skill.category) === String(cat._id)),
  }));

  res.json({ success: true, data: grouped });
});

export const getPublicProfile = asyncHandler(async (_req: Request, res: Response) => {
  const profile = await Profile.findOne({ key: 'primary' }).lean();
  res.json({ success: true, data: profile });
});

export const getPublicSettings = asyncHandler(async (_req: Request, res: Response) => {
  const settings = await SiteSettings.findOne({ key: 'global' }).lean();
  res.json({ success: true, data: settings });
});

export const getPublicBootstrap = asyncHandler(async (_req: Request, res: Response) => {
  const [profile, settings, featuredProjects, campaignCandidates] = await Promise.all([
    Profile.findOne({ key: 'primary' }).lean(),
    SiteSettings.findOne({ key: 'global' }).lean(),
    Project.find({ isPublished: true, isFeatured: true })
      .sort({ priority: -1, displayOrder: 1 })
      .limit(4)
      .lean(),
    HeroCampaign.find({ isEnabled: true, publishMode: { $ne: 'draft' } })
      .sort({ priority: -1, updatedAt: -1 })
      .lean(),
  ]);

  const timeZone = settings?.heroTimezone || 'Africa/Porto-Novo';
  const now = new Date();
  const activeCampaigns = campaignCandidates.filter((c) => isCampaignActiveNow(c, now, timeZone));

  res.json({
    success: true,
    data: {
      profile,
      settings,
      featuredProjects,
      activeCampaigns,
      carouselConfig: {
        autoplay: settings?.heroCarouselAutoplay ?? true,
        intervalMs: settings?.heroCarouselIntervalMs ?? 6500,
        includeDefaultSlide: settings?.heroIncludeDefaultSlide ?? true,
        timeZone,
      },
    },
  });
});

export const submitContactMessage = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, subject, message, website, visitorId } = req.body as {
    name: string;
    email: string;
    subject: string;
    message: string;
    website?: string;
    visitorId?: string;
  };

  // Honeypot anti-spam trap
  if (website && website.trim().length > 0) {
    res.status(201).json({
      success: true,
      message: 'Votre message a bien été envoyé.',
    });
    return;
  }

  const rawIp = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.ip || '';
  const ipHash = rawIp
    ? crypto.createHash('sha256').update(rawIp).digest('hex').slice(0, 24)
    : undefined;

  const created = await ContactMessage.create({
    name,
    email,
    subject,
    message,
    status: 'unread',
    ipHash,
    userAgent: String(req.headers['user-agent'] || '').slice(0, 300),
  });

  // Voluntary identity link: associate name & email ONLY because the visitor explicitly submitted the contact form
  if (visitorId && visitorId.trim().length >= 4) {
    await AnalyticsVisit.updateMany(
      { visitorId: visitorId.trim() },
      {
        $set: {
          identifiedName: name,
          identifiedEmail: email,
          contactMessageId: created._id,
        },
      },
    ).catch(() => {});
  }

  // Instant notification alerts (non-blocking so visitor always gets instant confirmation)
  void (async () => {
    const [settings, profile] = await Promise.all([
      SiteSettings.findOne({ key: 'global' }).select('contactEmail').lean(),
      Profile.findOne({ key: 'primary' }).select('email').lean(),
    ]);
    const notifyTo =
      env.CONTACT_NOTIFY_EMAIL || settings?.contactEmail || profile?.email || '';

    if (notifyTo) {
      await sendContactNotificationEmail({ to: notifyTo, name, email, subject, message });
    }
    await sendTelegramContactAlert({ name, email, subject, message });
  })().catch(() => {});

  res.status(201).json({
    success: true,
    message: 'Merci pour votre message. Il a bien été enregistré et sera consulté prochainement.',
    data: {
      id: created._id,
      createdAt: created.createdAt,
    },
  });
});
