import { apiRequest } from './api';
import type {
  Education,
  Experience,
  HeroCampaign,
  HeroCarouselConfig,
  Profile,
  Project,
  SiteSettings,
  SkillCategory,
} from '../types';

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const publicApi = {
  bootstrap: () =>
    apiRequest<
      ApiResponse<{
        profile: Profile | null;
        settings: SiteSettings | null;
        featuredProjects: Project[];
        activeCampaigns?: HeroCampaign[];
        carouselConfig?: HeroCarouselConfig;
      }>
    >('/bootstrap').then((r) => r.data),

  getActiveCampaigns: () =>
    apiRequest<
      ApiResponse<{
        campaigns: HeroCampaign[];
        carouselConfig: HeroCarouselConfig;
        serverTime: string;
      }>
    >('/hero-campaigns/active').then((r) => r.data),

  getProfile: () => apiRequest<ApiResponse<Profile | null>>('/profile').then((r) => r.data),

  getSettings: () => apiRequest<ApiResponse<SiteSettings | null>>('/settings').then((r) => r.data),

  getProjects: (params?: { category?: string; featured?: boolean; search?: string }) => {
    const query = new URLSearchParams();
    if (params?.category && params.category !== 'all') query.set('category', params.category);
    if (params?.featured) query.set('featured', 'true');
    if (params?.search) query.set('search', params.search);
    const qs = query.toString();
    return apiRequest<ApiResponse<Project[]>>(`/projects${qs ? `?${qs}` : ''}`).then((r) => r.data);
  },

  getProjectBySlug: (slug: string) =>
    apiRequest<ApiResponse<{ project: Project; related: Project[] }>>(`/projects/${slug}`).then(
      (r) => r.data,
    ),

  getExperiences: () => apiRequest<ApiResponse<Experience[]>>('/experiences').then((r) => r.data),

  getEducation: () => apiRequest<ApiResponse<Education[]>>('/education').then((r) => r.data),

  getSkills: () => apiRequest<ApiResponse<SkillCategory[]>>('/skills').then((r) => r.data),

  submitContact: (data: {
    name: string;
    email: string;
    subject: string;
    message: string;
    website?: string;
    visitorId?: string;
  }) => apiRequest<ApiResponse<{ id: string }>>('/contact', { method: 'POST', body: data }),
};
