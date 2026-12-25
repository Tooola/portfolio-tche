import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { classifyReferrerSource, parseUserAgent } from '../src/services/analyticsService.js';

const app = createApp();

describe('Visitor Analytics — Parser & Security Guards', () => {
  it('parses mobile, tablet, desktop and bot user agents accurately', () => {
    const iphone = parseUserAgent(
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1',
    );
    expect(iphone.deviceType).toBe('mobile');
    expect(iphone.os).toBe('iOS');
    expect(iphone.browser).toBe('Safari');
    expect(iphone.isBot).toBe(false);

    const winEdge = parseUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0.0.0 Safari/537.36 Edg/130.0.0.0',
    );
    expect(winEdge.deviceType).toBe('desktop');
    expect(winEdge.os).toBe('Windows');
    expect(winEdge.browser).toBe('Edge');

    const bot = parseUserAgent('Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)');
    expect(bot.isBot).toBe(true);
  });

  it('classifies referrer sources cleanly', () => {
    expect(classifyReferrerSource('', 'portfolio-tche.netlify.app')).toBe('Direct');
    expect(classifyReferrerSource('https://www.linkedin.com/feed/', 'portfolio-tche.netlify.app')).toBe('LinkedIn');
    expect(classifyReferrerSource('https://www.google.com/search?q=fayomi', 'portfolio-tche.netlify.app')).toBe('Google');
    expect(classifyReferrerSource('https://github.com/Tooola', 'portfolio-tche.netlify.app')).toBe('GitHub');
    expect(classifyReferrerSource('https://portfolio-tche.netlify.app/projets', 'portfolio-tche.netlify.app')).toBe('Interne');
  });

  it('protects admin analytics endpoints from unauthenticated access', async () => {
    const getRes = await request(app).get('/api/admin/analytics');
    const delRes = await request(app).delete('/api/admin/analytics');
    expect(getRes.status).toBe(401);
    expect(delRes.status).toBe(401);
  });

  it('rejects invalid pageview payloads', async () => {
    const res = await request(app).post('/api/analytics/pageview').send({ path: '' });
    expect(res.status).toBe(400);
  });
});
