import crypto from 'node:crypto';
import type { Request, Response } from 'express';
import { AnalyticsVisit } from '../models/AnalyticsVisit.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  classifyReferrerSource,
  extractClientIp,
  parseUserAgent,
  resolveGeoFromRequest,
} from '../services/analyticsService.js';

export const trackPageView = asyncHandler(async (req: Request, res: Response) => {
  const {
    visitorId,
    sessionId,
    path,
    pageTitle,
    referrer,
    language,
    screenWidth,
    screenHeight,
    timezone,
  } = req.body as {
    visitorId: string;
    sessionId: string;
    path: string;
    pageTitle?: string;
    referrer?: string;
    language?: string;
    screenWidth?: number;
    screenHeight?: number;
    timezone?: string;
  };

  // Never track admin CMS routes
  if (!path || path.startsWith('/admin')) {
    res.status(204).send();
    return;
  }

  const userAgent = String(req.headers['user-agent'] || '');
  const parsedUa = parseUserAgent(userAgent);
  if (parsedUa.isBot) {
    res.status(204).send();
    return;
  }

  const clientIp = extractClientIp(req);
  const ipHash = clientIp
    ? crypto.createHash('sha256').update(clientIp).digest('hex').slice(0, 24)
    : undefined;

  const geo = await resolveGeoFromRequest(req, clientIp);
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '');
  const referrerSource = classifyReferrerSource(referrer || '', host);

  // If this visitor already voluntarily identified themselves via /contact, keep the link on new views
  const previousIdentity = await AnalyticsVisit.findOne({
    visitorId,
    identifiedEmail: { $ne: '' },
  })
    .sort({ createdAt: -1 })
    .select('identifiedName identifiedEmail contactMessageId')
    .lean();

  const visit = await AnalyticsVisit.create({
    visitorId,
    sessionId,
    path: path.slice(0, 300),
    pageTitle: (pageTitle || '').slice(0, 200),
    referrer: (referrer || '').slice(0, 500),
    referrerSource,
    deviceType: parsedUa.deviceType,
    os: parsedUa.os,
    browser: parsedUa.browser,
    language: (language || '').slice(0, 20),
    screenWidth: typeof screenWidth === 'number' ? Math.round(screenWidth) : undefined,
    screenHeight: typeof screenHeight === 'number' ? Math.round(screenHeight) : undefined,
    country: geo.country,
    countryCode: geo.countryCode,
    region: geo.region,
    city: geo.city,
    timezone: (timezone || '').slice(0, 60),
    durationSeconds: 0,
    ipHash,
    identifiedName: previousIdentity?.identifiedName || '',
    identifiedEmail: previousIdentity?.identifiedEmail || '',
    contactMessageId: previousIdentity?.contactMessageId || null,
    startedAt: new Date(),
    lastSeenAt: new Date(),
  });

  res.status(201).json({
    success: true,
    data: { visitId: String(visit._id) },
  });
});

export const trackHeartbeat = asyncHandler(async (req: Request, res: Response) => {
  // Support navigator.sendBeacon which may arrive as text/plain JSON string
  let payload = req.body as { visitId?: string; durationSeconds?: number };
  if (typeof req.body === 'string') {
    try {
      payload = JSON.parse(req.body);
    } catch {
      res.status(204).send();
      return;
    }
  }

  const visitId = payload?.visitId;
  const rawDuration = Number(payload?.durationSeconds ?? 0);

  if (!visitId || !/^[a-f\d]{24}$/i.test(visitId) || !Number.isFinite(rawDuration)) {
    res.status(204).send();
    return;
  }

  const durationSeconds = Math.min(14400, Math.max(0, Math.round(rawDuration)));

  await AnalyticsVisit.findByIdAndUpdate(visitId, {
    $max: { durationSeconds },
    $set: { lastSeenAt: new Date() },
  });

  res.status(204).send();
});

