import { useLanguage } from '../../context/LanguageContext';
import { cn } from '../../utils/helpers';

export function LanguageToggle({ className }: { className?: string }) {
  const { lang, setLang } = useLanguage();

  return (
    <div
      role="group"
      aria-label="Choisir la langue / Choose language"
      className={cn(
        'inline-flex h-9 items-center rounded-xl border border-theme bg-[var(--bg-secondary)] p-0.5 text-[11px] font-semibold',
        className,
      )}
    >
      <button
        type="button"
        onClick={() => setLang('fr')}
        aria-pressed={lang === 'fr'}
        className={cn(
          'rounded-lg px-2 py-1 transition',
          lang === 'fr'
            ? 'bg-electric text-white'
            : 'text-muted hover:text-[var(--text-primary)]',
        )}
      >
        FR
      </button>
      <button
        type="button"
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
        className={cn(
          'rounded-lg px-2 py-1 transition',
          lang === 'en'
            ? 'bg-electric text-white'
            : 'text-muted hover:text-[var(--text-primary)]',
        )}
      >
        EN
      </button>
    </div>
  );
}
