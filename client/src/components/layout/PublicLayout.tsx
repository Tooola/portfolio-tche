import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, ArrowUpRight, Lock, Mail, MapPin, Linkedin, Github } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { publicApi } from '../../services/publicApi';
import { ThemeToggle } from './ThemeToggle';
import { WhatsAppFloat } from './WhatsAppFloat';
import { BrandLogo } from './BrandLogo';
import { useTheme } from '../../context/ThemeContext';
import { useBrandOverride } from '../../context/BrandOverrideContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { useAnalyticsTracker } from '../../hooks/useAnalyticsTracker';
import { cn, resolveMediaUrl } from '../../utils/helpers';

const NAV_LINKS = [
  { to: '/', label: 'Accueil', end: true },
  { to: '/a-propos', label: 'À propos' },
  { to: '/competences', label: 'Compétences' },
  { to: '/experiences', label: 'Expériences' },
  { to: '/projets', label: 'Projets' },
  { to: '/contact', label: 'Contact' },
];

export function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const { applyDefaultIfUnset } = useTheme();
  const { logoOverride } = useBrandOverride();

  useAnalyticsTracker(pathname);

  const { data: bootstrap } = useQuery({
    queryKey: ['public-bootstrap'],
    queryFn: publicApi.bootstrap,
    staleTime: 60_000,
  });

  const profile = bootstrap?.profile ?? null;
  const settings = bootstrap?.settings ?? null;

  useEffect(() => {
    if (settings?.defaultTheme) {
      applyDefaultIfUnset(settings.defaultTheme);
    }
  }, [settings?.defaultTheme, applyDefaultIfUnset]);

  useDocumentMeta({
    title: settings?.siteTitle,
    description: settings?.metaDescription,
    keywords: settings?.metaKeywords,
    ogImage: settings?.ogImage?.url ? resolveMediaUrl(settings.ogImage.url) : undefined,
  });

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const contactEmail = settings?.contactEmail || profile?.email || '';
  const whatsapp = settings?.whatsapp || profile?.whatsapp || '';
  const linkedin = settings?.linkedin || profile?.linkedin || '';
  const github = settings?.github || profile?.github || '';
  const location = settings?.location || profile?.location || 'Bénin';

  return (
    <div className="flex min-h-screen flex-col">
      <header
        className={cn(
          'sticky top-0 z-40 transition-all duration-200',
          scrolled
            ? 'border-b border-theme bg-[var(--bg-primary)]/85 backdrop-blur-xl'
            : 'border-b border-transparent bg-[var(--bg-primary)]/70 backdrop-blur-md',
        )}
      >
        <div className="container-page flex h-16 items-center justify-between gap-4 sm:h-[72px]">
          <Link to="/" className="group flex items-center">
            <BrandLogo profile={profile} logoOverride={pathname === '/' ? logoOverride : null} />
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Navigation principale">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3.5 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-blue-600/10 text-electric dark:bg-blue-500/15 dark:text-cyanaccent'
                      : 'text-secondary-theme hover:bg-slate-900/5 hover:text-[var(--text-primary)] dark:hover:bg-white/5',
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              to="/contact"
              className="hidden items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] px-4 py-2 text-sm font-medium text-white shadow-soft transition hover:from-[#1D4ED8] hover:to-[#0284C7] lg:inline-flex"
            >
              Échanger
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              aria-expanded={mobileOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-theme bg-[var(--bg-secondary)] md:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.18 }}
              className="overflow-hidden border-t border-theme bg-[var(--bg-secondary)] md:hidden"
              aria-label="Navigation mobile"
            >
              <div className="container-page flex flex-col gap-1 py-4">
                {NAV_LINKS.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.end}
                    className={({ isActive }) =>
                      cn(
                        'rounded-xl px-4 py-3 text-sm font-medium transition',
                        isActive
                          ? 'bg-blue-600/10 text-electric dark:bg-blue-500/15 dark:text-cyanaccent'
                          : 'text-secondary-theme hover:bg-slate-500/10',
                      )
                    }
                  >
                    {link.label}
                  </NavLink>
                ))}
                <Link
                  to="/formation"
                  className="rounded-xl px-4 py-3 text-sm font-medium text-secondary-theme hover:bg-slate-500/10"
                >
                  Formation académique
                </Link>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="mt-24 border-t border-theme bg-[var(--bg-secondary)]/70">
        <div className="container-page py-14">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-5">
              <Link to="/" className="inline-flex items-center">
                <BrandLogo profile={profile} />
              </Link>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
                {settings?.footerText ||
                  'Développeur de solutions numériques basé au Bénin : applications web, data analytics, IA et digitalisation.'}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-muted">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-electric dark:text-cyanaccent" />
                  {location}
                </span>
                {contactEmail && (
                  <a
                    href={`mailto:${contactEmail}`}
                    className="inline-flex items-center gap-1.5 transition hover:text-electric dark:hover:text-cyanaccent"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    {contactEmail}
                  </a>
                )}
              </div>
            </div>

            <div className="md:col-span-3">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                Navigation
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {[
                  { to: '/', label: 'Accueil' },
                  { to: '/a-propos', label: 'À propos' },
                  { to: '/formation', label: 'Formation académique' },
                  { to: '/competences', label: 'Compétences' },
                  { to: '/experiences', label: 'Expériences' },
                  { to: '/projets', label: 'Projets' },
                  { to: '/contact', label: 'Contact' },
                ].map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="text-secondary-theme transition hover:text-electric dark:hover:text-cyanaccent"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-4">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                Réseaux & Administration
              </h3>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {linkedin && (
                  <a
                    href={linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-theme px-3.5 py-2 text-xs font-medium text-secondary-theme transition hover:border-electric/50 hover:text-electric dark:hover:text-cyanaccent"
                  >
                    <Linkedin className="h-3.5 w-3.5" />
                    LinkedIn
                  </a>
                )}
                {github && (
                  <a
                    href={github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-theme px-3.5 py-2 text-xs font-medium text-secondary-theme transition hover:border-electric/50 hover:text-electric dark:hover:text-cyanaccent"
                  >
                    <Github className="h-3.5 w-3.5" />
                    GitHub
                  </a>
                )}
                {!linkedin && !github && (
                  <p className="text-xs text-muted">
                    Les liens sociaux s’afficheront ici dès qu’ils seront renseignés dans le CMS.
                  </p>
                )}
              </div>
              <div className="mt-6">
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition hover:text-electric dark:hover:text-cyanaccent"
                >
                  <Lock className="h-3.5 w-3.5" />
                  Espace d’administration CMS
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-theme pt-6 text-xs text-muted sm:flex-row sm:items-center">
            <p>© {new Date().getFullYear()} {profile?.fullName || 'FAYOMI Jésutola Ezéchias'}. Tous droits réservés.</p>
            <p>Architecture React · TypeScript · Node.js · Express · MongoDB</p>
          </div>
        </div>
      </footer>

      <WhatsAppFloat
        whatsapp={whatsapp}
        enabled={settings?.whatsappEnabled}
        defaultMessage={settings?.whatsappDefaultMessage}
      />
    </div>
  );
}
