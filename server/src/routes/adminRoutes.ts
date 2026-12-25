import { Router } from 'express';
import { requireAuth } from '../middlewares/auth.js';
import { validateBody } from '../middlewares/validate.js';
import { validateObjectIdParam } from '../middlewares/security.js';
import { uploadDocument, uploadImage } from '../middlewares/upload.js';
import { uploadLimiter } from '../middlewares/rateLimit.js';
import {
  adminCreateEducation,
  adminCreateExperience,
  adminCreateProject,
  adminCreateSkill,
  adminCreateSkillCategory,
  adminDeleteEducation,
  adminDeleteExperience,
  adminDeleteMessage,
  adminDeleteProject,
  adminDeleteSkill,
  adminDeleteSkillCategory,
  adminGetProfile,
  adminGetProject,
  adminGetSettings,
  adminListEducation,
  adminListExperiences,
  adminListMessages,
  adminListProjects,
  adminListSkills,
  adminUpdateEducation,
  adminUpdateExperience,
  adminUpdateMessageStatus,
  adminUpdateProfile,
  adminUpdateProject,
  adminUpdateSettings,
  adminUpdateSkill,
  adminUpdateSkillCategory,
  getDashboardStats,
} from '../controllers/adminController.js';
import {
  listMediaAssets,
  removeMediaAsset,
  uploadCvDocument,
  uploadMultipleImages,
  uploadSingleImage,
} from '../controllers/mediaController.js';
import {
  adminCreateHeroCampaign,
  adminDeleteHeroCampaign,
  adminDuplicateHeroCampaign,
  adminGetHeroCampaign,
  adminListHeroCampaigns,
  adminPublishHeroCampaignNow,
  adminToggleHeroCampaign,
  adminUpdateHeroCampaign,
} from '../controllers/heroCampaignController.js';
import {
  adminClearAnalytics,
  adminGetAnalytics,
} from '../controllers/analyticsController.js';
import {
  educationSchema,
  experienceSchema,
  heroCampaignSchema,
  messageStatusSchema,
  profileSchema,
  projectPatchSchema,
  projectSchema,
  siteSettingsSchema,
  skillCategorySchema,
  skillSchema,
} from '../validators/schemas.js';

const router = Router();

router.use(requireAuth);

// Validate MongoDB ObjectId on every :id route param to prevent CastError probing
router.param('id', (req, res, next, _val) => validateObjectIdParam('id')(req, res, next));

router.get('/dashboard', getDashboardStats);

// Projects
router.get('/projects', adminListProjects);
router.get('/projects/:id', adminGetProject);
router.post('/projects', validateBody(projectSchema), adminCreateProject);
router.put('/projects/:id', validateBody(projectSchema), adminUpdateProject);
router.patch('/projects/:id', validateBody(projectPatchSchema), adminUpdateProject);
router.delete('/projects/:id', adminDeleteProject);

// Experiences
router.get('/experiences', adminListExperiences);
router.post('/experiences', validateBody(experienceSchema), adminCreateExperience);
router.put('/experiences/:id', validateBody(experienceSchema), adminUpdateExperience);
router.delete('/experiences/:id', adminDeleteExperience);

// Education
router.get('/education', adminListEducation);
router.post('/education', validateBody(educationSchema), adminCreateEducation);
router.put('/education/:id', validateBody(educationSchema), adminUpdateEducation);
router.delete('/education/:id', adminDeleteEducation);

// Skills & Categories
router.get('/skills', adminListSkills);
router.post('/skill-categories', validateBody(skillCategorySchema), adminCreateSkillCategory);
router.put('/skill-categories/:id', validateBody(skillCategorySchema), adminUpdateSkillCategory);
router.delete('/skill-categories/:id', adminDeleteSkillCategory);
router.post('/skills', validateBody(skillSchema), adminCreateSkill);
router.put('/skills/:id', validateBody(skillSchema), adminUpdateSkill);
router.delete('/skills/:id', adminDeleteSkill);

// Profile
router.get('/profile', adminGetProfile);
router.put('/profile', validateBody(profileSchema), adminUpdateProfile);

// Messages
router.get('/messages', adminListMessages);
router.patch('/messages/:id/status', validateBody(messageStatusSchema), adminUpdateMessageStatus);
router.delete('/messages/:id', adminDeleteMessage);

// Settings
router.get('/settings', adminGetSettings);
router.put('/settings', validateBody(siteSettingsSchema), adminUpdateSettings);

// Media uploads
router.get('/media', listMediaAssets);
router.post('/media/image', uploadLimiter, uploadImage.single('file'), uploadSingleImage);
router.post('/media/gallery', uploadLimiter, uploadImage.array('files', 10), uploadMultipleImages);
router.post('/media/cv', uploadLimiter, uploadDocument.single('file'), uploadCvDocument);
router.delete('/media', removeMediaAsset);

// Hero Seasonal Campaigns
router.get('/hero-campaigns', adminListHeroCampaigns);
router.get('/hero-campaigns/:id', adminGetHeroCampaign);
router.post('/hero-campaigns', validateBody(heroCampaignSchema), adminCreateHeroCampaign);
router.put('/hero-campaigns/:id', validateBody(heroCampaignSchema), adminUpdateHeroCampaign);
router.patch('/hero-campaigns/:id/toggle', adminToggleHeroCampaign);
router.post('/hero-campaigns/:id/publish-now', adminPublishHeroCampaignNow);
router.post('/hero-campaigns/:id/duplicate', adminDuplicateHeroCampaign);
router.delete('/hero-campaigns/:id', adminDeleteHeroCampaign);

// Visitor Analytics
router.get('/analytics', adminGetAnalytics);
router.delete('/analytics', adminClearAnalytics);

export default router;
