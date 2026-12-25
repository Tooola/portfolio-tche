import type { EducationCategory, ProjectCategory, ProjectStatus } from '../types';

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export const PROJECT_CATEGORIES: Array<{ value: ProjectCategory | 'all'; label: string }> = [
  { value: 'all', label: 'Tous les projets' },
  { value: 'web-development', label: 'Développement Web' },
  { value: 'data-ai', label: 'Data & Intelligence Artificielle' },
  { value: 'business-solutions', label: 'Solutions métier' },
  { value: 'ui-ux-design', label: 'UI/UX Design' },
  { value: 'prototypes-concepts', label: 'Prototypes & Concepts' },
];

export const CATEGORY_LABELS: Record<ProjectCategory, string> = {
  'web-development': 'Développement Web',
  'data-ai': 'Data & IA',
  'business-solutions': 'Solutions métier',
  'ui-ux-design': 'UI/UX Design',
  'prototypes-concepts': 'Prototypes & Concepts',
};

export const STATUS_META: Record<
  ProjectStatus,
  { label: string; className: string; dotClass: string }
> = {
  deployed: {
    label: 'Déployé',
    className:
      'bg-emerald-500/12 text-emerald-700 border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-400/25',
    dotClass: 'bg-emerald-500',
  },
  completed: {
    label: 'Réalisé',
    className:
      'bg-sky-500/12 text-sky-700 border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-400/25',
    dotClass: 'bg-sky-500',
  },
  'developed-not-deployed': {
    label: 'Développé, non déployé',
    className:
      'bg-amber-500/12 text-amber-800 border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-400/25',
    dotClass: 'bg-amber-500',
  },
  prototype: {
    label: 'Prototype',
    className:
      'bg-blue-500/12 text-blue-700 border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-400/25',
    dotClass: 'bg-blue-500',
  },
  conceptual: {
    label: 'Projet conceptuel',
    className:
      'bg-indigo-500/12 text-indigo-700 border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-400/25',
    dotClass: 'bg-indigo-400',
  },
  'concept-not-deployed': {
    label: 'Concept non déployé',
    className:
      'bg-slate-500/12 text-slate-700 border-slate-500/30 dark:bg-slate-400/15 dark:text-slate-300 dark:border-slate-400/25',
    dotClass: 'bg-slate-400',
  },
};

export const EDUCATION_CATEGORY_LABELS: Record<EducationCategory, string> = {
  diploma: 'Diplôme',
  certification: 'Certification',
  attestation: 'Attestation',
  seminar: 'Séminaire',
  training: 'Formation complémentaire',
};

export function formatDateFr(dateStr: string): string {
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDateTimeFr(dateStr: string): string {
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function buildWhatsAppUrl(rawNumber: string, defaultMessage?: string): string {
  const trimmed = rawNumber.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const digits = trimmed.replace(/[^\d]/g, '');
  if (!digits) return '';
  const query = defaultMessage ? `?text=${encodeURIComponent(defaultMessage)}` : '';
  return `https://wa.me/${digits}${query}`;
}

export function resolveMediaUrl(url?: string | null): string {
  if (!url) return '';
  if (/^https?:\/\//i.test(url) || url.startsWith('data:')) return url;
  const apiBase = import.meta.env.VITE_API_URL || '/api';
  if (apiBase.startsWith('http')) {
    const origin = apiBase.replace(/\/api\/?$/, '');
    return `${origin}${url.startsWith('/') ? '' : '/'}${url}`;
  }
  return url;
}

export function slugifyClient(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function normalizeOptionalUrl(raw?: string | null): string {
  const value = (raw || '').trim();
  if (!value) return '';
  if (/^https?:\/\//i.test(value) || value.startsWith('/')) return value;
  return `https://${value}`;
}

export function formatDurationFr(seconds?: number): string {
  const s = Math.max(0, Math.round(seconds || 0));
  if (s < 60) return `${s}s`;
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  if (mins < 60) return `${mins}m ${String(rem).padStart(2, '0')}s`;
  const hours = Math.floor(mins / 60);
  const remMins = mins % 60;
  return `${hours}h ${String(remMins).padStart(2, '0')}m`;
}
