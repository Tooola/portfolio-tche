import type { Request, Response } from 'express';
import { Project } from '../models/Project.js';
import { Experience } from '../models/Experience.js';
import { Education } from '../models/Education.js';
import { SkillCategory } from '../models/SkillCategory.js';
import { Skill } from '../models/Skill.js';
import { Profile } from '../models/Profile.js';
import { SiteSettings } from '../models/SiteSettings.js';
import { ContactMessage } from '../models/ContactMessage.js';
import { MediaAsset } from '../models/MediaAsset.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { slugify } from '../utils/slugify.js';
import { deleteUploadedFile } from '../services/mediaService.js';

async function generateUniqueProjectSlug(base: string, excludeId?: string): Promise<string> {
  const root = slugify(base) || 'projet';
  let candidate = root;
  let counter = 2;

  while (true) {
    const query: Record<string, unknown> = { slug: candidate };
    if (excludeId) {
      query._id = { $ne: excludeId };
    }
    const exists = await Project.exists(query);
    if (!exists) return candidate;
    candidate = `${root}-${counter++}`;
  }
}

// Dashboard
export const getDashboardStats = asyncHandler(async (_req: Request, res: Response) => {
  const [
    totalProjects,
    deployedProjects,
    draftProjects,
    featuredProjects,
    totalExperiences,
    totalEducation,
    totalSkills,
    totalSkillCategories,
    totalMessages,
    unreadMessages,
    totalMedia,
    recentMessages,
    recentProjects,
  ] = await Promise.all([
    Project.countDocuments(),
    Project.countDocuments({ status: 'deployed' }),
    Project.countDocuments({ isPublished: false }),
    Project.countDocuments({ isFeatured: true, isPublished: true }),
    Experience.countDocuments(),
    Education.countDocuments(),
    Skill.countDocuments(),
    SkillCategory.countDocuments(),
    ContactMessage.countDocuments(),
    ContactMessage.countDocuments({ status: 'unread' }),
    MediaAsset.countDocuments(),
    ContactMessage.find().sort({ createdAt: -1 }).limit(5).select('name email subject status createdAt').lean(),
    Project.find().sort({ updatedAt: -1 }).limit(5).select('title slug status isPublished isFeatured category updatedAt').lean(),
  ]);

  res.json({
    success: true,
    data: {
      counts: {
        totalProjects,
        deployedProjects,
        draftProjects,
        featuredProjects,
        totalExperiences,
        totalEducation,
        totalSkills,
        totalSkillCategories,
        totalMessages,
        unreadMessages,
        totalMedia,
      },
      recentMessages,
      recentProjects,
    },
  });
});

// Projects CRUD
export const adminListProjects = asyncHandler(async (req: Request, res: Response) => {
  const filter: Record<string, unknown> = {};
  if (typeof req.query.category === 'string' && req.query.category !== 'all') {
    filter.category = req.query.category;
  }
  if (req.query.published === 'true') filter.isPublished = true;
  if (req.query.published === 'false') filter.isPublished = false;

  const projects = await Project.find(filter)
    .sort({ displayOrder: 1, priority: -1, updatedAt: -1 })
    .lean();

  res.json({ success: true, data: projects });
});

export const adminGetProject = asyncHandler(async (req: Request, res: Response) => {
  const project = await Project.findById(req.params.id).lean();
  if (!project) throw new ApiError(404, 'Projet introuvable.');
  res.json({ success: true, data: project });
});

export const adminCreateProject = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as Record<string, unknown>;
  const slugSource = (body.slug as string) || (body.title as string);
  const slug = await generateUniqueProjectSlug(slugSource);

  const project = await Project.create({
    ...body,
    slug,
  });

  res.status(201).json({
    success: true,
    message: 'Projet créé avec succès.',
    data: project,
  });
});

