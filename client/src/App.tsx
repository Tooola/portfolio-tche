import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { BrandOverrideProvider } from './context/BrandOverrideContext';
import { LanguageProvider } from './context/LanguageContext';
import { PublicLayout } from './components/layout/PublicLayout';
import { AdminLayout } from './components/layout/AdminLayout';
import { ProtectedAdminRoute } from './components/layout/ProtectedAdminRoute';

// Public pages
import { HomePage } from './pages/public/HomePage';
import { AboutPage } from './pages/public/AboutPage';
import { EducationPage } from './pages/public/EducationPage';
import { SkillsPage } from './pages/public/SkillsPage';
import { ExperiencePage } from './pages/public/ExperiencePage';
import { ProjectsPage } from './pages/public/ProjectsPage';
import { ProjectDetailPage } from './pages/public/ProjectDetailPage';
import { ContactPage } from './pages/public/ContactPage';
import { NotFoundPage } from './pages/public/NotFoundPage';

// Admin pages
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminSetupPage } from './pages/admin/AdminSetupPage';
import { AdminForgotPasswordPage } from './pages/admin/AdminForgotPasswordPage';
import { AdminResetPasswordPage } from './pages/admin/AdminResetPasswordPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminAnalyticsPage } from './pages/admin/AdminAnalyticsPage';
import { AdminCampaignsPage } from './pages/admin/AdminCampaignsPage';
import { AdminProjectsPage } from './pages/admin/AdminProjectsPage';
import { AdminProjectEditorPage } from './pages/admin/AdminProjectEditorPage';
import { AdminExperiencesPage } from './pages/admin/AdminExperiencesPage';
import { AdminEducationPage } from './pages/admin/AdminEducationPage';
import { AdminSkillsPage } from './pages/admin/AdminSkillsPage';
import { AdminProfilePage } from './pages/admin/AdminProfilePage';
import { AdminMessagesPage } from './pages/admin/AdminMessagesPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { AdminAccountPage } from './pages/admin/AdminAccountPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <LanguageProvider>
            <ToastProvider>
              <AuthProvider>
                <BrandOverrideProvider>
                  <BrowserRouter>
                    <Routes>
                      {/* Public site */}
                      <Route element={<PublicLayout />}>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/a-propos" element={<AboutPage />} />
                        <Route path="/formation" element={<EducationPage />} />
                        <Route path="/competences" element={<SkillsPage />} />
                        <Route path="/experiences" element={<ExperiencePage />} />
                        <Route path="/projets" element={<ProjectsPage />} />
                        <Route path="/projets/:slug" element={<ProjectDetailPage />} />
                        <Route path="/contact" element={<ContactPage />} />
                        <Route path="*" element={<NotFoundPage />} />
                      </Route>

                      {/* Admin Auth */}
                      <Route path="/admin/login" element={<AdminLoginPage />} />
                      <Route path="/admin/setup" element={<AdminSetupPage />} />
                      <Route path="/admin/forgot-password" element={<AdminForgotPasswordPage />} />
                      <Route path="/admin/reset-password" element={<AdminResetPasswordPage />} />

                      {/* Protected Admin CMS */}
                      <Route element={<ProtectedAdminRoute />}>
                        <Route path="/admin" element={<AdminLayout />}>
                          <Route index element={<AdminDashboardPage />} />
                          <Route path="analytics" element={<AdminAnalyticsPage />} />
                          <Route path="campaigns" element={<AdminCampaignsPage />} />
                          <Route path="projects" element={<AdminProjectsPage />} />
                          <Route path="projects/:id" element={<AdminProjectEditorPage />} />
                          <Route path="experiences" element={<AdminExperiencesPage />} />
                          <Route path="education" element={<AdminEducationPage />} />
                          <Route path="skills" element={<AdminSkillsPage />} />
                          <Route path="profile" element={<AdminProfilePage />} />
                          <Route path="messages" element={<AdminMessagesPage />} />
                          <Route path="settings" element={<AdminSettingsPage />} />
                          <Route path="account" element={<AdminAccountPage />} />
                        </Route>
                      </Route>
                    </Routes>
                  </BrowserRouter>
                </BrandOverrideProvider>
              </AuthProvider>
            </ToastProvider>
          </LanguageProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </MotionConfig>
  );
}