export const adminGetAnalytics = asyncHandler(async (req: Request, res: Response) => {
  const range = typeof req.query.range === 'string' ? req.query.range : '7d';
  const now = new Date();
  let since: Date | null = null;

  if (range === '24h') {
    since = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  } else if (range === '7d') {
    since = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  } else if (range === '30d') {
    since = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  }

  const match: Record<string, unknown> = since ? { createdAt: { $gte: since } } : {};
  const activeCutoff = new Date(now.getTime() - 5 * 60 * 1000);

  const [
    totalViews,
    uniqueVisitorsArr,
    activeNowArr,
    identifiedVisitorsArr,
    avgDurationArr,
    topPages,
    devices,
    browsers,
    operatingSystems,
    countries,
    cities,
    referrers,
    dailySeries,
    recentVisits,
  ] = await Promise.all([
    AnalyticsVisit.countDocuments(match),
    AnalyticsVisit.distinct('visitorId', match),
    AnalyticsVisit.distinct('visitorId', { lastSeenAt: { $gte: activeCutoff } }),
    AnalyticsVisit.distinct('visitorId', { ...match, identifiedEmail: { $ne: '' } }),
    AnalyticsVisit.aggregate([
      { $match: { ...match, durationSeconds: { $gt: 0 } } },
      { $group: { _id: null, avg: { $avg: '$durationSeconds' }, total: { $sum: '$durationSeconds' } } },
    ]),
    AnalyticsVisit.aggregate([
      { $match: match },
      {
        $group: {
          _id: '$path',
          views: { $sum: 1 },
          avgDuration: { $avg: '$durationSeconds' },
        },
      },
      { $sort: { views: -1 } },
      { $limit: 10 },
    ]),
    AnalyticsVisit.aggregate([
      { $match: match },
      { $group: { _id: '$deviceType', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    AnalyticsVisit.aggregate([
      { $match: match },
      { $group: { _id: '$browser', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 6 },
    ]),
    AnalyticsVisit.aggregate([
      { $match: match },
      { $group: { _id: '$os', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 6 },
    ]),
    AnalyticsVisit.aggregate([
      { $match: match },
      { $group: { _id: '$country', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
    AnalyticsVisit.aggregate([
      { $match: { ...match, city: { $ne: '' } } },
      {
        $group: {
          _id: { city: '$city', country: '$country' },
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
    AnalyticsVisit.aggregate([
      { $match: match },
      { $group: { _id: '$referrerSource', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
    AnalyticsVisit.aggregate([
      { $match: match },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt', timezone: 'Africa/Porto-Novo' } },
          views: { $sum: 1 },
          visitors: { $addToSet: '$visitorId' },
        },
      },
      { $project: { _id: 1, views: 1, uniqueVisitors: { $size: '$visitors' } } },
      { $sort: { _id: 1 } },
    ]),
    AnalyticsVisit.find(match)
      .sort({ createdAt: -1 })
      .limit(50)
      .select(
        'visitorId sessionId path pageTitle referrerSource deviceType os browser language screenWidth screenHeight country region city timezone durationSeconds identifiedName identifiedEmail startedAt lastSeenAt createdAt',
      )
      .lean(),
  ]);

  res.json({
    success: true,
    data: {
      range,
      summary: {
        totalViews,
        uniqueVisitors: uniqueVisitorsArr.length,
        activeNow: activeNowArr.length,
        identifiedVisitors: identifiedVisitorsArr.length,
        avgDurationSeconds: Math.round(avgDurationArr[0]?.avg ?? 0),
        totalDurationSeconds: Math.round(avgDurationArr[0]?.total ?? 0),
      },
      topPages: topPages.map((p) => ({
        path: p._id,
        views: p.views,
        avgDurationSeconds: Math.round(p.avgDuration || 0),
      })),
      devices: devices.map((d) => ({ label: d._id || 'desktop', count: d.count })),
      browsers: browsers.map((b) => ({ label: b._id || 'Inconnu', count: b.count })),
      operatingSystems: operatingSystems.map((o) => ({ label: o._id || 'Inconnu', count: o.count })),
      countries: countries.map((c) => ({ label: c._id || 'Inconnu', count: c.count })),
      cities: cities.map((c) => ({
        city: c._id?.city || '',
        country: c._id?.country || '',
        count: c.count,
      })),
      referrers: referrers.map((r) => ({ label: r._id || 'Direct', count: r.count })),
      dailySeries: dailySeries.map((d) => ({
        date: d._id,
        views: d.views,
        uniqueVisitors: d.uniqueVisitors,
      })),
      recentVisits,
    },
  });
});

export const adminClearAnalytics = asyncHandler(async (_req: Request, res: Response) => {
  await AnalyticsVisit.deleteMany({});
  res.json({
    success: true,
    message: 'Historique des statistiques réinitialisé.',
  });
});