export const adminUpdateProject = asyncHandler(async (req: Request, res: Response) => {
  const existing = await Project.findById(req.params.id);
  if (!existing) throw new ApiError(404, 'Projet introuvable.');

  const body = req.body as Record<string, unknown>;
  let slug = existing.slug;
  if (typeof body.slug === 'string' && body.slug.trim()) {
    slug = await generateUniqueProjectSlug(body.slug, String(existing._id));
  }

  Object.assign(existing, { ...body, slug });
  await existing.save();

  res.json({
    success: true,
    message: 'Projet mis à jour avec succès.',
    data: existing,
  });
});

export const adminDeleteProject = asyncHandler(async (req: Request, res: Response) => {
  const project = await Project.findByIdAndDelete(req.params.id);
  if (!project) throw new ApiError(404, 'Projet introuvable.');

  if (project.coverImage?.publicId) {
    await deleteUploadedFile(project.coverImage.publicId).catch(() => {});
  }
  for (const item of project.gallery || []) {
    if (item.publicId) {
      await deleteUploadedFile(item.publicId).catch(() => {});
    }
  }

  res.json({
    success: true,
    message: 'Projet supprimé avec succès.',
  });
});

// Experiences CRUD
export const adminListExperiences = asyncHandler(async (_req: Request, res: Response) => {
  const items = await Experience.find().sort({ displayOrder: 1, createdAt: -1 }).lean();
  res.json({ success: true, data: items });
});

export const adminCreateExperience = asyncHandler(async (req: Request, res: Response) => {
  const item = await Experience.create(req.body);
  res.status(201).json({ success: true, message: 'Expérience ajoutée.', data: item });
});

export const adminUpdateExperience = asyncHandler(async (req: Request, res: Response) => {
  const item = await Experience.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!item) throw new ApiError(404, 'Expérience introuvable.');
  res.json({ success: true, message: 'Expérience mise à jour.', data: item });
});

export const adminDeleteExperience = asyncHandler(async (req: Request, res: Response) => {
  const item = await Experience.findByIdAndDelete(req.params.id);
  if (!item) throw new ApiError(404, 'Expérience introuvable.');
  res.json({ success: true, message: 'Expérience supprimée.' });
});

// Education CRUD
export const adminListEducation = asyncHandler(async (_req: Request, res: Response) => {
  const items = await Education.find().sort({ displayOrder: 1, createdAt: -1 }).lean();
  res.json({ success: true, data: items });
});

export const adminCreateEducation = asyncHandler(async (req: Request, res: Response) => {
  const item = await Education.create(req.body);
  res.status(201).json({ success: true, message: 'Formation ajoutée.', data: item });
});

export const adminUpdateEducation = asyncHandler(async (req: Request, res: Response) => {
  const item = await Education.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!item) throw new ApiError(404, 'Formation introuvable.');
  res.json({ success: true, message: 'Formation mise à jour.', data: item });
});

export const adminDeleteEducation = asyncHandler(async (req: Request, res: Response) => {
  const item = await Education.findByIdAndDelete(req.params.id);
  if (!item) throw new ApiError(404, 'Formation introuvable.');
  res.json({ success: true, message: 'Formation supprimée.' });
});

// Skill Categories & Skills CRUD
export const adminListSkills = asyncHandler(async (_req: Request, res: Response) => {
  const [categories, skills] = await Promise.all([
    SkillCategory.find().sort({ displayOrder: 1, createdAt: 1 }).lean(),
    Skill.find().sort({ displayOrder: 1, name: 1 }).lean(),
  ]);
  res.json({
    success: true,
    data: { categories, skills },
  });
});

export const adminCreateSkillCategory = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as { name: string; slug?: string };
  const slug = slugify(body.slug || body.name);
  const category = await SkillCategory.create({ ...body, slug });
  res.status(201).json({ success: true, message: 'Catégorie créée.', data: category });
});

export const adminUpdateSkillCategory = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as { name: string; slug?: string };
  const slug = body.slug ? slugify(body.slug) : slugify(body.name);
  const category = await SkillCategory.findByIdAndUpdate(
    req.params.id,
    { ...body, slug },
    { new: true, runValidators: true },
  );
  if (!category) throw new ApiError(404, 'Catégorie introuvable.');
  res.json({ success: true, message: 'Catégorie mise à jour.', data: category });
});

