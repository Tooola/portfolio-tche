import type { ReactNode } from 'react';
import { cn, STATUS_META } from '../../utils/helpers';
import { useLanguage, type TranslationKey } from '../../context/LanguageContext';
import type { ProjectStatus } from '../../types';

export function Badge({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-slate-900/10 bg-slate-900/[0.04] px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200',
        className,
      )}
    >
      {children}
    </span>
  );
}

export function StatusBadge({
  status,
  customLabel,
}: {
  status: ProjectStatus;
  customLabel?: string;
}) {
  const { lang, t } = useLanguage();
  const meta = STATUS_META[status] ?? STATUS_META.prototype;
  const translated = t(`status.${status}` as TranslationKey);
  const label = lang === 'en' ? translated : customLabel || meta.label;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium tracking-wide',
        meta.className,
      )}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', meta.dotClass)} />
      {label}
    </span>
  );
}
