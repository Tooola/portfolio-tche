import { apiRequest } from './api';
import type { ApiResponse } from './publicApi';
import type {
  AdminUser,
  AnalyticsResponse,
  AuditLogItem,
  ContactMessage,
  DashboardStats,
  Education,
  Experience,
  HeroCampaign,
  MediaRef,
  MessageStatus,
  Profile,
  Project,
  SiteSettings,
  Skill,
  SkillCategory,
} from '../types';

export interface UploadedAsset {
  url: string;
  publicId: string;
  provider: 'cloudinary' | 'local';
  resourceType: 'image' | 'raw';
  filename: string;
  mimeType: string;
  bytes: number;
}

export const adminApi = {
  // Auth
  getSetupStatus: () =>
    apiRequest<
      ApiResponse<{ needsSetup: boolean; setupTokenRequired: boolean; smtpConfigured: boolean }>
    >('/admin/auth/setup-status').then((r) => r.data),

  setupFirstAdmin: (payload: { name: string; email: string; password: string; setupToken?: string }) =>
    apiRequest<ApiResponse<{ admin: AdminUser; token: string }>>('/admin/auth/setup', {
      method: 'POST',
      body: payload,
    }),

  login: (payload: { email: string; password: string }) =>
    apiRequest<
      ApiResponse<{
        admin?: AdminUser;
        token?: string;
        requiresOtp?: boolean;
        challengeToken?: string;
        maskedEmail?: string;
      }>
    >('/admin/auth/login', {
      method: 'POST',
      body: payload,
    }),

  verifyOtp: (payload: { challengeToken: string; code: string }) =>
    apiRequest<ApiResponse<{ admin: AdminUser; token: string }>>('/admin/auth/verify-otp', {
      method: 'POST',
      body: payload,
    }),

  resendOtp: (challengeToken: string) =>
    apiRequest<ApiResponse<null>>('/admin/auth/resend-otp', {
      method: 'POST',
      body: { challengeToken },
    }),

  toggleOtp: (payload: { enabled: boolean; currentPassword: string }) =>
    apiRequest<ApiResponse<{ admin: AdminUser }>>('/admin/auth/otp', {
      method: 'PATCH',
      body: payload,
    }),

  getAuditLogs: () =>
    apiRequest<ApiResponse<{ logs: AuditLogItem[]; emailConfigured: boolean }>>(
      '/admin/auth/audit-logs',
    ).then((r) => r.data),

  logout: () => apiRequest<ApiResponse<null>>('/admin/auth/logout', { method: 'POST' }),

  me: () => apiRequest<ApiResponse<{ admin: AdminUser }>>('/admin/auth/me').then((r) => r.data.admin),

  forgotPassword: (email: string) =>
    apiRequest<ApiResponse<null> & { devResetToken?: string }>('/admin/auth/forgot-password', {
      method: 'POST',
      body: { email },
    }),

  resetPassword: (payload: { token: string; password: string }) =>
    apiRequest<ApiResponse<null>>('/admin/auth/reset-password', {
      method: 'POST',
      body: payload,
    }),

  changePassword: (payload: { currentPassword: string; newPassword: string }) =>
    apiRequest<ApiResponse<null>>('/admin/auth/change-password', {
      method: 'POST',
      body: payload,
    }),

  // Dashboard
  getDashboard: () => apiRequest<ApiResponse<DashboardStats>>('/admin/dashboard').then((r) => r.data),

  // Projects
  listProjects: (params?: { category?: string; published?: string }) => {
    const query = new URLSearchParams();
    if (params?.category && params.category !== 'all') query.set('category', params.category);
    if (params?.published) query.set('published', params.published);
    const qs = query.toString();
    return apiRequest<ApiResponse<Project[]>>(`/admin/projects${qs ? `?${qs}` : ''}`).then(
      (r) => r.data,
    );
  },

  getProject: (id: string) => apiRequest<ApiResponse<Project>>(`/admin/projects/${id}`).then((r) => r.data),

  createProject: (data: Partial<Project>) =>
    apiRequest<ApiResponse<Project>>('/admin/projects', { method: 'POST', body: data }),

  updateProject: (id: string, data: Partial<Project>) =>
    apiRequest<ApiResponse<Project>>(`/admin/projects/${id}`, { method: 'PUT', body: data }),

  patchProject: (id: string, data: Partial<Project>) =>
    apiRequest<ApiResponse<Project>>(`/admin/projects/${id}`, { method: 'PATCH', body: data }),

  deleteProject: (id: string) =>
    apiRequest<ApiResponse<null>>(`/admin/projects/${id}`, { method: 'DELETE' }),

  // Experiences
  listExperiences: () => apiRequest<ApiResponse<Experience[]>>('/admin/experiences').then((r) => r.data),
  createExperience: (data: Partial<Experience>) =>
    apiRequest<ApiResponse<Experience>>('/admin/experiences', { method: 'POST', body: data }),
  updateExperience: (id: string, data: Partial<Experience>) =>
    apiRequest<ApiResponse<Experience>>(`/admin/experiences/${id}`, { method: 'PUT', body: data }),
  deleteExperience: (id: string) =>
    apiRequest<ApiResponse<null>>(`/admin/experiences/${id}`, { method: 'DELETE' }),

  // Education
  listEducation: () => apiRequest<ApiResponse<Education[]>>('/admin/education').then((r) => r.data),
  createEducation: (data: Partial<Education>) =>
    apiRequest<ApiResponse<Education>>('/admin/education', { method: 'POST', body: data }),
  updateEducation: (id: string, data: Partial<Education>) =>
    apiRequest<ApiResponse<Education>>(`/admin/education/${id}`, { method: 'PUT', body: data }),
  deleteEducation: (id: string) =>
    apiRequest<ApiResponse<null>>(`/admin/education/${id}`, { method: 'DELETE' }),

  // Skills
  listSkills: () =>
    apiRequest<ApiResponse<{ categories: SkillCategory[]; skills: Skill[] }>>('/admin/skills').then(
      (r) => r.data,
    ),
  createSkillCategory: (data: Partial<SkillCategory>) =>
    apiRequest<ApiResponse<SkillCategory>>('/admin/skill-categories', { method: 'POST', body: data }),
  updateSkillCategory: (id: string, data: Partial<SkillCategory>) =>
    apiRequest<ApiResponse<SkillCategory>>(`/admin/skill-categories/${id}`, { method: 'PUT', body: data }),
  deleteSkillCategory: (id: string) =>
    apiRequest<ApiResponse<null>>(`/admin/skill-categories/${id}`, { method: 'DELETE' }),
  createSkill: (data: Partial<Skill>) =>
    apiRequest<ApiResponse<Skill>>('/admin/skills', { method: 'POST', body: data }),
  updateSkill: (id: string, data: Partial<Skill>) =>
    apiRequest<ApiResponse<Skill>>(`/admin/skills/${id}`, { method: 'PUT', body: data }),
  deleteSkill: (id: string) =>
    apiRequest<ApiResponse<null>>(`/admin/skills/${id}`, { method: 'DELETE' }),

  // Profile
  getProfile: () => apiRequest<ApiResponse<Profile | null>>('/admin/profile').then((r) => r.data),
  updateProfile: (data: Profile) =>
    apiRequest<ApiResponse<Profile>>('/admin/profile', { method: 'PUT', body: data }),

  // Messages
  listMessages: (status?: string) => {
    const qs = status && status !== 'all' ? `?status=${status}` : '';
    return apiRequest<ApiResponse<ContactMessage[]>>(`/admin/messages${qs}`).then((r) => r.data);
  },
  updateMessageStatus: (id: string, status: MessageStatus) =>
    apiRequest<ApiResponse<ContactMessage>>(`/admin/messages/${id}/status`, {
      method: 'PATCH',
      body: { status },
    }),
  deleteMessage: (id: string) =>
    apiRequest<ApiResponse<null>>(`/admin/messages/${id}`, { method: 'DELETE' }),

  // Settings
  getSettings: () => apiRequest<ApiResponse<SiteSettings | null>>('/admin/settings').then((r) => r.data),
  updateSettings: (data: SiteSettings) =>
    apiRequest<ApiResponse<SiteSettings>>('/admin/settings', { method: 'PUT', body: data }),

  // Media
  uploadImage: (file: File, folder = 'projects') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);
    return apiRequest<ApiResponse<UploadedAsset>>('/admin/media/image', {
      method: 'POST',
      body: formData,
    }).then((r) => r.data);
  },

  uploadGallery: (files: File[], folder = 'gallery') => {
    const formData = new FormData();
    files.forEach((file) => formData.append('files', file));
    formData.append('folder', folder);
    return apiRequest<ApiResponse<UploadedAsset[]>>('/admin/media/gallery', {
      method: 'POST',
      body: formData,
    }).then((r) => r.data);
  },

  uploadCv: (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiRequest<ApiResponse<UploadedAsset>>('/admin/media/cv', {
      method: 'POST',
      body: formData,
    }).then((r) => r.data);
  },

  deleteMedia: (publicId: string) =>
    apiRequest<ApiResponse<null>>('/admin/media', {
      method: 'DELETE',
      body: { publicId },
    }),

  // Hero Seasonal Campaigns
  listHeroCampaigns: () =>
    apiRequest<
      ApiResponse<{ campaigns: HeroCampaign[]; timeZone: string; serverTime: string }>
    >('/admin/hero-campaigns').then((r) => r.data),

  createHeroCampaign: (data: Partial<HeroCampaign>) =>
    apiRequest<ApiResponse<HeroCampaign>>('/admin/hero-campaigns', {
      method: 'POST',
      body: data,
    }),

  updateHeroCampaign: (id: string, data: Partial<HeroCampaign>) =>
    apiRequest<ApiResponse<HeroCampaign>>(`/admin/hero-campaigns/${id}`, {
      method: 'PUT',
      body: data,
    }),

  toggleHeroCampaign: (id: string) =>
    apiRequest<ApiResponse<HeroCampaign>>(`/admin/hero-campaigns/${id}/toggle`, {
      method: 'PATCH',
    }),

  publishHeroCampaignNow: (id: string) =>
    apiRequest<ApiResponse<HeroCampaign>>(`/admin/hero-campaigns/${id}/publish-now`, {
      method: 'POST',
    }),

  duplicateHeroCampaign: (id: string) =>
    apiRequest<ApiResponse<HeroCampaign>>(`/admin/hero-campaigns/${id}/duplicate`, {
      method: 'POST',
    }),

  deleteHeroCampaign: (id: string) =>
    apiRequest<ApiResponse<null>>(`/admin/hero-campaigns/${id}`, {
      method: 'DELETE',
    }),

  // Visitor Analytics
  getAnalytics: (range: '24h' | '7d' | '30d' | 'all' = '7d') =>
    apiRequest<ApiResponse<AnalyticsResponse>>(`/admin/analytics?range=${range}`).then(
      (r) => r.data,
    ),

  clearAnalytics: () =>
    apiRequest<ApiResponse<null>>('/admin/analytics', {
      method: 'DELETE',
    }),
};

export function toMediaRef(asset: UploadedAsset, alt = ''): MediaRef {
  return {
    url: asset.url,
    publicId: asset.publicId,
    provider: asset.provider,
    filename: asset.filename,
    alt,
    caption: '',
  };
}