export const adminDeleteSkillCategory = asyncHandler(async (req: Request, res: Response) => {
  const category = await SkillCategory.findByIdAndDelete(req.params.id);
  if (!category) throw new ApiError(404, 'Catégorie introuvable.');
  await Skill.deleteMany({ category: category._id });
  res.json({ success: true, message: 'Catégorie et compétences associées supprimées.' });
});

export const adminCreateSkill = asyncHandler(async (req: Request, res: Response) => {
  const categoryExists = await SkillCategory.exists({ _id: req.body.category });
  if (!categoryExists) throw new ApiError(400, 'Catégorie de compétence introuvable.');
  const skill = await Skill.create(req.body);
  res.status(201).json({ success: true, message: 'Compétence ajoutée.', data: skill });
});

export const adminUpdateSkill = asyncHandler(async (req: Request, res: Response) => {
  const categoryExists = await SkillCategory.exists({ _id: req.body.category });
  if (!categoryExists) throw new ApiError(400, 'Catégorie de compétence introuvable.');
  const skill = await Skill.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!skill) throw new ApiError(404, 'Compétence introuvable.');
  res.json({ success: true, message: 'Compétence mise à jour.', data: skill });
});

export const adminDeleteSkill = asyncHandler(async (req: Request, res: Response) => {
  const skill = await Skill.findByIdAndDelete(req.params.id);
  if (!skill) throw new ApiError(404, 'Compétence introuvable.');
  res.json({ success: true, message: 'Compétence supprimée.' });
});

// Profile
export const adminGetProfile = asyncHandler(async (_req: Request, res: Response) => {
  const profile = await Profile.findOne({ key: 'primary' }).lean();
  res.json({ success: true, data: profile });
});

export const adminUpdateProfile = asyncHandler(async (req: Request, res: Response) => {
  const profile = await Profile.findOneAndUpdate(
    { key: 'primary' },
    { ...req.body, key: 'primary' },
    { new: true, upsert: true, runValidators: true },
  );
  res.json({ success: true, message: 'Profil mis à jour avec succès.', data: profile });
});

// Messages
export const adminListMessages = asyncHandler(async (req: Request, res: Response) => {
  const filter: Record<string, unknown> = {};
  if (
    typeof req.query.status === 'string' &&
    ['unread', 'read', 'archived'].includes(req.query.status)
  ) {
    filter.status = req.query.status;
  }

  const messages = await ContactMessage.find(filter).sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: messages });
});

export const adminUpdateMessageStatus = asyncHandler(async (req: Request, res: Response) => {
  const { status } = req.body as { status: 'unread' | 'read' | 'archived' };
  const update: Record<string, unknown> = { status };
  if (status === 'read') update.readAt = new Date();
  if (status === 'unread') update.readAt = null;

  const message = await ContactMessage.findByIdAndUpdate(req.params.id, update, { new: true });
  if (!message) throw new ApiError(404, 'Message introuvable.');
  res.json({ success: true, message: 'Statut du message mis à jour.', data: message });
});

export const adminDeleteMessage = asyncHandler(async (req: Request, res: Response) => {
  const message = await ContactMessage.findByIdAndDelete(req.params.id);
  if (!message) throw new ApiError(404, 'Message introuvable.');
  res.json({ success: true, message: 'Message supprimé.' });
});

// Settings
export const adminGetSettings = asyncHandler(async (_req: Request, res: Response) => {
  const settings = await SiteSettings.findOne({ key: 'global' }).lean();
  res.json({ success: true, data: settings });
});

export const adminUpdateSettings = asyncHandler(async (req: Request, res: Response) => {
  const settings = await SiteSettings.findOneAndUpdate(
    { key: 'global' },
    { ...req.body, key: 'global' },
    { new: true, upsert: true, runValidators: true },
  );
  res.json({ success: true, message: 'Paramètres enregistrés avec succès.', data: settings });
});
