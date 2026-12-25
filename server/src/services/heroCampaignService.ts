import type { CampaignPublishMode } from '../models/HeroCampaign.js';

export type ComputedCampaignStatus = 'active' | 'scheduled' | 'expired' | 'draft' | 'paused';

export interface SchedulableCampaign {
  publishMode: CampaignPublishMode;
  isEnabled: boolean;
  startAt?: Date | string | null;
  endAt?: Date | string | null;
  repeatYearly?: boolean;
}

/**
 * Extracts calendar parts (month 1-12, day 1-31, hour 0-23, minute 0-59) in the target timezone.
 * Falls back cleanly to UTC if an invalid timezone string is supplied.
 */
function getZonedMonthDayMinutes(date: Date, timeZone: string): number {
  let tz = timeZone;
  let parts: Intl.DateTimeFormatPart[];
  try {
    parts = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(date);
  } catch {
    tz = 'UTC';
    parts = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(date);
  }

  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  const month = get('month');
  const day = get('day');
  const hour = get('hour');
  const minute = get('minute');
  return month * 1000000 + day * 10000 + hour * 100 + minute;
}

function toDate(value?: Date | string | null): Date | null {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

/**
 * Determines whether a campaign is active right now, accounting for:
 * - publishMode ('draft' | 'immediate' | 'scheduled')
 * - isEnabled kill switch
 * - startAt / endAt bounds
 * - repeatYearly (including cross-year ranges like Dec 20 -> Jan 5)
 */
export function resolveCampaignStatus(
  campaign: SchedulableCampaign,
  now: Date = new Date(),
  timeZone = 'Africa/Porto-Novo',
): ComputedCampaignStatus {
  if (campaign.publishMode === 'draft') {
    return 'draft';
  }
  if (!campaign.isEnabled) {
    return 'paused';
  }

  const start = toDate(campaign.startAt);
  const end = toDate(campaign.endAt);

  if (campaign.publishMode === 'immediate') {
    if (start && now < start) return 'scheduled';
    if (end && now > end) return 'expired';
    return 'active';
  }

  // Scheduled mode
  if (campaign.repeatYearly && start && end) {
    const curKey = getZonedMonthDayMinutes(now, timeZone);
    const startKey = getZonedMonthDayMinutes(start, timeZone);
    const endKey = getZonedMonthDayMinutes(end, timeZone);

    if (startKey <= endKey) {
      // Same calendar year window (e.g., Aug 1 -> Aug 3)
      return curKey >= startKey && curKey <= endKey ? 'active' : 'scheduled';
    }
    // Cross-year window (e.g., Dec 20 -> Jan 5)
    return curKey >= startKey || curKey <= endKey ? 'active' : 'scheduled';
  }

  if (start && now < start) return 'scheduled';
  if (end && now > end) return 'expired';
  if (!start && !end) return 'active';
  return 'active';
}

export function isCampaignActiveNow(
  campaign: SchedulableCampaign,
  now: Date = new Date(),
  timeZone = 'Africa/Porto-Novo',
): boolean {
  return resolveCampaignStatus(campaign, now, timeZone) === 'active';
}
