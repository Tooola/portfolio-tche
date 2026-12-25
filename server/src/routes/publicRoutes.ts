import { Router } from 'express';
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
import { validateBody } from '../middlewares/validate.js';
import { contactLimiter } from '../middlewares/rateLimit.js';
import { contactMessageSchema } from '../validators/schemas.js';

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

export default router;
