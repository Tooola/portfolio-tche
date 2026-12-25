import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import {
  escapeHtml,
  isSafeHttpOrRelativeUrl,
  isValidObjectId,
  verifyFileSignature,
} from '../src/utils/security.js';
import { projectSchema, verifyOtpSchema } from '../src/validators/schemas.js';

const app = createApp();

describe('Security Hardening — Anti-Injection, Anti-XSS & File Magic Bytes', () => {
  it('escapes HTML tags and quotes to prevent email HTML/phishing injection', () => {
    const raw = `<script>alert("xss")</script><a href='https://evil.com'>Click</a>`;
    const escaped = escapeHtml(raw);
    expect(escaped).not.toContain('<script>');
    expect(escaped).not.toContain('<a ');
    expect(escaped).toContain('&lt;script&gt;');
    expect(escaped).toContain('&quot;xss&quot;');
    expect(escaped).toContain('&#39;https://evil.com&#39;');
  });

  it('blocks dangerous URL schemes (javascript:, data:, protocol-relative)', () => {
    expect(isSafeHttpOrRelativeUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeHttpOrRelativeUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafeHttpOrRelativeUrl('//evil.example/steal')).toBe(false);
    expect(isSafeHttpOrRelativeUrl('https://github.com/Tooola')).toBe(true);
    expect(isSafeHttpOrRelativeUrl('/projets/openai-analytics')).toBe(true);
    expect(isSafeHttpOrRelativeUrl('')).toBe(true);

    expect(
      projectSchema.safeParse({
        title: 'XSS Test',
        shortDescription: 'Description valide pour tester la sécurité URL.',
        category: 'web-development',
        status: 'prototype',
        demoUrl: 'javascript:alert(1)',
      }).success,
    ).toBe(false);
  });

  it('verifies actual file magic bytes and rejects spoofed MIME types', () => {
    const fakePng = Buffer.from('<html><script>evil()</script></html>', 'utf8');
    expect(verifyFileSignature(fakePng, 'image/png')).toBe(false);
    expect(verifyFileSignature(fakePng, 'application/pdf')).toBe(false);

    const realPng = Buffer.from(
      '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c489',
      'hex',
    );
    expect(verifyFileSignature(realPng, 'image/png')).toBe(true);

    const realPdf = Buffer.from('%PDF-1.7\n1 0 obj\n<<>>\nendobj\n', 'utf8');
    expect(verifyFileSignature(realPdf, 'application/pdf')).toBe(true);
  });

  it('validates MongoDB ObjectIds strictly', () => {
    expect(isValidObjectId('6b2e61ecfa2db30c2228188e')).toBe(true);
    expect(isValidObjectId('not-an-id')).toBe(false);
    expect(isValidObjectId('{"$gt":""}')).toBe(false);
  });

  it('enforces 6-digit numeric OTP format', () => {
    expect(
      verifyOtpSchema.safeParse({ challengeToken: 'valid_token_string_1234', code: '123456' })
        .success,
    ).toBe(true);
    expect(
      verifyOtpSchema.safeParse({ challengeToken: 'valid_token_string_1234', code: '12ab56' })
        .success,
    ).toBe(false);
    expect(
      verifyOtpSchema.safeParse({ challengeToken: 'valid_token_string_1234', code: '12345' })
        .success,
    ).toBe(false);
  });

  it('blocks unauthorized cross-origin admin mutations (CSRF origin guard)', async () => {
    const res = await request(app)
      .post('/api/admin/auth/login')
      .set('Origin', 'https://malicious-attacker.example')
      .send({ email: 'a@b.com', password: 'secret' });
    expect([403, 500]).toContain(res.status);
  });

  it('sets hardened security headers including Permissions-Policy', async () => {
    const res = await request(app).get('/robots.txt');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('SAMEORIGIN');
    expect(res.headers['permissions-policy']).toContain('camera=()');
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('protects audit log and OTP toggle routes when unauthenticated', async () => {
    const [audit, otp] = await Promise.all([
      request(app).get('/api/admin/auth/audit-logs'),
      request(app).patch('/api/admin/auth/otp').send({ enabled: true, currentPassword: 'x' }),
    ]);
    expect(audit.status).toBe(401);
    expect(otp.status).toBe(401);
  });
});
