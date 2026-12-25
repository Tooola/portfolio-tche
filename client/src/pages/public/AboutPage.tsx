import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Download, MapPin, Flag, ArrowRight, UserRound, BookOpen, Compass } from 'lucide-react';
import { publicApi } from '../../services/publicApi';
import { Skeleton } from '../../components/ui/Skeleton';
import { useLanguage } from '../../context/LanguageContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { localizeProfile } from '../../utils/i18nContent';
import { resolveMediaUrl } from '../../utils/helpers';

export function AboutPage() {
  const { lang, t } = useLanguage();
  useDocumentMeta({
    title:
      lang === 'en'
        ? 'About — FAYOMI Jésutola Ezéchias'
        : 'À propos — FAYOMI Jésutola Ezéchias',
    description:
      lang === 'en'
        ? 'Background, professional vision, and teaching involvement of FAYOMI Jésutola Ezéchias.'
        : "Parcours, vision professionnelle et engagement pédagogique de FAYOMI Jésutola Ezéchias, développeur de solutions numériques basé au Bénin.",
  });

  const { data: rawProfile, isLoading } = useQuery({
    queryKey: ['public-profile'],
    queryFn: publicApi.getProfile,
    staleTime: 60_000,
  });
  const profile = localizeProfile(rawProfile, lang);

  if (isLoading) {
    return (
      <div className="container-page py-16 space-y-6">
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const photoUrl = resolveMediaUrl(profile?.photo?.url);
  const cvUrl = resolveMediaUrl(profile?.cv?.url);

  return (
    <div className="container-page py-14 sm:py-20">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-electric dark:text-cyanaccent">
          {t('about.eyebrow')}
        </p>
        <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-5xl">
          {profile?.fullName || 'FAYOMI Jésutola Ezéchias'}
        </h1>
        <p className="mt-4 text-lg text-secondary-theme">
          {profile?.title || 'Développeur de solutions numériques & Full-Stack Engineer'}
        </p>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-6">
          <div className="surface-card overflow-hidden rounded-3xl p-3">
            <div className="aspect-[4/5] overflow-hidden rounded-2xl border border-theme bg-gradient-to-br from-[#071426] via-[#0D2140] to-[#05080F]">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt={profile?.photo?.alt || profile?.fullName || 'Portrait'}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center p-6 text-center text-slate-300">
                  <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full border border-cyanaccent/30 bg-white/5 text-cyanaccent">
                    <UserRound className="h-10 w-10 stroke-[1.5]" />
                  </div>
                  <p className="text-xs leading-relaxed">
                    Photographie professionnelle modifiable depuis l’administration CMS.
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="surface-card rounded-2xl p-5 space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-muted">
                <MapPin className="h-4 w-4 text-electric dark:text-cyanaccent" />
                {t('about.location')}
              </span>
              <span className="font-medium">{profile?.location || (lang === 'en' ? 'Benin' : 'Bénin')}</span>
            </div>
            <div className="flex items-center justify-between border-t border-theme pt-3">
              <span className="inline-flex items-center gap-2 text-muted">
                <Flag className="h-4 w-4 text-electric dark:text-cyanaccent" />
                {t('about.nationality')}
              </span>
              <span className="font-medium">{profile?.nationality || (lang === 'en' ? 'Beninese' : 'Béninoise')}</span>
            </div>

            <div className="pt-3">
              {cvUrl ? (
                <a
                  href={cvUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white transition hover:from-[#1D4ED8] hover:to-[#0284C7]"
                >
                  <Download className="h-4 w-4" />
                  {t('about.downloadCv')}
                </a>
              ) : (
                <div className="rounded-xl border border-dashed border-theme px-4 py-3 text-center text-xs text-muted">
                  {t('about.cvSoon')}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-8">
          <section className="surface-card rounded-3xl p-7 sm:p-9 space-y-5">
            <h2 className="font-display text-2xl font-bold">{t('about.journeyHeading')}</h2>
            {(profile?.biography ?? []).map((paragraph, i) => (
              <p key={i} className="text-base leading-relaxed text-secondary-theme">
                {paragraph}
              </p>
            ))}
          </section>

          <div className="grid gap-6 md:grid-cols-2">
            <section className="surface-card rounded-2xl p-6">
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-electric dark:text-cyanaccent">
                <Compass className="h-5 w-5" />
              </div>
              <h3 className="font-display text-lg font-bold">{t('about.visionHeading')}</h3>
              <p className="mt-3 text-sm leading-relaxed text-secondary-theme">
                {profile?.vision}
              </p>
            </section>

            <section className="surface-card rounded-2xl p-6">
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-electric dark:text-cyanaccent">
                <BookOpen className="h-5 w-5" />
              </div>
              <h3 className="font-display text-lg font-bold">{t('about.pedagogyHeading')}</h3>
              <p className="mt-3 text-sm leading-relaxed text-secondary-theme">
                {profile?.pedagogySummary}
              </p>
            </section>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/formation"
              className="inline-flex items-center gap-2 rounded-xl border border-theme bg-[var(--bg-secondary)] px-5 py-3 text-sm font-semibold transition hover:border-electric/45 hover:text-electric dark:hover:text-cyanaccent"
            >
              {t('about.educationBtn')}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/experiences"
              className="inline-flex items-center gap-2 rounded-xl border border-theme bg-[var(--bg-secondary)] px-5 py-3 text-sm font-semibold transition hover:border-electric/45 hover:text-electric dark:hover:text-cyanaccent"
            >
              {t('about.experienceBtn')}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/projets"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] px-5 py-3 text-sm font-semibold text-white transition hover:from-[#1D4ED8] hover:to-[#0284C7]"
            >
              {t('about.portfolioBtn')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
