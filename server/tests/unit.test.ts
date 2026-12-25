import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import {
  INITIAL_EDUCATION,
  INITIAL_EXPERIENCES,
  INITIAL_PROFILE,
  INITIAL_PROJECTS,
  INITIAL_SETTINGS,
  INITIAL_SKILL_CATEGORIES,
} from '../src/services/seedService.js';
import {
  contactMessageSchema,
  loginSchema,
  projectSchema,
  setupAdminSchema,
} from '../src/validators/schemas.js';
import { slugify } from '../src/utils/slugify.js';

const app = createApp();

describe('Seed Data Authenticity & Specification Compliance', () => {
  it('contains exact identity and editorial positioning', () => {
    expect(INITIAL_PROFILE.fullName).toBe('FAYOMI Jésutola Ezéchias');
    expect(INITIAL_PROFILE.location).toBe('Bénin');
    expect(INITIAL_PROFILE.nationality).toBe('Béninoise');
    expect(INITIAL_PROFILE.email).toBe('');
    expect(INITIAL_PROFILE.github).toBe('');
    expect(INITIAL_PROFILE.linkedin).toBe('');
    expect(INITIAL_SETTINGS.defaultTheme).toBe('dark');
  });

  it('includes all 9 required projects with accurate statuses and disclaimers', () => {
    expect(INITIAL_PROJECTS).toHaveLength(9);
    const bySlug = Object.fromEntries(INITIAL_PROJECTS.map((p) => [p.slug, p]));

    expect(bySlug['openai-analytics'].status).toBe('deployed');
    expect(bySlug['openai-analytics'].isCaseStudy).toBe(true);
    expect(bySlug['openai-analytics'].caseStudySections).toHaveLength(10);
    expect(bySlug['openai-analytics'].architectureLayers).toHaveLength(4);

    expect(bySlug['codeb-energies'].status).toBe('deployed');
    expect(bySlug['safcy'].status).toBe('prototype');
    expect(bySlug['cfp-savoir-faire-graduation-night'].status).toBe('completed');
    expect(bySlug['phyto-care-ai'].status).toBe('conceptual');
    expect(bySlug['eazy-m-eazy-menu'].status).toBe('developed-not-deployed');
    expect(bySlug['eazy-m-eazy-menu'].note).toContain('QR Restaurant');

    expect(bySlug['mtn-momo-redesign'].status).toBe('concept-not-deployed');
    expect(bySlug['mtn-momo-redesign'].disclaimer).toContain(
      'Projet indépendant de conception UI/UX. Non commandité et non officiellement réalisé pour MTN.',
    );

    expect(bySlug['crm-tinz'].status).toBe('deployed');
    expect(bySlug['crm-tinz'].disclaimer).toContain('unique développeur');

    expect(bySlug['mail-tinz'].status).toBe('developed-not-deployed');
    expect(bySlug['mail-tinz'].disclaimer).toContain('pas encore déployé');

    // No invented GitHub or demo links anywhere in initial seed
    for (const p of INITIAL_PROJECTS) {
      expect(p.demoUrl).toBe('');
      expect(p.githubUrl).toBe('');
      expect(p.coverImage).toBeNull();
    }
  });

  it('includes 7 experiences (including ITTIQ), 2 education entries, and 4 skill categories with no percentages', () => {
    expect(INITIAL_EXPERIENCES).toHaveLength(7);
    expect(INITIAL_EXPERIENCES[0].organization).toBe('ITTIQ');
    expect(INITIAL_EXPERIENCES[0].technologies).toContain('React Native');
    expect(INITIAL_EDUCATION).toHaveLength(2);
    expect(INITIAL_EDUCATION[0].institution).toBe('HECM');
    expect(INITIAL_EDUCATION[1].title).toContain('Master 1');
    expect(INITIAL_EDUCATION[1].institution).toBe('');
    expect(INITIAL_SKILL_CATEGORIES).toHaveLength(4);
    for (const cat of INITIAL_SKILL_CATEGORIES) {
      expect(cat.skills.length).toBeGreaterThan(0);
    }
  });
});

describe('Zod Validators & Utilities', () => {
  it('slugifies accented French titles cleanly', () => {
    expect(slugify('CFP Savoir-Faire : Édition Spéciale')).toBe(
      'cfp-savoir-faire-edition-speciale',
    );
    expect(slugify('EAZY-M / EAZY MENU')).toBe('eazy-m-eazy-menu');
  });

  it('rejects weak passwords on first admin setup', () => {
    expect(
      setupAdminSchema.safeParse({
        name: 'Admin',
        email: 'a@b.com',
        password: '123',
      }).success,
    ).toBe(false);
    expect(
      setupAdminSchema.safeParse({
        name: 'Admin',
        email: 'a@b.com',
        password: 'StrongPassword123!',
      }).success,
    ).toBe(true);
  });

  it('validates contact honeypot and project payloads', () => {
    expect(
      contactMessageSchema.safeParse({
        name: 'Bot',
        email: 'bot@spam.com',
        subject: 'Buy now',
        message: 'Spam message content here',
        website: 'http://spam.com',
      }).success,
    ).toBe(false);

    expect(
      projectSchema.safeParse({
        title: 'Test',
        shortDescription: 'Description valide d’au moins dix caractères.',
        category: 'data-ai',
        status: 'prototype',
      }).success,
    ).toBe(true);

    expect(loginSchema.safeParse({ email: 'bad', password: '' }).success).toBe(false);
  });
});

describe('HTTP Security & Route Guards (without DB)', () => {
  it('returns 503 degraded status when database is disconnected', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(503);
    expect(res.body.database).toBe('disconnected');
  });

  it('serves robots.txt protecting /admin', async () => {
    const res = await request(app).get('/robots.txt');
    expect(res.status).toBe(200);
    expect(res.text).toContain('Disallow: /admin');
    expect(res.text).toContain('Disallow: /api/admin');
  });

  it('blocks unauthenticated requests to protected CMS endpoints', async () => {
    const [dash, proj, msg, prof] = await Promise.all([
      request(app).get('/api/admin/dashboard'),
      request(app).post('/api/admin/projects').send({}),
      request(app).get('/api/admin/messages'),
      request(app).put('/api/admin/profile').send({}),
    ]);
    expect(dash.status).toBe(401);
    expect(proj.status).toBe(401);
    expect(msg.status).toBe(401);
    expect(prof.status).toBe(401);
  });

  it('rejects malformed contact requests before hitting MongoDB', async () => {
    const res = await request(app).post('/api/contact').send({
      name: 'X',
      email: 'invalid',
      subject: 'No',
      message: 'short',
    });
    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });

  it('returns 404 JSON on unknown routes', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('sets Helmet security headers', async () => {
    const res = await request(app).get('/robots.txt');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('SAMEORIGIN');
  });
});
