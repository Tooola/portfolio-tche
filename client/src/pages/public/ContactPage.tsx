import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery } from '@tanstack/react-query';
import { MapPin, Mail, MessageCircle, Linkedin, Send, CheckCircle2 } from 'lucide-react';
import { publicApi } from '../../services/publicApi';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../context/ToastContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { getVisitorId } from '../../hooks/useAnalyticsTracker';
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
  const [submitted, setSubmitted] = useState(false);

  const { data: bootstrap } = useQuery({
    queryKey: ['public-bootstrap'],
    queryFn: publicApi.bootstrap,
  });

  const profile = bootstrap?.profile;
  const settings = bootstrap?.settings;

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
          Contact
        </p>
        <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-5xl">
          Échangeons sur votre besoin
        </h1>
        <p className="mt-4 text-base leading-relaxed text-secondary-theme">
          Entreprises, recruteurs, équipes produit et partenaires techniques : utilisez le
          formulaire ci-dessous pour m’écrire directement. Chaque message est enregistré de façon
          sécurisée et consultable dans mon espace d’administration.
        </p>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-5">
          <div className="surface-card rounded-2xl p-6 space-y-5">
            <h2 className="font-display text-lg font-bold">Coordonnées</h2>

            <div className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-electric dark:text-cyanaccent">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-muted">Localisation</p>
                <p className="mt-0.5 text-sm font-semibold">{location}</p>
              </div>
            </div>

            {contactEmail && (
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-electric dark:text-cyanaccent">
                  <Mail className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase tracking-wider text-muted">E-mail</p>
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
                  <p className="text-xs font-medium uppercase tracking-wider text-muted">WhatsApp</p>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-0.5 inline-block text-sm font-semibold transition hover:text-emerald-600 dark:hover:text-emerald-400"
                  >
                    Démarrer une conversation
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
                  <p className="text-xs font-medium uppercase tracking-wider text-muted">LinkedIn</p>
                  <a
                    href={linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-0.5 inline-block text-sm font-semibold transition hover:text-electric dark:hover:text-cyanaccent"
                  >
                    Voir le profil LinkedIn
                  </a>
                </div>
              </div>
            )}

            {!contactEmail && !whatsappUrl && !linkedin && (
              <p className="rounded-xl border border-dashed border-theme p-3.5 text-xs leading-relaxed text-muted">
                Les coordonnées directes (e-mail, WhatsApp, LinkedIn) sont administrables depuis le
                CMS et s’afficheront ici automatiquement dès leur saisie.
              </p>
            )}
          </div>

          {profile?.availability?.note && (
            <div className="surface-card rounded-2xl p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-electric dark:text-cyanaccent">
                Disponibilité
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
                <h2 className="font-display text-2xl font-bold">Message envoyé</h2>
                <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-secondary-theme">
                  Merci pour votre message. Il a bien été enregistré et je vous répondrai dès que
                  possible.
                </p>
                <Button variant="secondary" className="mt-6" onClick={() => setSubmitted(false)}>
                  Envoyer un autre message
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
                      Nom complet
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      placeholder="Votre nom"
                      className="input-field"
                      {...register('name')}
                    />
                    {errors.name && (
                      <p className="mt-1.5 text-xs text-rose-500">{errors.name.message}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="contact-email" className="mb-1.5 block text-sm font-medium">
                      Adresse e-mail
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      placeholder="vous@organisation.com"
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
                    Sujet
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    placeholder="Objet de votre prise de contact"
                    className="input-field"
                    {...register('subject')}
                  />
                  {errors.subject && (
                    <p className="mt-1.5 text-xs text-rose-500">{errors.subject.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-message" className="mb-1.5 block text-sm font-medium">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={6}
                    placeholder="Présentez votre contexte, votre besoin ou l'opportunité envisagée..."
                    className="input-field resize-y"
                    {...register('message')}
                  />
                  {errors.message && (
                    <p className="mt-1.5 text-xs text-rose-500">{errors.message.message}</p>
                  )}
                </div>

                <Button type="submit" size="lg" loading={isSubmitting} className="w-full sm:w-auto">
                  <Send className="h-4 w-4" />
                  Envoyer le message
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
