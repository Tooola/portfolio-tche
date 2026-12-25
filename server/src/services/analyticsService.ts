import type { Request } from 'express';
import type { DeviceType } from '../models/AnalyticsVisit.js';

export interface ParsedUserAgent {
  deviceType: DeviceType;
  os: string;
  browser: string;
  isBot: boolean;
}

export function parseUserAgent(uaRaw = ''): ParsedUserAgent {
  const ua = uaRaw.toLowerCase();

  const isBot =
    /bot|crawler|spider|slurp|mediapartners|facebookexternalhit|lighthouse|pingdom|uptimerobot|curl\/|wget\//.test(
      ua,
    );

  // Device type
  let deviceType: DeviceType = 'desktop';
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/.test(ua)) {
    deviceType = 'tablet';
  } else if (
    /mobi|iphone|ipod|android.*mobile|windows phone|blackberry|opera mini|iemobile/.test(ua)
  ) {
    deviceType = 'mobile';
  }

  // OS
  let os = 'Inconnu';
  if (/windows nt/.test(ua)) os = 'Windows';
  else if (/android/.test(ua)) os = 'Android';
  else if (/iphone|ipad|ipod/.test(ua)) os = 'iOS';
  else if (/mac os x|macintosh/.test(ua)) os = 'macOS';
  else if (/cros/.test(ua)) os = 'ChromeOS';
  else if (/linux/.test(ua)) os = 'Linux';

  // Browser (order matters)
  let browser = 'Inconnu';
  if (/edg\//.test(ua)) browser = 'Edge';
  else if (/opr\/|opera/.test(ua)) browser = 'Opera';
  else if (/samsungbrowser/.test(ua)) browser = 'Samsung Internet';
  else if (/firefox|fxios/.test(ua)) browser = 'Firefox';
  else if (/chrome|crios/.test(ua)) browser = 'Chrome';
  else if (/safari/.test(ua)) browser = 'Safari';

  return { deviceType, os, browser, isBot };
}

export function classifyReferrerSource(referrerRaw = '', host = ''): string {
  const ref = referrerRaw.trim();
  if (!ref) return 'Direct';

  try {
    const parsed = new URL(ref);
    const refHost = parsed.hostname.toLowerCase().replace(/^www\./, '');
    const ownHost = host.toLowerCase().replace(/^www\./, '').split(':')[0];

    if (!refHost || refHost === ownHost) return 'Interne';
    if (refHost.includes('google.')) return 'Google';
    if (refHost.includes('linkedin.') || refHost === 'lnkd.in') return 'LinkedIn';
    if (refHost.includes('github.')) return 'GitHub';
    if (refHost.includes('whatsapp.') || refHost.includes('wa.me')) return 'WhatsApp';
    if (refHost.includes('facebook.') || refHost.includes('fb.com')) return 'Facebook';
    if (refHost.includes('instagram.')) return 'Instagram';
    if (refHost === 't.co' || refHost.includes('twitter.') || refHost.includes('x.com')) return 'X / Twitter';
    if (refHost.includes('bing.') || refHost.includes('duckduckgo.') || refHost.includes('yahoo.')) {
      return 'Moteur de recherche';
    }
    return refHost;
  } catch {
    return 'Autre';
  }
}

export interface GeoInfo {
  country: string;
  countryCode: string;
  region: string;
  city: string;
}

const geoCache = new Map<string, { value: GeoInfo; expiresAt: number }>();

export function extractClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim();
  }
  return req.ip || req.socket?.remoteAddress || '';
}

function isPrivateIp(ip: string): boolean {
  const clean = ip.replace(/^::ffff:/, '').trim();
  return (
    !clean ||
    clean === '127.0.0.1' ||
    clean === '::1' ||
    clean.startsWith('10.') ||
    clean.startsWith('192.168.') ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(clean)
  );
}

export async function resolveGeoFromRequest(req: Request, clientIp: string): Promise<GeoInfo> {
  // 1. Netlify geo header (available automatically on Netlify proxy requests)
  const nfGeo = req.headers['x-nf-geo'];
  if (typeof nfGeo === 'string' && nfGeo.trim()) {
    try {
      const parsed = JSON.parse(Buffer.from(nfGeo, 'base64').toString('utf8')) as {
        country?: { name?: string; code?: string };
        subdivision?: { name?: string };
        city?: string;
      };
      if (parsed?.country?.name) {
        return {
          country: parsed.country.name,
          countryCode: parsed.country.code || '',
          region: parsed.subdivision?.name || '',
          city: parsed.city || '',
        };
      }
    } catch {
      // ignore invalid header
    }
  }

  // 2. Cloudflare / Vercel country headers if present
  const cfCountry = req.headers['cf-ipcountry'];
  if (typeof cfCountry === 'string' && cfCountry.trim() && cfCountry !== 'XX') {
    return {
      country: cfCountry.trim(),
      countryCode: cfCountry.trim(),
      region: '',
      city: '',
    };
  }

  // 3. Local development IP
  if (isPrivateIp(clientIp)) {
    return {
      country: 'Local',
      countryCode: 'LC',
      region: 'Environnement local',
      city: 'Localhost',
    };
  }

  // 4. Cached lightweight public IP lookup (never blocks long — 2s timeout)
  const cleanIp = clientIp.replace(/^::ffff:/, '').trim();
  const cached = geoCache.get(cleanIp);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2000);
    const res = await fetch(`https://ipwho.is/${encodeURIComponent(cleanIp)}`, {
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (res.ok) {
      const data = (await res.json()) as {
        success?: boolean;
        country?: string;
        country_code?: string;
        region?: string;
        city?: string;
      };
      if (data.success && data.country) {
        const info: GeoInfo = {
          country: data.country,
          countryCode: data.country_code || '',
          region: data.region || '',
          city: data.city || '',
        };
        geoCache.set(cleanIp, { value: info, expiresAt: Date.now() + 6 * 60 * 60 * 1000 });
        return info;
      }
    }
  } catch {
    // graceful fallback on timeout or network error
  }

  return {
    country: 'Inconnu',
    countryCode: '',
    region: '',
    city: '',
  };
}
