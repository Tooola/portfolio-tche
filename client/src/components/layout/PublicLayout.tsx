import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, ArrowUpRight, Mail, MapPin, Linkedin, Github } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { publicApi } from '../../services/publicApi';
import { ThemeToggle } from './ThemeToggle';
import { LanguageToggle } from './LanguageToggle';
import { WhatsAppFloat } from './WhatsAppFloat';
import { BrandLogo } from './BrandLogo';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage, type TranslationKey } from '../../context/LanguageContext';
import { useBrandOverride } from '../../context/BrandOverrideContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { useAnalyticsTracker } from '../../hooks/useAnalyticsTracker';
import { localizeProfile, localizeSettings } from '../../utils/i18nContent';
import { cn, resolveMediaUrl } from '../../utils/helpers';

const NAV_LINKS: Array<{ to: string; key: TranslationKey; end?: boolean }> = [
  { to: '/', key: 'nav.home', end: true },
  { to: '/a-propos', key: 'nav.about' },
  { to: '/competences', key: 'nav.skills' },
  { to: '/experiences', key: 'nav.experience' },
  { to: '/projets', key: 'nav.projects' },
  { to: '/contact', key: 'nav.contact' },
];

export function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const { applyDefaultIfUnset } = useTheme();
  const { lang, t } = useLanguage();
  const { logoOverride } = useBrandOverride();

  useAnalyticsTracker(pathname);

  const { data: bootstrap } = useQuery({
    queryKey: ['public-bootstrap'],
    queryFn: publicApi.bootstrap,
    staleTime: 60_000,
  });

  const profile = localizeProfile(bootstrap?.profile ?? null, lang);
  const settings = localizeSettings(bootstrap?.settings ?? null, lang);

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
                {t(link.key)}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <LanguageToggle />
            <ThemeToggle />
            <Link
              to="/contact"
              className="hidden items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] px-4 py-2 text-sm font-medium text-white shadow-soft transition hover:from-[#1D4ED8] hover:to-[#0284C7] lg:inline-flex"
            >
              {t('nav.connect')}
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
                    {t(link.key)}
                  </NavLink>
                ))}
                <Link
                  to="/formation"
                  className="rounded-xl px-4 py-3 text-sm font-medium text-secondary-theme hover:bg-slate-500/10"
                >
                  {t('nav.education')}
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
        <div className="container-page pb-24 pt-14 sm:pb-20">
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
                {t('nav.menu')}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {(
                  [
                    { to: '/', key: 'nav.home' },
                    { to: '/a-propos', key: 'nav.about' },
                    { to: '/formation', key: 'nav.education' },
                    { to: '/competences', key: 'nav.skills' },
                    { to: '/experiences', key: 'nav.experience' },
                    { to: '/projets', key: 'nav.projects' },
                    { to: '/contact', key: 'nav.contact' },
                  ] as Array<{ to: string; key: TranslationKey }>
                ).map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="text-secondary-theme transition hover:text-electric dark:hover:text-cyanaccent"
                    >
                      {t(item.key)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-4">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                {t('nav.networks')}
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
                  <p className="text-xs text-muted">{t('nav.socialsEmpty')}</p>
                )}
              </div>
            </div>
          </div>

          <div className="mt-12 border-t border-theme pt-6 text-xs text-muted">
            <p>© {new Date().getFullYear()} {profile?.fullName || 'FAYOMI Jésutola Ezéchias'}. {t('nav.rights')}</p>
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
