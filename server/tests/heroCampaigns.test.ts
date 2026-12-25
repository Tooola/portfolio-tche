import { describe, expect, it } from 'vitest';
import {
  isCampaignActiveNow,
  resolveCampaignStatus,
} from '../src/services/heroCampaignService.js';
import { heroCampaignSchema } from '../src/validators/schemas.js';

describe('Hero Seasonal Campaigns — Scheduling Engine', () => {
  const tz = 'Africa/Porto-Novo';

  it('handles draft and paused states', () => {
    const now = new Date('2026-12-25T12:00:00Z');
    expect(resolveCampaignStatus({ publishMode: 'draft', isEnabled: true }, now, tz)).toBe('draft');
    expect(resolveCampaignStatus({ publishMode: 'immediate', isEnabled: false }, now, tz)).toBe(
      'paused',
    );
  });

  it('handles immediate publish with optional endAt', () => {
    const now = new Date('2026-12-25T12:00:00Z');
    expect(isCampaignActiveNow({ publishMode: 'immediate', isEnabled: true }, now, tz)).toBe(true);
    expect(
      resolveCampaignStatus(
        { publishMode: 'immediate', isEnabled: true, endAt: '2026-12-24T23:59:59Z' },
        now,
        tz,
      ),
    ).toBe('expired');
  });

  it('handles scheduled non-recurring ranges', () => {
    const camp = {
      publishMode: 'scheduled' as const,
      isEnabled: true,
      startAt: '2026-12-20T00:00:00+01:00',
      endAt: '2026-12-27T23:59:59+01:00',
      repeatYearly: false,
    };
    expect(resolveCampaignStatus(camp, new Date('2026-12-19T12:00:00+01:00'), tz)).toBe('scheduled');
    expect(resolveCampaignStatus(camp, new Date('2026-12-25T12:00:00+01:00'), tz)).toBe('active');
    expect(resolveCampaignStatus(camp, new Date('2026-12-28T12:00:00+01:00'), tz)).toBe('expired');
  });

  it('handles repeatYearly within same calendar year (Aug 1 - Aug 3)', () => {
    const beninDay = {
      publishMode: 'scheduled' as const,
      isEnabled: true,
      startAt: '2024-08-01T00:00:00+01:00',
      endAt: '2024-08-03T23:59:59+01:00',
      repeatYearly: true,
    };
    expect(isCampaignActiveNow(beninDay, new Date('2029-08-01T10:00:00+01:00'), tz)).toBe(true);
    expect(isCampaignActiveNow(beninDay, new Date('2029-08-05T10:00:00+01:00'), tz)).toBe(false);
  });

  it('handles repeatYearly across year boundary (Dec 20 -> Jan 5)', () => {
    const holidays = {
      publishMode: 'scheduled' as const,
      isEnabled: true,
      startAt: '2025-12-20T00:00:00+01:00',
      endAt: '2026-01-05T23:59:59+01:00',
      repeatYearly: true,
    };
    expect(isCampaignActiveNow(holidays, new Date('2026-12-25T15:00:00+01:00'), tz)).toBe(true);
    expect(isCampaignActiveNow(holidays, new Date('2028-01-02T09:00:00+01:00'), tz)).toBe(true);
    expect(isCampaignActiveNow(holidays, new Date('2028-02-14T12:00:00+01:00'), tz)).toBe(false);
  });

  it('validates heroCampaignSchema rules for scheduled mode', () => {
    expect(
      heroCampaignSchema.safeParse({
        title: 'Noël',
        publishMode: 'scheduled',
      }).success,
    ).toBe(false);

    expect(
      heroCampaignSchema.safeParse({
        title: 'Noël 2026',
        publishMode: 'immediate',
        accentColor: '#DC2626',
        visualEffect: 'snow',
      }).success,
    ).toBe(true);
  });
});
