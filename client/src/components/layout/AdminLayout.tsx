import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  Briefcase,
  GraduationCap,
  Cpu,
  UserCircle,
  Mail,
  Settings,
  ShieldCheck,
  Sparkles,
  BarChart3,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { adminApi } from '../../services/adminApi';
import { ThemeToggle } from './ThemeToggle';
import { BrandLogo } from './BrandLogo';
import { cn } from '../../utils/helpers';

const ADMIN_NAV = [
  { to: '/admin', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: '/admin/analytics', label: 'Statistiques', icon: BarChart3 },
  { to: '/admin/campaigns', label: 'Bannières & Fêtes', icon: Sparkles },
  { to: '/admin/projects', label: 'Projets', icon: FolderKanban },
  { to: '/admin/experiences', label: 'Expériences', icon: Briefcase },
  { to: '/admin/education', label: 'Formations', icon: GraduationCap },
  { to: '/admin/skills', label: 'Compétences', icon: Cpu },
  { to: '/admin/profile', label: 'Profil & Logo', icon: UserCircle },
  { to: '/admin/messages', label: 'Messages', icon: Mail },
  { to: '/admin/settings', label: 'Paramètres & SEO', icon: Settings },
  { to: '/admin/account', label: 'Sécurité', icon: ShieldCheck },
];

export function AdminLayout() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { data: profile } = useQuery({
    queryKey: ['admin-profile'],
    queryFn: adminApi.getProfile,
    staleTime: 60_000,
  });

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-theme px-5">
        <Link to="/admin" className="flex items-center">
          <BrandLogo profile={profile} subtitle="CMS Admin" />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-muted hover:bg-slate-500/10 lg:hidden"
          aria-label="Fermer la barre latérale"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Menu CMS">
        {ADMIN_NAV.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition',
                  isActive
                    ? 'bg-gradient-to-r from-[#2563EB]/15 to-[#38BDF8]/10 text-electric ring-1 ring-electric/25 dark:text-cyanaccent dark:ring-cyanaccent/25'
                    : 'text-secondary-theme hover:bg-slate-500/10 hover:text-[var(--text-primary)]',
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-theme p-3 space-y-2">
        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between rounded-xl border border-theme px-3.5 py-2.5 text-xs font-medium text-secondary-theme transition hover:border-electric/40 hover:text-electric dark:hover:text-cyanaccent"
        >
          <span>Voir le site public</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-medium text-rose-600 transition hover:bg-rose-500/10 dark:text-rose-400"
        >
          <LogOut className="h-4 w-4" />
          Déconnexion
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[var(--bg-primary)]">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-theme bg-[var(--bg-secondary)] lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full w-64 border-r border-theme bg-[var(--bg-secondary)] shadow-card">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-theme bg-[var(--bg-primary)]/90 px-4 backdrop-blur-md sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-theme bg-[var(--bg-secondary)] lg:hidden"
              aria-label="Ouvrir le menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="truncate text-xs font-medium text-muted sm:text-sm">
              <span className="hidden sm:inline">Administration · </span>
              <span className="text-[var(--text-primary)]">{admin?.name}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300 sm:inline-flex">
              Session sécurisée
            </span>
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
