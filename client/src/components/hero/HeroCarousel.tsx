import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Download,
  MapPin,
  Sparkles,
  UserRound,
} from 'lucide-react';
import type { HeroCampaign, HeroCarouselConfig, Profile, SiteSettings } from '../../types';
import { HeroAmbientEffect } from './HeroAmbientEffect';
import { useBrandOverride } from '../../context/BrandOverrideContext';
import { useLanguage } from '../../context/LanguageContext';
import { cn, resolveMediaUrl } from '../../utils/helpers';

type HeroSlide =
  | { kind: 'default'; key: string }
  | { kind: 'campaign'; key: string; campaign: HeroCampaign };

export function HeroCarousel({
  profile,
  settings,
  campaigns = [],
  carouselConfig,
}: {
  profile?: Profile | null;
  settings?: SiteSettings | null;
  campaigns?: HeroCampaign[];
  carouselConfig?: HeroCarouselConfig;
}) {
  const { setLogoOverride } = useBrandOverride();
  const { t } = useLanguage();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const slides = useMemo<HeroSlide[]>(() => {
    const campaignSlides: HeroSlide[] = campaigns.map((campaign) => ({
      kind: 'campaign',
      key: campaign._id,
      campaign,
    }));

    if (campaignSlides.length === 0) {
      return [{ kind: 'default', key: 'default-hero' }];
    }

    const replaceAll = campaigns.some((c) => c.displayMode === 'replace-hero');
    const includeDefault = !replaceAll && (carouselConfig?.includeDefaultSlide ?? true);

    return includeDefault
      ? [...campaignSlides, { kind: 'default', key: 'default-hero' }]
      : campaignSlides;
  }, [campaigns, carouselConfig?.includeDefaultSlide]);

  useEffect(() => {
    if (index >= slides.length) setIndex(0);
  }, [index, slides.length]);

  const activeSlide = slides[index] ?? slides[0];

  // Sync Google Doodle style logo override to navbar
  useEffect(() => {
    if (activeSlide?.kind === 'campaign' && activeSlide.campaign.logoOverride?.url) {
      setLogoOverride(activeSlide.campaign.logoOverride);
    } else {
      setLogoOverride(null);
    }
    return () => setLogoOverride(null);
  }, [activeSlide, setLogoOverride]);

  const autoplay = carouselConfig?.autoplay ?? true;
  const intervalMs = carouselConfig?.intervalMs ?? 6500;

  useEffect(() => {
    if (!autoplay || paused || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [autoplay, paused, slides.length, intervalMs]);

  const photoUrl = resolveMediaUrl(profile?.photo?.url);
  const cvUrl = resolveMediaUrl(profile?.cv?.url);
  const showAvailability = (settings?.availabilityEnabled ?? true) && profile?.availability?.label;

  const renderDefaultSlide = () => (
    <div
      className={cn(
        'container-page relative pt-12 sm:pt-20 lg:py-28',
        slides.length > 1 ? 'pb-20 sm:pb-24' : 'pb-14 sm:pb-24',
      )}
    >
      <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          {showAvailability && (
            <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-theme bg-[var(--bg-secondary)]/85 px-3.5 py-1.5 text-xs font-medium text-secondary-theme backdrop-blur-sm">
              <span className="relative flex h-2 w-2">
                {profile?.availability?.available && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                )}
                <span
                  className={`relative inline-flex h-2 w-2 rounded-full ${
                    profile?.availability?.available ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}
                />
              </span>
              {profile?.availability?.label}
            </div>
          )}

          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-electric dark:text-cyanaccent">
            {profile?.fullName || 'FAYOMI Jésutola Ezéchias'}
          </p>

          <h1 className="mt-4 font-display text-3xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-[3.35rem]">
            {profile?.title || 'Développeur de solutions numériques & Full-Stack Engineer'}
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-secondary-theme sm:text-lg">
            {profile?.headline ||
              'Je transforme les idées et les besoins métier en solutions numériques performantes, évolutives et intelligentes.'}
          </p>

          {profile?.shortDomains && profile.shortDomains.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {profile.shortDomains.slice(0, 5).map((domain) => (
                <span
                  key={domain}
                  className="rounded-lg border border-theme bg-[var(--bg-secondary)]/80 px-3 py-1.5 text-xs font-medium text-secondary-theme"
                >
                  {domain}
                </span>
              ))}
            </div>
          )}

          <div className="mt-8 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center">
            <Link
              to="/projets"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] px-6 py-3 text-sm font-semibold text-white shadow-glow transition hover:from-[#1D4ED8] hover:to-[#0284C7] sm:w-auto"
            >
              {t('hero.viewProjects')}
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to="/contact"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-theme bg-[var(--bg-secondary)] px-6 py-3 text-sm font-semibold transition hover:border-electric/45 hover:text-electric dark:hover:text-cyanaccent sm:w-auto"
            >
              {t('hero.contact')}
            </Link>

            {cvUrl ? (
              <a
                href={cvUrl}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-transparent px-4 py-3 text-sm font-medium text-secondary-theme transition hover:bg-slate-500/10 hover:text-[var(--text-primary)] sm:w-auto"
              >
                <Download className="h-4 w-4" />
                {t('hero.downloadCv')}
              </a>
            ) : (
              <Link
                to="/a-propos"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-transparent px-4 py-3 text-sm font-medium text-muted transition hover:text-electric dark:hover:text-cyanaccent sm:w-auto"
              >
                <Download className="h-4 w-4" />
                {t('hero.cvViaCms')}
              </Link>
            )}
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative mx-auto max-w-sm lg:ml-auto lg:mr-0">
            <div className="pointer-events-none absolute -inset-4 rounded-[2rem] bg-gradient-to-tr from-[#2563EB]/20 via-transparent to-[#38BDF8]/15 blur-2xl" />
            <div className="surface-card relative overflow-hidden rounded-[1.75rem] p-3 shadow-card">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[1.25rem] border border-theme bg-gradient-to-br from-[#071426] via-[#0D2140] to-[#05080F]">
                {photoUrl ? (
                  <img
                    src={photoUrl}
                    alt={profile?.photo?.alt || profile?.fullName || 'FAYOMI Jésutola Ezéchias'}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-between p-6 text-slate-200">
                    <div className="flex w-full items-center justify-between text-[11px] font-medium text-slate-300/75">
                      <span className="uppercase tracking-[0.14em]">Portrait</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3 text-cyanaccent" />
                        {profile?.location || 'Bénin'}
                      </span>
                    </div>

                    <div className="flex flex-col items-center text-center">
                      <div className="mb-4 flex h-24 w-24 items-center justify-center rounded-full border border-cyanaccent/30 bg-white/5 text-cyanaccent">
                        <UserRound className="h-11 w-11 stroke-[1.5]" />
                      </div>
                      <p className="font-display text-lg font-bold text-white">
                        {profile?.fullName || 'FAYOMI Jésutola Ezéchias'}
                      </p>
                      <p className="mt-1.5 max-w-[210px] text-xs leading-relaxed text-slate-300/80">
                        Emplacement prêt pour votre photographie professionnelle depuis le CMS
                      </p>
                    </div>

                    <div className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-center text-[11px] text-slate-300">
                      Full-Stack · Data & IA · UI/UX
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderCampaignSlide = (campaign: HeroCampaign) => {
    const bgDesktop = resolveMediaUrl(campaign.backgroundImage?.url);
    const bgMobile = resolveMediaUrl(campaign.backgroundImageMobile?.url);
    const portraitUrl = resolveMediaUrl(campaign.portraitOverride?.url || profile?.photo?.url);
    const overlay = Math.min(90, Math.max(0, campaign.overlayOpacity ?? 55)) / 100;
    const accent = campaign.accentColor || '#2563EB';
    const isExternalCta = /^https?:\/\//i.test(campaign.ctaUrl || '');
    const isExternalSecondary = /^https?:\/\//i.test(campaign.secondaryCtaUrl || '');

    return (
      <div className="relative overflow-hidden text-white">
        {bgDesktop ? (
          <>
            <img
              src={bgDesktop}
              alt=""
              className={cn(
                'pointer-events-none absolute inset-0 h-full w-full object-cover',
                bgMobile && 'hidden sm:block',
              )}
            />
            {bgMobile && (
              <img
                src={bgMobile}
                alt=""
                className="pointer-events-none absolute inset-0 h-full w-full object-cover sm:hidden"
              />
            )}
          </>
        ) : (
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(ellipse 80% 60% at 75% 20%, ${accent}55, #071426 55%, #05080F 100%)`,
            }}
          />
        )}

        <div
          className="pointer-events-none absolute inset-0"
          style={{ backgroundColor: `rgba(5, 8, 15, ${overlay})` }}
        />
        <HeroAmbientEffect effect={campaign.visualEffect} accentColor={accent} />

        <div
          className={cn(
            'container-page relative pt-12 sm:pt-20 lg:py-28',
            slides.length > 1 ? 'pb-20 sm:pb-24' : 'pb-14 sm:pb-24',
          )}
        >
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              {campaign.badgeLabel && (
                <div
                  className="mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold backdrop-blur-md"
                  style={{
                    borderColor: `${accent}88`,
                    backgroundColor: `${accent}26`,
                    color: '#F8FAFC',
                  }}
                >
                  <Sparkles className="h-3.5 w-3.5" style={{ color: accent }} />
                  {campaign.badgeLabel}
                </div>
              )}

              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-200/90">
                {profile?.fullName || 'FAYOMI Jésutola Ezéchias'}
              </p>

              <h1 className="mt-4 font-display text-3xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-[3.35rem]">
                {campaign.headline || profile?.title}
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-200/90 sm:text-lg">
                {campaign.subtitle || profile?.headline}
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center">
                {campaign.ctaLabel && campaign.ctaUrl ? (
                  isExternalCta ? (
                    <a
                      href={campaign.ctaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-soft transition hover:opacity-90 sm:w-auto"
                      style={{ backgroundColor: accent }}
                    >
                      {campaign.ctaLabel}
                      <ArrowRight className="h-4 w-4" />
                    </a>
                  ) : (
                    <Link
                      to={campaign.ctaUrl}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-soft transition hover:opacity-90 sm:w-auto"
                      style={{ backgroundColor: accent }}
                    >
                      {campaign.ctaLabel}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  )
                ) : (
                  <Link
                    to="/projets"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white shadow-soft transition hover:opacity-90 sm:w-auto"
                    style={{ backgroundColor: accent }}
                  >
                    Découvrir mes projets
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}

                {campaign.secondaryCtaLabel && campaign.secondaryCtaUrl ? (
                  isExternalSecondary ? (
                    <a
                      href={campaign.secondaryCtaUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20 sm:w-auto"
                    >
                      {campaign.secondaryCtaLabel}
                    </a>
                  ) : (
                    <Link
                      to={campaign.secondaryCtaUrl}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20 sm:w-auto"
                    >
                      {campaign.secondaryCtaLabel}
                    </Link>
                  )
                ) : (
                  <Link
                    to="/contact"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20 sm:w-auto"
                  >
                    Me contacter
                  </Link>
                )}
              </div>
            </div>

            {portraitUrl && (
              <div className="hidden lg:col-span-5 lg:block">
                <div className="relative mx-auto max-w-sm lg:ml-auto lg:mr-0">
                  <div className="overflow-hidden rounded-[1.75rem] border border-white/20 bg-white/5 p-3 backdrop-blur-sm shadow-card">
                    <div className="aspect-[4/5] overflow-hidden rounded-[1.25rem]">
                      <img
                        src={portraitUrl}
                        alt={campaign.portraitOverride?.alt || profile?.fullName || ''}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <section
      className="relative overflow-hidden border-b border-theme"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription={slides.length > 1 ? 'carousel' : undefined}
    >
      <div className="bg-hero-radial-light dark:bg-hero-radial-dark pointer-events-none absolute inset-0" />
      <div className="bg-grid-subtle pointer-events-none absolute inset-0 opacity-40" />

      <AnimatePresence mode="wait">
        <motion.div
          key={activeSlide.key}
          initial={{ opacity: 0.15, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0.15, y: -6 }}
          transition={{ duration: 0.35 }}
        >
          {activeSlide.kind === 'campaign'
            ? renderCampaignSlide(activeSlide.campaign)
            : renderDefaultSlide()}
        </motion.div>
      </AnimatePresence>

      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => setIndex((prev) => (prev - 1 + slides.length) % slides.length)}
            aria-label="Couverture précédente"
            className="absolute left-3 top-1/2 z-20 hidden -translate-y-1/2 rounded-full border border-white/20 bg-[#071426]/65 p-2 text-white backdrop-blur-sm transition hover:bg-[#071426] sm:inline-flex"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setIndex((prev) => (prev + 1) % slides.length)}
            aria-label="Couverture suivante"
            className="absolute right-3 top-1/2 z-20 hidden -translate-y-1/2 rounded-full border border-white/20 bg-[#071426]/65 p-2 text-white backdrop-blur-sm transition hover:bg-[#071426] sm:inline-flex"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/15 bg-[#071426]/55 px-3 py-1.5 backdrop-blur-md">
            {slides.map((s, i) => (
              <button
                key={s.key}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Afficher la slide ${i + 1}`}
                aria-current={i === index}
                className={cn(
                  'h-2 rounded-full transition-all',
                  i === index ? 'w-6 bg-white' : 'w-2 bg-white/45 hover:bg-white/70',
                )}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
