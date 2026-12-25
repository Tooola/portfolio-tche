import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { seedDatabase } from '../src/services/seedService.js';

let mongod: MongoMemoryServer | null = null;
let app: ReturnType<typeof createApp>;
let authCookie: string[] = [];
let createdProjectId = '';
let createdMessageId = '';
let createdExperienceId = '';
let createdEducationId = '';
let createdCategoryId = '';
let createdSkillId = '';

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test_secret_key_for_integration_tests_minimum_32_chars';
  delete process.env.ADMIN_SETUP_TOKEN;

  if (process.env.TEST_MONGODB_URI) {
    await connectDatabase(process.env.TEST_MONGODB_URI);
    await mongoose.connection.dropDatabase();
  } else {
    mongod = await MongoMemoryServer.create();
    await connectDatabase(mongod.getUri());
  }
  await seedDatabase({ force: true });
  app = createApp();
}, 420_000);

afterAll(async () => {
  if (process.env.TEST_MONGODB_URI && mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
  }
  await disconnectDatabase();
  if (mongod) await mongod.stop();
});

describe('Portfolio API — Health & SEO', () => {
  it('returns healthy status with connected database', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.database).toBe('connected');
  });

  it('serves dynamic sitemap.xml with all seeded projects', async () => {
    const res = await request(app).get('/sitemap.xml');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('application/xml');
    expect(res.text).toContain('/projets/openai-analytics');
    expect(res.text).toContain('/projets/mtn-momo-redesign');
  });

  it('serves robots.txt blocking admin routes', async () => {
    const res = await request(app).get('/robots.txt');
    expect(res.status).toBe(200);
    expect(res.text).toContain('Disallow: /admin');
  });
});

describe('Portfolio API — Public Content & Authenticity', () => {
  it('returns 9 seeded projects with mandatory disclaimers and statuses', async () => {
    const res = await request(app).get('/api/projects');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(9);

    const mtn = res.body.data.find((p: { slug: string }) => p.slug === 'mtn-momo-redesign');
    expect(mtn.disclaimer).toContain('Non commandité et non officiellement réalisé pour MTN');

    const safcy = res.body.data.find((p: { slug: string }) => p.slug === 'safcy');
    expect(safcy.status).toBe('prototype');

    const mailTinz = res.body.data.find((p: { slug: string }) => p.slug === 'mail-tinz');
    expect(mailTinz.status).toBe('developed-not-deployed');

    const eazyM = res.body.data.find((p: { slug: string }) => p.slug === 'eazy-m-eazy-menu');
    expect(eazyM.note).toContain('fonctionnalité intégrée à Eazy-M');
  });

  it('filters projects by category', async () => {
    const res = await request(app).get('/api/projects?category=data-ai');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(2);
  });

  it('returns OpenAI Analytics 10-section deep case study and architecture layers', async () => {
    const res = await request(app).get('/api/projects/openai-analytics');
    expect(res.status).toBe(200);
    expect(res.body.data.project.isCaseStudy).toBe(true);
    expect(res.body.data.project.caseStudySections).toHaveLength(10);
    expect(res.body.data.project.architectureLayers.length).toBeGreaterThanOrEqual(4);
  });

  it('returns 404 for unknown project slug', async () => {
    const res = await request(app).get('/api/projects/inexistant-xyz');
    expect(res.status).toBe(404);
  });

  it('returns experiences, education, skills, profile and settings', async () => {
    const [exp, edu, skills, profile, settings] = await Promise.all([
      request(app).get('/api/experiences'),
      request(app).get('/api/education'),
      request(app).get('/api/skills'),
      request(app).get('/api/profile'),
      request(app).get('/api/settings'),
    ]);

    expect(exp.body.data).toHaveLength(7);
    expect(edu.body.data).toHaveLength(2);
    expect(skills.body.data).toHaveLength(4);
    expect(profile.body.data.fullName).toBe('FAYOMI Jésutola Ezéchias');
    expect(settings.body.data.defaultTheme).toBe('dark');
  });
});

