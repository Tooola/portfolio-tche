import type { Request, Response } from 'express';
import { HeroCampaign } from '../models/HeroCampaign.js';
import { SiteSettings } from '../models/SiteSettings.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  isCampaignActiveNow,
  resolveCampaignStatus,
} from '../services/heroCampaignService.js';

export const getActiveHeroCampaigns = asyncHandler(async (_req: Request, res: Response) => {
  const [settings, candidates] = await Promise.all([
    SiteSettings.findOne({ key: 'global' })
      .select('heroCarouselAutoplay heroCarouselIntervalMs heroIncludeDefaultSlide heroTimezone')
      .lean(),
    HeroCampaign.find({ isEnabled: true, publishMode: { $ne: 'draft' } })
      .sort({ priority: -1, updatedAt: -1 })
      .lean(),
  ]);

  const timeZone = settings?.heroTimezone || 'Africa/Porto-Novo';
  const now = new Date();
  const active = candidates.filter((c) => isCampaignActiveNow(c, now, timeZone));

  res.json({
    success: true,
    data: {
      campaigns: active,
      carouselConfig: {
        autoplay: settings?.heroCarouselAutoplay ?? true,
        intervalMs: settings?.heroCarouselIntervalMs ?? 6500,
        includeDefaultSlide: settings?.heroIncludeDefaultSlide ?? true,
        timeZone,
      },
      serverTime: now.toISOString(),
    },
  });
});

export const adminListHeroCampaigns = asyncHandler(async (_req: Request, res: Response) => {
  const [settings, campaigns] = await Promise.all([
    SiteSettings.findOne({ key: 'global' }).select('heroTimezone').lean(),
    HeroCampaign.find().sort({ priority: -1, updatedAt: -1 }).lean(),
  ]);

  const timeZone = settings?.heroTimezone || 'Africa/Porto-Novo';
  const now = new Date();

  const enriched = campaigns.map((campaign) => ({
    ...campaign,
    computedStatus: resolveCampaignStatus(campaign, now, timeZone),
  }));

  res.json({
    success: true,
    data: {
      campaigns: enriched,
      timeZone,
      serverTime: now.toISOString(),
    },
  });
});

export const adminGetHeroCampaign = asyncHandler(async (req: Request, res: Response) => {
  const campaign = await HeroCampaign.findById(req.params.id).lean();
  if (!campaign) throw new ApiError(404, 'Campagne introuvable.');
  const settings = await SiteSettings.findOne({ key: 'global' }).select('heroTimezone').lean();
  res.json({
    success: true,
    data: {
      ...campaign,
      computedStatus: resolveCampaignStatus(
        campaign,
        new Date(),
        settings?.heroTimezone || 'Africa/Porto-Novo',
      ),
    },
  });
});

export const adminCreateHeroCampaign = asyncHandler(async (req: Request, res: Response) => {
  const created = await HeroCampaign.create(req.body);
  res.status(201).json({
    success: true,
    message:
      created.publishMode === 'immediate'
        ? 'Campagne publiée immédiatement.'
        : created.publishMode === 'scheduled'
          ? 'Campagne programmée avec succès.'
          : 'Campagne enregistrée en brouillon.',
    data: created,
  });
});

export const adminUpdateHeroCampaign = asyncHandler(async (req: Request, res: Response) => {
  const updated = await HeroCampaign.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!updated) throw new ApiError(404, 'Campagne introuvable.');
  res.json({
    success: true,
    message: 'Campagne mise à jour avec succès.',
    data: updated,
  });
});

export const adminToggleHeroCampaign = asyncHandler(async (req: Request, res: Response) => {
  const campaign = await HeroCampaign.findById(req.params.id);
  if (!campaign) throw new ApiError(404, 'Campagne introuvable.');
  campaign.isEnabled = !campaign.isEnabled;
  await campaign.save();
  res.json({
    success: true,
    message: campaign.isEnabled ? 'Campagne activée.' : 'Campagne mise en pause.',
    data: campaign,
  });
});

export const adminPublishHeroCampaignNow = asyncHandler(async (req: Request, res: Response) => {
  const campaign = await HeroCampaign.findById(req.params.id);
  if (!campaign) throw new ApiError(404, 'Campagne introuvable.');
  campaign.publishMode = 'immediate';
  campaign.isEnabled = true;
  campaign.startAt = null;
  if (campaign.endAt && campaign.endAt <= new Date()) {
    campaign.endAt = null;
  }
  await campaign.save();
  res.json({
    success: true,
    message: 'La bannière est désormais publiée sur le Hero.',
    data: campaign,
  });
});

export const adminDuplicateHeroCampaign = asyncHandler(async (req: Request, res: Response) => {
  const source = await HeroCampaign.findById(req.params.id).lean();
  if (!source) throw new ApiError(404, 'Campagne introuvable.');

  const { _id, createdAt, updatedAt, __v, ...rest } = source as unknown as Record<string, unknown>;
  const clone = await HeroCampaign.create({
    ...rest,
    title: `${String(rest.title)} (Copie)`,
    publishMode: 'draft',
    isEnabled: false,
  });

  res.status(201).json({
    success: true,
    message: 'Campagne dupliquée en brouillon.',
    data: clone,
  });
});

export const adminDeleteHeroCampaign = asyncHandler(async (req: Request, res: Response) => {
  const deleted = await HeroCampaign.findByIdAndDelete(req.params.id);
  if (!deleted) throw new ApiError(404, 'Campagne introuvable.');
  res.json({
    success: true,
    message: 'Campagne supprimée.',
  });
});
