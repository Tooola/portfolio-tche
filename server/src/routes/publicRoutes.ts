import express, { Router } from 'express';
import {
  getPublicBootstrap,
  getPublicEducation,
  getPublicExperiences,
  getPublicProfile,
  getPublicProjectBySlug,
  getPublicProjects,
  getPublicSettings,
  getPublicSkills,
  submitContactMessage,
} from '../controllers/publicController.js';
import { getActiveHeroCampaigns } from '../controllers/heroCampaignController.js';
import { trackHeartbeat, trackPageView } from '../controllers/analyticsController.js';
import { validateBody } from '../middlewares/validate.js';
import { contactLimiter } from '../middlewares/rateLimit.js';
import { analyticsPageviewSchema, contactMessageSchema } from '../validators/schemas.js';

const router = Router();

router.get('/bootstrap', getPublicBootstrap);
router.get('/hero-campaigns/active', getActiveHeroCampaigns);
router.get('/projects', getPublicProjects);
router.get('/projects/:slug', getPublicProjectBySlug);
router.get('/experiences', getPublicExperiences);
router.get('/education', getPublicEducation);
router.get('/skills', getPublicSkills);
router.get('/profile', getPublicProfile);
router.get('/settings', getPublicSettings);
router.post('/contact', contactLimiter, validateBody(contactMessageSchema), submitContactMessage);
router.post('/analytics/pageview', validateBody(analyticsPageviewSchema), trackPageView);
router.post('/analytics/heartbeat', express.text({ type: 'text/plain', limit: '4kb' }), trackHeartbeat);

export default router;