describe('Portfolio API — Contact Form & Anti-Spam', () => {
  it('validates and stores a valid contact message', async () => {
    const res = await request(app).post('/api/contact').send({
      name: 'Recruteur Test',
      email: 'recruteur@example.com',
      subject: 'Opportunité Full-Stack',
      message: 'Bonjour, nous souhaitons discuter de votre profil et vos projets.',
      website: '',
    });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    createdMessageId = res.body.data.id;
  });

  it('rejects invalid contact payload', async () => {
    const res = await request(app).post('/api/contact').send({
      name: 'A',
      email: 'not-an-email',
      subject: 'Hi',
      message: 'short',
    });
    expect(res.status).toBe(400);
  });
});

describe('Portfolio API — Admin Authentication & Protected Routes', () => {
  it('rejects unauthenticated access to admin routes', async () => {
    const res = await request(app).get('/api/admin/dashboard');
    expect(res.status).toBe(401);
  });

  it('reports needsSetup=true before first admin exists', async () => {
    const res = await request(app).get('/api/admin/auth/setup-status');
    expect(res.status).toBe(200);
    expect(res.body.data.needsSetup).toBe(true);
  });

  it('creates first admin account and sets HTTP-only cookie', async () => {
    const res = await request(app).post('/api/admin/auth/setup').send({
      name: 'Admin Test',
      email: 'admin@test.local',
      password: 'SecurePassword123!',
      setupToken: env.ADMIN_SETUP_TOKEN || '',
    });
    expect(res.status).toBe(201);
    expect(res.headers['set-cookie']).toBeDefined();
    authCookie = res.headers['set-cookie'] as string[];
  });

  it('blocks second setup attempt after first admin exists', async () => {
    const res = await request(app).post('/api/admin/auth/setup').send({
      name: 'Attacker',
      email: 'evil@test.local',
      password: 'SecurePassword123!',
    });
    expect(res.status).toBe(403);
  });

  it('rejects wrong password on login', async () => {
    const res = await request(app).post('/api/admin/auth/login').send({
      email: 'admin@test.local',
      password: 'WrongPassword!',
    });
    expect(res.status).toBe(401);
  });

  it('logs in with valid credentials', async () => {
    const res = await request(app).post('/api/admin/auth/login').send({
      email: 'admin@test.local',
      password: 'SecurePassword123!',
    });
    expect(res.status).toBe(200);
    authCookie = res.headers['set-cookie'] as string[];
  });

  it('returns live MongoDB dashboard statistics', async () => {
    const res = await request(app).get('/api/admin/dashboard').set('Cookie', authCookie);
    expect(res.status).toBe(200);
    expect(res.body.data.counts.totalProjects).toBe(9);
    expect(res.body.data.counts.totalMessages).toBe(1);
    expect(res.body.data.counts.unreadMessages).toBe(1);
  });
});

