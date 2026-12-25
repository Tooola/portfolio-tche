import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery } from '@tanstack/react-query';
import { MapPin, Mail, MessageCircle, Linkedin, Send, CheckCircle2 } from 'lucide-react';
import { publicApi } from '../../services/publicApi';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../context/ToastContext';
import { useLanguage } from '../../context/LanguageContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { getVisitorId } from '../../hooks/useAnalyticsTracker';
import { localizeProfile, localizeSettings } from '../../utils/i18nContent';
import { buildWhatsAppUrl } from '../../utils/helpers';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Veuillez indiquer votre nom complet.'),
  email: z.string().trim().email('Veuillez saisir une adresse e-mail valide.'),
  subject: z.string().trim().min(3, 'Veuillez préciser le sujet de votre message.'),
  message: z
    .string()
    .trim()
    .min(10, 'Votre message doit contenir au moins 10 caractères.')
    .max(5000),
  website: z.string().optional(),
});

type ContactFormData = z.infer<typeof contactSchema>;

export function ContactPage() {
  useDocumentMeta({
    title: 'Contact — FAYOMI Jésutola Ezéchias',
    description:
      'Contactez FAYOMI Jésutola Ezéchias pour vos projets de développement web, data analytics, IA et digitalisation.',
  });

  const toast = useToast();
  const { lang, t } = useLanguage();
  const [submitted, setSubmitted] = useState(false);

  const { data: bootstrap } = useQuery({
    queryKey: ['public-bootstrap'],
    queryFn: publicApi.bootstrap,
  });

  const profile = localizeProfile(bootstrap?.profile, lang);
  const settings = localizeSettings(bootstrap?.settings, lang);

  const contactEmail = settings?.contactEmail || profile?.email || '';
  const whatsapp = settings?.whatsapp || profile?.whatsapp || '';
  const linkedin = settings?.linkedin || profile?.linkedin || '';
  const location = settings?.location || profile?.location || 'Bénin';
  const whatsappUrl = buildWhatsAppUrl(whatsapp, settings?.whatsappDefaultMessage);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: '', email: '', subject: '', message: '', website: '' },
  });

  const onSubmit = async (data: ContactFormData) => {
    try {
      await publicApi.submitContact({ ...data, visitorId: getVisitorId() });
      setSubmitted(true);
      reset();
      toast.success('Votre message a bien été enregistré.');
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Impossible d'envoyer le message pour le moment.",
      );
    }
  };

  return (
    <div className="container-page py-14 sm:py-20">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-electric dark:text-cyanaccent">
          {t('contact.eyebrow')}
        </p>
        <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-5xl">
          {t('contact.title')}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-secondary-theme">
          {t('contact.subtitle')}
        </p>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-5">
          <div className="surface-card rounded-2xl p-6 space-y-5">
            <h2 className="font-display text-lg font-bold">{t('contact.infoTitle')}</h2>

            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-electric dark:text-cyanaccent">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted">
                  {t('contact.location')}
                </p>
                <p className="mt-0.5 text-sm font-semibold">{location}</p>
              </div>
            </div>

            {contactEmail && (
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-electric dark:text-cyanaccent">
                  <Mail className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted">
                    {t('contact.email')}
                  </p>
                  <a
                    href={`mailto:${contactEmail}`}
                    className="mt-0.5 block truncate text-sm font-semibold transition hover:text-electric dark:hover:text-cyanaccent"
                  >
                    {contactEmail}
                  </a>
                </div>
              </div>
            )}

            {whatsappUrl && (
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <MessageCircle className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-muted">
                    {t('contact.whatsapp')}
                  </p>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-0.5 inline-block text-sm font-semibold transition hover:text-emerald-600 dark:hover:text-emerald-400"
                  >
                    {t('contact.whatsappCta')}
                  </a>
                </div>
              </div>
            )}

            {linkedin && (
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-electric dark:text-cyanaccent">
                  <Linkedin className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-muted">
                    {t('contact.linkedin')}
                  </p>
                  <a
                    href={linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-0.5 inline-block text-sm font-semibold transition hover:text-electric dark:hover:text-cyanaccent"
                  >
                    {t('contact.linkedinCta')}
                  </a>
                </div>
              </div>
            )}

            {!contactEmail && !whatsappUrl && !linkedin && (
              <p className="rounded-xl border border-dashed border-theme p-3.5 text-xs leading-relaxed text-muted">
                {t('contact.emptyInfo')}
              </p>
            )}
          </div>

          {profile?.availability?.note && (
            <div className="surface-card rounded-2xl p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-electric dark:text-cyanaccent">
                {t('contact.availability')}
              </p>
              <p className="mt-2 text-sm font-semibold">{profile.availability.label}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                {profile.availability.note}
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-7">
          <div className="surface-card rounded-3xl p-5 sm:p-9">
            {submitted ? (
              <div className="py-10 text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-500">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h2 className="font-display text-2xl font-bold">{t('contact.sentTitle')}</h2>
                <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-secondary-theme">
                  {t('contact.sentDesc')}
                </p>
                <Button variant="secondary" className="mt-6" onClick={() => setSubmitted(false)}>
                  {t('contact.sendAnother')}
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
                {/* Honeypot anti-spam field */}
                <div className="hidden" aria-hidden="true">
                  <label htmlFor="website">Site web</label>
                  <input id="website" type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="mb-1.5 block text-sm font-medium">
                      {t('contact.nameLabel')}
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      placeholder={t('contact.namePlaceholder')}
                      className="input-field"
                      {...register('name')}
                    />
                    {errors.name && (
                      <p className="mt-1.5 text-xs text-rose-500">{errors.name.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="contact-email" className="mb-1.5 block text-sm font-medium">
                      {t('contact.emailLabel')}
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      placeholder={t('contact.emailPlaceholder')}
                      className="input-field"
                      {...register('email')}
                    />
                    {errors.email && (
                      <p className="mt-1.5 text-xs text-rose-500">{errors.email.message}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-subject" className="mb-1.5 block text-sm font-medium">
                    {t('contact.subjectLabel')}
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    placeholder={t('contact.subjectPlaceholder')}
                    className="input-field"
                    {...register('subject')}
                  />
                  {errors.subject && (
                    <p className="mt-1.5 text-xs text-rose-500">{errors.subject.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-message" className="mb-1.5 block text-sm font-medium">
                    {t('contact.messageLabel')}
                  </label>
                  <textarea
                    id="contact-message"
                    rows={6}
                    placeholder={t('contact.messagePlaceholder')}
                    className="input-field resize-y"
                    {...register('message')}
                  />
                  {errors.message && (
                    <p className="mt-1.5 text-xs text-rose-500">{errors.message.message}</p>
                  )}
                </div>

                <Button type="submit" size="lg" loading={isSubmitting} className="w-full sm:w-auto">
                  <Send className="h-4 w-4" />
                  {t('contact.send')}
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