describe('Portfolio API — Full CMS CRUD Lifecycle', () => {
  it('creates, updates, patches visibility and deletes a project', async () => {
    const createRes = await request(app)
      .post('/api/admin/projects')
      .set('Cookie', authCookie)
      .send({
        title: 'Projet Test CMS',
        shortDescription: 'Un projet de test créé via l’API administrateur.',
        category: 'web-development',
        participationType: 'Projet personnel',
        status: 'prototype',
        isPublished: false,
        technologies: ['React', 'TypeScript'],
      });
    expect(createRes.status).toBe(201);
    createdProjectId = createRes.body.data._id;

    // Draft must NOT appear publicly
    const pubHidden = await request(app).get(`/api/projects/${createRes.body.data.slug}`);
    expect(pubHidden.status).toBe(404);

    // Publish via PATCH
    const patchRes = await request(app)
      .patch(`/api/admin/projects/${createdProjectId}`)
      .set('Cookie', authCookie)
      .send({ isPublished: true });
    expect(patchRes.status).toBe(200);

    // Now visible publicly
    const pubVisible = await request(app).get(`/api/projects/${createRes.body.data.slug}`);
    expect(pubVisible.status).toBe(200);

    // Delete
    const delRes = await request(app)
      .delete(`/api/admin/projects/${createdProjectId}`)
      .set('Cookie', authCookie);
    expect(delRes.status).toBe(200);
  });

  it('manages experiences CRUD', async () => {
    const created = await request(app)
      .post('/api/admin/experiences')
      .set('Cookie', authCookie)
      .send({
        organization: 'Org Test',
        role: 'Ingénieur Test',
        period: '2025',
        type: 'Mission',
        responsibilities: ['Développement API'],
      });
    expect(created.status).toBe(201);
    createdExperienceId = created.body.data._id;

    const updated = await request(app)
      .put(`/api/admin/experiences/${createdExperienceId}`)
      .set('Cookie', authCookie)
      .send({
        organization: 'Org Test Modifiée',
        role: 'Lead Test',
      });
    expect(updated.status).toBe(200);

    const del = await request(app)
      .delete(`/api/admin/experiences/${createdExperienceId}`)
      .set('Cookie', authCookie);
    expect(del.status).toBe(200);
  });

  it('manages education CRUD', async () => {
    const created = await request(app)
      .post('/api/admin/education')
      .set('Cookie', authCookie)
      .send({
        title: 'Séminaire Cloud Test',
        institution: 'Institut Test',
        category: 'seminar',
      });
    expect(created.status).toBe(201);
    createdEducationId = created.body.data._id;

    const del = await request(app)
      .delete(`/api/admin/education/${createdEducationId}`)
      .set('Cookie', authCookie);
    expect(del.status).toBe(200);
  });

  it('manages skill category and skills CRUD', async () => {
    const cat = await request(app)
      .post('/api/admin/skill-categories')
      .set('Cookie', authCookie)
      .send({ name: 'Cloud Test', description: 'Tests cloud', icon: 'server' });
    expect(cat.status).toBe(201);
    createdCategoryId = cat.body.data._id;

    const skill = await request(app)
      .post('/api/admin/skills')
      .set('Cookie', authCookie)
      .send({ name: 'Docker', category: createdCategoryId });
    expect(skill.status).toBe(201);
    createdSkillId = skill.body.data._id;

    await request(app).delete(`/api/admin/skills/${createdSkillId}`).set('Cookie', authCookie);
    const delCat = await request(app)
      .delete(`/api/admin/skill-categories/${createdCategoryId}`)
      .set('Cookie', authCookie);
    expect(delCat.status).toBe(200);
  });

  it('manages contact messages inbox (read/archive/delete)', async () => {
    const readRes = await request(app)
      .patch(`/api/admin/messages/${createdMessageId}/status`)
      .set('Cookie', authCookie)
      .send({ status: 'read' });
    expect(readRes.status).toBe(200);
    expect(readRes.body.data.status).toBe('read');

    const archRes = await request(app)
      .patch(`/api/admin/messages/${createdMessageId}/status`)
      .set('Cookie', authCookie)
      .send({ status: 'archived' });
    expect(archRes.status).toBe(200);

    const delRes = await request(app)
      .delete(`/api/admin/messages/${createdMessageId}`)
      .set('Cookie', authCookie);
    expect(delRes.status).toBe(200);
  });

  it('supports image upload and cleanup', async () => {
    // Minimal valid 1x1 PNG buffer
    const png = Buffer.from(
      '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
      'hex',
    );
    const uploadRes = await request(app)
      .post('/api/admin/media/image')
      .set('Cookie', authCookie)
      .attach('file', png, { filename: 'test.png', contentType: 'image/png' });

    expect(uploadRes.status).toBe(201);
    expect(uploadRes.body.data.url).toMatch(/(\/uploads\/|^https:\/\/res\.cloudinary\.com\/)/);

    const delRes = await request(app)
      .delete('/api/admin/media')
      .set('Cookie', authCookie)
      .send({ publicId: uploadRes.body.data.publicId });
    expect(delRes.status).toBe(200);
  });
});
